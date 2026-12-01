/* ============================================
   ACDb - Family tree
   ============================================

   The "Family tree" section of a character's page (js/characters-view.js):
   a drawing of the "family" links in js/characters.js, as seen from that
   character: their own household, everyone they descend from and everyone
   descending from them. Nothing is placed by hand: the relation words are
   turned into people, couples and children, laid out, and joined with lines.

   Only a character whose view holds three or more people gets one; the
   Family row in the header card serves everyone else, and is the text
   version of every tree.

   The section folds under its heading, like an era in Reading Order. It
   starts open, except a tree much taller than the window (a big family
   stacked on a phone), which starts closed. Once the visitor opens or
   closes one, every character's tree follows that for the rest of the
   visit; nothing is stored.

   What the lines mean:
     solid    parent and child (and a couple, side by side)
     dotted   adopted
     dashed   "many generations between": an "ancestor" link
     a ring   someone with no page on ACDb (the generation between a
              grandparent and a grandchild; the parents of two cousins)
     a bar    over brothers and sisters whose parents aren't on ACDb

   A new relation word in FAMILY_RELATIONS (tools/validate-catalog.py)
   needs a rule here: tools/test-family-tree.mjs fails until it has one,
   and checks that everyone in a character's Family row is in their tree.
   The sizes below are in px because the lines are worked out from them;
   everything else about the look is in css/style.css ("Family tree"). */

(function () {
    'use strict';

    window.ACDB = window.ACDB || {};
    const A = window.ACDB;

    // ---- What each relation word means for the drawing ----
    // A relative's word, on the entry of the character it is said about
    const PARENT = { 'father': 'blood', 'mother': 'blood', 'adoptive father': 'adopted', 'adoptive mother': 'adopted' };
    const SPOUSE = new Set(['wife', 'husband']);
    // A half-brother hangs from the bar like a brother: the parent they
    // don't share isn't drawn
    const SIBLING = new Set(['brother', 'sister', 'twin brother', 'twin sister', 'half-brother', 'half-sister', 'foster brother', 'foster sister']);
    // How many generations up, with a stand-in for each one between
    const FOREBEAR = { 'grandfather': 2, 'grandmother': 2, 'great-grandfather': 3, 'great-grandmother': 3 };
    const COUSIN = 'cousin';
    const ANCESTOR = 'ancestor';
    // Drawn from the other entry's word (a son's "father")
    const OTHER_SIDE = ['son', 'daughter', 'adopted son', 'adopted daughter', 'grandson', 'granddaughter',
        'great-grandson', 'great-granddaughter', 'descendant'];
    // Nothing of their own: the lines through the people between already
    // say it (an uncle is a parent's brother, a stepfather a mother's husband)
    const SAID_BY_OTHERS = ['uncle', 'aunt', 'nephew', 'niece', 'great-uncle', 'great-aunt', 'great-nephew', 'great-niece',
        'stepfather', 'stepmother', 'stepson', 'stepdaughter'];
    const RELATIONS = new Set([...Object.keys(PARENT), ...SPOUSE, ...SIBLING, ...Object.keys(FOREBEAR),
        COUSIN, ANCESTOR, ...OTHER_SIDE, ...SAID_BY_OTHERS]);

    // ---- Sizes (px) ----
    // Node sizes, biggest first: the cell width, the portrait width (3:4),
    // the gap between neighbours, the gap between two family groups
    const SIZES = [
        { W: 112, PW: 72, G: 12, BG: 40, small: false },
        { W: 96, PW: 63, G: 8, BG: 32, small: false },
        { W: 80, PW: 54, G: 8, BG: 24, small: true },
        { W: 72, PW: 48, G: 6, BG: 24, small: true },
        { W: 68, PW: 48, G: 4, BG: 24, small: true },
        // A phone, and five of one family in a row (the Auditore children)
        { W: 55, PW: 42, G: 4, BG: 24, small: true }
    ];
    const WIDE_SIZES = 3;     // the sizes tried side by side; smaller than that, the groups stack
    const MIN_PEOPLE = 3;     // fewer, and the Family row says it all
    const ROW_GAP = 36;       // between two generations
    const STACK_GAP = 40;     // between two family groups stacked (phones)
    const LANE = 12;          // how far outside its group a long line runs down
    const RING = 8;           // the stand-in for someone with no page
    const BAR = 14;           // room above a row for the bar that joins brothers and sisters
    const ARRIVE = 8;         // a long line meets a descendant this far left of their parents' line
    const HIGHER = 8;         // a line from one of a couple alone runs this far above the couple's
    const RAIL = 6;           // stacked: between two rails down the left edge
    const UNDER = 8;          // a long line that leaves under its ancestor's row runs this far below it,
                              // above the line to that row's children (half a ROW_GAP down)
    const TALL = 1.5;         // a tree more than this many windows tall starts closed

    const EMBLEM = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M50 5 L30 55 L5 95 L25 95 L50 55 L75 95 L95 95 L70 55 Z" fill="currentColor"/></svg>';

    const byId = new Map(CHARACTERS.map(c => [c.id, c]));
    const mean = values => values.reduce((sum, v) => sum + v, 0) / values.length;

    // "c. 1160" -> 1160, "458 BCE" -> -458, nothing -> null
    function bornYear(character) {
        const m = character && character.born && character.born.match(/(\d+)(\s*BCE)?/);
        return m ? (m[2] ? -Number(m[1]) : Number(m[1])) : null;
    }

    // Everyone joined to this character by any chain of family links
    function familyOf(character) {
        const seen = new Set([character.id]);
        const queue = [character.id];
        while (queue.length) {
            (byId.get(queue.pop()).family || []).forEach(f => {
                if (byId.has(f.id) && !seen.has(f.id)) { seen.add(f.id); queue.push(f.id); }
            });
        }
        return [...seen].sort((a, b) => a - b);
    }

    // ---- From relation words to a structure that can be drawn ----
    // The tree is the one seen from `focus`: their own household, everyone
    // they descend from, everyone descending from them.
    function buildModel(ids, focus) {
        const P = new Map();
        const add = (id, c) => {
            const p = { id, c: c || null, parents: [], partner: null, siblings: [], virtual: !c };
            P.set(id, p);
            return p;
        };
        ids.forEach(id => add(id, byId.get(id)));
        let stand = 0;
        const standIn = () => add('gap' + (++stand));   // someone with no page on ACDb
        const forebears = [], cousins = [], adoptions = [];
        let far = [];
        ids.forEach(id => {
            const p = P.get(id);
            byId.get(id).family.forEach(f => {
                if (!P.has(f.id)) return;
                if (PARENT[f.relation]) p.parents.push({ id: f.id, kind: PARENT[f.relation] });
                else if (SPOUSE.has(f.relation)) p.partner = f.id;
                else if (SIBLING.has(f.relation)) p.siblings.push(f.id);
                else if (FOREBEAR[f.relation]) forebears.push({ child: id, elder: f.id, steps: FOREBEAR[f.relation] });
                else if (f.relation === COUSIN && id < f.id) cousins.push([id, f.id]);
                else if (f.relation === ANCESTOR) far.push({ from: f.id, to: id });
            });
        });

        // A child whose birth parents are here as well as the parent who
        // adopted them (Eivor: Varin and Rosta, and Styrbjorn) hangs from
        // the birth parents. The adoptive family is a group of its own,
        // joined to the child by a dotted line, and the foster brothers and
        // sisters are joined through it, not by a bar
        P.forEach(p => {
            if (!p.parents.some(par => par.kind === 'blood')) return;
            p.parents.filter(par => par.kind === 'adopted').forEach(par => {
                adoptions.push({ from: par.id, to: p.id });
                P.forEach(o => {
                    if (o === p || !o.parents.some(op => op.id === par.id)) return;
                    o.siblings = o.siblings.filter(id => id !== p.id);
                    p.siblings = p.siblings.filter(id => id !== o.id);
                });
            });
            p.parents = p.parents.filter(par => par.kind === 'blood');
        });

        // A grandparent with nobody between (Jacob Frye and Lydia): a
        // stand-in for each missing generation. Not when the people
        // between are here (Edward Kenway, Haytham and Ratonhnhaké:ton)
        const climbs = (id, elder, steps) => (steps === 0 ? id === elder : P.get(id).parents.some(par => climbs(par.id, elder, steps - 1)));
        forebears.forEach(({ child, elder, steps }) => {
            if (climbs(child, elder, steps)) return;
            let lower = P.get(child);
            for (let i = 1; i < steps; i++) {
                const between = standIn();
                lower.parents.push({ id: between.id, kind: 'blood' });
                lower = between;
            }
            lower.parents.push({ id: elder, kind: 'blood' });
        });

        // Cousins (Aquilus and Accipiter): each gets a stand-in parent,
        // and the two stand-ins are brother and sister. A cousin whose
        // parents are here: the one who is the other cousin's aunt or uncle
        // (Rosta, Bárid's aunt, for Eivor)
        const PARENTS_SIBLING = new Set(['nephew', 'niece']);
        cousins.forEach(pair => {
            const [a, b] = pair.map((id, i) => {
                const p = P.get(id);
                const other = pair[1 - i];
                const kin = p.parents.find(par => ((byId.get(par.id) || {}).family || []).some(f => f.id === other && PARENTS_SIBLING.has(f.relation)));
                if (p.parents.length) return P.get((kin || p.parents[0]).id);
                const parent = standIn();
                p.parents.push({ id: parent.id, kind: 'blood' });
                return parent;
            });
            a.siblings.push(b.id);
            b.siblings.push(a.id);
        });

        // Two parents of one child stand side by side, married or not
        // (Haytham Kenway and Kaniehtí:io)
        P.forEach(p => {
            if (p.parents.length !== 2) return;
            const [a, b] = p.parents.map(par => P.get(par.id));
            if (a.partner === null) a.partner = b.id;
            if (b.partner === null) b.partner = a.id;
        });

        // "Ancestor" links, centuries apart. A link another path already
        // says is dropped: Altaïr's to Desmond (through his son Sef),
        // Hiram Stoddard's to Charlotte (through Tom), Jan van der Graff's
        // to André Bolden (through André's father Albert)
        const kidsOf = new Map([...P.keys()].map(id => [id, []]));
        P.forEach(p => p.parents.forEach(par => kidsOf.get(par.id).push(p.id)));
        const reaches = (from, to, skip) => {
            const seen = new Set([from]);
            const stack = [from];
            while (stack.length) {
                const here = stack.pop();
                const next = [...kidsOf.get(here), ...far.filter(l => l !== skip && l.from === here).map(l => l.to)];
                for (const id of next) {
                    if (id === to) return true;
                    if (!seen.has(id)) { seen.add(id); stack.push(id); }
                }
            }
            return false;
        };
        far = far.filter(link => !reaches(link.from, link.to, link));

        // A net is one set of long lines: the ancestors of one descendant
        // (or of several who share exactly the same ancestors)
        let nets = [];
        const targets = [...new Set(far.map(l => l.to))];
        targets.forEach(to => {
            const sources = far.filter(l => l.to === to).map(l => l.from).sort((a, b) => a - b);
            const same = nets.find(n => n.sources.join() === sources.join());
            if (same) same.targets.push(to);
            else nets.push({ kind: 'far', sources, targets: [to] });
        });
        // A descendant stands at the foot; their own parents join the row
        // above with a plain line (William Miles)
        targets.forEach(to => {
            const t = P.get(to);
            if (!t.parents.length) return;
            nets.push({ kind: 'near', sources: t.parents.map(par => par.id), targets: [to] });
            t.parents = [];
        });
        // An adoptive parent's dotted line to a child in another group
        // (Styrbjorn's to Eivor): the two groups stand side by side, a
        // generation level, so it plays no part in which row a group is in
        adoptions.forEach(a => nets.push({ kind: 'adopted', sources: [a.from], targets: [a.to] }));

        // Groups of close family (the long lines run between them)
        const blockOf = new Map();
        let blocks = [];
        const neighbours = p => [...p.parents.map(par => par.id), ...(p.partner !== null ? [p.partner] : []), ...p.siblings];
        const adjacency = new Map([...P.keys()].map(id => [id, new Set()]));
        P.forEach(p => neighbours(p).forEach(id => { adjacency.get(p.id).add(id); adjacency.get(id).add(p.id); }));
        P.forEach(p => {
            if (blockOf.has(p.id)) return;
            const block = { ids: [] };
            const queue = [p.id];
            blockOf.set(p.id, block);
            while (queue.length) {
                const id = queue.pop();
                block.ids.push(id);
                adjacency.get(id).forEach(next => {
                    if (!blockOf.has(next)) { blockOf.set(next, block); queue.push(next); }
                });
            }
            block.ids.sort((a, b) => (typeof a === 'number' ? a : Infinity) - (typeof b === 'number' ? b : Infinity));
            block.year = Math.min(...block.ids.map(id => (P.get(id).c ? P.get(id).c.year : Infinity)));
            blocks.push(block);
        });
        const above = block => nets.filter(n => n.targets.some(id => blockOf.get(id) === block)).flatMap(n => n.sources.map(id => blockOf.get(id)));
        const below = block => nets.filter(n => n.sources.some(id => blockOf.get(id) === block)).flatMap(n => n.targets.map(id => blockOf.get(id)));

        // Seen from the focus: its own group, the groups above it and the groups below it
        const walk = step => {
            const seen = new Set([blockOf.get(focus)]);
            const stack = [...seen];
            while (stack.length) step(stack.pop()).forEach(b => { if (!seen.has(b)) { seen.add(b); stack.push(b); } });
            return seen;
        };
        const keep = new Set([...walk(above), ...walk(below)]);
        const kept = id => keep.has(blockOf.get(id));
        blocks = blocks.filter(b => keep.has(b));
        nets = nets.map(n => ({ kind: n.kind, sources: n.sources.filter(kept), targets: n.targets.filter(kept) }))
            .filter(n => n.sources.length && n.targets.length);

        // Rows of groups: a group sits one row above the highest group it
        // leads to (by blood: an adoptive family stands level with the child's)
        const lower = block => nets.filter(n => n.kind !== 'adopted' && n.sources.some(id => blockOf.get(id) === block)).flatMap(n => n.targets.map(id => blockOf.get(id)));
        const depthOf = block => {
            if (block.depth === undefined) {
                const under = lower(block).filter(b => keep.has(b));
                block.depth = under.length ? 1 + Math.max(...under.map(depthOf)) : 0;
            }
            return block.depth;
        };
        const deepest = Math.max(...blocks.map(depthOf));
        blocks.forEach(block => { block.band = deepest - block.depth; makeUnits(block, P); });
        return { focus, blocks, nets, people: blocks.flatMap(block => block.ids.map(id => P.get(id))) };
    }

    // A unit is one person or a couple, with their children under them.
    // Its primary is the one born into this family, who hangs from their
    // parents; the others married in
    function makeUnits(block, P) {
        const unitOf = new Map();
        const units = [];
        block.ids.forEach(id => {
            if (unitOf.has(id)) return;
            const p = P.get(id);
            // A parent of someone's children who isn't their husband or wife
            // (Pythagoras, the father of Myrrine's daughter Kassandra): on
            // the other side of them from the husband or wife, so the shared
            // one stands in the middle with a child's line under each pair
            const theirs = p.partner !== null && unitOf.get(p.partner);
            if (theirs && theirs.members.length === 2) {
                const shared = P.get(p.partner);
                if (theirs.members[0] === shared) theirs.members.unshift(p);
                else theirs.members.push(p);
                theirs.primary = shared;
                unitOf.set(p.id, theirs);
                return;
            }
            const members = [p];
            if (p.partner !== null && !unitOf.has(p.partner)) members.push(P.get(p.partner));
            // The one born into this family first, the one who married in after
            members.sort((a, b) => (b.parents.length || b.siblings.length ? 1 : 0) - (a.parents.length || a.siblings.length ? 1 : 0));
            const unit = { members, primary: members[0], children: [], parent: null, virtual: false };
            units.push(unit);
            members.forEach(m => unitOf.set(m.id, unit));
        });
        const adopt = (parentUnit, child) => {
            const own = unitOf.get(child.id);
            if (own.primary !== child || own.parent || own === parentUnit) return;
            parentUnit.children.push(child);
            own.parent = parentUnit;
        };
        block.ids.forEach(id => {
            const p = P.get(id);
            if (p.parents.length) adopt(unitOf.get(p.parents[0].id), p);
        });

        // A brother or sister with no parent listed stands beside the one
        // who has them, under the same parents
        units.filter(u => !u.parent).forEach(u => {
            const first = u.primary;
            const placed = first.siblings.map(id => P.get(id)).find(s => unitOf.get(s.id).parent && unitOf.get(s.id).primary === s);
            if (placed) adopt(unitOf.get(placed.id).parent, first);
        });

        // Brothers and sisters whose parents aren't on ACDb hang from a bar
        // with nobody above it (Mario and Giovanni Auditore)
        const grouped = new Set();
        units.filter(u => !u.parent).forEach(u => {
            const first = u.primary;
            if (grouped.has(first.id) || !first.siblings.length) return;
            const group = [];
            const queue = [first];
            grouped.add(first.id);
            while (queue.length) {
                const person = queue.pop();
                group.push(person);
                person.siblings.map(id => P.get(id)).forEach(s => {
                    if (!grouped.has(s.id) && !s.parents.length) { grouped.add(s.id); queue.push(s); }
                });
            }
            if (group.length < 2) return;
            const bar = { members: [], children: [], parent: null, virtual: true };
            units.push(bar);
            group.sort((a, b) => block.ids.indexOf(a.id) - block.ids.indexOf(b.id)).forEach(person => adopt(bar, person));
        });

        // A husband or wife whose own parents are here too (Henry Green,
        // Evie Frye's husband): the couple hangs from the family of the one
        // with the lower id, and the other one's parents stand in that family's
        // row, over their child (layoutUnit)
        units.forEach(u => {
            if (u.members.length !== 2 || !u.parent || u.parent.virtual) return;
            const married = u.members.find(m => m !== u.primary);
            if (!married.parents.length) return;
            const theirs = unitOf.get(married.parents[0].id);
            if (theirs.parent || theirs.children.length || theirs.over || theirs === u.parent) return;
            u.inLaws = theirs;
            theirs.over = married;
        });

        // Eldest first where every birth year is known, else the data's order
        units.forEach(u => {
            if (u.children.every(child => bornYear(child.c) !== null)) u.children.sort((a, b) => bornYear(a.c) - bornYear(b.c));
        });
        block.unitOf = unitOf;
        block.roots = units.filter(u => !u.parent && !u.over && (u.members.length || u.children.length));
    }

    // ---- Across, inside one group: a tidy tree. Each subtree keeps its
    // left and right edge per generation, so a childless uncle can sit
    // above his nephews ----
    function layoutUnit(unit, block, S, flip) {
        const members = flip ? [...unit.members].reverse() : unit.members;
        // A couple's children, by the parents they have here: the left
        // one's alone, both, the right one's alone (Haytham Kenway under
        // Edward, his half-sister Jennifer under Edward and Caroline),
        // eldest first within each. Three in a row (Pythagoras, Myrrine,
        // Nikolaos): the left one's alone, the left pair's, the middle one's
        // alone, the right pair's, the right one's alone (Stentor, adopted
        // by Nikolaos alone)
        const parentOf = (m, person) => person.parents.some(par => par.id === m.id);
        const sideOf = person => {
            if (members.length === 3) {
                const [a, b, c] = members.map(m => parentOf(m, person));
                return a ? (b ? 0 : -1) : c ? (b ? 2 : 3) : 1;
            }
            if (members.length !== 2) return 1;
            const [a, b] = members.map(m => parentOf(m, person));
            return a && !b ? 0 : b && !a ? 2 : 1;
        };
        const children = [...unit.children].sort((a, b) => sideOf(a) - sideOf(b));
        // The first of several children stands next to the others, so a
        // husband or wife goes on the outside (Randvi left of Sigurd)
        const kids = children.map((person, i) => ({ person, side: sideOf(person), lay: layoutUnit(block.unitOf.get(person.id), block, S, i === 0 && children.length > 1) }));
        const down = unit.virtual ? 0 : 1;
        const nodes = [];
        const links = [];
        let left = [], right = [];
        kids.forEach((kid, i) => {
            let dx = 0;
            if (i) {
                dx = -Infinity;
                kid.lay.left.forEach((edge, d) => { if (right[d] !== undefined) dx = Math.max(dx, right[d] + S.G - edge); });
            }
            kid.lay.left.forEach((edge, d) => { left[d] = left[d] === undefined ? edge + dx : Math.min(left[d], edge + dx); });
            kid.lay.right.forEach((edge, d) => { right[d] = right[d] === undefined ? edge + dx : Math.max(right[d], edge + dx); });
            kid.lay.nodes.forEach(node => { node.x += dx; node.d += down; nodes.push(node); });
            links.push(...kid.lay.links);
            kid.x = kid.lay.primaryX + dx;
        });
        const middle = kids.length ? (kids[0].x + kids[kids.length - 1].x) / 2 : 0;
        if (unit.virtual) {
            links.push({ type: 'siblings', ids: kids.map(kid => kid.person.id) });
            return { nodes, links, left, right, primaryX: middle };
        }

        const count = members.length;
        const width = count * S.W + (count - 1) * S.G;
        // Children hang from the middle of a couple, or from the one
        // member who is their parent (Kassandra under Myrrine). When both
        // kinds are there, the couple stands over the children they share,
        // and a line from one parent alone runs a little higher, so it
        // never meets the couple's
        const sides = [-1, 0, 1, 2, 3].map(side => kids.filter(kid => kid.side === side)).filter(group => group.length);
        const anchorsOf = side => (count === 3 ? [[members[0]], [members[0], members[1]], [members[1]], [members[1], members[2]], [members[2]]][side + 1]
            : count === 2 && side !== 1 ? [members[side / 2]] : members);
        const shared = kids.filter(kid => kid.side === 1);
        let x0 = 0;
        if (count === 3) x0 = kids.length ? middle - width / 2 : 0;
        else if (sides.length > 1 && shared.length) x0 = (shared[0].x + shared[shared.length - 1].x) / 2 - width / 2;
        else if (kids.length) {
            const anchors = anchorsOf(sides[0][0].side);
            x0 = middle - (anchors.length === 1 ? members.indexOf(anchors[0]) * (S.W + S.G) + S.W / 2 : width / 2);
        }
        members.forEach((person, i) => nodes.push({ person, x: x0 + i * (S.W + S.G), d: 0 }));
        for (let i = 1; i < count; i++) links.push({ type: 'couple', ids: [members[i - 1].id, members[i].id] });
        sides.forEach(group => {
            links.push({
                type: 'children',
                parents: anchorsOf(group[0].side).map(m => m.id),
                higher: sides.length > 1 && (count === 2 ? group[0].side !== 1 : count === 3 && group[0].side % 2 !== 0),
                kids: group.map(kid => ({ id: kid.person.id, adopted: kid.person.parents.some(par => par.kind === 'adopted') }))
            });
        });

        // A child's husband or wife with parents of their own here: those
        // parents stand in this row, over their child where there's room,
        // else just clear of this unit on the child's side (Arbaaz Mir and
        // Pyara Kaur beside Ethan Frye, over Henry Green)
        let rowLeft = x0, rowRight = x0 + width;
        kids.forEach(kid => {
            const inLaws = block.unitOf.get(kid.person.id).inLaws;
            if (!inLaws) return;
            const theirs = layoutUnit(inLaws, block, S, false);
            const w = theirs.right[0] - theirs.left[0];
            const child = nodes.find(node => node.person === inLaws.over);
            let x = child.x + S.W / 2 - w / 2;
            x = child.x > x0 ? Math.max(x, rowRight + S.G) : Math.min(x, rowLeft - S.G - w);
            theirs.nodes.forEach(node => { node.x += x - theirs.left[0]; nodes.push(node); });
            links.push(...theirs.links, {
                type: 'children',
                parents: inLaws.members.map(m => m.id),
                higher: false,
                kids: [{ id: inLaws.over.id, adopted: inLaws.over.parents.some(par => par.kind === 'adopted') }]
            });
            rowLeft = Math.min(rowLeft, x);
            rowRight = Math.max(rowRight, x + w);
        });
        return { nodes, links, left: [rowLeft, ...left], right: [rowRight, ...right], primaryX: x0 + members.indexOf(unit.primary) * (S.W + S.G) + S.W / 2 };
    }

    // A group that adopted a child of the group to its right is drawn
    // mirrored, so its own children stand on that side and a husband or
    // wife on the outside (Styrbjorn over Randvi and Sigurd, Sigurd nearest
    // Eivor)
    function layoutBlock(block, S, mirror) {
        const nodes = [];
        const links = [];
        let x = 0;
        block.roots.forEach(root => {
            const lay = layoutUnit(root, block, S, false);
            const min = Math.min(...lay.left), max = Math.max(...lay.right);
            lay.nodes.forEach(node => { node.x += x - min; nodes.push(node); });
            links.push(...lay.links);
            x += max - min + S.G;
        });
        const width = x - S.G;
        if (mirror) {
            nodes.forEach(node => { node.x = width - node.x - S.W; });
            links.forEach(l => { if (l.type === 'couple') l.ids.reverse(); });
        }
        return { block, nodes, links, width, x: 0, y: 0 };
    }

    // ---- Across, between groups: the top row in time order, each lower
    // group under the middle of the people it descends from ----
    function placeAcross(lays, model, S) {
        const find = new Map();
        lays.forEach(lay => lay.nodes.forEach(node => find.set(node.person.id, { lay, node })));
        const localX = id => find.get(id).node.x + S.W / 2;
        const cx = id => find.get(id).lay.x + localX(id);
        // Where a long line arrives: left of centre when the parents' line takes the centre
        const arrive = id => localX(id) - (model.nets.some(n => n.kind === 'near' && n.targets.includes(id)) ? ARRIVE : 0);
        const bands = Math.max(...lays.map(lay => lay.block.band)) + 1;
        for (let band = 0; band < bands; band++) {
            const row = lays.filter(lay => lay.block.band === band).sort((a, b) => a.block.year - b.block.year);
            // An adoptive family's group stands just left of the child's
            const adopters = model.nets.filter(n => n.kind === 'adopted').map(n => ({ from: find.get(n.sources[0]).lay, to: find.get(n.targets[0]).lay }))
                .filter(a => a.from !== a.to && row.includes(a.from) && row.includes(a.to));
            adopters.forEach(a => { row.splice(row.indexOf(a.from), 1); row.splice(row.indexOf(a.to), 0, a.from); });
            row.forEach(lay => {
                const into = model.nets.filter(n => n.kind !== 'adopted' && n.targets.some(id => find.get(id).lay === lay));
                const pick = into.some(n => n.kind === 'far') ? into.filter(n => n.kind === 'far') : into;
                const from = pick.flatMap(n => n.sources);
                const to = pick.flatMap(n => n.targets.filter(id => find.get(id).lay === lay));
                lay.want = from.length ? mean(from.map(cx)) - mean(to.map(pick[0].kind === 'far' ? arrive : localX)) : null;
            });
            adopters.forEach(a => { if (a.from.want === null && a.to.want !== null) a.from.want = a.to.want - a.from.width - S.BG; });
            // Each group as near its wish as its neighbours allow
            const clusters = [];
            row.filter(lay => lay.want !== null).sort((a, b) => a.want - b.want).forEach(lay => {
                clusters.push({ items: [{ lay, off: 0 }], width: lay.width, x: lay.want });
                while (clusters.length > 1) {
                    const b = clusters[clusters.length - 1], a = clusters[clusters.length - 2];
                    if (a.x + a.width + S.BG <= b.x) break;
                    b.items.forEach(item => a.items.push({ lay: item.lay, off: item.off + a.width + S.BG }));
                    a.width += S.BG + b.width;
                    a.x = mean(a.items.map(item => item.lay.want - item.off));
                    clusters.pop();
                }
            });
            let right = null;
            clusters.forEach(c => c.items.forEach(item => { item.lay.x = c.x + item.off; right = item.lay.x + item.lay.width; }));
            row.filter(lay => lay.want === null).forEach(lay => { lay.x = right === null ? 0 : right + S.BG; right = lay.x + lay.width; });
        }

        // How each long line leaves its ancestor: straight down; or, with
        // family standing under them, sideways from the portrait and down
        // the outside of the group (Edward Kenway, alone in his row); or,
        // with people on both sides too, out under their own row (an
        // ancestor with a husband or wife, children, and brothers and
        // sisters beside them), on the side away from the husband or wife,
        // whose side the children's line comes down
        const routes = new Map();
        const crossing = n => n.kind === 'far' || (n.kind === 'adopted' && find.get(n.sources[0]).lay.block.band !== find.get(n.targets[0]).lay.block.band);
        model.nets.filter(crossing).forEach(n => n.sources.forEach(id => {
            const { lay, node } = find.get(id);
            if (!lay.nodes.some(o => o.d > node.d && Math.abs(o.x - node.x) < S.W)) { routes.set(id, 'down'); return; }
            const mates = lay.nodes.filter(o => o.d === node.d && o !== node);
            const leftFree = !mates.some(o => o.x < node.x), rightFree = !mates.some(o => o.x > node.x);
            const nearerLeft = node.x + S.W / 2 <= lay.width / 2;
            if (leftFree || rightFree) { routes.set(id, leftFree && (nearerLeft || !rightFree) ? 'left' : 'right'); return; }
            const partner = mates.find(o => o.person.id === node.person.partner);
            routes.set(id, (partner ? partner.x > node.x : nearerLeft) ? 'under-left' : 'under-right');
        }));
        let min = Math.min(...lays.map(lay => lay.x)), max = Math.max(...lays.map(lay => lay.x + lay.width));
        routes.forEach((route, id) => {
            const lay = find.get(id).lay;
            if (route.endsWith('left')) min = Math.min(min, lay.x - LANE - 2);
            if (route.endsWith('right')) max = Math.max(max, lay.x + lay.width + LANE + 2);
        });
        lays.forEach(lay => { lay.x -= min; });
        return { width: max - min, routes };
    }

    // Pick the layout: side by side if it fits, else stacked; the biggest
    // node size that fits
    function plan(model, available) {
        const rails = model.nets.filter(n => n.kind !== 'near').length;
        const adoptive = block => model.nets.some(n => n.kind === 'adopted' && block.ids.includes(n.sources[0]) && !block.ids.includes(n.targets[0]));
        const tries = SIZES.map(S => {
            const lays = model.blocks.map(block => layoutBlock(block, S, adoptive(block)));
            const across = placeAcross(lays, model, S);
            return { S, lays, side: across.width, routes: across.routes, stacked: Math.max(...lays.map(lay => lay.width)) + (rails ? rails * RAIL + RAIL : 0) };
        });
        const last = tries[tries.length - 1];
        if (!model.nets.length) return Object.assign(tries.find(t => t.side <= available) || last, { mode: 'side' });
        const wide = tries.slice(0, WIDE_SIZES).find(t => t.side <= available);
        if (wide) return Object.assign(wide, { mode: 'side' });
        return Object.assign(tries.find(t => t.stacked <= available) || last, { mode: 'stacked' });
    }

    // ---- Down, and the lines. `heightOf` gives a person's rendered height ----
    function finish(model, chosen, heightOf) {
        const { S, lays, mode, routes } = chosen;
        const PH = S.PW * 4 / 3;
        const tall = person => (person.virtual ? RING : heightOf(person));
        const at = new Map();    // person id -> where they are
        const lines = [];
        const line = (d, cls) => lines.push({ d, cls: cls || '' });
        const farNets = model.nets.filter(n => n.kind === 'far');
        const nearNets = model.nets.filter(n => n.kind === 'near');
        const adoptedNets = model.nets.filter(n => n.kind === 'adopted');
        const laneY = new Map();   // side by side: the level each set of long lines turns at
        const layOf = new Map();
        const nodeAt = new Map();
        lays.forEach(lay => lay.nodes.forEach(node => { layOf.set(node.person.id, lay); nodeAt.set(node.person.id, node); }));
        const nodeOf = id => nodeAt.get(id);

        // Where a parent's line starts: between a couple, or under one person
        const startOf = ids => {
            const [a, b] = ids.map(id => at.get(id));
            return b ? { x: (a.cx + b.cx) / 2, y: a.y + PH / 2 } : { x: a.cx, y: a.y + a.h + 3 };
        };

        lays.forEach(b => {
            b.hasBar = b.links.some(l => l.type === 'siblings');
            b.rowHeight = [];
            b.nodes.forEach(n => { b.rowHeight[n.d] = Math.max(b.rowHeight[n.d] || 0, tall(n.person)); });
            b.rows = b.rowHeight.length;
            b.rowY = [];
            let y = b.hasBar ? BAR : 0;
            b.rowHeight.forEach((h, d) => { b.rowY[d] = y; y += h + ROW_GAP; });
            b.height = y - ROW_GAP;
        });

        // Place the groups
        let width, height;
        if (mode === 'side') {
            const bands = Math.max(...lays.map(b => b.block.band)) + 1;
            let y = 0;
            for (let band = 0; band < bands; band++) {
                // Side by side, the groups share their rows so portraits
                // and lines sit level: the top row of groups counted from
                // the last generation up, the rows of descendants from
                // their first generation down
                const row = lays.filter(b => b.block.band === band);
                const deepestRows = Math.max(...row.map(b => b.rows));
                row.forEach(b => { b.rowStart = band ? 0 : deepestRows - b.rows; });
                // An adoptive parent's row is the one over the child's
                adoptedNets.forEach(n => {
                    const from = layOf.get(n.sources[0]), to = layOf.get(n.targets[0]);
                    if (from === to || !row.includes(from) || !row.includes(to)) return;
                    from.rowStart = to.rowStart + nodeOf(n.targets[0]).d - 1 - nodeOf(n.sources[0]).d;
                });
                const lift = Math.min(...row.map(b => b.rowStart));
                row.forEach(b => { b.rowStart -= lift; });
                const rows = Math.max(...row.map(b => b.rowStart + b.rows));
                const shared = new Array(rows).fill(0);
                row.forEach(b => {
                    b.rowHeight.forEach((h, d) => { shared[b.rowStart + d] = Math.max(shared[b.rowStart + d], h); });
                });
                const sharedY = [];
                let rowY = row.some(b => b.hasBar && b.rowStart === 0) ? BAR : 0;
                shared.forEach((h, i) => { sharedY[i] = rowY; rowY += h + ROW_GAP; });
                const tallest = rowY - ROW_GAP;
                row.forEach(b => {
                    b.rowY = b.rowHeight.map((h, d) => sharedY[b.rowStart + d]);
                    b.rowHeight = b.rowHeight.map((h, d) => shared[b.rowStart + d]);
                    b.height = tallest;
                    b.y = y;
                });
                y += tallest;
                // Under the row, a level of its own for each set of long
                // lines arriving at the next row
                const arriving = [...farNets, ...nearNets, ...adoptedNets].filter(n => n.targets.some(id => layOf.get(id).block.band === band + 1));
                arriving.forEach((n, i) => laneY.set(n, y + 24 + i * 14));
                if (arriving.length) y += 24 + (arriving.length - 1) * 14 + 36;
            }
            width = chosen.side;
            height = y;
        } else {
            // Stacked: in time order, a descendant's own parents straight above them
            const order = [...lays].sort((a, b) => a.block.band - b.block.band || a.x - b.x);
            // (and an adoptive family above the child's)
            [...nearNets, ...adoptedNets].forEach(n => {
                const parents = layOf.get(n.sources[0]);
                if (parents === layOf.get(n.targets[0])) return;
                order.splice(order.indexOf(parents), 1);
                order.splice(order.indexOf(layOf.get(n.targets[0])), 0, parents);
            });
            const inner = Math.max(...lays.map(b => b.width));
            const railNets = farNets.length + adoptedNets.length;
            const rail = railNets ? railNets * RAIL + RAIL : 0;
            let y = 0;
            order.forEach((b, i) => {
                const descendant = model.nets.some(n => n.targets.some(id => layOf.get(id) === b));
                if (i) y += descendant ? 56 : STACK_GAP;
                b.x = rail + (inner - b.width) / 2;
                b.y = y;
                y += b.height;
            });
            width = inner + rail;
            height = y;
        }

        const rings = [];
        lays.forEach(b => {
            b.nodes.forEach(n => {
                // A stand-in's ring sits at the foot of its row, next to the people under it
                const x = b.x + n.x, h = tall(n.person), y = b.y + b.rowY[n.d] + (n.person.virtual ? b.rowHeight[n.d] - h : 0);
                at.set(n.person.id, { person: n.person, x, y, h, d: n.d, cx: x + S.W / 2, rowBottom: y + b.rowHeight[n.d] });
                if (n.person.virtual) rings.push({ cx: x + S.W / 2, cy: y + h / 2 });
            });
            b.links.forEach(l => {
                if (l.type === 'couple') {
                    const [a, c] = l.ids.map(id => at.get(id));
                    line(`M${a.cx + S.PW / 2 + 3},${a.y + PH / 2}H${c.cx - S.PW / 2 - 3}`);
                } else if (l.type === 'siblings') {
                    const sibs = l.ids.map(id => at.get(id));
                    const barY = sibs[0].y - 11;
                    line(`M${sibs[0].cx},${sibs[0].y - 3}V${barY}H${sibs[sibs.length - 1].cx}V${sibs[sibs.length - 1].y - 3}`);
                    sibs.slice(1, -1).forEach(s => line(`M${s.cx},${barY}V${s.y - 3}`));
                } else {
                    const from = startOf(l.parents);
                    const d = at.get(l.parents[0]).d;
                    const busY = b.y + b.rowY[d] + b.rowHeight[d] + ROW_GAP / 2 - (l.higher ? HIGHER : 0);
                    const kids = l.kids.map(k => Object.assign({ adopted: k.adopted }, at.get(k.id)));
                    // An adopted child's line is dotted from where it leaves
                    // the others', so there's enough of it to read
                    const own = kids.filter(k => !k.adopted);
                    const xs = [from.x, ...own.map(k => k.cx)];
                    const lo = Math.min(...xs), hi = Math.max(...xs);
                    line(`M${from.x},${from.y}V${busY}`);
                    if (hi > lo) line(`M${lo},${busY}H${hi}`);
                    own.forEach(k => line(`M${k.cx},${busY}V${k.y - 3}`));
                    kids.filter(k => k.adopted).forEach(k => line(`M${Math.min(Math.max(k.cx, lo), hi)},${busY}H${k.cx}V${k.y - 3}`, 'is-adopted'));
                }
            });
        });

        // The long lines. A descendant who also has parents here takes the
        // long line a little left of centre, the parents' line at the centre
        const arriveX = id => at.get(id).cx - (nearNets.some(n => n.targets.includes(id)) || at.get(id).person.parents.length ? ARRIVE : 0);
        [...farNets, ...adoptedNets].forEach((n, k) => {
            const cls = n.kind === 'adopted' ? 'is-adopted' : 'is-far';
            const level = n.kind === 'adopted' && layOf.get(n.sources[0]).block.band === layOf.get(n.targets[0]).block.band;
            if (mode === 'side' && level) {
                // Side by side, a generation level: from under the adoptive
                // parent, along between the rows, down to the child, arriving
                // beside their parents' line
                const s = at.get(n.sources[0]), t = at.get(n.targets[0]);
                const busY = s.rowBottom + ROW_GAP / 2;
                const tx = t.person.parents.length ? t.cx + (s.cx < t.cx ? -ARRIVE : ARRIVE) : t.cx;
                line(`M${s.cx},${s.y + s.h + 3}V${busY}H${tx}V${t.y - 3}`, cls);
            } else if (mode === 'side') {
                const turnY = laneY.get(n);
                const xs = [];
                n.sources.forEach(id => {
                    const s = at.get(id), b = layOf.get(id), route = routes.get(id);
                    // An ancestor of two sets of descendants: the lines leave side by side
                    const mine = farNets.filter(other => other.sources.includes(id));
                    const shift = (mine.indexOf(n) - (mine.length - 1) / 2) * 8;
                    if (route === 'down') {
                        xs.push(s.cx + shift);
                        line(`M${s.cx + shift},${s.y + s.h + 3}V${turnY}`, cls);
                    } else {
                        const way = route.endsWith('left') ? -1 : 1;
                        const laneX = way < 0 ? b.x - LANE : b.x + b.width + LANE;
                        xs.push(laneX);
                        line(route.startsWith('under')
                            ? `M${s.cx + way * ARRIVE},${s.y + s.h + 3}V${s.rowBottom + UNDER}H${laneX}V${turnY}`
                            : `M${s.cx + way * (S.PW / 2 + 3)},${s.y + PH / 2 + shift}H${laneX}V${turnY}`, cls);
                    }
                });
                n.targets.forEach(id => {
                    xs.push(arriveX(id));
                    line(`M${arriveX(id)},${turnY}V${at.get(id).y - 3}`, cls);
                });
                line(`M${Math.min(...xs)},${turnY}H${Math.max(...xs)}`, cls);
            } else {
                // Stacked: each set of lines has a rail of its own down the left edge
                const railX = 4 + k * RAIL;
                const ys = [];
                n.sources.forEach(id => {
                    const s = at.get(id);
                    const lay = layOf.get(id);
                    if (s.d === lay.rows - 1) {
                        const underY = s.rowBottom + 10 + k * RAIL;
                        ys.push(underY);
                        line(`M${s.cx},${s.y + s.h + 3}V${underY}H${railX}`, cls);
                    } else if (lay.nodes.some(o => o.d === s.d && lay.x + o.x < s.x)) {
                        // Someone stands between them and the rail: out under their own row
                        ys.push(s.rowBottom + UNDER);
                        line(`M${s.cx - ARRIVE},${s.y + s.h + 3}V${s.rowBottom + UNDER}H${railX}`, cls);
                    } else {
                        ys.push(s.y + PH / 2);
                        line(`M${s.cx - S.PW / 2 - 3},${s.y + PH / 2}H${railX}`, cls);
                    }
                });
                n.targets.forEach(id => {
                    const t = at.get(id), turnY = t.y - 14 - k * RAIL;
                    ys.push(turnY);
                    line(`M${railX},${turnY}H${arriveX(id)}V${t.y - 3}`, cls);
                });
                line(`M${railX},${Math.min(...ys)}V${Math.max(...ys)}`, cls);
            }
        });
        nearNets.forEach(n => {
            const from = startOf(n.sources), t = at.get(n.targets[0]);
            const turnY = mode === 'side' ? laneY.get(n) : t.y - 8;
            line(from.x === t.cx ? `M${t.cx},${from.y}V${t.y - 3}` : `M${from.x},${from.y}V${turnY}H${t.cx}V${t.y - 3}`);
        });
        return { width, height, at, lines, rings };
    }

    // ---- A character's tree ----
    // The model of the tree seen from this character, or null when the
    // Family row says it all (fewer than three people)
    function view(character) {
        if (!character || !character.family) return null;
        const ids = familyOf(character);
        if (ids.length < MIN_PEOPLE) return null;
        const model = buildModel(ids, character.id);
        return model.people.filter(p => !p.virtual).length >= MIN_PEOPLE ? model : null;
    }

    function legendHTML(model) {
        const sample = cls => `<svg class="ftree-key" viewBox="0 0 28 8" aria-hidden="true" focusable="false"><path class="ftree-line ${cls}" d="M1,4H27"/></svg>`;
        const parts = [];
        if (model.nets.some(n => n.kind === 'near') || model.people.some(p => p.parents.some(par => par.kind === 'blood'))) parts.push(`<span>${sample('')}Parent and child</span>`);
        if (model.nets.some(n => n.kind === 'adopted') || model.people.some(p => p.parents.some(par => par.kind === 'adopted'))) parts.push(`<span>${sample('is-adopted')}Adopted</span>`);
        if (model.nets.some(n => n.kind === 'far')) parts.push(`<span>${sample('is-far')}Many generations between</span>`);
        if (model.people.some(p => p.virtual)) parts.push('<span><svg class="ftree-key ftree-key-ring" viewBox="0 0 8 8" aria-hidden="true" focusable="false"><circle class="ftree-ring" cx="4" cy="4" r="3"/></svg>Someone not on ACDb</span>');
        return parts.length > 1 ? `<p class="ftree-legend">${parts.join('')}</p>` : '';
    }

    // Open or closed, once the visitor has chosen (for the visit); null
    // until then, when each tree decides for itself in draw()
    let choice = null;

    function setOpen(open) {
        choice = !!open;
    }

    // The section's markup for a character's page ('' when they get no
    // tree); draw() fills it once it is on the page
    function sectionHTML(character) {
        let model;
        try {
            model = view(character);
        } catch (error) {
            console.error('Family tree:', error);
            return '';
        }
        if (!model) return '';
        const esc = A.escapeHTML;
        return `
            <details class="reading-fold ftree-section" data-family-tree${choice === false ? '' : ' open'}>
                <summary><h3 class="section-head reading-section"><span>Family tree</span><span class="section-head-count">${model.people.filter(p => !p.virtual).length}<span class="sr-only"> people</span></span></h3></summary>
                <div class="ftree-panel">
                    <div class="ftree"><ul class="ftree-people" aria-label="${esc(character.name)}: family tree"></ul></div>
                    ${legendHTML(model)}
                </div>
            </details>`;
    }

    // One person: a link to their page, or plain for the character whose
    // page this is. The relation is read out for the people in the
    // character's own Family row.
    function personHTML(person, character, S) {
        const esc = A.escapeHTML;
        const c = person.c;
        const portrait = c.image
            ? `<span class="character-portrait ftree-portrait"><img src="${esc(c.image)}" alt="" loading="lazy"></span>`
            : `<span class="character-portrait character-portrait-none ftree-portrait">${EMBLEM}</span>`;
        const relative = character.family.find(f => f.id === c.id);
        // No spaces between the parts: a screen reader hears "Evie Frye, twin sister, born 1847"
        const inner = portrait
            + `<span class="ftree-name">${esc(c.name)}</span>`
            + (relative ? `<span class="sr-only">, ${esc(relative.relation)}</span>` : '')
            + (c.born ? `<span class="ftree-born"><span class="sr-only">, born </span>${esc(c.born)}</span>` : '');
        return `<li class="ftree-person" data-id="${c.id}" style="width:${S.W}px">${c.id === character.id
            ? `<span class="ftree-node is-current">${inner}<span class="sr-only">, this page</span></span>`
            : `<a class="ftree-node" href="#characters/${A.characterSlug(c)}">${inner}</a>`}</li>`;
    }

    let fontsWaited = false;
    let latest = null;    // the tree on the page: { section, character }

    // Lays the tree out for the room it has and draws it. Call it again
    // when the room changes (a resize) and when the section is opened; a
    // hidden page and a closed section are left alone.
    function draw(section, character) {
        if (!section || !section.isConnected) return;
        latest = { section, character };
        try {
            const model = view(character);
            const panel = section.querySelector('.ftree-panel');
            const style = getComputedStyle(panel);
            const available = section.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
                - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
            if (!model || available <= 0) return;
            const chosen = plan(model, available);
            const first = !section.dataset.met;
            section.dataset.met = '1';
            // The names can't be measured while it is closed: it is drawn
            // when it opens
            if (!section.open) {
                delete section.dataset.room;
                return;
            }
            section.dataset.room = String(section.clientWidth);
            const S = chosen.S;
            const tree = section.querySelector('.ftree');
            const list = tree.querySelector('.ftree-people');
            // Keep the focus through a redraw (a resize, the fonts arriving)
            const focused = list.contains(document.activeElement) ? document.activeElement.closest('.ftree-person').dataset.id : null;
            tree.classList.toggle('is-small', S.small);
            tree.style.setProperty('--ft-pw', S.PW + 'px');
            tree.style.width = '';
            tree.style.height = '';
            const old = tree.querySelector('.ftree-lines');
            if (old) old.remove();
            list.innerHTML = model.people.filter(p => !p.virtual).map(p => personHTML(p, character, S)).join('');

            const els = new Map([...list.children].map(el => [el.dataset.id, el]));
            const done = finish(model, chosen, person => els.get(String(person.id)).offsetHeight);
            tree.style.width = done.width + 'px';
            tree.style.height = done.height + 'px';
            const placed = [...done.at.values()].filter(place => !place.person.virtual);
            // Reading and Tab order: top to bottom, left to right
            placed.sort((a, b) => a.y - b.y || a.x - b.x).forEach(place => {
                const el = els.get(String(place.person.id));
                el.style.left = place.x + 'px';
                el.style.top = place.y + 'px';
                list.appendChild(el);
            });
            tree.insertAdjacentHTML('afterbegin', `<svg class="ftree-lines" aria-hidden="true" focusable="false">${
                done.lines.map(l => `<path class="ftree-line ${l.cls}" d="${l.d}"/>`).join('')}${
                done.rings.map(r => `<circle class="ftree-ring" cx="${r.cx}" cy="${r.cy}" r="${RING / 2 - 1}"/>`).join('')}</svg>`);
            if (focused && els.get(focused)) {
                const node = els.get(focused).querySelector('a');
                if (node) node.focus({ preventScroll: true });
            }
            // First time on the page, with no choice made yet: a tree much
            // taller than the window starts closed
            if (first && choice === null && done.height > window.innerHeight * TALL) section.open = false;
        } catch (error) {
            // The page works without its tree; the Family row still lists everyone
            console.error('Family tree:', error);
            section.hidden = true;
            return;
        }
        // Names are measured, so the tree on the page is drawn once more
        // when the web fonts arrive
        if (!fontsWaited && document.fonts && document.fonts.status !== 'loaded') {
            fontsWaited = true;
            document.fonts.ready.then(() => draw(latest.section, latest.character));
        }
    }

    // Is the tree open, and not drawn yet for the room it has now?
    function needsRedraw(section) {
        return !!section && !section.hidden && section.open && section.dataset.room !== String(section.clientWidth);
    }

    // Expose on namespace
    A.familyTree = { RELATIONS, SIZES, view, plan, finish, sectionHTML, draw, needsRedraw, setOpen };

})();
