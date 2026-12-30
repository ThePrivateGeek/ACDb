# ACDb Worker — deploy runbook

`acdb-worker.js` is the API behind sharing, the leaderboard, accounts and sync. It is deployed by hand
from the Cloudflare dashboard: pushing to GitHub does **not** update it. Everything here runs on the
Workers **Free** plan; no payment method is needed. If a screen asks for a card, stop and back out.

## Configuration

| Kind | Name | Value |
|---|---|---|
| D1 binding | `DB` | database `acdb` |
| KV binding | `ACDB` | the pre-D1 profile store; no longer read, kept as a frozen backup (see Cleanup) |
| Variable | `GOOGLE_CLIENT_ID` | OAuth client id (see Google Cloud below) |
| Secret | `GOOGLE_CLIENT_SECRET` | that client's secret |
| Cron trigger | — | `0 3 * * *` (daily cleanup of expired sessions and rate-limit rows) |

Schema files live in `migrations/` and are applied in order in the D1 console. Each one is safe to re-run,
except the `ALTER TABLE` line of `0003_owned_at.sql` (a second run stops there with "duplicate column
name" and changes nothing).

## Deploying code

Workers & Pages → the ACDb worker → **Edit code** → replace everything with the contents of
`acdb-worker.js` → **Deploy**. Changing a variable or binding also needs its own **Deploy**/**Save**
in the settings screen.

Before deploying, run `node tools/test-worker.mjs` from the repo root (it runs the Worker locally
against the schema in `migrations/`; nothing is sent anywhere). Every response carries the deployed
version in an `acdb-worker` header, which is `WORKER_VERSION` at the top of `acdb-worker.js`; change it
with every deploy. To see which version is live:
```
curl.exe -sI https://api.acdb.workers.dev/leaderboard
```
→ a line `acdb-worker: 2026-11-02` (no such line: the live Worker is older than 2 Nov 2026).

## Catalog ceiling (`CATALOG_MAX_ID`)

Profiles count only item ids up to `CATALOG_MAX_ID` (800 as of 2 Nov 2026, when the highest id was 678),
so made-up ids can't lift anyone up the leaderboard. Higher ids are still stored and synced, they just
don't count. `python3 tools/validate-catalog.py` warns when the catalog's highest id is within 25 of it
and fails above it. Then raise it (about 100 to 150 above the highest id), change `WORKER_VERSION` and
deploy.

## Phase 1 — D1 database (one time)

1. **Create the database.** Storage & Databases → D1 SQL Database → **Create** → name `acdb` → Create.
2. **Create the tables.** Open `acdb` → **Console** → paste all of `migrations/0001_init.sql` → **Execute**,
   then each later file in `migrations/` in name order (`0002_game_progress.sql`, …).
   If the console only runs the first statement, run each `CREATE` one at a time. Check:
   ```sql
   SELECT name FROM sqlite_master WHERE type IN ('table', 'index') ORDER BY name;
   ```
   Expected tables: `game_progress`, `items`, `profiles`, `rate_limits`, `sessions`, `users`.
3. **Bind it.** Worker → Settings → **Bindings** → Add → D1 database → variable name `DB` → `acdb`.
4. **Cron.** Worker → Settings → **Trigger events / Cron Triggers** → Add → `0 3 * * *`.

Profiles were copied from KV to D1 on 2026-10-06 with a one-time `/admin/migrate-kv` endpoint, removed in
the 2026-10-13 cleanup (it is in git history if ever needed again).

## Phases 2, 3 and 6 — Google sign-in, sync API, linked profiles

The code is safe to deploy before the Google setup is finished: without the two Google variables,
`/auth/google` answers 503 and nothing else changes. No new tables are needed (`0001_init.sql` already has them).

### A. Google Cloud (one time, free, no billing account)

Ignore any "Start free trial" / "Activate" banner: that is the only part that asks for a card.

1. <https://console.cloud.google.com> → project picker (top left) → **New project** → name `ACDb` → Create,
   then make sure `ACDb` is the selected project.
2. Menu → **Google Auth Platform** (also reachable as APIs & Services → OAuth consent screen) → **Get started**:
   - App name `ACDb`, user support email `info@theprivategeek.com` (or your Gmail)
   - Audience **External**
   - Contact email: yours → agree → **Create**
3. **Branding**:
   - Application home page `https://acdb.theprivategeek.com/`
   - Privacy policy `https://acdb.theprivategeek.com/privacy.html` (goes live in Phase 7; fine while in Testing)
   - Authorized domains: `theprivategeek.com`
   - **Don't upload a logo** (a logo triggers Google's brand review) → Save
4. **Data Access** → Add or remove scopes → tick `openid` and `.../auth/userinfo.email` → Update → Save.
5. **Audience** → leave Publishing status on **Testing** for now → Test users → **Add users** → your Gmail
   (and anyone else who will test). Only test users can sign in until the app is published at launch.
6. **Clients** → **Create client** → Application type **Web application** → name `ACDb web` →
   **Authorized redirect URIs** → add all three (the trailing slash matters):
   - `https://acdb.theprivategeek.com/`
   - `http://localhost:8000/`
   - `http://127.0.0.1:8000/`

   No "Authorized JavaScript origins" are needed. **Create**, then **copy the Client secret right away**:
   Google only shows it in full at creation (or download the JSON). Keep it out of git and chat.

### B. Cloudflare

1. Worker → Settings → Variables and Secrets → Add:
   - Text `GOOGLE_CLIENT_ID` = the client id (ends in `.apps.googleusercontent.com`)
   - Secret `GOOGLE_CLIENT_SECRET` = the client secret
2. Deploy the new `acdb-worker.js` (Edit code → replace all → Deploy).
3. Smoke test:
   ```
   curl.exe -s https://api.acdb.workers.dev/me
   ```
   → `{"error":"Please sign in again.","code":"session_expired"}`
   ```
   curl.exe -s -X POST https://api.acdb.workers.dev/auth/google -H "Content-Type: application/json" -d "{}"
   ```
   → `{"error":"Invalid sign-in request."}` (a 503 "not configured" means the Google variables are missing).
   The leaderboard and profiles should look exactly as before.

The full sign-in round trip is tested from the site itself once the client code (Phase 4) is in.

## Launch (Phase 7)

1. Google Auth Platform → **Audience** → **Publish app** → confirm. Status becomes "In production", so any
   Google account can sign in (no verification needed: the app only asks for `openid` and email).
2. Merge `feature/cloud-sync` into `main` and push. GitHub Pages publishes the site within a minute or two.
3. Check on the live site: sign in with an account that is **not** a test user; `privacy.html` loads.

## Leaderboard limits (2 Nov 2026)

What changed: owned items count each id once and only up to `CATALOG_MAX_ID`; request bodies must be
`application/json` (so other sites can't post to the API from a visitor's browser) and small (64 KB, 8 MB
for a sync push); the rate limiter writes nothing to D1 once a visitor is over the limit and remembers
that in memory; profile lookups and name checks are limited to 600 an hour per IP in memory; the
leaderboard returns the top 100 and each Worker instance keeps it for a minute. No schema change.

1. Deploy `acdb-worker.js` as above.
2. Smoke test:
   ```
   curl.exe -sI https://api.acdb.workers.dev/leaderboard
   ```
   → `acdb-worker: 2026-11-02`
   ```
   curl.exe -s -X POST https://api.acdb.workers.dev/share -H "Content-Type: text/plain" -d "{}"
   ```
   → `{"error":"Send the request body as application/json."}`
   ```
   curl.exe -s -X POST https://api.acdb.workers.dev/share -H "Content-Type: application/json" -d "{}"
   ```
   → `{"error":"Display name must be 5-25 characters ..."}`. Neither creates anything. Then on the site:
   the leaderboard and a profile load, and an edit while signed in still syncs (green dot).
3. Look for profiles whose count is higher than the new rules allow (made-up ids, duplicates). In the
   D1 console:
   ```sql
   SELECT display_name, owned_count, sub IS NOT NULL AS linked,
     CASE WHEN sub IS NULL
       THEN (SELECT COUNT(DISTINCT value) FROM json_each(owned_items)
             WHERE value GLOB '[1-9]*' AND value NOT GLOB '*[^0-9]*' AND CAST(value AS INTEGER) <= 800)
       ELSE (SELECT COUNT(*) FROM items WHERE items.sub = profiles.sub AND owned = 1 AND item_id <= 800)
     END AS fair_count
   FROM profiles
   WHERE owned_count > fair_count
     AND NOT (sub IS NULL AND EXISTS (SELECT 1 FROM json_each(owned_items) WHERE value GLOB '*[^0-9]*'))
   ORDER BY owned_count DESC;
   ```
   No rows: nothing to do. Otherwise, recount (profiles stored with item names before ids existed are
   left alone; a linked profile is also recounted on its next sync):
   ```sql
   UPDATE profiles SET owned_count = (
     SELECT COUNT(DISTINCT value) FROM json_each(profiles.owned_items)
     WHERE value GLOB '[1-9]*' AND value NOT GLOB '*[^0-9]*' AND CAST(value AS INTEGER) <= 800)
   WHERE sub IS NULL
     AND NOT EXISTS (SELECT 1 FROM json_each(profiles.owned_items) WHERE value GLOB '*[^0-9]*');
   UPDATE profiles SET owned_count = (
     SELECT COUNT(*) FROM items WHERE items.sub = profiles.sub AND owned = 1 AND item_id <= 800)
   WHERE sub IS NOT NULL;
   ```
   An obvious spam profile can be deleted instead: `DELETE FROM profiles WHERE name_lower = '<name>';`

## Played games (4 Nov 2026)

What changed: visitors mark games and DLCs as played (ids from `js/games.js`), and signed-in visitors'
ticks sync like the collection, in a new table `game_progress`. `GET /collection` takes `gamesSince` and
then also returns `games`; `PUT /collection` takes `games` next to `changes` and answers `gamesSaved`;
`/account/export` lists them and `DELETE /account` removes them. A push of only games no longer touches
the linked profile's update date. Game ids go up to `MAX_GAME_ID` (1000; the validator checks it), which
also caps each account at 1000 game rows.

Order matters: table first, then the Worker, then the site.

1. D1 console: paste all of `migrations/0002_game_progress.sql` → **Execute**. Check:
   ```sql
   SELECT name FROM sqlite_master WHERE name LIKE 'game_progress%';
   ```
   → `game_progress` and `game_progress_sub_seq`.
2. Deploy `acdb-worker.js` as above, then:
   ```
   curl.exe -sI https://api.acdb.workers.dev/leaderboard
   ```
   → `acdb-worker: 2026-11-04`
3. Push the site. Signed in, tick a game on one device and see it on another; **Download all account
   data** now has a `games` list.

If the site goes live before the Worker, nothing breaks: the old Worker ignores `games`, the site sees
no `gamesSaved` and keeps the ticks in the browser as unsent (they count in the sign-out warning), and
sends them once the new Worker answers.

## Collector count (14 Nov 2026)

What changed: `GET /leaderboard` also answers `total`, the number of public profiles (one more query in
the same once-a-minute read). The site shows it on the collection ("All 130 collectors") and above the
leaderboard ("130 collectors so far."). No schema change.

No order: until this is deployed the site counts the list itself, which is right while there are fewer
than 100 profiles; with 100 or more and the old Worker it leaves the number out.

1. Deploy `acdb-worker.js` as above, then:
   ```
   curl.exe -sI https://api.acdb.workers.dev/leaderboard
   ```
   → `acdb-worker: 2026-11-14`
   ```
   curl.exe -s https://api.acdb.workers.dev/leaderboard
   ```
   → ends with `"total":` and the number of profiles.

## Item counts (1 Dec 2026)

What changed: a new public address, `GET /item-stats`, answers how many signed-in collections own each
catalog item and how many wishlists hold it, counted without names:
`{ "collectors": 11, "minimum": 3, "items": { "580": { "owned": 8 }, … } }`. A count under 3
(`ITEM_STATS_MINIMUM`) is never sent; ids above `CATALOG_MAX_ID` are left out. Two read-only queries in
one batch; each Worker instance keeps the answer for ten minutes and browsers cache it for as long.
The site shows "Most owned" under the leaderboard and "In 8 collections" in the item window; it doesn't
show wishlist counts yet. No schema change. This version also carries the 14 Nov change above.

No order: until this is deployed the address answers 404 and the site leaves both out.

1. Deploy `acdb-worker.js` as above, then:
   ```
   curl.exe -sI https://api.acdb.workers.dev/leaderboard
   ```
   → `acdb-worker: 2026-12-01`
   ```
   curl.exe -s https://api.acdb.workers.dev/item-stats
   ```
   → starts with `{"collectors":` and lists items with an `owned` count of 3 or more.

## Added order (29 Dec 2026)

What changed: `items` has a new column, `owned_at`, the edit that made an item owned. A push sets it when
an item becomes owned, keeps it through later edits (a note, a price) and clears it when the item stops
being owned; owning it again counts as adding it again. `GET /profile/:name` for a profile linked to an
account also answers `addedOrder`, the owned ids with the latest addition first (same moment: the higher
id first), so the site can offer "Recently Added to Collection" on a profile. Only the order is public,
never a time. `ownedItems` is unchanged (id order); a profile published without signing in has no
`addedOrder`. `/account/export` lists `ownedAt` for each owned item.

Items owned before the column existed get their last edit's time (the migration's second statement). For
most that was the tick that made them owned; an item whose note or price was edited later sits higher
than it should until it is unticked and ticked again.

Order matters: column first, then the Worker, then the site. A Worker deployed before the column exists
fails every sync push and every linked profile (500), so run step 1 first.

1. D1 console: run the two statements of `migrations/0003_owned_at.sql`, one at a time, in order. Check:
   ```sql
   SELECT COUNT(*) AS owned, COUNT(owned_at) AS with_time FROM items WHERE owned = 1;
   ```
   → the two numbers are equal.
2. Deploy `acdb-worker.js` as above, then:
   ```
   curl.exe -sI https://api.acdb.workers.dev/leaderboard
   ```
   → `acdb-worker: 2026-12-29`
   ```
   curl.exe -s https://api.acdb.workers.dev/profile/<a signed-in collector's name>
   ```
   → has `"addedOrder":[` and no time for any item.
3. Push the site. On a signed-in collector's profile, Sort offers "Recently Added to Collection".

If the site goes live before the Worker, nothing breaks: the answer has no `addedOrder`, so the site
leaves that option out and the other orders work.

## Cleanup after the move to D1

Done 2026-10-13, one week after the switch:

1. `acdb-worker.js` no longer has the KV profile store, the `PROFILES_BACKEND` switch or `/admin/migrate-kv`.
2. The `PROFILES_BACKEND` variable and the `ADMIN_KEY` secret were removed from the Worker settings
   (after the new code was deployed: the old code fell back to KV when the variable was missing).

Still to do, a few weeks later (around mid-November 2026): delete the KV backup. It is a frozen copy of the
profiles as of 2026-10-06 and its keys are the raw edit tokens of signed-out profiles, so it should not be
kept indefinitely. Worker → Settings → **Bindings** → remove `ACDB` → Deploy, then Storage & Databases →
KV → the namespace → **Delete**. Deleting it cannot be undone.
