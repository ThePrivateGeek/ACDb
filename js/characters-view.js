/* ============================================
   ACDb - Characters View
   ============================================

   The Characters tab (#characters): every character in js/characters.js
   as a card, A to Z or in story order (under era headings), with search
   and faction and game chips. #characters/<slug> is a character's page:
   who they are, their family tree (js/family-tree.js), the games they
   appear in and their items in the collection; its games link to their
   pages on the Games tab. */

(function () {
    'use strict';

    window.ACDB = window.ACDB || {};
    const A = window.ACDB;

    // A to Z or story order; a per-viewer preference like the Games tab's.
    // The faction and game chips and the search last for the visit only.
    const MODE_KEY = 'acdb_characters_mode';
    const MODES = ['az', 'story'];
    const MODE_LABELS = { 'az': 'A–Z', 'story': 'Story order' };

    const GROUP_LABELS = {
        'assassin': 'Assassin',
        'templar': 'Templar',
        'isu': 'Isu'
    };
    const GROUP_CHIPS = {
        'assassin': 'Assassins',
        'templar': 'Templars',
        'isu': 'Isu',
        'other': 'Others'
    };

    // Game chips use the collection's short names (SHORT_GAME_NAMES), and
    // these for the games with no items of their own. NO_GAME picks the
    // characters of the novels, comics and film, who are in no game.
    const GAME_LABELS = {
        "Assassin's Creed: Altaïr's Chronicles": "Altaïr's Chronicles",
        "Assassin's Creed II: Discovery": 'Discovery',
        "Assassin's Creed: Bloodlines": 'Bloodlines'
    };
    const NO_GAME = 'none';
    const SITE_URL = 'https://acdb.theprivategeek.com/';

    const SEARCH_ICON = '<svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>';
    const CLEAR_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    const SOURCES_HTML = `<p class="reading-sources">Characters who appear in person in the main, spin-off and handheld games, and the heroes of the novels, comics and the 2016 film. Facts from the <a href="https://assassinscreed.fandom.com/" target="_blank" rel="noopener noreferrer">Assassin's Creed Wiki</a>, checked against Wikipedia and Ubisoft; descriptions written for ACDb and kept free of spoilers. A character's items are the ones that show them or tell their story. Character art &copy; Ubisoft.</p>`;

    const view = document.getElementById('charactersView');
    const content = document.getElementById('charactersContent');

    let currentGroup = '';         // '' for all groups
    let currentGame = '';          // '' for every game, NO_GAME for none
    let searchText = '';
    let currentSlug = null;        // the open character page; null shows the list
    let listScroll = 0;            // the list's scroll, for the way back from a page

    function getMode() {
        try {
            const mode = localStorage.getItem(MODE_KEY);
            return MODES.includes(mode) ? mode : MODES[0];
        } catch {
            return MODES[0];
        }
    }

    function setMode(mode) {
        try { localStorage.setItem(MODE_KEY, mode); } catch { /* storage unavailable */ }
    }

    function isVisible() {
        return view.style.display !== 'none';
    }

    // ---- Data ----
    // Search, A to Z and the addresses ignore case and accents ("altair"
    // finds Altaïr)
    function fold(text) {
        return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    }

    // Search also ignores apostrophes, straight or curly, and the ʿ in
    // Arabic names ("obrien" finds Liam O'Brien, "mutazz" Al-Mu'tazz)
    function searchKey(text) {
        return fold(text).replace(/['‘’ʿʾ]/g, '');
    }

    // #characters/<slug>, accents folded like a game's address
    function characterSlug(character) {
        return A.slugify(fold(character.name));
    }

    function findCharacterBySlug(slug) {
        return CHARACTERS.find(c => characterSlug(c) === slug) || null;
    }

    function findCharacterById(id) {
        return CHARACTERS.find(c => c.id === id) || null;
    }

    // Item ids by character id, from the items' "characters" field. The
    // catalog is static, so this is built once.
    let itemsCache = null;
    function itemsOf(character) {
        if (!itemsCache) {
            itemsCache = new Map();
            AC_DATABASE.forEach(item => {
                (item.characters || []).forEach(id => {
                    if (!itemsCache.has(id)) itemsCache.set(id, []);
                    itemsCache.get(id).push(item);
                });
            });
        }
        return itemsCache.get(character.id) || [];
    }

    function gamesOf(character) {
        return character.games.map(name => GAMES.find(g => g.name === name)).filter(Boolean);
    }

    // The games with characters, in release order, with how many each has.
    // Built once, like the items.
    let gameChipsCache = null;
    function gameChips() {
        if (!gameChipsCache) {
            const counts = new Map();
            CHARACTERS.forEach(c => c.games.forEach(name => counts.set(name, (counts.get(name) || 0) + 1)));
            gameChipsCache = GAMES.filter(g => counts.has(g.name))
                .sort((a, b) => a.released.localeCompare(b.released))
                .map(g => ({ game: g.name, count: counts.get(g.name) }));
        }
        return gameChipsCache;
    }

    function gameLabel(name) {
        return A.SHORT_GAME_NAMES[name] || GAME_LABELS[name] || name;
    }

    function byName(a, b) {
        return fold(a.name).localeCompare(fold(b.name), 'en');
    }

    // ---- Wording ----
    // "Assassin", "Templar · Historical figure", "Historical figure" for an
    // unaffiliated real person, and nothing for anyone else
    function kindLine(character) {
        return [GROUP_LABELS[character.group], character.historical ? 'Historical figure' : '']
            .filter(Boolean).join(' · ');
    }

    // "Born 1459 · Renaissance", or the era alone when the birth year isn't known
    function bornLine(character) {
        const era = A.eraOf(character.year);
        return character.born ? `Born ${character.born} · ${era}` : era;
    }

    function count(n, one, many) {
        return `${n} ${n === 1 ? one : many}`;
    }

    // ---- Filtering ----
    function inCurrentGame(character) {
        if (!currentGame) return true;
        return currentGame === NO_GAME ? character.games.length === 0 : character.games.includes(currentGame);
    }

    function shownCharacters() {
        const query = searchKey(searchText.trim());
        return CHARACTERS.filter(c => {
            if (currentGroup && c.group !== currentGroup) return false;
            if (!inCurrentGame(c)) return false;
            if (!query) return true;
            return [c.name, ...(c.aka || []), c.stories || ''].some(text => searchKey(text).includes(query));
        });
    }

    // ---- List ----
    function listHTML() {
        const esc = A.escapeHTML;
        const mode = getMode();
        const groups = Object.keys(GROUP_CHIPS)
            .map(group => ({ group, count: CHARACTERS.filter(c => c.group === group).length }))
            .filter(g => g.count > 0);
        if (currentGroup && !groups.some(g => g.group === currentGroup)) currentGroup = '';
        const storyOnly = CHARACTERS.filter(c => c.games.length === 0).length;
        // A chip of either row: `filter` is "group" or "game"; a short game
        // label carries the full name as its title
        const chip = (filter, value, current, label, n, title = '') => {
            const on = value === current;
            return `<button class="chip${on ? ' active' : ''}" data-characters-${filter}="${esc(value)}" aria-pressed="${on}"${title ? ` title="${esc(title)}"` : ''}>${esc(label)} <span class="chip-count">${n}</span></button>`;
        };
        return `
            <div class="page-head">
                <h2 class="page-title">Characters</h2>
            </div>
            <p class="reading-description">Who's who in Assassin's Creed: ${count(CHARACTERS.length, 'character', 'characters')} so far, from the games, novels, comics and the film, each with where they appear and their items in the collection. More are on the way.</p>
            <div class="games-toolbar">
                <div class="search-box games-search">
                    ${SEARCH_ICON}
                    <label class="sr-only" for="charactersSearch">Search characters</label>
                    <input type="search" id="charactersSearch" placeholder="Search characters…" autocomplete="off" value="${esc(searchText)}"${searchText ? ' class="is-set"' : ''}>
                    <button type="button" class="icon-btn icon-btn-sm icon-btn-bare clear-search${searchText ? ' visible' : ''}" data-characters-clear-search aria-label="Clear search">${CLEAR_ICON}</button>
                </div>
                <div class="seg" role="group" aria-label="Order">
                    ${MODES.map(m => `<button class="seg-btn${m === mode ? ' active' : ''}" data-characters-mode="${m}" aria-pressed="${m === mode}">${MODE_LABELS[m]}</button>`).join('')}
                </div>
            </div>
            <div class="chip-row characters-groups" role="group" aria-label="Faction">
                ${chip('group', '', currentGroup, 'All', CHARACTERS.length)}
                ${groups.map(g => chip('group', g.group, currentGroup, GROUP_CHIPS[g.group], g.count)).join('')}
            </div>
            <div class="chip-row characters-games" role="group" aria-label="Game">
                ${chip('game', '', currentGame, 'All games', CHARACTERS.length)}
                ${gameChips().map(g => {
                    const label = gameLabel(g.game);
                    return chip('game', g.game, currentGame, label, g.count, label === g.game ? '' : g.game);
                }).join('')}
                ${storyOnly ? chip('game', NO_GAME, currentGame, 'Books, comics & film', storyOnly) : ''}
            </div>
            <div class="characters-results">${resultsHTML()}</div>
            ${SOURCES_HTML}`;
    }

    // Only the list re-renders while typing, so the search keeps its caret
    function renderResults() {
        const results = content.querySelector('.characters-results');
        if (results) results.innerHTML = resultsHTML();
    }

    function resultsHTML() {
        const shown = shownCharacters();
        if (shown.length === 0) {
            return A.noResultsHTML('characters', 'data-characters-clear', searchText.trim() ? 'search' : 'filters');
        }
        if (getMode() === 'az') return `<ul class="character-grid">${shown.sort(byName).map(cardHTML).join('')}</ul>`;
        // Story order: by year (birth, or when they're first known), under era headings
        const sections = [];
        shown.sort((a, b) => a.year - b.year || byName(a, b)).forEach(c => {
            const heading = A.eraOf(c.year);
            let section = sections[sections.length - 1];
            if (!section || section.heading !== heading) {
                section = { heading, cards: [] };
                sections.push(section);
            }
            section.cards.push(cardHTML(c));
        });
        return sections.map(sec => `
            <h3 class="section-head reading-section"><span>${A.escapeHTML(sec.heading)}</span><span class="section-head-count">${sec.cards.length}</span></h3>
            <ul class="character-grid">${sec.cards.join('')}</ul>`).join('');
    }

    // Head-and-shoulders portrait (300x400 WebP), or the emblem on a gold
    // tint until the character has one, like an item card without a photo.
    // Next to a visible name, so the alt text stays empty.
    const EMBLEM = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M50 5 L30 55 L5 95 L25 95 L50 55 L75 95 L95 95 L70 55 Z" fill="currentColor"/></svg>';

    function portraitHTML(character, cls, lazy) {
        return character.image
            ? `<span class="character-portrait ${cls}"><img src="${A.escapeHTML(character.image)}" alt=""${lazy ? ' loading="lazy"' : ''}></span>`
            : `<span class="character-portrait character-portrait-none ${cls}">${EMBLEM}</span>`;
    }

    function cardHTML(character) {
        const esc = A.escapeHTML;
        const slug = characterSlug(character);
        const kind = kindLine(character);
        const games = character.games.length;
        const items = itemsOf(character).length;
        const pills = [
            games ? count(games, 'game', 'games') : '',
            items ? count(items, 'item', 'items') : ''
        ].filter(Boolean).map(text => `<span class="badge badge-plain">${text}</span>`).join('');
        return `
            <li>
                <a class="character-card" href="#characters/${slug}" data-character-slug="${slug}">
                    <span class="character-card-top">
                        ${portraitHTML(character, 'character-card-portrait', true)}
                        <span class="character-card-id">
                            ${kind ? `<span class="game-kind">${esc(kind)}</span>` : ''}
                            <h3 class="character-card-name">${esc(character.name)}</h3>
                            <span class="character-card-meta">${esc(bornLine(character))}</span>
                            ${character.aka ? `<span class="character-card-meta">Also known as ${esc(character.aka.join(', '))}</span>` : ''}
                            ${character.stories && !games ? `<span class="character-card-meta">${esc(character.stories)}</span>` : ''}
                        </span>
                    </span>
                    <span class="character-card-text">${esc(character.description)}</span>
                    ${pills ? `<span class="game-tile-foot">${pills}</span>` : ''}
                </a>
            </li>`;
    }

    // ---- A character's page ----
    function metaRow(label, valueHTML) {
        return `<span class="modal-meta-label">${label}</span><span class="modal-meta-value">${valueHTML}</span>`;
    }

    // "Arbaaz Mir (father), Pyara Kaur (mother)", each name a link to their
    // page, styled like the item modal's character links
    function familyHTML(character) {
        const esc = A.escapeHTML;
        return character.family.map(({ id, relation }) => {
            const relative = findCharacterById(id);
            return relative
                ? `<span class="character-relative"><a class="modal-reading-name" href="#characters/${characterSlug(relative)}">${esc(relative.name)}</a> <span class="character-relation">(${esc(relation)})</span></span>`
                : '';
        }).join('');
    }

    // A character's "aside" (js/characters.js): plain text in which
    // [words](https://address) becomes a link to another site
    function asideHTML(text) {
        return A.escapeHTML(text).replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,
            '<a class="link" href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    }

    function gameRowHTML(game) {
        const esc = A.escapeHTML;
        const slug = A.gameUrlSlug(game);
        return `
            <li>
                <a class="character-game" href="#games/${slug}">
                    <span class="game-dlc-cover">${game.image ? `<img src="${esc(game.image)}" alt="" loading="lazy">` : A.GAME_ICON}</span>
                    <span class="game-dlc-body">
                        <span class="game-kind">${esc(A.gameKindLine(game))}</span>
                        <span class="game-dlc-name">${esc(game.name)}</span>
                        <span class="reading-meta"><span>Released ${game.released.slice(0, 4)}</span></span>
                    </span>
                </a>
            </li>`;
    }

    // A game page's cast (js/games-view.js): the same compact rows, with a
    // small portrait, the side, the name and "Born 1459 · Renaissance"
    function characterRowHTML(character) {
        const esc = A.escapeHTML;
        const kind = kindLine(character);
        return `
            <li>
                <a class="character-game game-character" href="#characters/${characterSlug(character)}">
                    ${portraitHTML(character, 'game-character-portrait', true)}
                    <span class="game-dlc-body">
                        ${kind ? `<span class="game-kind">${esc(kind)}</span>` : ''}
                        <span class="game-dlc-name">${esc(character.name)}</span>
                        <span class="reading-meta"><span>${esc(bornLine(character))}</span></span>
                    </span>
                </a>
            </li>`;
    }

    function charactersOfGame(name) {
        return CHARACTERS.filter(c => c.games.includes(name)).sort(byName);
    }

    function pageHTML(character) {
        const esc = A.escapeHTML;
        const kind = kindLine(character);
        const games = gamesOf(character);
        const items = itemsOf(character);
        const owned = items.filter(item => A.getItemData(item.id).owned).length;
        const pct = items.length ? Math.round(owned / items.length * 100) : 0;
        const meta = [
            character.born ? metaRow('Born', esc(character.born)) : '',
            metaRow('Era', esc(A.eraOf(character.year))),
            character.aka ? metaRow('Also known as', esc(character.aka.join(', '))) : '',
            character.family ? metaRow('Family', familyHTML(character)) : '',
            character.stories ? metaRow('Stories', esc(character.stories)) : ''
        ].join('');
        const progress = items.length ? `
            <div class="character-progress">
                <span class="progress" aria-hidden="true"><span class="progress-fill" style="width:${Math.min(pct, 100)}%"></span></span>
                <span class="progress-count">${owned} / ${items.length}</span>
                <span class="character-progress-label">owned</span>
                <span class="progress-count">${pct}%</span>
            </div>` : '';
        const az = [...CHARACTERS].sort(byName);
        const at = az.indexOf(character);
        const prev = az[at - 1];
        const next = az[at + 1];
        return `
            <div class="page-head">
                <nav aria-label="Breadcrumb">
                    <ol class="crumbs">
                        <li><a href="#characters">Characters</a></li>
                        <li aria-current="page">${esc(character.name)}</li>
                    </ol>
                </nav>
                <h2 class="page-title">${esc(character.name)}</h2>
            </div>
            <div class="character-head">
                ${A.headShareHTML('character')}
                ${portraitHTML(character, 'character-head-portrait', false)}
                <div class="character-head-facts">
                    <div class="modal-badges-row">${kind ? `<span class="badge badge-accent modal-badge">${esc(kind)}</span>` : ''}</div>
                    <div class="modal-meta">${meta}</div>
                </div>
                <p class="character-description">${esc(character.description)}${character.aside ? ' ' + asideHTML(character.aside) : ''}</p>
                ${items.length ? `<div class="head-card-links"><button class="link" data-character-catalog="${character.id}">Show in the collection &rarr;</button></div>` : ''}
                ${progress}
            </div>
            ${A.familyTree.sectionHTML(character)}
            ${games.length ? `
                <h3 class="section-head reading-section"><span>Games</span><span class="section-head-count">${games.length}</span></h3>
                <ul class="character-games">${games.map(gameRowHTML).join('')}</ul>` : ''}
            <h3 class="section-head reading-section"><span>In the collection</span><span class="section-head-count">${items.length}</span></h3>
            ${items.length
                ? '<div class="items-grid character-items"></div>'
                : `<p class="character-none">No items of ${esc(character.name)} in the catalogue yet.</p>`}
            <nav class="series-pager" aria-label="Other characters">
                ${prev ? `<a class="link link-quiet" href="#characters/${characterSlug(prev)}"><span aria-hidden="true">&larr;</span> ${esc(prev.name)}</a>` : '<span></span>'}
                ${next ? `<a class="link link-quiet" href="#characters/${characterSlug(next)}">${esc(next.name)} <span aria-hidden="true">&rarr;</span></a>` : ''}
            </nav>`;
    }

    // `enter` fades the page in, when moving between the list and a page
    function render(enter = false) {
        const character = currentSlug ? findCharacterBySlug(currentSlug) : null;
        content.innerHTML = `<div${enter ? ' class="characters-page-enter"' : ''}>${character ? pageHTML(character) : listHTML()}</div>`;
        const grid = content.querySelector('.character-items');
        if (grid) {
            // The collection's own cards, newest catalogue entries last
            const fragment = document.createDocumentFragment();
            itemsOf(character).forEach(item => fragment.appendChild(A.createItemCard(item)));
            grid.appendChild(fragment);
        }
        // The family tree is laid out for the room it has, so it is drawn
        // once its section is on the page
        if (character) A.familyTree.draw(content.querySelector('[data-family-tree]'), character);
    }

    // Re-rendering resets the chip rows' scroll (phones scroll them
    // sideways): read it before, restore it after, then make sure each
    // active chip is visible (as the Games tab does)
    const CHIP_ROWS = ['.characters-groups', '.characters-games'];

    function chipRowScrolls() {
        return CHIP_ROWS.map(selector => content.querySelector(selector)?.scrollLeft || 0);
    }

    function restoreChipRows(scrolls) {
        CHIP_ROWS.forEach((selector, i) => {
            const row = content.querySelector(selector);
            if (!row) return;
            row.scrollLeft = scrolls[i];
            const active = row.querySelector('.chip.active');
            if (!active) return;
            if (active.offsetLeft < row.scrollLeft) {
                row.scrollLeft = active.offsetLeft;
            } else if (active.offsetLeft + active.offsetWidth > row.scrollLeft + row.clientWidth) {
                row.scrollLeft = active.offsetLeft + active.offsetWidth - row.clientWidth;
            }
        });
    }

    function updatePressed(selector, isOn) {
        content.querySelectorAll(selector).forEach(btn => {
            const on = isOn(btn);
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-pressed', String(on));
        });
    }

    // ---- View ----
    // `slug` opens that character's page; without one, the list. Coming
    // back from a page, the list returns to where it was, with focus on the
    // card that opened the page.
    function showCharacters(slug) {
        const wasVisible = isVisible();
        const prevSlug = wasVisible ? currentSlug : null;
        // Focus follows a link from this view or another one (now hidden,
        // like the item window); on a fresh load (focus on the body) it
        // stays where it is. The same rule as the Games view.
        const active = document.activeElement;
        const focusWasHere = view.contains(active)
            || (!!active && active !== document.body && !(active.isConnected && active.getClientRects().length > 0));
        let character = slug ? findCharacterBySlug(slug) : null;
        if (slug && !character) {
            // An unknown character: show the list
            history.replaceState(null, '', '#characters');
            slug = null;
        }
        A.hideMainContent('characters');
        document.getElementById('profileView').style.display = 'none';
        document.getElementById('leaderboardView').style.display = 'none';
        document.getElementById('readingView').style.display = 'none';
        document.getElementById('gamesView').style.display = 'none';
        view.style.display = '';
        if (wasVisible && !prevSlug && slug) listScroll = window.scrollY;
        currentSlug = slug;
        const changed = prevSlug !== slug;
        const chipScrolls = chipRowScrolls();
        render(wasVisible && changed);
        restoreChipRows(chipScrolls);
        if (slug) {
            if (prevSlug !== slug) window.scrollTo({ top: 0, behavior: 'instant' });
        } else if (prevSlug) {
            window.scrollTo({ top: listScroll, behavior: 'instant' });
        } else if (!wasVisible) {
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
        if (!changed || !focusWasHere) return;
        // The link that was clicked is gone: move focus to what replaced it
        const card = !slug && prevSlug && content.querySelector(`[data-character-slug="${CSS.escape(prevSlug)}"]`);
        const target = card || content.querySelector('.page-title');
        if (!card) target.tabIndex = -1;
        target.focus({ preventScroll: true });
    }

    // The collection changed (owned counts and the item cards)
    function refreshCharactersView() {
        if (!isVisible()) return;
        if (currentSlug) {
            render();
        } else {
            renderResults();
        }
    }

    content.addEventListener('input', (e) => {
        if (e.target.id !== 'charactersSearch') return;
        searchText = e.target.value;
        e.target.classList.toggle('is-set', searchText.trim() !== '');
        content.querySelector('[data-characters-clear-search]').classList.toggle('visible', searchText !== '');
        renderResults();
    });

    content.addEventListener('click', (e) => {
        // "Show in the collection": the grid filtered to this character
        // (Back returns to the page)
        const catalog = e.target.closest('[data-character-catalog]');
        if (catalog) {
            history.pushState(null, '', window.location.pathname + window.location.search);
            A.showMainContent();
            A.applyExclusiveFilter('character', catalog.dataset.characterCatalog);
            return;
        }
        // The family tree's heading opens and closes it; the choice holds
        // for every character's tree until the visit ends
        const treeHead = e.target.closest('[data-family-tree] > summary');
        if (treeHead) {
            A.familyTree.setOpen(!treeHead.parentElement.open);
            return;
        }
        if (e.target.closest('.head-card-share')) {
            const character = findCharacterBySlug(currentSlug);
            if (character) A.shareLink({ title: character.name, text: character.description, url: SITE_URL + '#characters/' + characterSlug(character) });
            return;
        }
        const modeBtn = e.target.closest('[data-characters-mode]');
        if (modeBtn) {
            setMode(modeBtn.dataset.charactersMode);
            updatePressed('[data-characters-mode]', btn => btn.dataset.charactersMode === getMode());
            renderResults();
            return;
        }
        const groupBtn = e.target.closest('[data-characters-group]');
        if (groupBtn) {
            currentGroup = groupBtn.dataset.charactersGroup;
            updatePressed('[data-characters-group]', btn => btn.dataset.charactersGroup === currentGroup);
            renderResults();
            return;
        }
        const gameBtn = e.target.closest('[data-characters-game]');
        if (gameBtn) {
            currentGame = gameBtn.dataset.charactersGame;
            updatePressed('[data-characters-game]', btn => btn.dataset.charactersGame === currentGame);
            renderResults();
            return;
        }
        if (e.target.closest('[data-characters-clear-search]')) {
            searchText = '';
            rerender();
            document.getElementById('charactersSearch').focus();
            return;
        }
        if (e.target.closest('[data-characters-clear]')) {
            searchText = '';
            currentGroup = '';
            currentGame = '';
            rerender();
            document.getElementById('charactersSearch').focus();
        }
    });

    function rerender() {
        const chipScrolls = chipRowScrolls();
        render();
        restoreChipRows(chipScrolls);
    }

    // A family tree is drawn when it opens (a closed one can't be measured).
    // Toggle events don't bubble, so this listens in the capture phase.
    content.addEventListener('toggle', (e) => {
        const tree = e.target;
        if (!tree.matches || !tree.matches('[data-family-tree]') || !currentSlug) return;
        if (A.familyTree.needsRedraw(tree)) A.familyTree.draw(tree, findCharacterBySlug(currentSlug));
    }, true);

    // A character's family tree fits itself to the page's width: draw it
    // again when that changes (a phone turned on its side, a window resized)
    let resizeTimer = 0;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (!isVisible() || !currentSlug) return;
            const tree = content.querySelector('[data-family-tree]');
            if (A.familyTree.needsRedraw(tree)) A.familyTree.draw(tree, findCharacterBySlug(currentSlug));
        }, 150);
    });

    // Expose on namespace
    A.showCharacters = showCharacters;
    A.refreshCharactersView = refreshCharactersView;
    A.characterSlug = characterSlug;
    A.findCharacterById = findCharacterById;
    A.charactersOfGame = charactersOfGame;   // a game's page (js/games-view.js)
    A.characterRowHTML = characterRowHTML;
    A.isCharacterPageOpen = (character) => isVisible() && currentSlug === characterSlug(character);

})();
