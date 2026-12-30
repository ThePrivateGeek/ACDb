-- ACDb D1 schema v3: when an item joined a collection.
-- Apply via Cloudflare dashboard → Storage & Databases → D1 → acdb → Console,
-- after 0002_game_progress.sql and before deploying the Worker that uses it.
-- Run the two statements once, in this order. Unlike the earlier files, the
-- first can't be re-run: SQLite has no "ADD COLUMN IF NOT EXISTS", so a second
-- run stops at it with "duplicate column name: owned_at" and changes nothing.
-- The second is safe to re-run.
-- Times are epoch milliseconds.

-- The edit that made the item owned (the client's edit time, like updated_at).
-- NULL while it isn't owned. A public profile lists its items newest first by
-- it ("Recently Added to Collection"); the time itself is never sent.
ALTER TABLE items ADD COLUMN owned_at INTEGER;

-- Items owned before this column existed: their last edit is the best guess
-- there is (for most, that edit was the tick that made them owned).
UPDATE items SET owned_at = updated_at WHERE owned = 1 AND owned_at IS NULL;
