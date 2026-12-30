/* ============================================
   ACDb - Climbing the leaderboard
   ============================================ */

// When a published collector owns more and moves up the leaderboard, the site
// says so: a toast for an ordinary climb, the centre-screen celebration for a
// milestone (the top 10, the podium, first place). The leaderboard marks the
// visitor's own row and says how far it has climbed since they last looked.
//
// Nothing here asks the Worker for anything new: the place is worked out in
// the browser from the leaderboard's own answer (the top 100 and their
// counts). Being overtaken is never mentioned.
//
// The same sums tell a collector who hasn't published where they would
// stand (wouldPlace), for the invitations to publish in js/sharing.js.

(function () {
    'use strict';

    window.ACDB = window.ACDB || {};
    const A = window.ACDB;

    // The best place celebrated and the place last seen on the board, with the
    // display name they belong to: { name, best, seen }. This browser only.
    const RANK_KEY = 'acdb_rank';
    // A run of changes (ticking a few items one after another) is one climb
    const SETTLE_MS = 1500;
    const CLIMB_TOAST_MS = 5000;

    // ---- The sums (tools/test-rank.mjs) ----

    // The Worker's order: most items first, a tie by name
    function sortsBefore(a, b) {
        if (a.ownedCount !== b.ownedCount) return a.ownedCount > b.ownedCount;
        return a.name < b.name;
    }

    function entry(displayName, ownedCount) {
        return { displayName, name: String(displayName).toLowerCase(), ownedCount: Number(ownedCount) };
    }

    // Everyone on the board but the visitor, and whether the board is every
    // collector there is (it holds the top 100 only; fetchLeaderboard in
    // sharing.js gives no total when it can't tell)
    function field(board, name) {
        const lower = name.toLowerCase();
        return {
            others: board.profiles.map(p => entry(p.displayName, p.ownedCount)).filter(p => p.name !== lower),
            whole: board.total !== null && board.total <= board.profiles.length
        };
    }

    // The place of `me` among the others, or null when it can't be told: on a
    // board that isn't everyone, a collector below all the names shown may be
    // below any number of unseen ones too.
    function placeAmong({ others, whole }, me) {
        const ahead = others.filter(p => sortsBefore(p, me)).length;
        if (!whole && ahead === others.length) return null;
        return ahead + 1;
    }

    // What going from `from` items to `to` did to `name`'s place: null when
    // it didn't rise, or can't be told. `before` and `places` are null for a
    // collector who was below the board. `passed` names the collector passed
    // when it was one, and passed with more items: on a tie the board's
    // alphabetical order did the passing, so nobody is named.
    function climb(board, name, from, to) {
        if (!(to > from)) return null;
        const all = field(board, name);
        const was = entry(name, from);
        const now = entry(name, to);
        const rank = placeAmong(all, now);
        const before = placeAmong(all, was);
        if (rank === null || (before !== null && rank >= before)) return null;
        const overtaken = all.others.filter(p => sortsBefore(p, was) && !sortsBefore(p, now));
        const passed = before !== null && overtaken.length === 1 && overtaken[0].ownedCount < to
            ? overtaken[0].displayName : null;
        return { rank, before, places: before === null ? null : before - rank, passed };
    }

    function climbText(c) {
        if (c.passed) return `You passed ${c.passed}. You're #${c.rank} on the Leaderboard!`;
        if (c.places > 1) return `You climbed ${c.places} places to #${c.rank} on the Leaderboard!`;
        return `You climbed to #${c.rank} on the Leaderboard!`;
    }

    // Milestones: 1 the top 10, 2 the podium, 3 first place; 0 is none
    function tier(rank) {
        if (!rank || rank > 10) return 0;
        return rank === 1 ? 3 : rank <= 3 ? 2 : 1;
    }

    const MILESTONES = ['', 'Into the top 10!', 'On the podium!', 'Top of the Leaderboard!'];

    // The line under a milestone's title. First place needs no "on the
    // Leaderboard": its title has just said so.
    function milestoneNote(c) {
        if (c.rank !== 1) return climbText(c);
        return c.passed ? `You passed ${c.passed}. You're #1!` : "You're #1!";
    }

    // The place a collector who isn't on the board would take with `count`
    // items, for the invitation to publish ("You'd be #7 on the
    // Leaderboard."). Before a display name is chosen a tie counts against
    // them, so the place said is never better than the one they get; with
    // the name it is the board's own order. Null when it can't be told, and
    // when it isn't an invitation: only a place in the top 10 is said.
    function wouldPlace(board, count, name = '') {
        if (!(count > 0)) return null;
        const all = field(board, name);
        const me = entry(name, count);
        const ahead = all.others.filter(p => (name ? sortsBefore(p, me) : p.ownedCount >= me.ownedCount)).length;
        if (!all.whole && ahead === all.others.length) return null;
        return tier(ahead + 1) > 0 ? ahead + 1 : null;
    }

    // The board with the visitor's own row at `count` items, moved to where
    // that puts it. The leaderboard's answer can be a minute or two behind a
    // collection that has just changed; the visitor's own row shouldn't be.
    function placeOwn(profiles, name, count) {
        const lower = name.toLowerCase();
        const index = profiles.findIndex(p => p.displayName.toLowerCase() === lower);
        if (index === -1 || Number(profiles[index].ownedCount) === count) return profiles;
        const rest = profiles.filter((_, i) => i !== index);
        const me = entry(name, count);
        let at = rest.findIndex(p => sortsBefore(me, entry(p.displayName, p.ownedCount)));
        if (at === -1) at = rest.length;
        return [...rest.slice(0, at), { ...profiles[index], ownedCount: count }, ...rest.slice(at)];
    }

    // ---- What this browser remembers ----

    const place = value => (Number.isInteger(value) && value > 0 ? value : null);

    function readSaved(name) {
        const lower = name.toLowerCase();
        try {
            const saved = JSON.parse(A.store.get(RANK_KEY));
            if (saved && saved.name === lower) return { name: lower, best: place(saved.best), seen: place(saved.seen) };
        } catch { /* nothing saved, or not ours */ }
        return { name: lower, best: null, seen: null };
    }

    function save(saved) {
        A.store.set(RANK_KEY, JSON.stringify(saved));
    }

    // Signing out, or deleting the profile
    function forget() {
        A.store.remove(RANK_KEY);
        visit = null;
    }

    // ---- Saying so ----

    // A set completed with the same tick has the middle of the screen first
    function celebrate(c) {
        const el = document.getElementById('acdb-celebration');
        if (el && el.classList.contains('visible')) {
            setTimeout(() => celebrate(c), 1000);
            return;
        }
        if (c.rank === 1) A.launchConfetti('rank');
        A.showCelebration(MILESTONES[tier(c.rank)], { rank: c.rank, note: milestoneNote(c) });
    }

    // Says a climb from `from` items to `to`, and returns whether there was
    // one. A milestone is celebrated once: the best place reached is kept, so
    // taking an item off and putting it back, or winning a place back, gets
    // the toast. The first climb seen in this browser starts from where the
    // visitor already stood, which is no news.
    function announce(board, name, from, to) {
        const c = climb(board, name, from, to);
        if (!c) return false;
        const saved = readSaved(name);
        const best = saved.best !== null ? saved.best : c.before;
        const milestone = tier(c.rank) > tier(best);
        saved.best = best === null ? c.rank : Math.min(best, c.rank);
        save(saved);
        if (milestone) celebrate(c);
        else A.showToast(climbText(c), 'success', CLIMB_TOAST_MS);
        return true;
    }

    // ---- A profile that follows the collection (signed in) ----

    let run = null;           // { from }: the owned count before a run of changes
    let settleTimer = null;

    // An item became owned (1) or stopped being owned (-1)
    function ownedChanged(delta) {
        if (!A.hasLinkedProfile()) return;
        if (!run) run = { from: A.getOwnedItemIds().length - delta };
        clearTimeout(settleTimer);
        settleTimer = setTimeout(settle, SETTLE_MS);
    }

    async function settle() {
        const from = run.from;
        run = null;
        const to = A.getOwnedItemIds().length;
        const name = A.getShareName();
        if (!name || !A.hasLinkedProfile() || to <= from) return;
        try {
            announce(await A.fetchLeaderboard(), name, from, to);
        } catch { /* an extra: when the board can't be read, nothing is said */ }
    }

    // ---- A profile updated by hand (published without signing in) ----

    // `board` is the leaderboard as it stood before the update. Returns
    // whether a climb was said.
    function published(board, name, to) {
        const lower = name.toLowerCase();
        const mine = board.profiles.find(p => p.displayName.toLowerCase() === lower);
        // On a board that is everyone, a profile it doesn't list has only just
        // been published: it has no place to have climbed from
        if (!mine && field(board, name).whole) return false;
        return announce(board, name, mine ? Number(mine.ownedCount) : 0, to);
    }

    // ---- The visitor's row on the leaderboard ----

    // The place the board last showed the visitor at: `since` when this page
    // load first drew the board, `shown` the last time it drew it
    let visit = null;

    // The board is showing the visitor at `rank`. Returns how many places up
    // that is since their last visit (for the row's note, which stays for
    // this page load) and since the board was last drawn (for the slide,
    // which then happens once). A lower place returns nothing. A first look
    // ever starts from the place it shows.
    function seenOnBoard(name, rank) {
        const saved = readSaved(name);
        if (!visit || visit.name !== saved.name) {
            const since = saved.seen !== null ? saved.seen : rank;
            visit = { name: saved.name, since, shown: since };
        }
        const up = rank < visit.since ? visit.since - rank : 0;
        const slide = rank < visit.shown ? visit.shown - rank : 0;
        visit.shown = rank;
        if (saved.seen !== rank) {
            saved.seen = rank;
            save(saved);
        }
        return { up, slide };
    }

    // Expose on namespace
    A.rank = { ownedChanged, published, placeOwn, wouldPlace, seenOnBoard, forget };
    // For tools/test-rank.mjs
    A.rankInternals = { climb, climbText, tier, milestoneNote, placeOwn, wouldPlace };

})();
