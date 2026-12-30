// Tests for the leaderboard climbs in js/rank.js: the place a collector
// holds, what owning more does to it, and what the site says about it.
//
//   node tools/test-rank.mjs
//
// Loads js/rank.js into a sandbox with a stub window and exercises
// ACDB.rankInternals. Prints "N passed" and exits non-zero on failure.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const source = readFileSync(fileURLToPath(new URL('../js/rank.js', import.meta.url)), 'utf8');
const sandbox = { console };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(source, sandbox);
const R = sandbox.ACDB.rankInternals;

let passed = 0;
let failed = 0;
function check(condition, label, detail) {
    if (condition) passed++;
    else {
        failed++;
        console.log('FAIL:', label, detail === undefined ? '' : JSON.stringify(detail));
    }
}

// A board in the Worker's order (most items first, a tie by name), and
// whether it is every collector there is
const profile = (displayName, ownedCount) => ({ displayName, ownedCount, lastUpdated: '2026-12-01T00:00:00.000Z' });
const board = (profiles, total = profiles.length) => ({ profiles, total });
const SMALL = board([
    profile('Altair', 400), profile('Bayek', 300), profile('Connor', 200),
    profile('Desmond', 100), profile('Ezio_A', 50), profile('Me_Myself', 40)
]);

// ---- climb ----
{
    const c = R.climb(SMALL, 'Me_Myself', 40, 51);
    check(c && c.rank === 5 && c.before === 6 && c.places === 1 && c.passed === 'Ezio_A', 'one more than the next collector passes them', c);
    check(R.climbText(c) === "You passed Ezio_A. You're #5 on the Leaderboard!", 'a pass names the collector', R.climbText(c));
}
{
    const c = R.climb(SMALL, 'Me_Myself', 40, 250);
    check(c && c.rank === 3 && c.places === 3 && c.passed === null, 'several places name nobody', c);
    check(R.climbText(c) === 'You climbed 3 places to #3 on the Leaderboard!', 'several places are counted', R.climbText(c));
}
check(R.climb(SMALL, 'Me_Myself', 40, 45) === null, 'more items but the same place is no climb');
check(R.climb(SMALL, 'Me_Myself', 40, 40) === null, 'no change is no climb');
check(R.climb(SMALL, 'Me_Myself', 60, 40) === null, 'fewer items is never a climb');
check(R.climb(SMALL, 'me_myself', 40, 51).rank === 5, "the name's case doesn't matter");
{
    // A tie goes to the name that sorts first, as on the board: "me_myself"
    // comes after "ezio_a", so tying Ezio_A changes nothing
    check(R.climb(SMALL, 'Me_Myself', 40, 50) === null, 'a tie behind the other name is no climb');
    // ... and "aaa_first" comes before it, so tying is a place up, with no
    // one named as passed
    const tied = board([profile('Ezio_A', 50), profile('Aaa_First', 40)]);
    const c = R.climb(tied, 'Aaa_First', 40, 50);
    check(c && c.rank === 1 && c.passed === null, 'a tie won by the name is a climb that names nobody', c);
    check(R.climbText(c) === 'You climbed to #1 on the Leaderboard!', 'a tie is a plain climb', R.climbText(c));
}
{
    // The answer may already hold the new count, or still the old: the
    // visitor's own row is left out either way
    const stale = board([profile('Altair', 400), profile('Me_Myself', 51), profile('Ezio_A', 50)]);
    const c = R.climb(stale, 'Me_Myself', 40, 51);
    check(c && c.rank === 2 && c.before === 3, "the visitor's own row on the board is ignored", c);
}

// ---- A full board: the top 100 of more ----
{
    const hundred = Array.from({ length: 100 }, (_, i) => profile(`Collector_${String(i).padStart(3, '0')}`, 1000 - i * 5));
    const full = board(hundred, 250);   // the 100th has 505 items
    check(R.climb(full, 'Outsider', 100, 200) === null, 'below the board before and after: nothing can be told');
    const onto = R.climb(full, 'Outsider', 100, 601);
    check(onto && onto.rank === 81 && onto.before === null && onto.places === null && onto.passed === null,
        'climbing onto the board has a place but no count of places', onto);
    check(R.climbText(onto) === 'You climbed to #81 on the Leaderboard!', 'climbing onto the board is a plain climb', R.climbText(onto));
    const within = R.climb(full, 'Collector_050', 750, 756);
    check(within && within.rank === 50 && within.before === 51 && within.passed === 'Collector_049', 'a climb inside a full board', within);
    // A Worker that sends no total: a full board is not known to be everyone
    check(R.climb({ profiles: hundred, total: null }, 'Outsider', 100, 200) === null, 'no total on a full board: nothing can be told');
}

// ---- Milestones ----
check([1, 2, 3, 4, 10, 11, 100, null].map(R.tier).join() === '3,2,2,1,1,0,0,0', 'tiers: first, the podium, the top 10', [1, 2, 3, 4, 10, 11, 100, null].map(R.tier));
{
    const first = R.climb(SMALL, 'Me_Myself', 40, 401);
    check(R.milestoneNote(first) === "You're #1!", 'first place after several places', R.milestoneNote(first));
    const second = board([profile('Altair', 400), profile('Me_Myself', 390)]);
    check(R.milestoneNote(R.climb(second, 'Me_Myself', 390, 401)) === "You passed Altair. You're #1!", 'first place names the one passed');
    const podium = R.climb(SMALL, 'Me_Myself', 40, 250);
    check(R.milestoneNote(podium) === R.climbText(podium), "any other milestone's line is the toast's");
}

// ---- placeOwn ----
{
    const names = list => list.map(p => `${p.displayName}:${p.ownedCount}`).join(' ');
    check(R.placeOwn(SMALL.profiles, 'Me_Myself', 40) === SMALL.profiles, 'the same count leaves the board alone');
    check(R.placeOwn(SMALL.profiles, 'Nobody', 500) === SMALL.profiles, "a collector who isn't on the board isn't added");
    const up = R.placeOwn(SMALL.profiles, 'me_myself', 250);
    check(names(up) === 'Altair:400 Bayek:300 Me_Myself:250 Connor:200 Desmond:100 Ezio_A:50', 'a higher count moves the row up', names(up));
    check(up[2].lastUpdated === SMALL.profiles[5].lastUpdated && SMALL.profiles[5].ownedCount === 40, 'the row keeps its other fields, and the answer is not changed');
    const down = R.placeOwn(SMALL.profiles, 'Bayek', 10);
    check(names(down) === 'Altair:400 Connor:200 Desmond:100 Ezio_A:50 Me_Myself:40 Bayek:10', 'a lower count moves the row down', names(down));
    const tie = R.placeOwn(SMALL.profiles, 'Me_Myself', 50);
    check(names(tie).endsWith('Ezio_A:50 Me_Myself:50'), 'a tie keeps the order of the names', names(tie));
}

// ---- wouldPlace: the invitation to publish ----
{
    check(R.wouldPlace(SMALL, 250) === 3, 'a collector not on the board takes the place their count gives');
    check(R.wouldPlace(SMALL, 500) === 1, 'more than everyone is first place');
    check(R.wouldPlace(SMALL, 1) === 7, 'fewer than everyone is the place after the last');
    check(R.wouldPlace(SMALL, 0) === null && R.wouldPlace(SMALL, -1) === null, 'nothing owned has no place');
    // Before a name is chosen a tie counts against the collector...
    check(R.wouldPlace(SMALL, 100) === 5, 'a tie without a name is the place behind it');
    // ... and with one it is the board's order: most items, then the name
    check(R.wouldPlace(SMALL, 100, 'Aaa_First') === 4, 'a tie won by the name');
    check(R.wouldPlace(SMALL, 100, 'Zzz_Last') === 5, 'a tie lost by the name');
    check(R.wouldPlace(SMALL, 250, 'ANYONE') === 3, "without a tie the name doesn't matter");
    // A name already on the board is left out, as its own row is in a climb
    check(R.wouldPlace(SMALL, 250, 'connor') === 3, "a name on the board doesn't count against itself");

    // Only a place in the top 10 is an invitation
    const twelve = board(Array.from({ length: 12 }, (_, i) => profile(`Collector_${String(i).padStart(2, '0')}`, 120 - i * 10)));
    check(R.wouldPlace(twelve, 35) === 10, 'tenth place is said');     // nine have more
    check(R.wouldPlace(twelve, 25) === null, 'eleventh place is not said');
    check(R.wouldPlace(twelve, 1) === null, 'last place is not said');

    // A full board that isn't everyone: below it, the place can't be told
    const hundred = Array.from({ length: 100 }, (_, i) => profile(`Collector_${String(i).padStart(3, '0')}`, 1000 - i * 5));
    check(R.wouldPlace(board(hundred, 250), 100) === null, 'below a full board nothing can be told');
    check(R.wouldPlace(board(hundred, 250), 972) === 7, 'a place inside a full board');
    check(R.wouldPlace({ profiles: hundred, total: null }, 100) === null, 'no total on a full board: nothing can be told');
    check(R.wouldPlace(board([]), 5) === 1, 'an empty board: first place');
}

console.log(`${passed} passed${failed ? `, ${failed} failed` : ''}`);
process.exit(failed ? 1 : 0);
