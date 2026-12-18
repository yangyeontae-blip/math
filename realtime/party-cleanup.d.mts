export const PARTY_IDLE_RECHECK_MS: number;
export function partyCleanupPlan(now: number, updatedAt: number, openSockets: number): { remove: true; at?: undefined } | { remove: false; at: number };
