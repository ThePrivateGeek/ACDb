/* ============================================
   ACDb - Utility Functions
   ============================================ */

(function () {
    'use strict';

    window.ACDB = window.ACDB || {};
    const A = window.ACDB;

    // Quotes too, because the result also goes into attribute values.
    const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

    function escapeHTML(str) {
        return (str == null ? '' : String(str)).replace(/[&<>"']/g, ch => HTML_ESCAPES[ch]);
    }

    // ---- LocalStorage (it can be blocked, or full) ----
    // Reads return null and writes do nothing when storage fails; `set`
    // returns whether the value was saved.
    const store = {
        get(key) {
            try { return localStorage.getItem(key); } catch { return null; }
        },
        set(key, value) {
            try { localStorage.setItem(key, value); return true; } catch { return false; }
        },
        remove(key) {
            try { localStorage.removeItem(key); } catch { /* ignore */ }
        }
    };

    // ---- Small copies of item images ----
    // Cards and reading-order covers show an item's first image small, so they
    // load its copy in images/thumbs/ when tools/build-thumbs.py made one
    // (js/thumbs.js lists them). The full path goes in data-full, for
    // loadFullImage to fall back to if the copy fails to load.
    function thumbSrcAttrs(path) {
        if (typeof AC_THUMBS === 'undefined' || !AC_THUMBS.has(path)) return `src="${escapeHTML(path)}"`;
        return `src="${escapeHTML('images/thumbs/' + path.slice('images/'.length))}" data-full="${escapeHTML(path)}"`;
    }

    // Returns false when the image wasn't a copy (so it's really broken).
    function loadFullImage(img) {
        const full = img.dataset.full;
        if (!full) return false;
        delete img.dataset.full;
        img.src = full;
        return true;
    }

    function debounce(fn, delay) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    }

    function formatCondition(condition) {
        const map = {
            'mint': 'Mint',
            'near-mint': 'Near Mint',
            'excellent': 'Excellent',
            'good': 'Good',
            'fair': 'Fair',
            'poor': 'Poor'
        };
        return map[condition] || condition;
    }

    // "9 Oct 2026", the format the reading view uses
    function formatDate(value) {
        return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    function slugify(str) {
        return str.toLowerCase()
            .replace(/['']/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
    }

    // ---- "Read" links ----
    // Most entries' `read` field is a book path inside one Internet Archive
    // collection, stored unencoded exactly as the archive names the file
    // (e.g. "07. AC Templars/AC Templars 2016 (3)"). A value starting with
    // http(s):// is a complete link to some other source and is used as-is.
    const ARCHIVE_ITEM_URL = 'https://archive.org/details/assassins-creed-graphic-novels-and-comics-anthology/';

    function encodeArchivePath(path) {
        // encodeURIComponent leaves ( ) unescaped, but archive.org shows an
        // empty item page instead of the book unless they're %28 / %29.
        return path.split('/')
            .map(seg => encodeURIComponent(seg).replace(/\(/g, '%28').replace(/\)/g, '%29'))
            .join('/');
    }

    function readUrl(read) {
        if (!read) return null;
        if (/^https?:\/\//i.test(read)) return read;
        return ARCHIVE_ITEM_URL + encodeArchivePath(read) + '/mode/2up';
    }

    // 'smooth', or 'auto' for visitors who asked for reduced motion (CSS
    // can't reach scrolls started from script).
    function scrollBehavior() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    }

    // kind: 'success' (green check), 'error' (red alert) or omitted (no icon).
    // The element is a polite live region in index.html, so screen readers
    // read the message. `ms` keeps a longer message up for longer.
    const TOAST_ICONS = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v5"/><path d="M12 16.5h.01"/></svg>'
    };
    let toastTimer = null;

    function showToast(message, kind, ms) {
        let toast = document.getElementById('acdb-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'acdb-toast';
            toast.setAttribute('role', 'status');
            document.body.appendChild(toast);
        }
        const text = document.createElement('span');
        text.textContent = message;
        toast.innerHTML = TOAST_ICONS[kind] || '';
        toast.appendChild(text);
        toast.className = 'visible' + (kind ? ' toast-' + kind : '');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.classList.remove('visible'); }, ms || (kind === 'error' ? 4000 : 2500));
    }

    // The message in the middle of the screen, for a big moment. Completing
    // a set is green, the owned colour. With `rank` it is a leaderboard
    // milestone (js/rank.js) and gold: that place's medal, the message as
    // its title and `note` as a line under it. With `mark` it is the same
    // gold message with the brand mark in the medal's place (Assassin's
    // Creed Day, js/app.js). It stays 5 seconds, most of the confetti's run.
    const MEDALS = ['', 'gold', 'silver', 'bronze'];
    let celebrationTimer = null;

    function showCelebration(message, { rank = null, note = '', mark = false } = {}) {
        let el = document.getElementById('acdb-celebration');
        if (!el) {
            el = document.createElement('div');
            el.id = 'acdb-celebration';
            document.body.appendChild(el);
        }
        const gold = rank !== null || mark;
        el.textContent = gold ? '' : message;
        el.classList.toggle('celebration-rank', gold);
        if (gold) {
            const part = (className, text) => {
                const span = document.createElement('span');
                span.className = className;
                span.textContent = text;
                el.appendChild(span);
                return span;
            };
            if (rank !== null) {
                // The line under the title says the place in words
                part(`medal medal-lg ${MEDALS[rank] || ''}`, rank).setAttribute('aria-hidden', 'true');
            } else {
                el.insertAdjacentHTML('beforeend', `<svg class="celebration-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="${EMBLEM_HREF}"/><use href="${EMBLEM_DB_HREF}"/></svg>`);
            }
            part('celebration-title', message);
            if (note) part('celebration-note', note);
        }
        el.classList.add('visible');
        clearTimeout(celebrationTimer);
        celebrationTimer = setTimeout(() => { el.classList.remove('visible'); }, 5000);
    }

    // Confetti for a big moment: three volleys, about a second apart, each a
    // burst from both bottom corners that rises, spreads and falls, with a
    // shower from the top all the while. The two corners never fire
    // together, and no two runs are timed alike: in each volley one corner,
    // picked by chance, goes first and the other answers a third to half a
    // second later, and the second and third volleys come a little early or
    // late. About 6 seconds from the first
    // piece to the last, the owner's call (see DESIGN.md: past 5 seconds it
    // should really have a way to pause; it ends by itself and is hidden
    // under reduced motion, in style.css). Completing a set is gold, green
    // (owned) and white; `kind` 'rank', a leaderboard milestone, is gold and
    // white only.
    const CONFETTI_VOLLEYS = [
        // when it fires (seconds), how far that may shift either way, and
        // how high it reaches, as a share of the first's
        { at: 0, shift: 0, reach: 1 },
        { at: 1, shift: 0.12, reach: 0.8 },
        { at: 2, shift: 0.12, reach: 1 }
    ];
    const CONFETTI_COLOURS = {
        set: ['--gold', '--gold-strong', '--owned', '--owned-text', '--text'],
        rank: ['--gold', '--gold-strong', '--gold-deep', '--text']
    };
    // A plain piece is a small rectangle, the most common shape
    const CONFETTI_SHAPES = ['', '', 'confetti-strip', 'confetti-dot'];

    function launchConfetti(kind) {
        const colours = CONFETTI_COLOURS[kind] || CONFETTI_COLOURS.set;
        const phone = window.innerWidth <= 768;
        const between = (min, max) => min + Math.random() * (max - min);
        const pick = list => list[Math.floor(Math.random() * list.length)];
        const container = document.createElement('div');
        container.className = 'confetti-container';

        // `left` in %, `delay` and `duration` in seconds; `vars` are the
        // piece's own path (see the keyframes in style.css)
        const add = (className, left, delay, duration, vars) => {
            const piece = document.createElement('div');
            piece.className = `confetti-piece ${className} ${pick(CONFETTI_SHAPES)}`;
            piece.style.left = left + '%';
            piece.style.backgroundColor = `var(${pick(colours)})`;
            piece.style.animationDelay = delay.toFixed(2) + 's';
            piece.style.animationDuration = duration.toFixed(2) + 's';
            piece.style.setProperty('--size', (phone ? between(7, 13) : between(9, 16)).toFixed(1) + 'px');
            piece.style.setProperty('--spin', Math.round(between(-900, 900)) + 'deg');
            piece.style.setProperty('--flip', Math.round(between(540, 1620)) + 'deg');
            Object.entries(vars).forEach(([name, value]) => piece.style.setProperty(name, value));
            container.appendChild(piece);
        };

        // A burst: up to a peak somewhere over the page, then down past the
        // bottom edge a little further along. 1 is the left corner. Each
        // corner's shot also reaches a little higher or lower than its
        // volley's, so the two sides of one volley differ as well.
        const burst = phone ? 22 : 45;
        CONFETTI_VOLLEYS.forEach(({ at, shift, reach }) => {
            const start = at + between(-shift, shift);
            const first = Math.random() < 0.5 ? 1 : -1;
            [first, -first].forEach((side, order) => {
                const fired = start + (order === 0 ? 0 : between(0.3, 0.5));
                const height = reach * between(0.9, 1.05);
                for (let i = 0; i < burst; i++) {
                    const peak = between(6, 58);
                    add('confetti-burst', side === 1 ? -1 : 101, fired + between(0, 0.2), between(2.6, 3.2), {
                        '--ax': (side * peak).toFixed(1) + 'vw',
                        '--ay': (-Math.min(96, between(38, 94) * height)).toFixed(1) + 'vh',
                        '--ex': (side * (peak + between(2, 18))).toFixed(1) + 'vw'
                    });
                }
            });
        });
        // The shower: from the first burst's peak until the last one's
        const shower = phone ? 65 : 130;
        for (let i = 0; i < shower; i++) {
            add('confetti-rain', between(0, 100), between(0.35, 3), between(2.3, 3), {
                '--dx': between(-12, 12).toFixed(1) + 'vw'
            });
        }

        document.body.appendChild(container);
        setTimeout(() => container.remove(), 6500);
    }

    // Story publications whose read status can be tracked. Art books, guides
    // and magazines are reference material, not lore to read through, so they
    // are left out on purpose.
    const READABLE_TYPES = new Set(['Novel', 'Comic Book', 'Graphic Novel', 'Manga', 'Gamebook']);

    function isReadable(item) {
        return READABLE_TYPES.has(item.type);
    }

    // What an item's "maker" is called beside its name: a book's is its
    // publisher, a record's its label. By category, with no flag on the item.
    // tools/build-item-pages.py follows the same rule for the item pages.
    const PUBLISHER_CATEGORIES = new Set(['Novel', 'Comic Book', 'Art & Reference']);

    function makerLabel(item) {
        if (PUBLISHER_CATEGORIES.has(item.category)) return 'Publisher';
        return item.category === 'Music' ? 'Label' : 'Maker';
    }

    // ---- Dates and eras (reading orders and games) ----
    // Shows only what's known: "26 Nov 2009", "Nov 2009" or "2009".
    function formatReleased(entry) {
        if (entry.releasedPrecision === 'year') return entry.released.slice(0, 4);
        const parts = entry.releasedPrecision === 'month'
            ? { month: 'short', year: 'numeric' }
            : { day: 'numeric', month: 'short', year: 'numeric' };
        return new Date(entry.released + 'T00:00:00Z').toLocaleDateString('en-GB', { ...parts, timeZone: 'UTC' });
    }

    // The era heading for a story's start year (READING_ERAS in js/reading-orders.js)
    function eraOf(year) {
        const era = READING_ERAS.find(e => e.until === null || year < e.until);
        return era ? era.name : '';
    }

    // "431 BCE" or "1191"
    function yearLabel(year) {
        return year < 0 ? `${-year} BCE` : String(year);
    }

    // ---- Games (js/games.js) ----
    // The controller icon shown for a game or DLC without a cover
    const GAME_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7.5 7h9a5 5 0 0 1 4.9 6l-.8 3.6a2.4 2.4 0 0 1-4.1 1.1L14.4 16H9.6l-2.1 1.7a2.4 2.4 0 0 1-4.1-1.1L2.6 13A5 5 0 0 1 7.5 7Zm-.5 3v1.5H5.5V13H7v1.5h1.5V13H10v-1.5H8.5V10H7Zm8.75 1.25a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm2-2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/></svg>';

    // A DLC's cover box: its own cover, or, without one, its game's box art
    // blurred and darkened under the controller icon (DESIGN.md, "DLC
    // covers"), or just the icon when the game has no cover either.
    // `cls` is the box's class; `attrs` any extra attributes for it.
    function dlcCoverHTML(dlcImage, gameImage, cls, { tag = 'span', attrs = '', lazy = true } = {}) {
        const load = lazy ? ' loading="lazy"' : '';
        if (dlcImage) {
            return `<${tag} class="${cls}"${attrs}><img src="${escapeHTML(dlcImage)}" alt=""${load}></${tag}>`;
        }
        if (gameImage) {
            return `<${tag} class="${cls} cover-ph"${attrs}><img class="cover-ph-art" src="${escapeHTML(gameImage)}" alt=""${load}>${GAME_ICON}</${tag}>`;
        }
        return `<${tag} class="${cls} game-nocover"${attrs}>${GAME_ICON}</${tag}>`;
    }

    // A game's address on the Games tab: #games/<slug>, e.g. "assassins-creed-ii".
    // Accents are folded first ("altairs", not slugify's "alta-rs"); item
    // slugs keep slugify as is, since their share pages are already out there.
    function gameUrlSlug(game) {
        return slugify(game.name.normalize('NFD').replace(/[̀-ͯ]/g, ''));
    }

    function findGameBySlug(slug) {
        return GAMES.find(game => gameUrlSlug(game) === slug) || null;
    }

    // ---- Dialogs ----
    // Keeps Tab and Shift+Tab inside an open dialog. The dialog frame itself
    // (tabindex="-1") isn't in the cycle, so focus on it, or anywhere
    // outside the list, wraps to the first or last control. Returns a
    // function that releases the trap. Only the newest trap answers Tab, so
    // a dialog can open over another (the lightbox over the item window,
    // the merge dialog over anything) and hand Tab back when it closes.
    const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusTraps = [];

    function trapFocus(container) {
        function onKeydown(e) {
            if (e.key !== 'Tab' || focusTraps[focusTraps.length - 1] !== onKeydown) return;
            const controls = [...container.querySelectorAll(FOCUSABLE)]
                .filter(el => el.getClientRects().length > 0);
            if (controls.length === 0) {
                e.preventDefault();
                container.focus();
                return;
            }
            const first = controls[0];
            const last = controls[controls.length - 1];
            const at = controls.indexOf(document.activeElement);
            if (at === -1) {
                e.preventDefault();
                (e.shiftKey ? last : first).focus();
            } else if (e.shiftKey && at === 0) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && at === controls.length - 1) {
                e.preventDefault();
                first.focus();
            }
        }
        focusTraps.push(onKeydown);
        document.addEventListener('keydown', onKeydown);
        return () => {
            document.removeEventListener('keydown', onKeydown);
            const at = focusTraps.indexOf(onKeydown);
            if (at !== -1) focusTraps.splice(at, 1);
        };
    }

    // ---- Confirm dialog (DESIGN.md, "Confirming") ----
    // The site's "are you sure?", in place of the browser's own confirm():
    //   if (!(await ACDB.confirmDialog({ title, message, confirmLabel }))) return;
    // Resolves true for the named action, and false for Cancel, Close, Esc
    // and a click outside. The action is a danger button unless
    // `danger: false` makes it the gold primary one (something that changes
    // data without destroying any). Focus starts on Cancel, so a stray
    // Enter changes nothing, and goes back to `opener` (what had focus,
    // when not given). It opens over any other dialog, and a second
    // question waits until the first is answered. Unlike confirm() it
    // doesn't stop the page: sync and the other tabs carry on while it is
    // open, so a caller checks again whatever the answer depends on.
    let confirmQueue = Promise.resolve();
    let answerConfirm = null;       // answers the question on screen

    function isConfirmOpen() {
        return answerConfirm !== null;
    }

    function cancelConfirm() {
        if (answerConfirm) answerConfirm(false);
    }

    function confirmDialog(options) {
        const asked = confirmQueue.then(() => askConfirm(options));
        confirmQueue = asked.catch(() => {});
        return asked;
    }

    function askConfirm({ title, message, confirmLabel, danger = true, opener = null }) {
        const overlay = document.getElementById('confirmModalOverlay');
        const ok = document.getElementById('confirmModalOk');
        const cancel = document.getElementById('confirmModalCancel');
        document.getElementById('confirmModalTitle').textContent = title;
        document.getElementById('confirmModalText').textContent = message;
        ok.textContent = confirmLabel;
        ok.className = danger ? 'btn btn-danger' : 'btn btn-primary';
        // A danger button sits on the far left, a primary one comes last
        ok.parentNode.append(...(danger ? [ok, cancel] : [cancel, ok]));

        const focused = document.activeElement;
        const before = opener || (focused !== document.body ? focused : null);
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        cancel.focus();
        const release = trapFocus(document.getElementById('confirmModal'));

        return new Promise(resolve => {
            const onClick = (e) => {
                if (e.target.closest('#confirmModalOk')) answer(true);
                else if (e.target === overlay || e.target.closest('#confirmModalCancel, #confirmModalClose')) answer(false);
            };
            // Focus goes back to what opened it; when that has gone (an
            // account menu item: the menu has closed), to the Close button
            // of a dialog still open behind, or else to the account button
            function answer(yes) {
                overlay.removeEventListener('click', onClick);
                answerConfirm = null;
                overlay.classList.remove('active');
                const behind = document.querySelector('.modal-overlay.active');
                document.body.style.overflow = behind ? 'hidden' : '';
                release();
                const onScreen = before && before.isConnected && before.getClientRects().length > 0;
                const back = onScreen ? before
                    : behind ? behind.querySelector('.modal-close')
                        : document.getElementById('accountBtn');
                if (back) back.focus({ preventScroll: true });
                resolve(yes);
            }
            answerConfirm = answer;
            overlay.addEventListener('click', onClick);
        });
    }

    // ---- Share links ----
    // Touch devices with the Web Share API get the native share sheet;
    // everywhere else the link is copied to the clipboard.
    const canWebShare = typeof navigator.share === 'function'
        && window.matchMedia('(pointer: coarse)').matches;

    function shareLink({ title, text, url }) {
        const copyLink = () => navigator.clipboard.writeText(url).then(() => showToast('Link copied!', 'success'));
        if (canWebShare) {
            navigator.share({ title, text, url })
                .catch(err => {
                    // AbortError = the sheet was dismissed; anything else
                    // (unsupported target, permission) falls back to copy.
                    if (!err || err.name !== 'AbortError') copyLink();
                });
        } else {
            copyLink();
        }
    }

    // The share button of a page's header card (a game's or a character's
    // page): the round icon button in the card's top right corner, as in
    // the item window (DESIGN.md, "Dialogs"). `thing` is the word for what
    // it shares ("game"); the view answers its click with shareLink().
    const SHARE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>';

    function headShareHTML(thing) {
        const label = canWebShare ? `Share this ${thing}` : `Copy a link to this ${thing}`;
        return `<button class="icon-btn head-card-share" title="${label}" aria-label="${label}">${SHARE_ICON}</button>`;
    }

    // ---- The brand mark ----
    // Drawn once, in images/emblem.svg: the Assassin insignia (#mark) and
    // the database that stands in its opening (#db). Markup built in a
    // script shows the logo with
    //   <svg viewBox="0 0 100 100"><use href="${ACDB.EMBLEM_HREF}"/><use href="${ACDB.EMBLEM_DB_HREF}"/></svg>
    // and leaves the second <use> out where the mark is drawn smaller than
    // about 40 px (DESIGN.md, "Icons"). It takes the colour of the text
    // around it.
    const EMBLEM_HREF = 'images/emblem.svg#mark';
    const EMBLEM_DB_HREF = 'images/emblem.svg#db';

    // ---- Empty state (DESIGN.md, "Empty state") ----
    // What a searched or filtered list shows when nothing matches: the
    // emblem, the Creed line and "Clear search and filters". The same markup
    // as the collection's own in index.html; keep the two alike.
    // `things` is what the list holds ("games"); `clearAttr` the data
    // attribute the view answers the button's click with; `by` is "filters"
    // when the search box is empty and the chips alone matched nothing.
    function noResultsHTML(things, clearAttr, by = 'search') {
        return `
            <div class="no-results">
                <svg viewBox="0 0 100 100" class="no-results-icon" aria-hidden="true" focusable="false">
                    <use href="${EMBLEM_HREF}" opacity="0.2"/><use href="${EMBLEM_DB_HREF}" opacity="0.2"/>
                </svg>
                <p>Nothing is true, everything is permitted... but no ${things} match your ${by}.</p>
                <button class="btn btn-secondary btn-sm" type="button" ${clearAttr}>Clear search and filters</button>
            </div>`;
    }

    // Expose on namespace
    A.escapeHTML = escapeHTML;
    A.store = store;
    A.thumbSrcAttrs = thumbSrcAttrs;
    A.loadFullImage = loadFullImage;
    A.debounce = debounce;
    A.formatCondition = formatCondition;
    A.slugify = slugify;
    A.formatDate = formatDate;
    A.scrollBehavior = scrollBehavior;
    A.showToast = showToast;
    A.showCelebration = showCelebration;
    A.launchConfetti = launchConfetti;
    A.readUrl = readUrl;
    A.isReadable = isReadable;
    A.makerLabel = makerLabel;
    A.formatReleased = formatReleased;
    A.eraOf = eraOf;
    A.yearLabel = yearLabel;
    A.GAME_ICON = GAME_ICON;
    A.dlcCoverHTML = dlcCoverHTML;
    A.gameUrlSlug = gameUrlSlug;
    A.findGameBySlug = findGameBySlug;
    A.trapFocus = trapFocus;
    A.confirmDialog = confirmDialog;
    A.isConfirmOpen = isConfirmOpen;
    A.cancelConfirm = cancelConfirm;
    A.canWebShare = canWebShare;
    A.shareLink = shareLink;
    A.headShareHTML = headShareHTML;
    A.EMBLEM_HREF = EMBLEM_HREF;
    A.EMBLEM_DB_HREF = EMBLEM_DB_HREF;
    A.noResultsHTML = noResultsHTML;

})();
