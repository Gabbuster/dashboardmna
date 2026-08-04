import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '5mb' }));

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
