/* ============================================
   ACDb - Item counts: "Most owned" on the Leaderboard and the item window's
   "Collectors" line
   ============================================ */

// Anonymous counts from the Worker's GET /item-stats: how many signed-in
// collections own each item. The Worker sends a count only from its minimum
// (3) up, so nothing smaller ever reaches the page. They are read once per
// page load, the first time the Leaderboard or an item window needs them.
// Both are extras: when the request fails, or before the Worker has the
// address, they stay hidden and say nothing (like the top collectors line).
// The answer also carries wishlist counts (`wished`); they aren't shown until
// enough collectors use the wishlist.

(function () {
    'use strict';

    window.ACDB = window.ACDB || {};
    const A = window.ACDB;

    const MOST_OWNED_SIZE = 5;

    let statsPromise = null;

    // { collectors, minimum, items: { "<id>": { owned?, wished? } } }, or null
    function loadItemStats() {
        if (!statsPromise) {
            statsPromise = fetch(`${A.API_URL}/item-stats`)
                .then(res => {
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    return res.json();
                })
                .then(data => (data && data.items && typeof data.items === 'object' ? data : null))
                .catch(() => null);
        }
        return statsPromise;
    }

    // ---- Item window: "Collectors  In 8 collections" ----
    // Hidden until the counts arrive, and left hidden for an item under the
    // minimum. The window may show another item by then (reading order
    // "Next"), so the row remembers which item it is for.
    function fillModalCollectors(item) {
        const row = document.getElementById('modalCollectorsRow');
        row.hidden = true;
        row.dataset.item = String(item.id);
        loadItemStats().then(stats => {
            if (!stats || row.dataset.item !== String(item.id)) return;
            const owned = Number(stats.items[item.id] && stats.items[item.id].owned);
            if (!owned) return;
            document.getElementById('modalCollectors').textContent = `In ${owned} collections`;
            row.hidden = false;
        });
    }

    // ---- Leaderboard: "Most owned" ----
    function mostOwnedRowHTML(item, owned) {
        const esc = A.escapeHTML;
        const photo = Array.isArray(item.image) && item.image.length > 0 ? item.image[0] : null;
        const game = A.SHORT_GAME_NAMES[item.game] || item.game;
        return `<li><button type="button" class="most-owned-item" data-open="${item.id}">
            <span class="most-owned-thumb">${photo ? `<img ${A.thumbSrcAttrs(photo)} alt="" loading="lazy">` : ''}</span>
            <span class="most-owned-text">
                <span class="most-owned-name">${esc(item.name)}</span>
                <span class="most-owned-meta">${esc(item.category)} · ${esc(game)}</span>
            </span>
            <span class="most-owned-count">${owned}<span class="sr-only"> collections</span></span>
        </button></li>`;
    }

    // The five items in the most collections; ties go to the lower id (the
    // older entry), so the order holds still between visits.
    function renderMostOwned() {
        const section = document.getElementById('mostOwned');
        loadItemStats().then(stats => {
            const top = !stats ? [] : Object.entries(stats.items)
                .map(([id, counts]) => ({ item: A.findItemByRef(id), owned: Number(counts.owned) || 0 }))
                .filter(entry => entry.item && entry.owned > 0)
                .sort((a, b) => b.owned - a.owned || a.item.id - b.item.id)
                .slice(0, MOST_OWNED_SIZE);
            section.hidden = top.length === 0;
            if (top.length === 0) return;
            document.getElementById('mostOwnedList').innerHTML = top.map(entry => mostOwnedRowHTML(entry.item, entry.owned)).join('');
            const collectors = Number(stats.collectors);
            const minimum = Number(stats.minimum);
            document.getElementById('mostOwnedNote').textContent =
                `Counted anonymously from the collections of ${collectors} signed-in collectors. An item is listed once ${minimum} or more of them own it.`;
        });
    }

    // An item opens in the item window over the Leaderboard; closing it
    // returns there, with focus back on the row.
    document.getElementById('mostOwnedList').addEventListener('click', e => {
        const row = e.target.closest('[data-open]');
        if (row) A.openModalOverView(Number(row.dataset.open), row);
    });

    A.fillModalCollectors = fillModalCollectors;
    A.renderMostOwned = renderMostOwned;
})();
