import { parts, type Installed, type Socket } from './hardware';
import { scenarios, type Case } from './diag';

export type Level = 'beginner' | 'intermediate' | 'advanced';
export interface Saved { have: Installed; loose: string[]; socket: Socket; ticket: Case | null; report: boolean; level: Level; slips: number; helped: boolean; best: Record<string, number>; }
const KEY = 'sv-helpdesk';
export const fresh: Saved = { have: {}, loose: [], socket: { open: false, turn: 2 }, ticket: null, report: false, level: 'beginner', slips: 0, helped: false, best: {} };

/** Saved data can be old or edited by hand, so only known parts and positions are restored. */
export function load(): Saved {
  try {
    const s = { ...fresh, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } as Saved;
    s.have = Object.fromEntries(Object.entries(s.have).filter(([id, spot]) => parts.some((p) => p.id === id && p.spots.includes(spot))));
    if (s.ticket && !scenarios[s.ticket.id]?.causes[s.ticket.cause]) s.ticket = null;
    if (!Array.isArray(s.loose)) s.loose = [];
    return s;
  } catch { return fresh; }
}
export const save = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked: progress lasts for this visit */ } };

const clamp = (n: number) => Math.max(10, Math.min(100, n));
/** Removals needed by the shortest fix of each cause. */
const needed = [[0], [4, 2], [0, 0], [1, 1], [1, 1]];
export const caseScore = (t: Case) => clamp(100 - 10 * t.hints - 5 * t.mistakes - 3 * Math.max(0, t.reseats - needed[t.id][t.cause]) - 5 * Math.max(0, t.tests - 2));
export const buildScore = (slips: number, helped: boolean) => clamp(Math.min(helped ? 60 : 100, 100 - 5 * slips));
export const percent = (best: Saved['best']) => Math.round((Object.keys(best).length / (scenarios.length + 1)) * 100);
