// Fixed-window counters in D1 (KV's 1,000 writes/day is far too few for this).

/** Increments the counter for (key, window) and returns the new count. One atomic statement. */
export async function bump(db: D1Database, key: string, windowStart: number, by = 1): Promise<number> {
  const row = await db
    .prepare(
      `INSERT INTO rate_limit (key, window_start, count) VALUES (?1, ?2, ?3)
       ON CONFLICT (key, window_start) DO UPDATE SET count = count + ?3
       RETURNING count`,
    )
    .bind(key, windowStart, by)
    .first<{ count: number }>();
  return row?.count ?? by;
}

export async function peek(db: D1Database, key: string, windowStart: number): Promise<number> {
  const row = await db
    .prepare('SELECT count FROM rate_limit WHERE key = ?1 AND window_start = ?2')
    .bind(key, windowStart)
    .first<{ count: number }>();
  return row?.count ?? 0;
}

export function windowStart(now: number, windowSec: number): number {
  const w = windowSec * 1000;
  return now - (now % w);
}

/** Deletes windows older than two days. Called from the daily cron. */
export async function sweep(db: D1Database, now: number): Promise<void> {
  await db.prepare('DELETE FROM rate_limit WHERE window_start < ?1').bind(now - 2 * 86_400_000).run();
}
