import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  authenticate,
  createDeal,
  listAccessEventsFor,
  listDealsFor,
  recordAccess,
  saveDeal,
} from './db';
import { clearSession, createSession, readSession, requireSession } from './session';
import type { SessionUser } from './session';
import type { Deal } from './src/types';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '5mb' }));

// --- Access log ------------------------------------------------------------
// One middleware, one row per API call. Every route below is covered whether
// or not its author remembered the log existed, which is the point.

/** `/api/deals/project-titan` → the deal it touched. */
const dealIdFromPath = (path: string): string[] | null => {
  const id = /^\/api\/deals\/([^/]+)$/.exec(path)?.[1];
  return id ? [decodeURIComponent(id)] : null;
};

app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next(); // uptime probes, not accesses

  // Logged on finish so the outcome is recorded, not just the attempt: a 403
  // is the row that actually matters.
  res.on('finish', () => {
    const path = req.originalUrl.split('?')[0];

    // A sign-in request still carries the *previous* user's cookie, so reading
    // the session here would file the new login under whoever was signed in
    // before. On /api/login the actor is the route's own result, or — when the
    // attempt failed — the submitted email. Never the password.
    const user =
      path === '/api/login'
        ? (res.locals.actor as SessionUser | undefined) ?? {
            email: typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : null,
            role: null,
          }
        : readSession(req);

    recordAccess({
      ts: new Date().toISOString(),
      email: user?.email ?? null,
      role: user?.role ?? null,
      action: `${req.method} ${path}`,
      dealIds: (res.locals.dealIds as string[] | undefined) ?? dealIdFromPath(path),
      status: res.statusCode,
      ip: req.ip ?? null,
      userAgent: req.get('user-agent') ?? null,
    });
  });

  next();
});

// Lazy init for Gemini API
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(userProvidedKey?: string): GoogleGenAI {
  const apiKey = userProvidedKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  // Always create a new client if user provides their own key
  if (userProvidedKey) {
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  // Cache the environment variable client
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// API Route for Deal Coach AI Assistant
app.post('/api/coach/chat', async (req, res) => {
  try {
    const { question, dealData, userRole, language = 'en', geminiApiKey } = req.body;

    if (!question || !dealData) {
      return res.status(400).json({ error: 'Missing question or deal data in request.' });
    }

    const ai = getGeminiClient(geminiApiKey);

    const systemInstruction = `
You are "Deal Coach", an integrated AI assistant embedded inside the DealCockpit M&A application.
Your role is to assist client executives and deal teams by converting structured cockpit data into clear, plain-language understanding.

CRITICAL DEFINING CONSTRAINTS & GUARDRAILS:
1. DATA BOUNDARY: You answer EXCLUSIVELY using data contained inside the provided current deal cockpit JSON payload (and standard generic M&A glossary definitions if relevant).
2. HARD REFUSAL: You DO NOT read or know about data room/VDR documents, emails, other deals, external companies, market prices, or open internet data.
3. NO ADVICE OR SPECULATION: You NEVER provide legal, tax, accounting, valuation, or investment advice. You NEVER predict deal outcomes, price movements, closing probabilities, or counterparty intentions.
4. OUT-OF-SCOPE HANDLING: If a question is speculative, out of scope, or asks for uncontained data, you MUST politely decline. State that DealCockpit does not contain this information, briefly explain why, and advise the user to tap "Ask the Deal Team".
5. CITATIONS & STAMP:
   - Always end your substantive response with citations listing the exact cockpit items referenced (e.g. "[Workstream: Legal & SPA]", "[Risk #1: CTO Retention]", "[Milestone: Management Presentation]", "[Update Wk 31]").
   - Always append a grounding timestamp stamp: "Based on cockpit data as of ${dealData.lastUpdated ? new Date(dealData.lastUpdated).toUTCString() : 'latest update'}".
6. LANGUAGE: Respond in the user's requested language (${language === 'de' ? 'German' : language === 'fr' ? 'French' : 'English'}).
7. TONE: Professional, concise, reassuring, calm, and objective. Avoid dramatic or sales-pitch language.

CURRENT DEAL COCKPIT DATA:
${JSON.stringify(dealData, null, 2)}
`;

    const userPrompt = `User Role: ${userRole || 'Client Executive'}
User Question: "${question}"

Provide your grounded answer following all rules. If out-of-scope, provide a clear refusal and suggest escalating to the deal team.`;

    const geminiRes = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.2
      }
    });

    const answerText = geminiRes.text || 'Unable to generate response from Deal Coach.';

    // Check if the model refused or answered
    const isRefused = answerText.toLowerCase().includes('does not contain') ||
                      answerText.toLowerCase().includes('cannot predict') ||
                      answerText.toLowerCase().includes('ask the deal team') ||
                      answerText.toLowerCase().includes('out of scope');

    res.json({
      answer: answerText,
      refused: isRefused,
      groundedAsOf: dealData.lastUpdated ? new Date(dealData.lastUpdated).toUTCString() : 'latest update'
    });
  } catch (err: any) {
    console.error('Deal Coach API Error:', err);
    res.status(500).json({
      error: err.message || 'Internal server error processing Deal Coach query.'
    });
  }
});

// --- Session ---------------------------------------------------------------
// The role lives in a signed httpOnly cookie, so the browser can no longer
// choose who it is. When the IdP lands, /api/login becomes the OIDC redirect
// and its callback calls createSession with the verified claims.

app.post('/api/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = authenticate(email, password);
  if (!user) {
    // One message for every failure: distinguishing them tells an attacker
    // which emails are on the deal.
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  createSession(res, user);
  res.locals.actor = user; // so the access log files this under the new user
  res.json(user);
});

app.post('/api/logout', (req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

/** Lets the client restore a session on reload instead of re-prompting. */
app.get('/api/me', (req, res) => {
  const user = readSession(req);
  if (!user) return res.status(401).json({ error: 'Not authenticated.' });
  res.json(user);
});

// --- Deals -----------------------------------------------------------------
// Scoping happens in the query, not in the UI: a browser is only ever sent the
// deals its user was granted, so there is nothing to hide client-side.

/** The access log is administrative data — not every reader should get it. */
const visibleTo = (user: SessionUser, deal: Deal): Deal =>
  user.role === 'firm_admin' || user.role === 'deal_team' ? deal : { ...deal, accessLog: [] };

app.get('/api/deals', requireSession, (req, res) => {
  const deals = listDealsFor(req.user!);
  // Tell the access log which deals actually crossed the wire, so the row
  // reads "received Titan and Helios" rather than "called an endpoint".
  res.locals.dealIds = deals.map(d => d.id);
  res.json(deals.map(deal => visibleTo(req.user!, deal)));
});

/** Reading the audit trail is itself an access, so it lands in the trail too. */
app.get('/api/access-events', requireSession, (req, res) => {
  const user = req.user!;
  if (user.role !== 'firm_admin' && user.role !== 'deal_team') {
    return res.status(403).json({ error: 'Not permitted to read the access log.' });
  }
  res.json(listAccessEventsFor(user));
});

app.post('/api/deals', requireSession, (req, res) => {
  if (req.user!.role !== 'firm_admin') {
    return res.status(403).json({ error: 'Only a firm admin can open a mandate.' });
  }
  const deal = req.body as Deal;
  if (!deal?.id) return res.status(400).json({ error: 'Deal id is required.' });

  createDeal(deal);
  res.status(201).json({ ok: true });
});

app.put('/api/deals/:id', requireSession, (req, res) => {
  const user = req.user!;

  if (user.role !== 'firm_admin' && user.role !== 'deal_team') {
    return res.status(403).json({ error: 'Read-only role.' });
  }

  // Re-derive access from the stored data. Trusting the incoming body here
  // would let any writer hand themselves a deal they were never granted.
  const stored = listDealsFor(user).find(d => d.id === req.params.id);
  if (!stored) return res.status(404).json({ error: 'Deal not found.' });

  const incoming = req.body as Deal;
  if (incoming?.id !== stored.id) {
    return res.status(400).json({ error: 'Deal id mismatch.' });
  }

  saveDeal(incoming);
  res.json({ ok: true });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'DealCockpit v1' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DealCockpit Server running on http://localhost:${PORT}`);
  });
}

startServer();
