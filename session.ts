import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { Role } from './src/types';

export interface SessionUser {
  email: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

const COOKIE = 'cockpit_session';
const MAX_AGE_MS = 8 * 60 * 60 * 1000;

// No hardcoded fallback: a checked-in default secret is a cookie-forgery hole.
// Without SESSION_SECRET a restart invalidates every session, which is the
// correct failure mode for dev.
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const sign = (body: string) =>
  crypto.createHmac('sha256', SECRET).update(body).digest('base64url');

/**
 * Stateless signed cookie — no session table. Revocation still works where it
 * matters: authorization is resolved per request from the grants data, so
 * pulling someone's access takes effect on their next call, not at their next
 * login.
 */
export function createSession(res: Response, user: SessionUser): void {
  const body = Buffer.from(
    JSON.stringify({ ...user, exp: Date.now() + MAX_AGE_MS })
  ).toString('base64url');

  res.cookie(COOKIE, `${body}.${sign(body)}`, {
    httpOnly: true, // the browser carries the session but cannot read or edit it
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: MAX_AGE_MS,
  });
}

export function clearSession(res: Response): void {
  res.clearCookie(COOKIE);
}

export function readSession(req: Request): SessionUser | null {
  const raw = /(?:^|;\s*)cockpit_session=([^;]+)/.exec(req.headers.cookie || '')?.[1];
  if (!raw) return null;

  const [body, mac] = raw.split('.');
  if (!body || !mac) return null;

  const expected = sign(body);
  // timingSafeEqual throws on a length mismatch, so length is checked first.
  if (
    mac.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))
  ) {
    return null;
  }

  try {
    const claims = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (!claims.email || !claims.role || claims.exp < Date.now()) return null;
    return { email: claims.email, role: claims.role };
  } catch {
    return null;
  }
}

export function requireSession(req: Request, res: Response, next: NextFunction): void {
  const user = readSession(req);
  if (!user) {
    res.status(401).json({ error: 'Not authenticated.' });
    return;
  }
  req.user = user;
  next();
}
