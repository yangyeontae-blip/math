/** 서버가 받은 마지막 접속 시각(UTC ms)으로 판단해요. 정확히 14일은 포함해요. */
export const RANKING_ACTIVE_MS = 14 * 24 * 60 * 60 * 1000;
export const rankingActive = (lastSeenAt: number, now: number) =>
  Number.isFinite(lastSeenAt) && lastSeenAt >= now - RANKING_ACTIVE_MS;
