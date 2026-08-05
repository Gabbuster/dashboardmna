import { DatabaseSync } from 'node:sqlite';
import { INITIAL_DEALS } from './src/data/initialDeals';
import type { AccessEvent, Deal, Role } from './src/types';
import type { SessionUser } from './session';

// SQLite via node:sqlite — stdlib, no install, and npm is unavailable on this
// machine anyway. The SQL below is deliberately plain so it ports to the
// client's Postgres unchanged: swap this file's driver, keep the queries.
const db = new DatabaseSync(process.env.DB_FILE || 'cockpit.db');

// The whole Deal is one JSON blob. Normalising it buys nothing until something
// needs to query *inside* a deal (step 4's audit joins won't — they key on id).
db.exec(`
  CREATE TABLE IF NOT EXISTS deals (
    id   TEXT PRIMARY KEY,
    data TEXT NOT NULL
  )
`);

// Append-only by construction: nothing in this file ever issues an UPDATE or a
// DELETE against access_events. On the bank's database, revoke those rights at
// the grant level too — an audit trail the app can rewrite proves nothing.
db.exec(`
  CREATE TABLE IF NOT EXISTS access_events (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    ts         TEXT NOT NULL,
    email      TEXT,
    role       TEXT,
    action     TEXT NOT NULL,
    deal_ids   TEXT,
    status     INTEGER NOT NULL,
    ip         TEXT,
    user_agent TEXT
  );
  CREATE INDEX IF NOT EXISTS access_events_ts ON access_events (ts DESC);
`);

// Seed once, on first boot. Replaced by a real migration when the bank's
// database is the target.
const insertDeal = db.prepare('INSERT OR IGNORE INTO deals (id, data) VALUES (?, ?)');
for (const deal of INITIAL_DEALS) insertDeal.run(deal.id, JSON.stringify(deal));

const selectAllDeals = db.prepare('SELECT data FROM deals');

// Rows written before weekly updates moved from a free-text `narrative` to
// authored `lines` still have the old shape on disk. Normalise on read rather
// than migrating the file, so older rows keep rendering without a migration
// step.
function normalizeDeal(deal: Deal): Deal {
  return {
    ...deal,
    sentUpdates: (deal.sentUpdates || []).map(u => {
      const legacy = u as unknown as { narrative?: string };
      if (!Array.isArray((u as any).lines) && typeof legacy.narrative === 'string') {
        return { ...u, lines: [{ id: `${u.id}-legacy`, text: legacy.narrative }] };
      }
      return Array.isArray((u as any).lines) ? u : { ...u, lines: [] };
    })
  };
}

export const listDeals = (): Deal[] =>
  selectAllDeals.all().map(row => normalizeDeal(JSON.parse(row.data as string) as Deal));

export const createDeal = (deal: Deal): void => {
  insertDeal.run(deal.id, JSON.stringify(deal));
};

const updateDeal = db.prepare('UPDATE deals SET data = ? WHERE id = ?');

export const saveDeal = (deal: Deal): void => {
  updateDeal.run(JSON.stringify(deal), deal.id);
};

/**
 * The authorization boundary. A caller receives deals, never a deal id it can
 * then ask about — so there is no id to guess and no filter to bypass.
 *
 * A grant recorded on one deal may list several deal ids; that is the existing
 * semantics from the access log UI and is preserved here.
 */
export function listDealsFor(user: SessionUser): Deal[] {
  const deals = listDeals();
  if (user.role === 'firm_admin') return deals; // administers the whole firm

  const granted = new Set<string>();
  for (const deal of deals) {
    for (const entry of deal.accessLog) {
      if (entry.email.toLowerCase() === user.email.toLowerCase()) {
        entry.dealIds.forEach(id => granted.add(id));
      }
    }
  }
  return deals.filter(d => granted.has(d.id));
}

// ---------------------------------------------------------------------------
// Access log. Written server-side only: a log the browser could write is
// evidence of nothing, which is the first thing an auditor will say.
// ---------------------------------------------------------------------------

const insertAccessEvent = db.prepare(
  `INSERT INTO access_events (ts, email, role, action, deal_ids, status, ip, user_agent)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
);

export function recordAccess(event: AccessEvent): void {
  insertAccessEvent.run(
    event.ts,
    event.email,
    event.role,
    event.action,
    event.dealIds?.length ? event.dealIds.join(',') : null,
    event.status,
    event.ip,
    event.userAgent
  );
}

const selectAccessEvents = db.prepare(
  'SELECT * FROM access_events ORDER BY id DESC LIMIT ?'
);

/**
 * Reading the log is itself scoped: a deal team sees events touching the deals
 * they hold, a firm admin sees everything. Events with no deal attached
 * (sign-ins, failed logins) are firm-admin only — they span the whole firm.
 */
export function listAccessEventsFor(user: SessionUser, limit = 500): AccessEvent[] {
  const rows = selectAccessEvents.all(limit) as Record<string, any>[];

  const events: AccessEvent[] = rows.map(r => ({
    ts: r.ts,
    email: r.email,
    role: r.role,
    action: r.action,
    dealIds: r.deal_ids ? String(r.deal_ids).split(',') : null,
    status: r.status,
    ip: r.ip,
    userAgent: r.user_agent,
  }));

  if (user.role === 'firm_admin') return events;

  const visible = new Set(listDealsFor(user).map(d => d.id));
  return events.filter(e => e.dealIds?.some(id => visible.has(id)));
}

// ---------------------------------------------------------------------------
// Identity. This whole block is the seam the IdP replaces: swap `authenticate`
// for an OIDC callback that reads the email and role out of verified claims,
// and nothing above or below it changes.
// ---------------------------------------------------------------------------

// Dev accounts. Deleted once the IdP is wired.
const DEV_ACCOUNTS: Record<string, { password: string; role: Role }> = {
  'admin@test.com': { password: 'admin', role: 'firm_admin' },
  admin: { password: 'admin', role: 'firm_admin' },
  'farkas@test.com': { password: 'farkas', role: 'deal_team' },
  farkas: { password: 'farkas', role: 'deal_team' },
};

/** Every email granted access to any deal, with the role it was granted. */
export function findGrantedUser(email: string): SessionUser | null {
  for (const deal of listDeals()) {
    const entry = deal.accessLog.find(e => e.email.toLowerCase() === email);
    if (entry) return { email, role: entry.role };
  }
  return null;
}

export function authenticate(email: string, password: string): SessionUser | null {
  const id = email.trim().toLowerCase();

  // Shared-password logins must never reach production. When the IdP is live
  // this guard is what stops the pilot credentials coming along for the ride.
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEV_LOGIN !== '1') {
    return null;
  }

  const dev = DEV_ACCOUNTS[id];
  if (dev) return dev.password === password ? { email: id, role: dev.role } : null;

  return password === (process.env.PILOT_PASSWORD || 'test') ? findGrantedUser(id) : null;
}

// Smoke check: node node_modules/tsx/dist/cli.mjs db.ts
if (import.meta.filename === process.argv[1]) {
  const deals = listDeals();
  console.assert(deals.length === INITIAL_DEALS.length, 'seed count mismatch');
  console.assert(deals[0].workstreams.length > 0, 'deal blob did not round-trip');

  const admin = { email: 'admin@test.com', role: 'firm_admin' } as const;
  const granted = deals[0].accessLog.find(e => e.role !== 'firm_admin')!;
  const stranger = { email: 'nobody@example.com', role: 'client_exec' } as const;

  console.assert(listDealsFor(admin).length === deals.length, 'admin must see every deal');
  console.assert(listDealsFor(stranger).length === 0, 'ungranted user must see nothing');
  console.assert(
    listDealsFor({ email: granted.email, role: granted.role }).length === granted.dealIds.length,
    'granted user must see exactly their deals'
  );

  console.log(`ok: ${deals.length} deals, scoping enforced`);
}
