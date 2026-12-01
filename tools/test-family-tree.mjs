// Tests for the family trees on character pages (js/family-tree.js): that
// every relation word has a drawing rule, that everyone in a character's
// Family row is in their tree, and that the layout puts nobody on top of
// anybody else, runs no line through anybody and fits the page at every
// width the site is checked at.
//
//   node tools/test-family-tree.mjs
//
// Loads the real characters (js/characters.js) and js/family-tree.js into a
// sandbox with a stub window, and lays every tree out without a browser
// (every name is given the same height). What a tree should hold is worked
// out from the data, so adding characters doesn't break the tests. Prints
// "N passed" and exits non-zero on failure.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const read = path => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
const TREE_JS = read('../js/family-tree.js');

// The module with a list of characters: the real one, or a made-up family
function load(characters) {
    const sandbox = { console };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    if (characters) sandbox.CHARACTERS = characters;
    else vm.runInContext(read('../js/characters.js') + '\nwindow.CHARACTERS = CHARACTERS;', sandbox, { filename: 'characters.js' });
    vm.runInContext(TREE_JS, sandbox, { filename: 'family-tree.js' });
    return { people: sandbox.CHARACTERS, T: sandbox.ACDB.familyTree };
}

let passed = 0;
let failed = 0;
function check(condition, label, detail) {
    if (condition) passed++;
    else {
        failed++;
        console.log('FAIL:', label, detail === undefined ? '' : JSON.stringify(detail));
    }
}

const { people: PEOPLE, T } = load();
const byName = name => PEOPLE.find(c => c.name === name);
const real = model => model.people.filter(p => !p.virtual);
const standIns = model => model.people.filter(p => p.virtual);

// The room a tree has at the widths the site is checked at (1600, 1200,
// 1000, 390 and 360 px): the page's width less its padding and the panel's
const ROOMS = [1486, 1086, 886, 340, 310];
const HEIGHT = 150;   // every person, for a layout without a browser

function layOut(model, room, tree = T) {
    const chosen = tree.plan(model, room);
    return { chosen, done: tree.finish(model, chosen, () => HEIGHT) };
}

// The straight pieces of a line ("M10,20V40H80"): [x1, y1, x2, y2]
function pieces(d) {
    const out = [];
    let x = 0, y = 0;
    for (const [, cmd, a, b] of d.matchAll(/([MHV])(-?[\d.]+)(?:,(-?[\d.]+))?/g)) {
        const from = [x, y];
        if (cmd === 'M') { x = Number(a); y = Number(b); continue; }
        if (cmd === 'H') x = Number(a); else y = Number(a);
        out.push([Math.min(from[0], x), Math.min(from[1], y), Math.max(from[0], x), Math.max(from[1], y)]);
    }
    return out;
}

// The lines that run through somebody: their portrait, or the name under
// it (the full width of their cell). A line may pass beside a portrait.
function linesThroughPeople(model, chosen, done) {
    const { W, PW } = chosen.S;
    const PH = PW * 4 / 3;
    const hit = [];
    for (const p of model.people.filter(person => !person.virtual)) {
        const box = done.at.get(p.id);
        const cx = box.x + W / 2;
        const areas = [[cx - PW / 2, box.y, cx + PW / 2, box.y + PH], [box.x, box.y + PH, box.x + W, box.y + box.h]];
        for (const l of done.lines) for (const [x1, y1, x2, y2] of pieces(l.d)) {
            if (areas.some(([ax1, ay1, ax2, ay2]) => x1 < ax2 - 1 && x2 > ax1 + 1 && y1 < ay2 - 1 && y2 > ay1 + 1)) hit.push(`${p.c.name}: ${l.d}`);
        }
    }
    return hit;
}

// ---- Every relation word has a rule ----
const listed = new Set(read('./validate-catalog.py').match(/FAMILY_RELATIONS = \{(.*?)\n\}/s)[1].match(/"[^"]+"/g).map(w => w.slice(1, -1)));
check(listed.size > 30, 'FAMILY_RELATIONS was read from the validator', listed.size);
for (const word of listed) check(T.RELATIONS.has(word), `the tree has a rule for "${word}"`);
for (const word of T.RELATIONS) check(listed.has(word), `"${word}" is a word the validator allows`);
for (const c of PEOPLE) for (const f of c.family || []) check(T.RELATIONS.has(f.relation), `${c.name}: "${f.relation}" has a rule`);

// ---- Every tree ----
let trees = 0;
for (const c of PEOPLE) {
    let model;
    try {
        model = T.view(c);
    } catch (error) {
        check(false, `${c.name}: the tree builds`, String(error));
        continue;
    }
    if (!c.family) check(model === null, `${c.name}: no family, no tree`);
    if (!model) continue;
    trees++;
    const ids = new Set(real(model).map(p => p.id));
    check(ids.size >= 3, `${c.name}: a tree holds three people or more`, ids.size);
    check(ids.has(c.id), `${c.name}: is in their own tree`);
    // Everyone in the Family row is in the drawing
    const missing = c.family.filter(f => !ids.has(f.id)).map(f => `${PEOPLE.find(p => p.id === f.id).name} (${f.relation})`);
    check(missing.length === 0, `${c.name}: everyone in the Family row is in the tree`, missing);

    for (const room of ROOMS) {
        let laid;
        try {
            laid = layOut(model, room);
        } catch (error) {
            check(false, `${c.name} at ${room}px: the tree lays out`, String(error));
            continue;
        }
        const { chosen, done } = laid;
        const W = chosen.S.W;
        const boxes = model.people.map(p => done.at.get(p.id));
        check(boxes.every(Boolean), `${c.name} at ${room}px: everyone has a place`);
        check(done.width <= room, `${c.name} at ${room}px: fits the page`, { width: done.width, mode: chosen.mode });
        check(boxes.every(b => b.x >= 0 && b.x + W <= done.width + 0.5 && b.y >= 0 && b.y + b.h <= done.height + 0.5),
            `${c.name} at ${room}px: everyone is inside the drawing`);
        const clash = [];
        boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => {
            if (a.x < b.x + W && b.x < a.x + W && a.y < b.y + b.h && b.y < a.y + a.h) clash.push([a.person.id, b.person.id]);
        }));
        check(clash.length === 0, `${c.name} at ${room}px: nobody stands on anybody else`, clash);
        check(done.lines.length > 0 && done.lines.every(l => !/NaN|undefined|Infinity/.test(l.d)), `${c.name} at ${room}px: the lines are drawn`);
        check(done.rings.length === standIns(model).length, `${c.name} at ${room}px: a ring for each stand-in`);
        check(linesThroughPeople(model, chosen, done).length === 0, `${c.name} at ${room}px: no line runs through anybody`, linesThroughPeople(model, chosen, done).slice(0, 3));
    }
}
check(trees > 0, 'some characters have a tree', trees);

// ---- The shapes the real data has ----
const desmond = T.view(byName('Desmond Miles'));
const names = model => real(model).map(p => p.c.name);
check(['Altaïr Ibn-La\'Ahad', 'Ezio Auditore da Firenze', 'Edward Kenway', 'William Miles'].every(n => names(desmond).includes(n)),
    "Desmond's tree holds his ancestors and his father", names(desmond));
check(desmond.nets.some(n => n.kind === 'near') && desmond.nets.some(n => n.kind === 'far'),
    "Desmond's tree has long lines and his father's plain one");
// A link another path already says is not drawn twice: Altaïr's goes through Sef
const far = desmond.nets.filter(n => n.kind === 'far').flatMap(n => n.sources);
check(!far.includes(byName("Altaïr Ibn-La'Ahad").id) && !far.includes(byName('Edward Kenway').id),
    "Desmond's long lines start from the last of each line", far);
check(layOut(desmond, 1486).chosen.mode === 'side' && layOut(desmond, 310).chosen.mode === 'stacked',
    "Desmond's tree is side by side on a wide page and stacked on a phone");

// Seen from an ancestor: his household and his descendants, not their other ancestors
const edward = T.view(byName('Edward Kenway'));
check(names(edward).includes('Desmond Miles') && !names(edward).includes('Ezio Auditore da Firenze'),
    "Edward Kenway's tree has Desmond but not Desmond's other ancestors", names(edward));
check(layOut(edward, 1486).chosen.routes.get(byName('Edward Kenway').id) !== 'down',
    "Edward Kenway's long line leaves sideways: his family stands under him");

check(standIns(T.view(byName('Lydia Frye'))).length === 1, 'Lydia Frye: a stand-in for the generation between her and Jacob');
check(standIns(T.view(byName('Aquilus'))).length === 2, 'Aquilus and Accipiter: a stand-in parent for each cousin');
check(T.view(byName('Juno')) === null, 'a pair gets no tree');
check(names(T.view(byName('Kassandra'))).includes('Nikolaos'), "Kassandra's stepfather is in her tree, beside her mother");

// Two wives: Edward Kenway stands between Caroline and Tessa, his
// daughter Jennifer under Caroline and him, his son Haytham under him and
// Tessa (three in a row, like Pythagoras, Myrrine and Nikolaos)
const haytham = T.view(byName('Haytham Kenway'));
for (const room of ROOMS) {
    const lays = layOut(haytham, room).chosen.lays;
    const links = lays.flatMap(lay => lay.links).filter(l => l.type === 'children');
    const from = name => links.find(l => l.kids.some(k => k.id === byName(name).id));
    const ids = names => names.map(name => byName(name).id).sort().join();
    check(from('Haytham Kenway').parents.sort().join() === ids(['Edward Kenway', 'Tessa Kenway']),
        `Haytham's tree at ${room}px: he hangs from Edward and Tessa`, from('Haytham Kenway'));
    check(from('Jennifer Scott').parents.sort().join() === ids(['Edward Kenway', 'Caroline Scott']),
        `Haytham's tree at ${room}px: Jennifer hangs from Edward and Caroline`, from('Jennifer Scott'));
    const row = lays.flatMap(lay => lay.nodes).filter(n => ['Caroline Scott', 'Edward Kenway', 'Tessa Kenway'].includes(n.person.c.name)).sort((a, b) => a.x - b.x);
    check(row.length === 3 && row[1].person.c.name === 'Edward Kenway',
        `Haytham's tree at ${room}px: Edward stands between his two wives`, row.map(n => n.person.c.name));
}

// An outer one of three alone: Stentor hangs from Nikolaos only (adopted,
// dotted), not from Nikolaos and Myrrine like his brother Alexios
const stentor = T.view(byName('Stentor'));
for (const room of ROOMS) {
    const links = layOut(stentor, room).chosen.lays.flatMap(lay => lay.links).filter(l => l.type === 'children');
    const from = name => links.find(l => l.kids.some(k => k.id === byName(name).id));
    check(from('Stentor').parents.join() === String(byName('Nikolaos').id) && from('Stentor').kids[0].adopted,
        `Stentor's tree at ${room}px: he hangs from Nikolaos alone, dotted`, from('Stentor'));
    check(from('Alexios').parents.length === 2, `Stentor's tree at ${room}px: Alexios hangs from Myrrine and Nikolaos`, from('Alexios'));
}

// A couple who both have parents here: Evie Frye and Henry Green hang from
// her father, and his parents stand in Ethan's row, over Henry
const evie = T.view(byName('Evie Frye'));
for (const room of ROOMS) {
    const { chosen, done } = layOut(evie, room);
    const links = chosen.lays.flatMap(lay => lay.links).filter(l => l.type === 'children');
    const id = name => byName(name).id;
    const henrys = links.find(l => l.kids.some(k => k.id === id('Henry Green')));
    check(henrys && henrys.parents.slice().sort().join() === [id('Arbaaz Mir'), id('Pyara Kaur')].sort().join(),
        `Evie's tree at ${room}px: Henry hangs from Arbaaz and Pyara`, henrys);
    check(done.at.get(id('Arbaaz Mir')).y === done.at.get(id('Ethan Frye')).y,
        `Evie's tree at ${room}px: Henry's parents stand in Ethan's row`);
}

// A mother between her husband and the father of her daughter: Kassandra
// hangs from Pythagoras and Myrrine, her half-brother Alexios from Myrrine
// and Nikolaos, and Leonidas stands over Myrrine
const kassandra = T.view(byName('Kassandra'));
check(names(kassandra).includes('Aya'), "Kassandra's tree reaches Aya, her descendant", names(kassandra));
for (const room of ROOMS) {
    const { chosen, done } = layOut(kassandra, room);
    const links = chosen.lays.flatMap(lay => lay.links).filter(l => l.type === 'children');
    const id = name => byName(name).id;
    const from = name => links.find(l => l.kids.some(k => k.id === id(name)));
    const ids = list => list.map(id).sort().join();
    check(from('Kassandra') && from('Kassandra').parents.slice().sort().join() === ids(['Pythagoras', 'Myrrine']),
        `Kassandra's tree at ${room}px: she hangs from Pythagoras and Myrrine`, from('Kassandra'));
    check(from('Alexios') && from('Alexios').parents.slice().sort().join() === ids(['Myrrine', 'Nikolaos']),
        `Kassandra's tree at ${room}px: Alexios hangs from Myrrine and Nikolaos`, from('Alexios'));
    const y = name => done.at.get(id(name)).y;
    check(y('Pythagoras') === y('Myrrine') && y('Nikolaos') === y('Myrrine') && y('Kassandra') === y('Alexios') && y('Kassandra') > y('Myrrine') && y('Myrrine') > y('Leonidas'),
        `Kassandra's tree at ${room}px: three generations, each in its own row`);
}
// A child with birth parents and an adoptive father: Eivor hangs from
// Varin and Rosta; Styrbjorn's family is a group of its own beside them,
// a generation level, with a dotted line from Styrbjorn to Eivor; her
// cousin Bárid hangs from a ring beside Rosta, his aunt
const eivor = T.view(byName('Eivor Varinsdottir'));
check(eivor.nets.some(n => n.kind === 'adopted' && n.sources[0] === byName('Styrbjorn').id && n.targets[0] === byName('Eivor Varinsdottir').id),
    "Eivor's tree: Styrbjorn's adoption is a dotted line between two groups");
for (const room of ROOMS) {
    const { chosen, done } = layOut(eivor, room);
    const links = chosen.lays.flatMap(lay => lay.links).filter(l => l.type === 'children');
    const id = name => byName(name).id;
    const from = name => links.find(l => l.kids.some(k => k.id === id(name)));
    check(from('Eivor Varinsdottir') && from('Eivor Varinsdottir').parents.slice().sort().join() === [id('Varin'), id('Rosta')].sort().join(),
        `Eivor's tree at ${room}px: she hangs from Varin and Rosta`, from('Eivor Varinsdottir'));
    check(done.lines.some(l => l.cls === 'is-adopted'), `Eivor's tree at ${room}px: a dotted line for Styrbjorn`);
    const y = name => done.at.get(id(name)).y;
    if (chosen.mode === 'side') {
        check(y('Styrbjorn') === y('Varin') && y('Sigurd Styrbjornsson') === y('Eivor Varinsdottir'),
            `Eivor's tree at ${room}px: Styrbjorn stands level with Varin, Sigurd with Eivor`);
        check(done.at.get(id('Sigurd Styrbjornsson')).x < done.at.get(id('Eivor Varinsdottir')).x && done.at.get(id('Randvi')).x < done.at.get(id('Sigurd Styrbjornsson')).x,
            `Eivor's tree at ${room}px: Sigurd stands nearest Eivor, Randvi on the outside`);
    } else check(y('Styrbjorn') < y('Varin'), `Eivor's tree at ${room}px: stacked, Styrbjorn's family above Eivor's`);
    const bárid = from('Bárid mac Ímair');
    check(bárid && bárid.parents.length === 1 && String(bárid.parents[0]).startsWith('gap'), `Eivor's tree at ${room}px: Bárid hangs from a ring`, bárid);
}
check(names(T.view(byName('Sigurd Styrbjornsson'))).includes('Varin'), "Sigurd's tree holds Eivor's birth family too");

check(names(T.view(byName('Ezio Auditore da Firenze'))).includes('Clay Kaczmarek'), "Ezio's tree reaches Clay Kaczmarek, his descendant");
check(['Kassandra', 'Darius'].every(n => names(T.view(byName('Aya'))).includes(n)), "Aya's tree holds Kassandra and Darius, her ancestors");

// ---- Words the real data doesn't use yet, on a made-up family ----
const made = load([
    { id: 1, name: 'Elder', year: 1500, family: [{ id: 4, relation: 'great-grandson' }] },
    { id: 4, name: 'Kid', year: 1600, family: [{ id: 1, relation: 'great-grandfather' }, { id: 5, relation: 'half-brother' }, { id: 6, relation: 'aunt' }, { id: 7, relation: 'mother' }] },
    { id: 5, name: 'Half', year: 1600, family: [{ id: 4, relation: 'half-brother' }] },
    { id: 6, name: 'Aunt', year: 1570, family: [{ id: 4, relation: 'nephew' }, { id: 7, relation: 'sister' }] },
    { id: 7, name: 'Mother', year: 1570, family: [{ id: 4, relation: 'son' }, { id: 6, relation: 'sister' }] }
]);
const kid = made.T.view(made.people[1]);
check(real(kid).length === 5, 'made-up family: everyone is in the tree', real(kid).map(p => p.c.name));
check(standIns(kid).length === 2, 'made-up family: two stand-ins between a great-grandfather and his great-grandson');
const laid = made.T.finish(kid, made.T.plan(kid, 1486), () => HEIGHT);
check(laid.at.get(4).y === laid.at.get(5).y, 'made-up family: a half-brother with no parent listed stands beside his brother');
check(laid.at.get(6).y === laid.at.get(7).y && laid.at.get(7).y < laid.at.get(4).y, 'made-up family: an aunt stands beside the mother, a row up');

// An ancestor in the middle of a row, with a wife and children under
// them: the long line leaves under the row, not through the brother
const crowded = load([
    { id: 1, name: 'Brother', year: 1500, born: '1456', family: [{ id: 2, relation: 'brother' }, { id: 4, relation: 'sister' }] },
    { id: 2, name: 'Middle', year: 1500, born: '1459', family: [{ id: 1, relation: 'brother' }, { id: 4, relation: 'sister' }, { id: 3, relation: 'wife' }, { id: 5, relation: 'daughter' }, { id: 6, relation: 'descendant' }] },
    { id: 3, name: 'Wife', year: 1510, family: [{ id: 2, relation: 'husband' }, { id: 5, relation: 'daughter' }] },
    { id: 4, name: 'Sister', year: 1500, born: '1461', family: [{ id: 1, relation: 'brother' }, { id: 2, relation: 'brother' }] },
    { id: 5, name: 'Daughter', year: 1520, family: [{ id: 2, relation: 'father' }, { id: 3, relation: 'mother' }] },
    { id: 6, name: 'Heir', year: 2012, family: [{ id: 2, relation: 'ancestor' }] }
]);
const middle = crowded.T.view(crowded.people[1]);
for (const room of [1486, 310]) {
    const { chosen, done } = layOut(middle, room, crowded.T);
    check(linesThroughPeople(middle, chosen, done).length === 0, `made-up family at ${room}px: the long line runs through nobody`, linesThroughPeople(middle, chosen, done));
}
check(layOut(middle, 1486, crowded.T).chosen.routes.get(2) === 'under-left', 'made-up family: the long line leaves under the row, away from the wife', layOut(middle, 1486, crowded.T).chosen.routes.get(2));

console.log(`${passed} passed${failed ? `, ${failed} FAILED` : ''} (${trees} characters have a tree)`);
process.exit(failed ? 1 : 0);
