-- Score update time remains separate so activity cannot change tie order or growth limits.
ALTER TABLE expedition_rankings ADD COLUMN last_seen_at integer;
--> statement-breakpoint
-- Legacy CURRENT_TIMESTAMP values are UTC. Preserve their actual age on upgrade.
UPDATE expedition_rankings SET last_seen_at = unixepoch(updated_at) * 1000
WHERE last_seen_at IS NULL;
