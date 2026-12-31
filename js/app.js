/* ============================================
   ACDb - Application Logic
   ============================================ */

// ---- Shared Namespace ----
window.ACDB = window.ACDB || {};

(function () {
    'use strict';

    // ---- State ----
    // Collections are keyed by each item's permanent numeric `id` (database.js).
    // The previous name-keyed collection under LEGACY_STORAGE_KEY is migrated
    // once (see migrateLegacyCollection) and kept as a backup until
    // LEGACY_BACKUP_EXPIRES, after which it is deleted from browsers that have
    // already migrated. Keep the migration itself until at least 2027-10-03 so
    // visitors returning after a long absence still get their collection.
    const STORAGE_KEY = 'acdb_collection_v2';
    const LEGACY_STORAGE_KEY = 'acdb_collection';
    const LEGACY_BACKUP_EXPIRES = Date.parse('2027-01-03');
    const UNREADABLE_KEY = 'acdb_collection_unreadable';   // a saved collection that failed to parse
    const FILTERS_KEY = 'acdb_filters';
    const API_URL = 'https://api.acdb.workers.dev';
    const SHARE_TOKEN_KEY = 'acdb_share_token';
    const SHARE_NAME_KEY = 'acdb_share_name';

    let collection = loadCollection();

    // Drop the name-keyed backup once its grace period is over, but only where
    // the id-keyed collection already exists (i.e. the migration has run).
    try {
        if (Date.now() >= LEGACY_BACKUP_EXPIRES && localStorage.getItem(STORAGE_KEY) !== null) {
            localStorage.removeItem(LEGACY_STORAGE_KEY);
        }
    } catch { /* storage unavailable */ }
    let selectedGames = new Set();
    let selectedCategories = new Set();
    let selectedTypes = new Set();
    let selectedMakers = new Set();
    let selectedSeries = new Set();
    let selectedCharacters = new Set();   // character ids, as strings (checkbox values)
    let statsSortMode = 'percent'; // 'percent', 'count', or 'timeline'
    let lastBarSortMode = 'percent'; // last non-timeline mode — used for non-game panels
    // currentItemId, galleryImages, galleryIndex — owned by modal.js

    // The selected-* Sets are reassigned (restoreFilters, change handlers),
    // so look them up by kind on demand instead of caching references.
    function selectionSetFor(kind) {
        switch (kind) {
            case 'game': return selectedGames;
            case 'category': return selectedCategories;
            case 'type': return selectedTypes;
            case 'maker': return selectedMakers;
            case 'series': return selectedSeries;
            case 'character': return selectedCharacters;
            default: throw new Error(`Unknown filter kind: ${kind}`);
        }
    }

    function clearAllSelections() {
        ['game', 'category', 'type', 'maker', 'series', 'character'].forEach(kind => selectionSetFor(kind).clear());
    }

    // The top N entries by year (highest first) get a "NEW" sticker, matching
    // the default "Year (Newest First)" sort. Ties broken by DB position so
    // more-recently-added items win when years match (ids grow with each
    // addition, so a higher id means added later).
    const NEW_BADGE_COUNT = 4;
    const NEW_ITEM_IDS = new Set(
        [...AC_DATABASE]
            .sort((a, b) => (b.year - a.year) || (b.id - a.id))
            .slice(0, NEW_BADGE_COUNT)
            .map(item => item.id)
    );

    // Short game names (shared between timeline and stats)
    const SHORT_GAME_NAMES = {
        "Assassin's Creed": "AC1",
        "Assassin's Creed II": "AC2",
        "Assassin's Creed Brotherhood": "Brotherhood",
        "Assassin's Creed Revelations": "Revelations",
        "Assassin's Creed III": "AC3",
        "Assassin's Creed III: Liberation": "Liberation",
        "Assassin's Creed IV: Black Flag": "Black Flag",
        "Assassin's Creed Rogue": "Rogue",
        "Assassin's Creed Unity": "Unity",
        "Assassin's Creed Chronicles: China": "China",
        "Assassin's Creed Chronicles: India": "India",
        "Assassin's Creed Chronicles: Russia": "Russia",
        "Assassin's Creed Syndicate": "Syndicate",
        "Assassin's Creed Origins": "Origins",
        "Assassin's Creed Odyssey": "Odyssey",
        "Assassin's Creed Valhalla": "Valhalla",
        "Assassin's Creed Mirage": "Mirage",
        "Assassin's Creed Shadows": "Shadows",
        "Assassin's Creed Black Flag Resynced": "Resynced",
        "Assassin's Creed (Movie)": "Movie",
        "General": "General"
    };

    // Chronological order — derived from SHORT_GAME_NAMES key order
    const GAME_ORDER = Object.keys(SHORT_GAME_NAMES);

    // ---- Item IDs ----
    // Every entry carries a permanent numeric `id` in database.js: never
    // changed, never reused. Names can now be edited freely without touching
    // anyone's collection. Flag a broken catalog loudly instead of silently
    // mixing up collection data.
    (function checkItemIds() {
        const seen = new Set();
        AC_DATABASE.forEach(item => {
            if (!Number.isInteger(item.id) || item.id <= 0) console.error('ACDb: item without a valid id:', item.name);
            else if (seen.has(item.id)) console.error('ACDb: duplicate item id', item.id, item.name);
            seen.add(item.id);
        });
    })();

    const ITEMS_BY_ID = new Map(AC_DATABASE.map(item => [item.id, item]));

    // Resolve a stored reference to an item. Accepts a numeric id (number or
    // numeric string) or, for data saved before ids existed, an item name.
    function findItemByRef(ref) {
        if (typeof ref === 'number' || (typeof ref === 'string' && /^\d+$/.test(ref))) {
            return ITEMS_BY_ID.get(Number(ref)) || null;
        }
        return AC_DATABASE.find(i => i.name === ref) || null;
    }

    // One-time migration of the name-keyed collection to id keys. Runs only
    // while the v2 key doesn't exist yet. Entries that don't match a current
    // item name are dropped, including numeric keys left from before the
    // April 2026 name migration: their positions have shifted since, so
    // mapping them would attach data to the wrong items.
    function migrateLegacyCollection() {
        let legacy;
        try {
            legacy = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) || '{}');
        } catch {
            return {};
        }
        const migrated = {};
        Object.entries(legacy).forEach(([key, data]) => {
            const item = /^\d+$/.test(key) ? null : AC_DATABASE.find(i => i.name === key);
            if (item) migrated[item.id] = data;
        });
        return migrated;
    }

    // ---- DOM References ----
    const dom = {
        totalItems: document.getElementById('totalItems'),
        ownedItems: document.getElementById('ownedItems'),
        completionPercent: document.getElementById('completionPercent'),
        progressFill: document.getElementById('progressFill'),
        searchInput: document.getElementById('searchInput'),
        clearSearch: document.getElementById('clearSearch'),
        filterGame: document.getElementById('filterGame'),
        filterCategory: document.getElementById('filterCategory'),
        filterType: document.getElementById('filterType'),
        filterMaker: document.getElementById('filterMaker'),
        filterSeries: document.getElementById('filterSeries'),
        filterCharacter: document.getElementById('filterCharacter'),
        filterOwned: document.getElementById('filterOwned'),
        sortBy: document.getElementById('sortBy'),
        viewGrid: document.getElementById('viewGrid'),
        viewList: document.getElementById('viewList'),
        gameTimeline: document.getElementById('gameTimeline'),
        itemsContainer: document.getElementById('itemsContainer'),
        noResults: document.getElementById('noResults'),
        eagleLine: document.getElementById('eagleLine'),
        suggestMissing: document.getElementById('suggestMissing'),
        suggestGithub: document.getElementById('suggestGithub'),
        suggestEmail: document.getElementById('suggestEmail'),
        modalOverlay: document.getElementById('modalOverlay'),
        modalClose: document.getElementById('modalClose'),
        modalImage: document.getElementById('modalImage'),
        modalBadge: document.getElementById('modalBadge'),
        modalBadgeType: document.getElementById('modalBadgeType'),
        modalTitle: document.getElementById('modalTitle'),
        modalGame: document.getElementById('modalGame'),
        modalYear: document.getElementById('modalYear'),
        modalId: document.getElementById('modalId'),
        modalDescription: document.getElementById('modalDescription'),
        modalContents: document.getElementById('modalContents'),
        modalMakerRow: document.getElementById('modalMakerRow'),
        modalMakerLabel: document.getElementById('modalMakerLabel'),
        modalMaker: document.getElementById('modalMaker'),
        modalMakerCount: document.getElementById('modalMakerCount'),
        modalSeriesRow: document.getElementById('modalSeriesRow'),
        modalSeries: document.getElementById('modalSeries'),
        modalSeriesCount: document.getElementById('modalSeriesCount'),
        modalReadLink: document.getElementById('modalReadLink'),
        modalReadLabel: document.getElementById('modalReadLabel'),
        modalOwned: document.getElementById('modalOwned'),
        modalWishlist: document.getElementById('modalWishlist'),
        modalHasBox: document.getElementById('modalHasBox'),
        modalCondition: document.getElementById('modalCondition'),
        modalCopies: document.getElementById('modalCopies'),
        modalNotes: document.getElementById('modalNotes'),
        copiesMinus: document.getElementById('copiesMinus'),
        copiesPlus: document.getElementById('copiesPlus'),
        galleryPrev: document.getElementById('galleryPrev'),
        galleryNext: document.getElementById('galleryNext'),
        galleryCounter: document.getElementById('galleryCounter'),
        galleryDots: document.getElementById('galleryDots'),
        // Export/Import
        exportBtn: document.getElementById('exportBtn'),
        importBtn: document.getElementById('importBtn'),
        importFile: document.getElementById('importFile'),
        modalPricePaid: document.getElementById('modalPricePaid'),
        modalAcquiredDate: document.getElementById('modalAcquiredDate'),
        modalReadingSection: document.getElementById('modalReadingSection'),
        modalHasRead: document.getElementById('modalHasRead'),
        modalReadDate: document.getElementById('modalReadDate'),
        modalReadingCollects: document.getElementById('modalReadingCollects'),
        resultsCount: document.getElementById('resultsCount'),
        searchReply: document.getElementById('searchReply'),
        searchReplyText: document.getElementById('searchReplyText'),
        searchRead: document.getElementById('searchRead'),
        searchReadParts: document.getElementById('searchReadParts'),
        searchReadMore: document.getElementById('searchReadMore'),
        statsDashboard: document.getElementById('statsDashboard'),
        statsToggle: document.getElementById('statsToggle'),
        statsPanel: document.getElementById('statsPanel'),
        statsByGame: document.getElementById('statsByGame'),
        statsByCategory: document.getElementById('statsByCategory'),
        statsByMaker: document.getElementById('statsByMaker'),
        statsByCondition: document.getElementById('statsByCondition'),
        statsReading: document.getElementById('statsReading'),
        statsSpending: document.getElementById('statsSpending'),
        statsSpendByCategory: document.getElementById('statsSpendByCategory'),
        statsByYear: document.getElementById('statsByYear'),
        statsCurrencyRow: document.getElementById('statsCurrencyRow'),
        statsCurrency: document.getElementById('statsCurrency'),
    };

    // ---- Collection Persistence ----
    // Entries are normalized on load (sync.js), so whatever reached storage
    // (an old import, a hand edit) has the shape the rest of the app expects
    // and holds no markup. Edit times are kept as they are.
    function cleanCollection(raw) {
        const clean = {};
        Object.entries(raw).forEach(([id, data]) => {
            if (!data || typeof data !== 'object') return;
            clean[id] = ACDB.normalizeItemData(data);
            if (Number.isFinite(data.updatedAt)) clean[id].updatedAt = data.updatedAt;
        });
        return clean;
    }

    function loadCollection() {
        let data;
        try {
            data = localStorage.getItem(STORAGE_KEY);
        } catch {
            return {};
        }
        if (data !== null) {
            let parsed = null;
            try {
                parsed = JSON.parse(data);
            } catch { /* handled below */ }
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return cleanCollection(parsed);
            // Unreadable: set the raw text aside before the next save replaces it.
            ACDB.store.set(UNREADABLE_KEY, data);
            return {};
        }
        // First load with id keys: migrate the name-keyed collection once.
        const migrated = cleanCollection(migrateLegacyCollection());
        ACDB.store.set(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
    }

    // A failed save (storage full or blocked) keeps the edit in memory, where
    // sync can still send it; say so once.
    let saveFailureShown = false;

    function saveCollection() {
        if (ACDB.store.set(STORAGE_KEY, JSON.stringify(collection)) || saveFailureShown) return;
        saveFailureShown = true;
        ACDB.showToast("Couldn't save in this browser. Use Back up to file to keep your changes.", 'error');
    }

    function getItemData(id) {
        return collection[id] || {
            owned: false,
            wishlist: false,
            hasBox: false,
            condition: '',
            copies: 0,
            pricePaid: '',
            acquiredDate: '',
            notes: '',
            hasRead: false,
            readDate: ''
        };
    }

    // ---- Coverage ----
    // A collected edition lists the items it reprints in "collects", so
    // owning it means having those stories. Built once: item id -> the
    // editions that collect it.
    const COLLECTED_IN = new Map();
    AC_DATABASE.forEach(edition => (edition.collects || []).forEach(partId => {
        if (!COLLECTED_IN.has(partId)) COLLECTED_IN.set(partId, []);
        COLLECTED_IN.get(partId).push(edition);
    }));

    // The owned item that gives you this one: the item itself, or an owned
    // edition that collects it. null when you have it in no edition.
    function coveringItem(id) {
        if (getItemData(id).owned) return ITEMS_BY_ID.get(id) || null;
        for (const edition of COLLECTED_IN.get(id) || []) {
            const cover = coveringItem(edition.id);
            if (cover) return cover;
        }
        return null;
    }

    // The "Missing Stories" filter: story publications you have in no
    // edition, each story once. A collected edition drops out once you have
    // any part of it (the parts you lack show on their own), and a single
    // drops out while an edition that collects it is listed.
    function isMissingStory(item) {
        if (!ACDB.isReadable(item) || coveringItem(item.id)) return false;
        if ((item.collects || []).some(partId => coveringItem(partId))) return false;
        return !(COLLECTED_IN.get(item.id) || []).some(isMissingStory);
    }

    // Every edit goes through here. `updatedAt` lets cloud sync (sync.js)
    // keep the newest edit per item; export lists its fields explicitly, so
    // the timestamp never ends up in export files.
    function setItemData(id, data) {
        collection[id] = { ...data, updatedAt: ACDB.syncNow() };
        saveCollection();
        ACDB.onLocalChange(id);
    }

    // Many edits at once (import): one save and one sync nudge.
    // `changes` maps item id -> data.
    function setItemsData(changes) {
        const updatedAt = ACDB.syncNow();
        Object.entries(changes).forEach(([id, data]) => {
            collection[id] = { ...data, updatedAt };
        });
        saveCollection();
        ACDB.onLocalChange();
    }

    // ---- Multi-Select Helpers ----
    function getSelectedValues(multiSelectEl) {
        const checked = multiSelectEl.querySelectorAll('.multi-select-option input:checked');
        return new Set([...checked].map(cb => cb.value));
    }

    function updateMultiSelectLabel(multiSelectEl) {
        const placeholder = multiSelectEl.dataset.placeholder;
        const selected = getSelectedValues(multiSelectEl);
        const label = multiSelectEl.querySelector('.multi-select-label');

        if (selected.size === 0) {
            label.textContent = placeholder;
            multiSelectEl.classList.remove('has-selection');
        } else if (selected.size === 1) {
            const option = multiSelectEl.querySelector('.multi-select-option input:checked');
            label.textContent = option?.closest('.multi-select-option').dataset.name || [...selected][0];
            multiSelectEl.classList.add('has-selection');
        } else {
            const noun = placeholder.replace('All ', '');
            label.textContent = `${selected.size} ${noun}`;
            multiSelectEl.classList.add('has-selection');
        }
        // Full text on hover — the label may be ellipsised in the toolbar
        label.title = label.textContent;
        sortMultiSelectOptions(multiSelectEl);
    }

    function sortMultiSelectOptions(multiSelectEl) {
        const container = multiSelectEl.querySelector('.multi-select-options');
        const options = [...container.querySelectorAll('.multi-select-option')];

        // Tag each option with its original index if not already done
        options.forEach((opt, i) => {
            if (!opt.dataset.origIndex) opt.dataset.origIndex = i;
        });

        // Remove existing separator
        const existing = container.querySelector('.multi-select-separator');
        if (existing) existing.remove();

        options.sort((a, b) => {
            const aChecked = a.querySelector('input').checked;
            const bChecked = b.querySelector('input').checked;
            if (aChecked !== bChecked) return aChecked ? -1 : 1;
            // Within each group, restore original insertion order
            return parseInt(a.dataset.origIndex) - parseInt(b.dataset.origIndex);
        });
        options.forEach(opt => container.appendChild(opt));

        // Add separator between checked and unchecked
        const checkedCount = options.filter(o => o.querySelector('input').checked).length;
        if (checkedCount > 0 && checkedCount < options.length) {
            const sep = document.createElement('div');
            sep.className = 'multi-select-separator';
            options[checkedCount - 1].after(sep);
        }
    }

    function setMultiSelectValues(multiSelectEl, valuesSet) {
        multiSelectEl.querySelectorAll('.multi-select-option input').forEach(cb => {
            cb.checked = valuesSet.has(cb.value);
        });
        updateMultiSelectLabel(multiSelectEl);
    }

    function clearMultiSelect(multiSelectEl) {
        multiSelectEl.querySelectorAll('.multi-select-option input').forEach(cb => {
            cb.checked = false;
        });
        updateMultiSelectLabel(multiSelectEl);
    }

    // Build one "☐ Value (count)" row for a multi-select dropdown. `name`
    // is shown when the value isn't readable (a character's id); `also`
    // is extra text the dropdown's search matches (a character's other names).
    function createMultiSelectOption(value, count, name = value, also = '') {
        const label = document.createElement('label');
        label.className = 'multi-select-option';
        label.dataset.name = name;
        label.dataset.search = searchKey(`${name} ${also}`);
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.value = value;
        const check = document.createElement('span');
        check.className = 'multi-select-check';
        const text = document.createElement('span');
        text.className = 'multi-select-text';
        text.textContent = `${name} (${count})`;
        label.appendChild(cb);
        label.appendChild(check);
        label.appendChild(text);
        return label;
    }

    // Filters cascade top-down: game → category → type → maker → series.
    // Each level only offers values present in the items matching the levels
    // above it. `level` names the filter being populated; items are narrowed
    // by every filter *before* it in CASCADE_ORDER.
    const CASCADE_ORDER = ['game', 'category', 'type', 'maker', 'series'];
    const CASCADE_CONTROLS = {
        game: dom.filterGame,
        category: dom.filterCategory,
        type: dom.filterType,
        maker: dom.filterMaker,
        series: dom.filterSeries,
    };

    function getItemsUpstreamOf(level) {
        let items = AC_DATABASE;
        for (const key of CASCADE_ORDER) {
            if (key === level) break;
            const selected = getSelectedValues(CASCADE_CONTROLS[key]);
            if (selected.size > 0) items = items.filter(i => selected.has(i[key]));
        }
        return items;
    }

    // Rebuild a cascading multi-select from the items upstream of it, prune
    // selections that are no longer offered, and re-apply what remains.
    function populateCascadeFilter(level, selectedSet, compare) {
        const multiSelectEl = CASCADE_CONTROLS[level];
        const optionsContainer = multiSelectEl.querySelector('.multi-select-options');
        optionsContainer.innerHTML = '';

        const relevantItems = getItemsUpstreamOf(level);
        const values = [...new Set(relevantItems.map(i => i[level]).filter(Boolean))].sort(compare);

        selectedSet.forEach(v => { if (!values.includes(v)) selectedSet.delete(v); });

        values.forEach(value => {
            const count = relevantItems.filter(i => i[level] === value).length;
            optionsContainer.appendChild(createMultiSelectOption(value, count));
        });
        setMultiSelectValues(multiSelectEl, selectedSet);
        return values;
    }

    function populateCategoryFilter() {
        populateCascadeFilter('category', selectedCategories);
    }

    function populateTypeFilter() {
        populateCascadeFilter('type', selectedTypes);
    }

    // The makers and publishers of the items above (an item's "maker"), A to
    // Z whatever their capitals ("harmonia mundi" among the H's). Nearly
    // every item has one; the control hides when none of those items does.
    function populateMakerFilter() {
        const makers = populateCascadeFilter('maker', selectedMakers,
            (a, b) => searchKey(a).localeCompare(searchKey(b), 'en'));
        dom.filterMaker.hidden = makers.length === 0;
    }

    // Only part of the catalogue belongs to a series (comics, graphic novels,
    // manga). The control disappears when nothing upstream has one, so it
    // never shows an empty dropdown for, say, statues.
    function populateSeriesFilter() {
        const seriesNames = populateCascadeFilter('series', selectedSeries);
        dom.filterSeries.hidden = seriesNames.length === 0;
    }

    // The characters the items above show (an item's "characters" field
    // lists several), A to Z, with how many of those items show each. Like
    // the series, it's after every other filter, so it narrows nothing above
    // it, and it hides when none of those items has a character.
    function populateCharacterFilter() {
        const optionsContainer = dom.filterCharacter.querySelector('.multi-select-options');
        optionsContainer.innerHTML = '';
        const counts = new Map();
        getItemsUpstreamOf('character').forEach(item => (item.characters || []).forEach(id => {
            counts.set(id, (counts.get(id) || 0) + 1);
        }));
        const shown = CHARACTERS.filter(c => counts.has(c.id))
            .sort((a, b) => searchKey(a.name).localeCompare(searchKey(b.name), 'en'));
        const ids = new Set(shown.map(c => String(c.id)));
        selectedCharacters.forEach(id => { if (!ids.has(id)) selectedCharacters.delete(id); });
        shown.forEach(c => optionsContainer.appendChild(
            createMultiSelectOption(String(c.id), counts.get(c.id), c.name, (c.aka || []).join(' '))));
        setMultiSelectValues(dom.filterCharacter, selectedCharacters);
        dom.filterCharacter.hidden = shown.length === 0;
    }

    // Re-run every cascading dropdown below the game filter.
    function populateDependentFilters() {
        populateCategoryFilter();
        populateTypeFilter();
        populateMakerFilter();
        populateSeriesFilter();
        populateCharacterFilter();
    }

    function syncTimelineToSelectedGames() {
        document.querySelectorAll('.timeline-btn').forEach(btn => {
            if (btn.dataset.game === '') {
                btn.classList.toggle('active', selectedGames.size === 0);
            } else {
                btn.classList.toggle('active', selectedGames.has(btn.dataset.game));
            }
            btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
        });
    }

    // ---- Populate Filters ----
    function initFilters() {
        // Clear existing options
        const gameOptionsContainer = dom.filterGame.querySelector('.multi-select-options');
        gameOptionsContainer.innerHTML = '';
        const catOptionsContainer = dom.filterCategory.querySelector('.multi-select-options');
        catOptionsContainer.innerHTML = '';
        const timelineInner = dom.gameTimeline.querySelector('.timeline-inner');
        timelineInner.innerHTML = '';

        // Games - sorted chronologically
        const games = [...new Set(AC_DATABASE.map(i => i.game))];

        const sortedGames = GAME_ORDER.filter(g => games.includes(g));
        // Add any games not in our predefined order
        games.forEach(g => { if (!sortedGames.includes(g)) sortedGames.push(g); });

        sortedGames.forEach(game => {
            const count = AC_DATABASE.filter(i => i.game === game).length;
            gameOptionsContainer.appendChild(createMultiSelectOption(game, count));
        });
        setMultiSelectValues(dom.filterGame, selectedGames);

        populateDependentFilters();

        // Timeline buttons
        const allBtn = document.createElement('button');
        allBtn.className = 'chip timeline-btn active';
        allBtn.setAttribute('aria-pressed', 'true');
        allBtn.textContent = 'All';
        allBtn.dataset.game = '';
        timelineInner.appendChild(allBtn);

        sortedGames.forEach(game => {
            const btn = document.createElement('button');
            btn.className = 'chip timeline-btn';
            btn.setAttribute('aria-pressed', 'false');
            // Short display names
            btn.textContent = SHORT_GAME_NAMES[game] || game;
            btn.dataset.game = game;

            // Count items per game
            const count = AC_DATABASE.filter(i => i.game === game).length;
            btn.title = `${game} (${count} items)`;

            timelineInner.appendChild(btn);
        });
    }

    // ---- Render Items ----
    // Search text: case, accents and apostrophes ignored ("altair" finds
    // Altaïr, "obrien" O'Brien), as on the Games and Characters tabs
    function searchKey(text) {
        return ACDB.search.key(text);
    }

    // The search box takes plain questions ("statues before 2012", "comics
    // I haven't read"): js/search.js reads the text into a question to ask
    // of every item. Read once per text.
    let searchText = null;
    let searchQuery = null;
    function readSearch() {
        if (dom.searchInput.value !== searchText) {
            searchText = dom.searchInput.value;
            searchQuery = ACDB.search.parse(searchText);
        }
        return searchQuery;
    }

    // "Also show N that mention …" on the "Understood as" line: the search
    // text whose kind, game and year words also let in the items that only
    // mention them. It lasts until the text changes.
    let wideSearchText = null;
    function searchIsWide() {
        return wideSearchText !== null && wideSearchText === dom.searchInput.value;
    }

    // Owned / read status, for the status dropdown and for status words in
    // the search. The read ones and "Missing Stories" only ever show story
    // publications, the only items with a read status.
    function hasStatus(item, status) {
        const data = getItemData(item.id);
        switch (status) {
            case 'owned': return data.owned;
            case 'unowned': return !data.owned;
            case 'missing': return isMissingStory(item);
            case 'wishlist': return data.wishlist;
            case 'unwished': return !data.wishlist;   // search only: "not on my wishlist"
            case 'read': return ACDB.isReadable(item) && data.hasRead;
            case 'unread': return ACDB.isReadable(item) && !data.hasRead;
            default: return true;
        }
    }

    // The statuses in force: the dropdown's, and any asked for in the search
    function activeStatuses() {
        return [dom.filterOwned.value, ...readSearch().statuses].filter(Boolean);
    }

    // The items the search and the filters leave, in catalog order
    function filterItems(wide) {
        const query = readSearch();
        const gameFilters = getSelectedValues(dom.filterGame);
        const categoryFilters = getSelectedValues(dom.filterCategory);
        const typeFilters = getSelectedValues(dom.filterType);
        const makerFilters = getSelectedValues(dom.filterMaker);
        const seriesFilters = getSelectedValues(dom.filterSeries);
        const characterFilters = getSelectedValues(dom.filterCharacter);
        const ownedFilter = dom.filterOwned.value;

        return AC_DATABASE.filter(item => {
            // Search (js/search.js); its status words are checked like the dropdown's
            if (!query.matches(item, { wide, hasStatus })) return false;
            // Game (empty set = all)
            if (gameFilters.size > 0 && !gameFilters.has(item.game)) return false;
            // Category (empty set = all)
            if (categoryFilters.size > 0 && !categoryFilters.has(item.category)) return false;
            // Type (empty set = all)
            if (typeFilters.size > 0 && !typeFilters.has(item.type)) return false;
            // Maker (empty set = all; items without a maker never match a selection)
            if (makerFilters.size > 0 && !makerFilters.has(item.maker)) return false;
            // Series (empty set = all; items without a series never match a selection)
            if (seriesFilters.size > 0 && !seriesFilters.has(item.series)) return false;
            // Characters (empty set = all; an item showing any of them matches)
            if (characterFilters.size > 0 && !(item.characters || []).some(id => characterFilters.has(String(id)))) return false;
            // Owned / read status
            if (ownedFilter && !hasStatus(item, ownedFilter)) return false;
            return true;
        });
    }

    // Put a list of items, given in catalog order, in the order a Sort pick
    // asks for (the collection's, and a profile's in js/sharing.js). Sorts
    // the list itself; any other value leaves it in catalog order.
    function sortItems(items, sortValue) {
        if (sortValue === 'year-asc') items.sort((a, b) => a.year - b.year);
        else if (sortValue === 'year-desc') items.sort((a, b) => (b.year - a.year) || (AC_DATABASE.indexOf(b) - AC_DATABASE.indexOf(a)));
        else if (sortValue === 'name-asc') items.sort((a, b) => a.name.localeCompare(b.name));
        else if (sortValue === 'name-desc') items.sort((a, b) => b.name.localeCompare(a.name));
        else if (sortValue === 'recent') items.sort((a, b) => AC_DATABASE.indexOf(b) - AC_DATABASE.indexOf(a));
        return items;
    }

    function getFilteredItems() {
        return sortItems(filterItems(searchIsWide()), dom.sortBy.value);
    }

    // "Suggest a missing item" in the empty state: only for a search, since an
    // empty filter (say, an empty wishlist) doesn't mean the catalogue lacks
    // anything; the same goes for a search that asks about the visitor's own
    // collection ("my wishlist"). The search text pre-fills the GitHub form
    // and the email.
    const SUGGEST_FORM = 'https://github.com/ThePrivateGeek/ACDb/issues/new?template=missing-item.yml';
    const SUGGEST_EMAIL = 'mailto:info@theprivategeek.com';

    function updateSuggestMissing() {
        const query = dom.searchInput.value.trim();
        dom.suggestMissing.hidden = !query || readSearch().statuses.length > 0;
        if (dom.suggestMissing.hidden) return;
        const enc = encodeURIComponent;
        dom.suggestGithub.href = `${SUGGEST_FORM}&title=${enc('Missing item: ' + query)}&item-name=${enc(query)}`;
        const body = [
            `Item name: ${query}`,
            'Category (statue, figurine, comic, novel, collector\'s edition...):',
            'Game:',
            'Maker or publisher:',
            'Release year:',
            'Product link:',
            'Contents and anything else:',
        ].join('\r\n');   // mailto bodies want CRLF (RFC 6068)
        dom.suggestEmail.href = `${SUGGEST_EMAIL}?subject=${enc('Missing item: ' + query)}&body=${enc(body)}`;
    }

    function renderItems() {
        if (!searchIsWide()) wideSearchText = null;
        eagleTyped = ACDB.search.isEagleVision(dom.searchInput.value);
        dayTyped = ACDB.search.isACDay(dom.searchInput.value);
        const items = getFilteredItems();
        dom.itemsContainer.innerHTML = '';
        updateResultsCount(items);

        const fragment = document.createDocumentFragment();
        items.forEach(item => {
            fragment.appendChild(createCard(item));
        });
        dom.itemsContainer.appendChild(fragment);

        updateStats();
        updateFilterCount();
        saveFilters();
        ACDB.renderSyncBanner();
        ACDB.refreshReadingView();
        ACDB.refreshGamesView();
        ACDB.refreshCharactersView();
    }

    // After an edit to a few items (the item window, a Read switch): update
    // their cards instead of redrawing all of them. An edit can only add or
    // drop cards when a status is asked for (owned, wishlist, read, Missing
    // Stories; in the dropdown or in the search), so then the whole list is
    // redrawn.
    function refreshItems(ids) {
        if (activeStatuses().length > 0) {
            renderItems();
            return;
        }
        ids.forEach(id => {
            const card = dom.itemsContainer.querySelector(`.item-card[data-id="${id}"]`);
            const item = card && AC_DATABASE.find(i => i.id === id);
            if (item) updateCard(card, createCard(item));
        });
        updateResultsCount(getFilteredItems());   // "· 3 owned"
        updateStats();
        ACDB.renderSyncBanner();
        ACDB.refreshReadingView();
        ACDB.refreshGamesView();
        ACDB.refreshCharactersView();
    }

    // Copy what an edit can change (the status class, the Owned/Wishlist/Read
    // badges, the condition) from a freshly made card. Swapping the whole
    // card would make the browser lay out the entire grid again (about 0.1 s
    // on a phone), and this keeps the loaded image too.
    function updateCard(card, fresh) {
        card.className = fresh.className;
        ['.card-badges', '.card-footer'].forEach(sel => card.querySelector(sel).replaceWith(fresh.querySelector(sel)));
    }

    // "Understood as  Statue · before 2012 · “ezio”" above the count: how
    // the search text was read, when it was read as more than plain words.
    // The button lets in (or takes out again) the items that only mention a
    // word read as a kind, a game or a year: a collector's edition with a
    // statue in it, under "statues". `shown` is how many items are listed.
    function updateSearchRead(shown) {
        const query = readSearch();
        dom.searchRead.hidden = query.understood.length === 0;
        if (dom.searchRead.hidden) return;
        dom.searchReadParts.textContent = query.understood.join(' · ');
        const wide = searchIsWide();
        let extra = 0;
        if (query.mentionWords.length > 0) {
            extra = wide ? shown - filterItems(false).length : filterItems(true).length - shown;
        }
        dom.searchReadMore.hidden = extra <= 0;
        if (extra <= 0) return;
        const words = query.mentionWords.length === 1 ? `“${query.mentionWords[0]}”` : 'these words';
        const mention = extra === 1 ? 'mentions' : 'mention';
        dom.searchReadMore.textContent = wide
            ? `Hide the ${extra} that only ${mention} ${words}`
            : `Also show ${extra} that ${mention} ${words}`;
    }

    function updateResultsCount(items) {
        // An Easter egg: a line of the Creed gets the next line back
        const reply = ACDB.search.reply(dom.searchInput.value);
        dom.searchReply.hidden = !reply;
        dom.searchReplyText.textContent = reply || '';
        updateSearchRead(items.length);
        if (items.length === 0) {
            dom.noResults.style.display = '';   // the stylesheet's centred grid
            dom.resultsCount.textContent = '';
            updateSuggestMissing();
        } else {
            dom.noResults.style.display = 'none';
            const total = AC_DATABASE.length;
            if (items.length === total) {
                dom.resultsCount.textContent = `Showing all ${total} items`;
            } else {
                const filteredOwned = items.filter(item => getItemData(item.id).owned).length;
                // One status asked for (in the dropdown or in the search)
                // words the count; two ("owned" and "not read") don't
                const statuses = new Set(activeStatuses());
                const ownedFilter = statuses.size === 1 ? [...statuses][0] : '';
                if (ownedFilter === 'owned') {
                    dom.resultsCount.textContent = `Showing ${items.length} owned items`;
                } else if (ownedFilter === 'unowned') {
                    dom.resultsCount.textContent = `Showing ${items.length} unowned items`;
                } else if (ownedFilter === 'missing') {
                    dom.resultsCount.textContent = `Showing ${items.length} missing ${items.length === 1 ? 'story' : 'stories'}`;
                } else if (ownedFilter === 'read') {
                    dom.resultsCount.textContent = `Showing ${items.length} read items`;
                } else if (ownedFilter === 'unread') {
                    dom.resultsCount.textContent = `Showing ${items.length} unread items`;
                } else {
                    dom.resultsCount.textContent = filteredOwned > 0
                        ? `Showing ${items.length} of ${total} items · ${filteredOwned} owned`
                        : `Showing ${items.length} of ${total} items`;
                }
            }
        }
    }

    function createCard(item) {
        const data = getItemData(item.id);
        const card = document.createElement('a');
        card.className = 'item-card';
        card.href = '#' + getItemSlug(item);
        if (data.owned) card.classList.add('owned');
        if (data.wishlist && !data.owned) card.classList.add('wishlist');
        card.dataset.id = item.id;

        const conditionHTML = data.condition
            ? `<span class="badge card-condition condition-${escapeHTML(data.condition)}">${escapeHTML(formatCondition(data.condition))}</span>`
            : '';

        const thumbPath = Array.isArray(item.image) && item.image.length > 0 ? item.image[0] : null;
        const imageHTML = thumbPath
            ? `<img ${ACDB.thumbSrcAttrs(thumbPath)} alt="${escapeHTML(item.name)}" loading="lazy">
               <svg viewBox="0 0 100 100" class="placeholder-icon" style="display:none;">
                   <use href="${ACDB.EMBLEM_HREF}"/><use href="${ACDB.EMBLEM_DB_HREF}"/>
               </svg>`
            : `<svg viewBox="0 0 100 100" class="placeholder-icon">
                   <use href="${ACDB.EMBLEM_HREF}"/><use href="${ACDB.EMBLEM_DB_HREF}"/>
               </svg>`;

        const newBadgeHTML = NEW_ITEM_IDS.has(item.id)
            ? '<span class="badge-new">NEW</span>'
            : '';

        card.innerHTML = `
            ${newBadgeHTML}
            <div class="card-image">
                ${imageHTML}
                <div class="card-badges">
                    ${data.owned ? '<span class="badge badge-owned">Owned</span>' : ''}
                    ${data.wishlist && !data.owned ? '<span class="badge badge-wishlist">Wishlist</span>' : ''}
                    ${data.hasRead && ACDB.isReadable(item) ? '<span class="badge badge-read">Read</span>' : ''}
                </div>
            </div>
            <div class="card-body">
                <div class="card-game-row">
                    <div class="card-game">${escapeHTML(item.game)}</div>
                    <span class="badge badge-plain item-id">#${item.id}</span>
                </div>
                <div class="card-title">${escapeHTML(item.name)}</div>
                <div class="card-description">${escapeHTML(item.description)}</div>
                <div class="card-footer">
                    <span class="card-year">${item.year}</span>
                    <span class="badge badge-plain card-type">${escapeHTML(item.type)}</span>
                    ${conditionHTML}
                </div>
            </div>
        `;

        // Handle broken images: a missing small copy falls back to the full
        // image, anything else shows the placeholder SVG
        const cardImg = card.querySelector('.card-image img');
        if (cardImg) {
            cardImg.addEventListener('error', function () {
                if (ACDB.loadFullImage(this)) return;
                this.style.display = 'none';
                this.nextElementSibling.style.display = 'flex';
            });
        }

        card.addEventListener('click', (e) => {
            // Let Ctrl+click / middle-click open in new tab naturally
            if (e.ctrlKey || e.metaKey || e.button === 1) return;
            e.preventDefault();
            // The card is passed along so closing the window puts focus back
            // on it (a click doesn't focus a link in every browser)
            if (card.closest('#profileItemsGrid')) {
                ACDB.openReadOnlyModal(item.id, card);
            } else if (card.closest('#charactersView, #gamesView')) {
                // A character's or a game's items open over their page
                ACDB.openModalOverView(item.id, card);
            } else {
                openModal(item.id, false, card);
            }
        });
        return card;
    }

    // formatCondition — moved to utils.js
    const formatCondition = ACDB.formatCondition;

    // ---- Stats ----
    // updateStats — moved to stats.js
    const updateStats = ACDB.updateStats;

    // ---- Modal, Gallery, Lightbox — moved to modal.js ----
    const openModal = ACDB.openModal;
    const closeModal = ACDB.closeModal;
    const saveModalData = ACDB.saveModalData;
    const galleryPrev = ACDB.galleryPrev;
    const galleryNext = ACDB.galleryNext;
    const lightbox = ACDB.lightbox;



    // Number of active filter values, on the phone "Filters" button. Also marks
    // the search box and status filter when set (the multi-selects mark
    // themselves with .has-selection).
    function updateFilterCount() {
        dom.searchInput.classList.toggle('is-set', dom.searchInput.value.trim() !== '');
        dom.filterOwned.classList.toggle('is-set', dom.filterOwned.value !== '');
        const count = selectedGames.size + selectedCategories.size + selectedTypes.size
            + selectedMakers.size + selectedSeries.size + selectedCharacters.size + (dom.filterOwned.value ? 1 : 0);
        const badge = document.getElementById('filtersCount');
        badge.textContent = count;
        badge.hidden = count === 0;
        document.getElementById('filtersToggle').setAttribute('aria-label', count ? `Filters, ${count} active` : 'Filters');
    }

    // ---- Filter Persistence ----
    function saveFilters() {
        const filters = {
            search: dom.searchInput.value,
            games: [...selectedGames],
            categories: [...selectedCategories],
            types: [...selectedTypes],
            makers: [...selectedMakers],
            series: [...selectedSeries],
            characters: [...selectedCharacters],
            owned: dom.filterOwned.value,
            sort: dom.sortBy.value
        };
        ACDB.store.set(FILTERS_KEY, JSON.stringify(filters));
    }

    function restoreFilters() {
        try {
            const data = localStorage.getItem(FILTERS_KEY);
            if (!data) return;
            const filters = JSON.parse(data);

            if (filters.search) {
                dom.searchInput.value = filters.search;
                dom.clearSearch.classList.toggle('visible', filters.search.length > 0);
            }
            if (filters.games && filters.games.length > 0) {
                selectedGames = new Set(filters.games);
                setMultiSelectValues(dom.filterGame, selectedGames);
                syncTimelineToSelectedGames();
            }
            if (filters.categories && filters.categories.length > 0) {
                selectedCategories = new Set(filters.categories);
            }
            populateCategoryFilter();
            if (filters.types && filters.types.length > 0) {
                selectedTypes = new Set(filters.types);
            }
            populateTypeFilter();
            if (filters.makers && filters.makers.length > 0) {
                selectedMakers = new Set(filters.makers);
            }
            populateMakerFilter();
            if (filters.series && filters.series.length > 0) {
                selectedSeries = new Set(filters.series);
            }
            populateSeriesFilter();
            if (filters.characters && filters.characters.length > 0) {
                selectedCharacters = new Set(filters.characters.map(String));
            }
            populateCharacterFilter();
            if (filters.owned) dom.filterOwned.value = filters.owned;
            if (filters.sort) dom.sortBy.value = filters.sort;
        } catch { /* ignore corrupt data */ }
    }

    // ---- Stats Dashboard — moved to stats.js ----
    const renderStatsDashboard = ACDB.renderStatsDashboard;

    // ---- Collection Export / Import — moved to collection.js ----
    const exportCollection = ACDB.exportCollection;
    const importCollection = ACDB.importCollection;

    // checkCompletionCelebration — moved to stats.js
    const checkCompletionCelebration = ACDB.checkCompletionCelebration;

    // showToast — moved to utils.js
    const showToast = ACDB.showToast;

    // ---- Sharing, Profile, Leaderboard — moved to sharing.js ----
    const getOwnedItemIds = ACDB.getOwnedItemIds;
    const isShared = ACDB.isShared;
    const updateShareButton = ACDB.updateShareButton;
    const openShareModal = ACDB.openShareModal;
    const closeShareModal = ACDB.closeShareModal;
    const showMainContent = ACDB.showMainContent;
    const hideMainContent = ACDB.hideMainContent;
    const showProfile = ACDB.showProfile;
    const showLeaderboard = ACDB.showLeaderboard;

    // ---- URL Hash Routing ----
    // slugify — moved to utils.js
    const slugify = ACDB.slugify;

    function getItemSlug(item) {
        return slugify(item.name);
    }

    function findItemBySlug(slug) {
        const item = AC_DATABASE.find(i => slugify(i.name) === slug);
        if (item) return item;
        // A link from before the item was renamed (js/slug-aliases.js)
        if (Object.prototype.hasOwnProperty.call(SLUG_ALIASES, slug)) {
            return AC_DATABASE.find(i => i.id === SLUG_ALIASES[slug]);
        }
        return undefined;
    }

    let suppressHashChange = false;
    let readOnlyHashPushed = false;
    let readOnlyPushedHash = '';
    let lightboxHashPushed = false;
    let lightboxPushedHash = '';
    let suppressNextPopstate = false;

    function setHash(item) {
        suppressHashChange = true;
        history.pushState(null, '', '#' + getItemSlug(item));
        suppressHashChange = false;
    }

    function clearHash() {
        suppressHashChange = true;
        history.pushState(null, '', window.location.pathname + window.location.search);
        suppressHashChange = false;
    }

    // Push a duplicate history entry when the read-only modal opens, so that
    // pressing the browser back button pops this duplicate (closing the modal)
    // instead of navigating away from the current view.
    function pushReadOnlyHistoryState() {
        readOnlyPushedHash = window.location.hash;
        history.pushState(null, '', window.location.href);
        readOnlyHashPushed = true;
    }

    // Pop the duplicate history entry when the read-only modal closes via
    // X/Esc/overlay, so the history stack stays clean and a subsequent back
    // takes the user up a level as expected.
    function popReadOnlyHistoryState() {
        if (!readOnlyHashPushed) return;
        readOnlyHashPushed = false;
        suppressNextPopstate = true;
        history.back();
    }

    // Same pattern for the lightbox (one layer above the modal). Back button
    // should close the lightbox without closing the modal underneath it.
    function pushLightboxHistoryState() {
        lightboxPushedHash = window.location.hash;
        history.pushState(null, '', window.location.href);
        lightboxHashPushed = true;
    }

    function popLightboxHistoryState() {
        if (!lightboxHashPushed) return;
        lightboxHashPushed = false;
        suppressNextPopstate = true;
        history.back();
    }

    // Back to where you were: following a link saves the scroll position
    // and the link in the history entry being left, and coming back to it
    // (Back, Forward) restores both. Pages that link to each other (a game
    // row in Complete Lore, a game on a character's page) rely on it.
    // A page can link to the same place twice (a relative in a character's
    // Family row and again in their family tree), so which of the links
    // it was is saved too.
    function linksTo(href) {
        return [...document.querySelectorAll('a[href]')].filter(a =>
            a.getAttribute('href') === href && a.tabIndex !== -1 && a.getClientRects().length > 0);
    }

    function rememberPlace(e) {
        const link = e.target.closest && e.target.closest('a[href^="#"]');
        if (!link) return;
        const href = link.getAttribute('href');
        history.replaceState({ ...(history.state || {}), scrollY: window.scrollY, link: href, linkAt: linksTo(href).indexOf(link) }, '');
    }

    function restorePlace() {
        const place = history.state;
        if (!place || typeof place.scrollY !== 'number') return;
        window.scrollTo({ top: place.scrollY, behavior: 'instant' });
        if (!place.link) return;
        const links = linksTo(place.link);
        const link = links[place.linkAt] || links[0];
        if (link) link.focus({ preventScroll: true });
    }

    function handleHash() {
        // Lightbox comes first — it sits on top of the modal and must close
        // first on back-button (matching existing Esc-key priority order).
        if (lightboxHashPushed && lightbox.overlay.classList.contains('active')) {
            const hashUnchanged = window.location.hash === lightboxPushedHash;
            lightboxHashPushed = false;
            lightbox.close({ skipHistoryPop: true });
            if (hashUnchanged) return;
        }

        // If a read-only modal pushed a history entry and we just popped it
        // (back button or URL-bar change), close the modal. If the hash is
        // unchanged (back button), return early; otherwise fall through to
        // route the new hash.
        if (readOnlyHashPushed && dom.modalOverlay.classList.contains('active')) {
            const hashUnchanged = window.location.hash === readOnlyPushedHash;
            readOnlyHashPushed = false;
            // Back returns focus to what opened the window; a link followed
            // from it leaves focus to the view it leads to
            closeModal({ skipClearHash: true, skipHistoryPop: true, leaveFocus: !hashUnchanged });
            if (hashUnchanged) return;
        }

        const hash = window.location.hash.slice(1);

        if (!hash) {
            // Hash cleared (back button) — close modal if open, show main content.
            // Use skipClearHash so closeModal doesn't re-push history state.
            if (dom.modalOverlay.classList.contains('active')) {
                closeModal({ skipClearHash: true });
            }
            showMainContent();
            return;
        }

        // Profile view
        if (hash.startsWith('profile/')) {
            const name = hash.replace('profile/', '');
            const fromLB = document.getElementById('leaderboardView').style.display !== 'none';
            showProfile(name, fromLB);
            return;
        }

        // Leaderboard view
        if (hash === 'leaderboard') {
            showLeaderboard();
            return;
        }

        // Reading order view (#reading shows the first order)
        if (hash === 'reading' || hash.startsWith('reading/')) {
            if (dom.modalOverlay.classList.contains('active')) closeModal({ skipClearHash: true, leaveFocus: true });
            ACDB.showReadingOrder(hash.slice('reading/'.length) || null);
            restorePlace();
            return;
        }

        // Games view (#games; #games/<slug> is a game's page)
        if (hash === 'games' || hash.startsWith('games/')) {
            if (dom.modalOverlay.classList.contains('active')) closeModal({ skipClearHash: true, leaveFocus: true });
            ACDB.showGames(hash.slice('games/'.length) || null);
            restorePlace();
            return;
        }

        // Characters view (#characters; #characters/<slug> is a character's page)
        if (hash === 'characters' || hash.startsWith('characters/')) {
            if (dom.modalOverlay.classList.contains('active')) closeModal({ skipClearHash: true, leaveFocus: true });
            ACDB.showCharacters(hash.slice('characters/'.length) || null);
            restorePlace();
            return;
        }

        // Item modal
        showMainContent();
        const item = findItemBySlug(hash);
        if (!item) return;
        // An old slug: show the current one in the address bar
        const slug = getItemSlug(item);
        if (slug !== hash) history.replaceState(null, '', '#' + slug);
        openModal(item.id, true);
    }

    // ---- Utilities (moved to utils.js) ----
    const escapeHTML = ACDB.escapeHTML;
    const debounce = ACDB.debounce;

    // ---- Event Listeners ----
    function initEvents() {
        // Search
        dom.searchInput.addEventListener('input', debounce(() => {
            dom.clearSearch.classList.toggle('visible', dom.searchInput.value.length > 0);
            // An Easter egg: typing "eagle vision" switches Eagle Vision
            // on, and typing it again switches it off
            if (!eagleTyped && ACDB.search.isEagleVision(dom.searchInput.value)) setEagleVision(!eagleVisionOn());
            // Another: "assassin's creed day" is answered in the middle of
            // the screen too, once each time it is typed
            if (!dayTyped && ACDB.search.isACDay(dom.searchInput.value)) {
                if (isACDay(new Date())) greetACDay({ confetti: false });
                else thankDesmond();
            }
            renderItems();
        }, 200));

        document.getElementById('eagleOff').addEventListener('click', () => {
            setEagleVision(false);
            dom.searchInput.focus();   // the button has gone
        });

        // A lit card's flare as Eagle Vision starts has played
        dom.itemsContainer.addEventListener('animationend', (e) => {
            if (e.animationName === 'eagle-flare') e.target.classList.remove('eagle-flare');
        });

        dom.clearSearch.addEventListener('click', () => {
            dom.searchInput.value = '';
            dom.clearSearch.classList.remove('visible');
            renderItems();
            dom.searchInput.focus();
        });

        // "Also show N that mention …" / "Hide the N that only mention …".
        // The button stays where it is, so it keeps the focus.
        dom.searchReadMore.addEventListener('click', () => {
            wideSearchText = searchIsWide() ? null : dom.searchInput.value;
            renderItems();
        });

        // Another tab saved the collection. Both tabs save the whole object,
        // so two saves close together can each miss the other's latest edit:
        // merge per item, keeping the newer `updatedAt`, and save again if this
        // tab held something newer. An empty collection is a deliberate reset
        // (signing out), so it is taken as is.
        window.addEventListener('storage', (e) => {
            if (e.key !== STORAGE_KEY) return;
            const stored = loadCollection();
            let keptOwn = false;
            if (Object.keys(stored).length > 0) {
                Object.entries(collection).forEach(([id, mine]) => {
                    const theirs = stored[id];
                    if (!theirs || (mine.updatedAt || 0) > (theirs.updatedAt || 0)) {
                        stored[id] = mine;
                        keptOwn = true;
                    }
                });
            }
            collection = stored;
            if (keptOwn) saveCollection();
            renderItems();
        });

        // Filters
        // URL hash routing (back button support)
        document.addEventListener('click', rememberPlace, true);
        window.addEventListener('popstate', () => {
            if (suppressNextPopstate) {
                suppressNextPopstate = false;
                return;
            }
            if (!suppressHashChange) handleHash();
        });

        // Back to top
        const backToTop = document.getElementById('backToTop');
        window.addEventListener('scroll', () => {
            backToTop.classList.toggle('visible', window.scrollY > 400);
        });
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: ACDB.scrollBehavior() });
        });

        // Lightbox
        lightbox.init();

        // Stats dashboard toggle
        dom.statsToggle.addEventListener('click', () => {
            dom.statsDashboard.classList.toggle('open');
            const isOpen = dom.statsDashboard.classList.contains('open');
            document.getElementById('statsSortToggle').style.display = isOpen ? 'flex' : 'none';
            if (isOpen) renderStatsDashboard();
        });

        // Clear the search and every filter; the sort stays.
        function clearFilters() {
            dom.searchInput.value = '';
            dom.clearSearch.classList.remove('visible');
            clearAllSelections();
            clearMultiSelect(dom.filterGame);
            dom.filterOwned.value = '';
            syncTimelineToSelectedGames();
            populateDependentFilters();
        }

        // Put every filter back to its default, sort included (the logo).
        function resetAllFilters() {
            clearFilters();
            dom.sortBy.value = '';
        }

        // Empty result: one click back to everything
        document.getElementById('clearFilters').addEventListener('click', () => {
            clearFilters();
            renderItems();
            dom.searchInput.focus();
        });

        // Phones: the filters fold away behind one button
        const filtersToggle = document.getElementById('filtersToggle');
        filtersToggle.addEventListener('click', () => {
            const open = document.querySelector('.toolbar').classList.toggle('filters-open');
            filtersToggle.setAttribute('aria-expanded', String(open));
        });

        // Click-to-filter (dashboard bars + modal badges) — replaces all
        // filters with the clicked game/category/type/maker/series
        function applyExclusiveFilter(kind, value) {
            dom.searchInput.value = '';
            dom.clearSearch.classList.remove('visible');
            clearAllSelections();
            dom.filterOwned.value = '';
            selectionSetFor(kind).add(value);
            setMultiSelectValues(dom.filterGame, selectedGames);
            syncTimelineToSelectedGames();
            populateDependentFilters();
            renderItems();
            window.scrollTo({ top: 0, behavior: ACDB.scrollBehavior() });
        }
        ACDB.applyExclusiveFilter = applyExclusiveFilter;   // series pages in the reading view
        dom.statsByGame.addEventListener('click', (e) => {
            const row = e.target.closest('.stats-bar-row.clickable');
            if (row) applyExclusiveFilter('game', row.dataset.label);
        });
        dom.statsByCategory.addEventListener('click', (e) => {
            const row = e.target.closest('.stats-bar-row.clickable');
            if (row) applyExclusiveFilter('category', row.dataset.label);
        });
        dom.statsByMaker.addEventListener('click', (e) => {
            const row = e.target.closest('.stats-bar-row.clickable');
            if (row) applyExclusiveFilter('maker', row.dataset.label);
        });
        dom.statsReading.addEventListener('click', (e) => {
            const row = e.target.closest('.stats-bar-row.clickable');
            if (row) applyExclusiveFilter('series', row.dataset.label);
        });
        dom.statsSpendByCategory.addEventListener('click', (e) => {
            const row = e.target.closest('.stats-bar-row.clickable');
            if (!row) return;
            const hadFocus = document.activeElement === row;
            applyExclusiveFilter('category', row.dataset.label);
            // The redraw replaced the row (a button); keep keyboard focus on it
            const again = [...dom.statsSpendByCategory.querySelectorAll('.stats-bar-row.clickable')]
                .find(r => r.dataset.label === row.dataset.label);
            if (hadFocus && again) again.focus({ preventScroll: true });
        });

        // Currency symbol for the Spending panels
        dom.statsCurrency.addEventListener('change', () => {
            ACDB.setCurrency(dom.statsCurrency.value);
            renderStatsDashboard();
        });

        // Stats sort toggle (% vs #)
        document.querySelectorAll('.stats-sort-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                statsSortMode = btn.dataset.sort;
                if (statsSortMode !== 'timeline') lastBarSortMode = statsSortMode;
                document.querySelectorAll('.stats-sort-btn').forEach(b => {
                    b.classList.toggle('active', b === btn);
                    b.setAttribute('aria-pressed', String(b === btn));
                });
                renderStatsDashboard();
            });
        });

        // Multi-select clear buttons
        dom.filterGame.querySelector('.multi-select-clear').addEventListener('click', (e) => {
            e.stopPropagation();
            selectedGames.clear();
            clearMultiSelect(dom.filterGame);
            syncTimelineToSelectedGames();
            populateDependentFilters();
            renderItems();
        });
        dom.filterCategory.querySelector('.multi-select-clear').addEventListener('click', (e) => {
            e.stopPropagation();
            selectedCategories.clear();
            clearMultiSelect(dom.filterCategory);
            populateTypeFilter();
            populateMakerFilter();
            populateSeriesFilter();
            populateCharacterFilter();
            renderItems();
        });
        dom.filterType.querySelector('.multi-select-clear').addEventListener('click', (e) => {
            e.stopPropagation();
            selectedTypes.clear();
            clearMultiSelect(dom.filterType);
            populateMakerFilter();
            populateSeriesFilter();
            populateCharacterFilter();
            renderItems();
        });
        dom.filterMaker.querySelector('.multi-select-clear').addEventListener('click', (e) => {
            e.stopPropagation();
            selectedMakers.clear();
            clearMultiSelect(dom.filterMaker);
            populateSeriesFilter();
            populateCharacterFilter();
            renderItems();
        });
        dom.filterSeries.querySelector('.multi-select-clear').addEventListener('click', (e) => {
            e.stopPropagation();
            selectedSeries.clear();
            clearMultiSelect(dom.filterSeries);
            populateCharacterFilter();
            renderItems();
        });
        dom.filterCharacter.querySelector('.multi-select-clear').addEventListener('click', (e) => {
            e.stopPropagation();
            selectedCharacters.clear();
            clearMultiSelect(dom.filterCharacter);
            renderItems();
        });

        // Multi-select open/close
        document.querySelectorAll('.multi-select-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const ms = btn.closest('.multi-select');
                const wasOpen = ms.classList.contains('open');
                document.querySelectorAll('.multi-select.open').forEach(el => {
                    el.classList.remove('open');
                    const search = el.querySelector('.multi-select-search');
                    if (search) {
                        search.value = '';
                        el.querySelectorAll('.multi-select-option').forEach(opt => opt.style.display = '');
                    }
                });
                if (!wasOpen) {
                    ms.classList.add('open');
                    const search = ms.querySelector('.multi-select-search');
                    if (search) setTimeout(() => search.focus(), 50);
                }
            });
        });

        // Close multi-selects on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.multi-select')) {
                document.querySelectorAll('.multi-select.open').forEach(el => {
                    el.classList.remove('open');
                    const search = el.querySelector('.multi-select-search');
                    if (search) {
                        search.value = '';
                        el.querySelectorAll('.multi-select-option').forEach(opt => opt.style.display = '');
                    }
                });
            }
        });

        // Multi-select change handlers
        dom.filterGame.querySelector('.multi-select-options').addEventListener('change', () => {
            selectedGames = getSelectedValues(dom.filterGame);
            updateMultiSelectLabel(dom.filterGame);
            syncTimelineToSelectedGames();
            populateDependentFilters();
            renderItems();
        });

        dom.filterCategory.querySelector('.multi-select-options').addEventListener('change', () => {
            selectedCategories = getSelectedValues(dom.filterCategory);
            updateMultiSelectLabel(dom.filterCategory);
            populateTypeFilter();
            populateMakerFilter();
            populateSeriesFilter();
            populateCharacterFilter();
            renderItems();
        });

        dom.filterType.querySelector('.multi-select-options').addEventListener('change', () => {
            selectedTypes = getSelectedValues(dom.filterType);
            updateMultiSelectLabel(dom.filterType);
            populateMakerFilter();
            populateSeriesFilter();
            populateCharacterFilter();
            renderItems();
        });

        dom.filterMaker.querySelector('.multi-select-options').addEventListener('change', () => {
            selectedMakers = getSelectedValues(dom.filterMaker);
            updateMultiSelectLabel(dom.filterMaker);
            populateSeriesFilter();
            populateCharacterFilter();
            renderItems();
        });

        dom.filterSeries.querySelector('.multi-select-options').addEventListener('change', () => {
            selectedSeries = getSelectedValues(dom.filterSeries);
            updateMultiSelectLabel(dom.filterSeries);
            populateCharacterFilter();
            renderItems();
        });

        dom.filterCharacter.querySelector('.multi-select-options').addEventListener('change', () => {
            selectedCharacters = getSelectedValues(dom.filterCharacter);
            updateMultiSelectLabel(dom.filterCharacter);
            renderItems();
        });

        // Search box inside a dropdown (types, makers, series, characters) — narrows
        // the visible options as you type without closing the dropdown.
        // Accents and apostrophes don't matter, and a character is also
        // found by another name ("connor").
        document.querySelectorAll('.multi-select-search').forEach(searchEl => {
            const multiSelectEl = searchEl.closest('.multi-select');
            searchEl.addEventListener('input', () => {
                const query = searchKey(searchEl.value.trim());
                multiSelectEl.querySelectorAll('.multi-select-option').forEach(opt => {
                    opt.style.display = opt.dataset.search.includes(query) ? '' : 'none';
                });
            });
            searchEl.addEventListener('click', (e) => e.stopPropagation());
        });

        dom.filterOwned.addEventListener('change', renderItems);
        dom.sortBy.addEventListener('change', renderItems);

        // View toggle
        function setLayout(list) {
            dom.viewList.classList.toggle('active', list);
            dom.viewGrid.classList.toggle('active', !list);
            dom.viewList.setAttribute('aria-pressed', String(list));
            dom.viewGrid.setAttribute('aria-pressed', String(!list));
            dom.itemsContainer.classList.toggle('list-view', list);
        }
        dom.viewGrid.addEventListener('click', () => setLayout(false));
        dom.viewList.addEventListener('click', () => setLayout(true));

        // Timeline — toggle game in multi-select
        dom.gameTimeline.addEventListener('click', (e) => {
            const btn = e.target.closest('.timeline-btn');
            if (!btn) return;

            const game = btn.dataset.game;
            if (game === '') {
                // "All" button: clear selections
                selectedGames.clear();
                clearMultiSelect(dom.filterGame);
            } else {
                if (selectedGames.has(game)) {
                    selectedGames.delete(game);
                } else {
                    selectedGames.add(game);
                }
                setMultiSelectValues(dom.filterGame, selectedGames);
            }
            syncTimelineToSelectedGames();
            populateDependentFilters();
            renderItems();
        });

        // Modal
        dom.modalClose.addEventListener('click', closeModal);
        dom.modalOverlay.addEventListener('click', (e) => {
            if (e.target === dom.modalOverlay) closeModal();
        });

        // Modal badge click-to-filter — close the card, then filter by the
        // clicked value. The filter-link class is absent in read-only mode
        // (profile/leaderboard), where the browse grid isn't visible.
        function applyModalFilter(kind, el) {
            if (!el.classList.contains('filter-link')) return;
            if (ACDB.isModalOverView()) {
                // Over another view (a reading order, a game's page) there is
                // no grid behind the window: leave for the collection, like a
                // page's "Show in the collection". The history entry the
                // window pushed becomes the collection's, so Back returns to
                // the page the window was over.
                const value = el.textContent;
                readOnlyHashPushed = false;
                closeModal({ skipClearHash: true, skipHistoryPop: true, leaveFocus: true });
                history.replaceState(null, '', window.location.pathname + window.location.search);
                showMainContent();
                applyExclusiveFilter(kind, value);
                return;
            }
            closeModal();
            // Closing put focus back on the card the window was opened from.
            // The filter redraws the grid (that card is always in it: the
            // value came from its item), so find the card again.
            const card = document.activeElement && document.activeElement.closest('.item-card[data-id]');
            applyExclusiveFilter(kind, el.textContent);
            const again = card && dom.itemsContainer.querySelector(`.item-card[data-id="${card.dataset.id}"]`);
            if (again) again.focus({ preventScroll: true });
        }
        // While they filter the grid the five are buttons (role and tabindex
        // set in modal.js), so Enter and Space work like a click
        [[dom.modalBadge, 'category'], [dom.modalBadgeType, 'type'], [dom.modalGame, 'game'],
            [dom.modalMaker, 'maker'], [dom.modalSeries, 'series']].forEach(([el, kind]) => {
            el.addEventListener('click', () => applyModalFilter(kind, el));
            el.addEventListener('keydown', (e) => {
                if ((e.key !== 'Enter' && e.key !== ' ') || !el.classList.contains('filter-link')) return;
                e.preventDefault();
                applyModalFilter(kind, el);
            });
        });

        // Share link — points at the static /s/<slug> page (generated by
        // tools/build-share-pages.py) so pasted links unfurl with item-specific
        // Open Graph tags; the page itself redirects into the app at /#<slug>.
        // On touch devices with the Web Share API the button opens the native
        // share sheet; everywhere else it copies the link (ACDB.shareLink).
        const shareBtn = document.getElementById('modalCopyLink');
        if (ACDB.canWebShare) {
            shareBtn.title = 'Share this item';
            shareBtn.setAttribute('aria-label', 'Share this item');
        }
        shareBtn.addEventListener('click', () => {
            const item = AC_DATABASE.find(i => i.id === ACDB.getCurrentItemId());
            if (!item) return;
            const url = 'https://acdb.theprivategeek.com/s/' + slugify(item.name);
            ACDB.shareLink({ title: item.name, text: item.description, url });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                // The merge dialog needs an answer; leave everything as is.
                if (document.getElementById('mergeModalOverlay').classList.contains('active')) return;
                // A question (ACDB.confirmDialog) is on top of whatever else
                // is open: Esc answers Cancel and closes nothing behind it
                if (ACDB.isConfirmOpen()) {
                    ACDB.cancelConfirm();
                    return;
                }
                if (ACDB.isAccountMenuOpen()) {
                    ACDB.closeAccountMenu();
                    return;
                }
                if (lightbox.overlay.classList.contains('active')) {
                    lightbox.close();
                    return;
                }
                const openDropdown = document.querySelector('.multi-select.open');
                if (openDropdown) {
                    openDropdown.classList.remove('open');
                } else if (ACDB.isExportModalOpen()) {
                    ACDB.closeExportModal();
                } else if (document.getElementById('shareModalOverlay').classList.contains('active')) {
                    closeShareModal();
                } else if (dom.modalOverlay.classList.contains('active')) {
                    closeModal();
                } else if (eagleVisionOn() && collectionShowing()) {
                    setEagleVision(false);
                }
            }
            // An Easter egg: V switches Eagle Vision on and off
            if ((e.key === 'v' || e.key === 'V') && eagleVisionKeyAllowed(e)) {
                setEagleVision(!eagleVisionOn());
                return;
            }
            if (lightbox.overlay.classList.contains('active')) {
                if (e.key === 'ArrowLeft' && ACDB.getGalleryImages().length > 1) lightbox.prev();
                if (e.key === 'ArrowRight' && ACDB.getGalleryImages().length > 1) lightbox.next();
                return;
            }
            if (!dom.modalOverlay.classList.contains('active')) return;
            if (e.key === 'ArrowLeft' && ACDB.getGalleryImages().length > 1) galleryPrev();
            if (e.key === 'ArrowRight' && ACDB.getGalleryImages().length > 1) galleryNext();
        });

        // Gallery navigation
        dom.galleryPrev.addEventListener('click', (e) => { e.stopPropagation(); galleryPrev(); });
        dom.galleryNext.addEventListener('click', (e) => { e.stopPropagation(); galleryNext(); });

        // Gallery touch swipe
        let touchStartX = 0;
        dom.modalImage.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        dom.modalImage.addEventListener('touchend', (e) => {
            if (ACDB.getGalleryImages().length <= 1) return;
            const diff = e.changedTouches[0].screenX - touchStartX;
            if (Math.abs(diff) > 50) {
                if (diff < 0) galleryNext();
                else galleryPrev();
            }
        });

        // Modal collection controls auto-save, one listener per control: it
        // applies the field rules (see "Collection field interdependencies"
        // below), then saves once.
        [dom.modalWishlist, dom.modalPricePaid, dom.modalAcquiredDate].forEach(el => {
            el.addEventListener('change', saveModalData);
        });

        // Copies saves as you type; its ownership rules wait for the finished
        // number (the change listener below).
        dom.modalCopies.addEventListener('input', saveModalData);

        dom.modalNotes.addEventListener('input', debounce(saveModalData, 500));

        // Reading status: a finished date implies "read", and un-marking an
        // item as read clears its date. Independent of ownership on purpose,
        // so un-owning an item never touches it.
        dom.modalHasRead.addEventListener('change', () => {
            if (!dom.modalHasRead.checked) dom.modalReadDate.value = '';
            saveModalData();
        });
        dom.modalReadDate.addEventListener('change', () => {
            if (dom.modalReadDate.value) dom.modalHasRead.checked = true;
            saveModalData();
        });

        // Copies +/- buttons
        dom.copiesMinus.addEventListener('click', () => {
            let val = parseInt(dom.modalCopies.value) || 0;
            if (val > 0) {
                dom.modalCopies.value = val - 1;
                if (val - 1 === 0) {
                    dom.modalOwned.checked = false;
                    clearCopyDetails();
                }
                saveModalData();
            }
        });

        dom.copiesPlus.addEventListener('click', () => {
            let val = parseInt(dom.modalCopies.value) || 0;
            if (val < 99) {
                dom.modalCopies.value = val + 1;
                if (!dom.modalOwned.checked) {
                    dom.modalOwned.checked = true;
                }
                saveModalData();
            }
        });

        // Progress meter, and "My collection" in the account menu — show
        // owned items (the search and the other filters stay as they are)
        const showOwned = () => {
            showMainContent();
            clearHash();
            dom.filterOwned.value = 'owned';
            renderItems();
            window.scrollTo({ top: 0, behavior: ACDB.scrollBehavior() });
        };
        document.getElementById('statOwned').addEventListener('click', showOwned);
        // The menu closes on this click and takes the item with it, so focus
        // goes to the button that opened it
        document.getElementById('accountCollection').addEventListener('click', () => {
            showOwned();
            document.getElementById('accountBtn').focus();
        });

        // Collection tab — back to the grid with filters kept (the logo resets them)
        document.getElementById('navCollection').addEventListener('click', (e) => {
            e.preventDefault();
            showMainContent();
            clearHash();
            window.scrollTo({ top: 0, behavior: ACDB.scrollBehavior() });
        });

        // Export / Import
        dom.exportBtn.addEventListener('click', exportCollection);
        dom.importBtn.addEventListener('click', () => dom.importFile.click());
        dom.importFile.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                importCollection(e.target.files[0]);
                e.target.value = ''; // reset so same file can be re-imported
            }
        });

        // Spreadsheet export (a dialog for the format) and the printed inventory
        document.getElementById('exportCsvBtn').addEventListener('click', ACDB.openExportModal);
        document.getElementById('exportDownload').addEventListener('click', ACDB.downloadCSV);
        document.getElementById('exportCancel').addEventListener('click', ACDB.closeExportModal);
        document.getElementById('exportModalClose').addEventListener('click', ACDB.closeExportModal);
        document.getElementById('exportModalOverlay').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) ACDB.closeExportModal();
        });
        document.getElementById('printInventoryBtn').addEventListener('click', ACDB.printInventory);

        // Logo — reset all filters
        document.getElementById('logoLink').addEventListener('click', (e) => {
            e.preventDefault();
            resetAllFilters();
            showMainContent();
            clearHash();
            renderItems();
            window.scrollTo({ top: 0, behavior: ACDB.scrollBehavior() });
        });

        // Share Collection
        document.getElementById('shareBtn').addEventListener('click', openShareModal);
        document.getElementById('shareModalClose').addEventListener('click', closeShareModal);
        document.getElementById('shareCancel').addEventListener('click', closeShareModal);
        document.getElementById('shareModalOverlay').addEventListener('click', (e) => {
            if (e.target === document.getElementById('shareModalOverlay')) closeShareModal();
        });
        document.getElementById('shareSubmit').addEventListener('click', ACDB.performShare);
        document.getElementById('shareDone').addEventListener('click', closeShareModal);
        document.getElementById('shareCopyUrl').addEventListener('click', () => {
            const urlInput = document.getElementById('shareUrl');
            navigator.clipboard.writeText(urlInput.value).then(() => showToast('Link copied!', 'success'));
        });

        document.getElementById('shareManageCancel').addEventListener('click', closeShareModal);
        document.getElementById('shareManageCopyUrl').addEventListener('click', () => {
            const urlInput = document.getElementById('shareManageUrl');
            navigator.clipboard.writeText(urlInput.value).then(() => showToast('Link copied!', 'success'));
        });
        document.getElementById('shareUpdateBtn').addEventListener('click', () => {
            const owned = getOwnedItemIds();
            ACDB.performUpdate(owned);
        });
        document.getElementById('shareDeleteBtn').addEventListener('click', async (e) => {
            const sure = await ACDB.confirmDialog({
                title: 'Delete your public profile?',
                message: 'Your public page and your spot on the Leaderboard will be removed for good. Your collection stays as it is.',
                confirmLabel: 'Delete profile',
                opener: e.currentTarget
            });
            if (sure) ACDB.deleteProfile();
        });

        // Name availability check with debounce
        document.getElementById('shareDisplayName').addEventListener('input', (e) => {
            clearTimeout(ACDB.nameCheckTimer);
            ACDB.nameCheckTimer = setTimeout(() => ACDB.checkNameAvailability(e.target.value.trim()), 400);
        });

        // A profile's Sort pick
        document.getElementById('profileSort').addEventListener('change', ACDB.sortProfile);

        // Profile back button
        document.getElementById('profileBackBtn').addEventListener('click', (e) => {
            e.preventDefault();
            if (ACDB.getProfileFromLeaderboard()) {
                document.getElementById('profileView').style.display = 'none';
                window.location.hash = 'leaderboard';
            } else {
                showMainContent();
                clearHash();
            }
        });

        // Collection field interdependencies: owning means at least one copy
        // and un-owning clears the copy's details; a condition, a box or a
        // copy count means owned.
        function markOwned() {
            dom.modalOwned.checked = true;
            if (parseInt(dom.modalCopies.value) === 0) {
                dom.modalCopies.value = 1;
            }
        }

        dom.modalOwned.addEventListener('change', () => {
            if (dom.modalOwned.checked && parseInt(dom.modalCopies.value) === 0) {
                dom.modalCopies.value = 1;
            }
            if (!dom.modalOwned.checked) {
                dom.modalCopies.value = 0;
                clearCopyDetails();
            }
            saveModalData();
        });

        dom.modalCondition.addEventListener('change', () => {
            if (dom.modalCondition.value && !dom.modalOwned.checked) markOwned();
            saveModalData();
        });

        dom.modalHasBox.addEventListener('change', () => {
            if (dom.modalHasBox.checked && !dom.modalOwned.checked) markOwned();
            saveModalData();
        });

        // A typed copy count (the +/- buttons have their own rules above).
        // Typing saved the number already, so unless a rule changed
        // something, saveModalData finds nothing new and skips.
        dom.modalCopies.addEventListener('change', () => {
            const val = parseInt(dom.modalCopies.value) || 0;
            if (val > 0 && !dom.modalOwned.checked) {
                dom.modalOwned.checked = true;
            }
            if (val === 0 && dom.modalOwned.checked) {
                dom.modalOwned.checked = false;
                clearCopyDetails();
            }
            saveModalData();
        });
    }

    // Un-owning an item clears what describes the copy you had.
    function clearCopyDetails() {
        dom.modalHasBox.checked = false;
        dom.modalCondition.value = '';
        dom.modalPricePaid.value = '';
        dom.modalAcquiredDate.value = '';
        dom.modalNotes.value = '';
    }

    // ---- An Easter egg: Eagle Vision ----
    // V, or "eagle vision" typed as the whole search (the way in on a
    // phone), dims the collection's grid and lights the owned cards green
    // and the wishlist cards blue (.eagle-vision in style.css). V, Esc,
    // "Turn off" on the line in the window's corner, or typing it again ends it,
    // and so does a reload: nothing is saved.
    let eagleTyped = false;   // the search text is "eagle vision" (renderItems keeps it)

    function eagleVisionOn() {
        return dom.itemsContainer.classList.contains('eagle-vision');
    }

    // The collection is the view on screen (not a profile or another tab)
    function collectionShowing() {
        return dom.itemsContainer.offsetParent !== null;
    }

    // V is a letter first: not while typing, with Ctrl, Alt or Cmd, held
    // down, or with a dialog, the lightbox or a menu open
    function eagleVisionKeyAllowed(e) {
        if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return false;
        if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return false;
        if (document.querySelector('.modal-overlay.active, .lightbox-overlay.active, .multi-select.open') || ACDB.isAccountMenuOpen()) return false;
        return collectionShowing();
    }

    function setEagleVision(on) {
        if (on === eagleVisionOn()) return;
        dom.itemsContainer.classList.toggle('eagle-vision', on);
        dom.eagleLine.hidden = !on;
        if (!on) dom.itemsContainer.querySelectorAll('.eagle-flare').forEach(card => card.classList.remove('eagle-flare'));
        // Screen readers hear the toast. A phone has no keys to name.
        const keys = window.matchMedia('(pointer: coarse)').matches ? '' : ' Press V or Esc to leave.';
        ACDB.showToast(on ? `Eagle Vision on.${keys}` : 'Eagle Vision off.');
        if (!on || ACDB.scrollBehavior() !== 'smooth') return;   // reduced motion: no start
        // The start: the page goes dark and clears while two rings open,
        // and the lit cards on screen flare (.eagle-pulse and .eagle-flare
        // in style.css). Both are removed once they have played.
        const pulse = document.createElement('div');
        pulse.className = 'eagle-pulse';
        pulse.innerHTML = '<span></span><span></span>';
        pulse.addEventListener('animationend', (e) => {
            if (e.animationName === 'eagle-veil') pulse.remove();   // the longest of the three
        });
        document.body.appendChild(pulse);
        dom.itemsContainer.querySelectorAll('.item-card.owned, .item-card.wishlist').forEach(card => {
            const box = card.getBoundingClientRect();
            if (box.bottom < 0 || box.top > window.innerHeight) return;
            card.classList.add('eagle-flare');   // taken off again in initEvents, when it has played
        });
    }

    // ---- Initialize ----
    // ---- An Easter egg: "On this day" in the footer ----
    // On the anniversary of a main game's release (js/games.js; only dates
    // known to the day, by the visitor's own calendar) the footer says so:
    // "On this day in 2014, Assassin's Creed Rogue and Assassin's Creed
    // Unity were released." Plus the dates below. '' on any other day.
    const ON_THIS_DAY = [
        { date: '2012-12-21', text: 'the world was due to end. Desmond Miles had other plans.' }
    ];

    function onThisDay(now) {
        const pad = n => String(n).padStart(2, '0');
        const day = `-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
        const byYear = new Map();   // year -> the games released on this day of it
        GAMES.forEach(game => {
            const year = Number(game.released.slice(0, 4));
            if (game.kind !== 'main' || game.releasedPrecision || !game.released.endsWith(day) || year >= now.getFullYear()) return;
            byYear.set(year, [...(byYear.get(year) || []), game.name]);
        });
        const lines = [...byYear].sort((a, b) => a[0] - b[0]).map(([year, names]) => {
            const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} were` : `${names[0]} was`;
            return `On this day in ${year}, ${list} released.`;
        });
        ON_THIS_DAY.forEach(({ date, text }) => {
            if (date.endsWith(day)) lines.push(`On this day in ${date.slice(0, 4)}, ${text}`);
        });
        return lines.join(' ');
    }

    // ---- Assassin's Creed Day: 21 December, by the visitor's own calendar ----
    // The fans' day for the series, on the date of Desmond's line above. A
    // bar under the header names it all day, on every view (#dayBanner in
    // index.html), the logo glows bright (.ac-day in css/style.css), and a
    // gold greeting with confetti opens the page: once per page load, like
    // the festive flurry, so nothing is stored.
    // In 2026, its first year, it runs through 22 December as well (the
    // owner's call: it went live late on the 21st). The footer's "On this
    // day" line keeps to the 21st.
    function isACDay(now) {
        if (now.getMonth() !== 11) return false;
        return now.getDate() === 21 || (now.getDate() === 22 && now.getFullYear() === 2026);
    }

    // "assassin's creed day" or "ac day" typed as the whole search, on any
    // day of the year: the reply above the results (REPLIES in
    // js/search.js) is small and sits behind a phone's keyboard, so a gold
    // message also shows in the middle of the screen. On the day itself it
    // is the day's greeting again; on any other day this one, which says
    // when the day is. Neither has confetti: that is for the page opening
    // on the day (the owner's call).
    let dayTyped = false;   // the search text is the phrase (renderItems keeps it)

    function thankDesmond() {
        ACDB.showCelebration('Thank you, Desmond.', { mark: true, note: "Assassin's Creed Day, 21 December." });
    }

    function greetACDay({ confetti = true } = {}) {
        if (confetti) ACDB.launchConfetti('rank');
        ACDB.showCelebration("Happy Assassin's Creed Day!", { mark: true, note: 'Thank you, Desmond.' });
    }

    // ---- The festive season: a hat on the logo and snow in the header ----
    // 1 December to 5 January, by the visitor's own calendar. The look is
    // in css/style.css, under .festive; the browser tab's icon can't be
    // styled, so it is swapped for a file of its own: the brand mark with
    // the logo's hat (the same shapes as in index.html).
    const FESTIVE_ICON = 'images/emblem-festive.svg';

    function isFestive(now) {
        return now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 5);
    }

    function init() {
        // Coming back from Google's sign-in page: restore the address before
        // anything reads the hash.
        ACDB.consumeAuthRedirect();

        if (isFestive(new Date())) {
            document.documentElement.classList.add('festive');
            document.querySelector('link[rel="icon"]').href = FESTIVE_ICON;
        }

        // The toolbar sticks just under the header, whose height changes with
        // the layout (tabs wrap to their own row on narrower screens). The
        // height is set on the toolbar, the only thing that reads it: set on
        // the page, it would make the browser restyle every card.
        const header = document.querySelector('.main-header');
        const toolbar = document.querySelector('.toolbar');
        new ResizeObserver(() => {
            toolbar.style.setProperty('--header-height', header.offsetHeight + 'px');
        }).observe(header);

        initFilters();
        initEvents();
        restoreFilters();
        renderItems();

        // Footer item count
        const footerCount = document.getElementById('footerItemCount');
        if (footerCount) footerCount.textContent = AC_DATABASE.length;

        // Two Easter eggs: the footer's anniversary line, and a greeting for
        // whoever opens the developer tools
        const today = onThisDay(new Date());
        const footerToday = document.getElementById('footerToday');
        footerToday.hidden = !today;
        footerToday.textContent = today;
        if (isACDay(new Date())) {
            document.documentElement.classList.add('ac-day');   // the logo's brighter glow
            document.getElementById('dayBanner').hidden = false;
            // Once the page has drawn, so the greeting opens over the collection
            setTimeout(greetACDay, 800);
        }
        console.log('%cNothing is true, everything is permitted.', 'color: #c9a84c; font: 600 16px Georgia, serif');
        console.log(`Looking under the hood? ACDb is plain HTML, CSS and JavaScript: https://github.com/ThePrivateGeek/ACDb\nKnow an item it lacks? ${SUGGEST_FORM}`);

        // Share button state
        updateShareButton();

        // Open item from URL hash if present
        handleHash();

        // Account button, sign-in banner, and cloud sync when signed in
        ACDB.initAuth();
    }

    // ---- Expose shared API for multi-file modules ----
    const A = window.ACDB;

    // Constants
    A.STORAGE_KEY = STORAGE_KEY;
    A.FILTERS_KEY = FILTERS_KEY;
    A.API_URL = API_URL;
    A.SHARE_TOKEN_KEY = SHARE_TOKEN_KEY;
    A.SHARE_NAME_KEY = SHARE_NAME_KEY;
    A.SHORT_GAME_NAMES = SHORT_GAME_NAMES;
    A.GAME_ORDER = GAME_ORDER;

    // ---- Expose shared state & functions for other modules ----
    A.dom = dom;
    A.getCollection = () => collection;
    A.setCollection = (c) => { collection = c; };
    A.getSelectedGames = () => selectedGames;
    A.setSelectedGames = (s) => { selectedGames = s; };
    A.getSelectedCategories = () => selectedCategories;
    A.setSelectedCategories = (s) => { selectedCategories = s; };
    A.getSelectedTypes = () => selectedTypes;
    A.setSelectedTypes = (s) => { selectedTypes = s; };
    A.getSelectedSeries = () => selectedSeries;
    A.setSelectedSeries = (s) => { selectedSeries = s; };
    A.getSelectedCharacters = () => selectedCharacters;
    A.getStatsSortMode = () => statsSortMode;
    A.setStatsSortMode = (m) => { statsSortMode = m; };
    A.getLastBarSortMode = () => lastBarSortMode;

    // Functions still in app.js
    A.loadCollection = loadCollection;
    A.saveCollection = saveCollection;
    A.getItemData = getItemData;
    A.setItemData = setItemData;
    A.setItemsData = setItemsData;
    A.findItemByRef = findItemByRef;
    A.getItemSlug = getItemSlug;   // the "Most expensive" link in Insights (stats.js)
    A.coveringItem = coveringItem;
    A.renderItems = renderItems;
    A.refreshItems = refreshItems;
    A.createItemCard = createCard;   // a character's items (js/characters-view.js)
    A.createCard = createCard;
    A.getFilteredItems = getFilteredItems;
    A.sortItems = sortItems;
    A.initFilters = initFilters;
    A.populateCategoryFilter = populateCategoryFilter;
    A.populateTypeFilter = populateTypeFilter;
    A.populateSeriesFilter = populateSeriesFilter;
    A.populateDependentFilters = populateDependentFilters;
    A.getSelectedValues = getSelectedValues;
    A.updateMultiSelectLabel = updateMultiSelectLabel;
    A.setMultiSelectValues = setMultiSelectValues;
    A.clearMultiSelect = clearMultiSelect;
    A.syncTimelineToSelectedGames = syncTimelineToSelectedGames;
    A.saveFilters = saveFilters;
    A.restoreFilters = restoreFilters;
    A.setHash = setHash;
    A.clearHash = clearHash;
    A.handleHash = handleHash;
    A.pushReadOnlyHistoryState = pushReadOnlyHistoryState;
    A.popReadOnlyHistoryState = popReadOnlyHistoryState;
    A.pushLightboxHistoryState = pushLightboxHistoryState;
    A.popLightboxHistoryState = popLightboxHistoryState;

    // Start
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
