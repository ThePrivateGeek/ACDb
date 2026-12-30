/* ============================================
   ACDb - Sharing, Profile & Leaderboard
   ============================================ */

(function () {
    'use strict';

    window.ACDB = window.ACDB || {};
    const A = window.ACDB;

    const LEADERBOARD_SIZE = 100;     // the Worker's LEADERBOARD_SIZE

    let nameCheckTimer = null;
    let profileFromLeaderboard = false;

    // Shared profiles store owned items as permanent ids (sent as strings, which
    // the Worker accepts unchanged). Profiles uploaded before ids existed hold
    // item names; showProfile resolves both via A.findItemByRef.
    function getOwnedItemIds() {
        return AC_DATABASE.filter(item => {
            const data = A.getItemData(item.id);
            return data.owned;
        }).map(item => String(item.id));
    }

    // Two kinds of public profile: one linked to the signed-in account (it
    // follows the synced collection on its own), or the older kind owned by
    // an edit token in this browser and updated by hand.
    function hasLinkedProfile() {
        const account = A.isSignedIn() ? A.getAccount() : null;
        return !!(account && account.shareName);
    }

    function getShareName() {
        if (A.isSignedIn()) return (A.getAccount() || {}).shareName || null;
        return A.store.get(A.SHARE_TOKEN_KEY) ? A.store.get(A.SHARE_NAME_KEY) : null;
    }

    function isShared() {
        return !!getShareName();
    }

    // "Publish collection" sits in the header until the collection is
    // published; after that the profile is managed from the account menu.
    // An open leaderboard is redrawn so its invitation and rows stay current.
    function updateShareButton() {
        const shared = isShared();
        document.getElementById('shareBtn').hidden = shared;
        document.getElementById('accountProfile').hidden = !shared;
        renderVisibility();
        if (document.getElementById('leaderboardView').style.display !== 'none') showLeaderboard();
    }

    // This browser holds the edit token of a profile published without
    // signing in. Signed in, the account takes such a profile over
    // (claimLegacyProfile); until it has, the profile is public all the same.
    function hasUnclaimedProfile() {
        return !!A.store.get(A.SHARE_TOKEN_KEY);
    }

    // Signing in publishes nothing, so the account menu says, under the
    // sync line, whether the signed-in collection is public, with the way to
    // publish it. Signed out there is no such line: the menu's header is
    // hidden, and the collection is in this browser only.
    function renderVisibility() {
        const line = document.getElementById('accountMenuVisibility');
        const name = A.isSignedIn() ? getShareName() : null;
        const show = A.isSignedIn() && (!!name || !hasUnclaimedProfile());
        line.hidden = !show;
        if (!show) return;
        line.innerHTML = name
            ? `Public as <a class="link" role="menuitem" href="#profile/${A.escapeHTML(name.toLowerCase())}">${A.escapeHTML(name)}</a>`
            : 'Your collection is private. <button type="button" class="link" role="menuitem" id="accountPublish">Publish collection</button>';
    }

    // The dialog takes focus when it opens and keeps Tab inside; closing it
    // puts focus back on what opened it, or on the account button when that
    // has gone (the header's Publish button after publishing, a menu item).
    let shareOpener = null;
    let releaseShareFocus = null;

    function showShareModal(first) {
        document.getElementById('shareModalOverlay').classList.add('active');
        document.body.style.overflow = 'hidden';
        if (!releaseShareFocus) {
            shareOpener = document.activeElement;
            releaseShareFocus = A.trapFocus(document.getElementById('shareModal'));
        }
        first.focus();
    }

    // Where the collection would stand on the leaderboard, said where
    // publishing is offered: "You'd be #7 on the Leaderboard." (the sums and
    // the top-10 rule are in js/rank.js). `name` is the display name once
    // one is known to be free; a tie turns on it.
    let lastBoard = null;       // the leaderboard as last read (fetchLeaderboard)
    let availableName = '';     // the name typed in the dialog, once it is free

    function showSharePlace() {
        const rank = lastBoard ? A.rank.wouldPlace(lastBoard, getOwnedItemIds().length, availableName) : null;
        document.getElementById('sharePlace').hidden = rank === null;
        if (rank !== null) document.getElementById('sharePlaceRank').textContent = `#${rank}`;
    }

    function publishFormShowing() {
        return document.getElementById('shareModalOverlay').classList.contains('active')
            && document.getElementById('shareFormSection').style.display !== 'none';
    }

    function openShareModal() {
        openShareDialog(false);
    }

    // `invite`: the dialog opened by itself to ask a signed-in collector
    // whether to publish (invitePublish below), not from a button
    function openShareDialog(invite) {
        const formSection = document.getElementById('shareFormSection');
        const manageSection = document.getElementById('shareManageSection');
        const successSection = document.getElementById('shareSuccessSection');
        const nameInput = document.getElementById('shareDisplayName');
        const submitBtn = document.getElementById('shareSubmit');

        // Calculate preview stats
        const owned = getOwnedItemIds();
        const pct = Math.round((owned.length / AC_DATABASE.length) * 100) + '%';

        if (!isShared() && owned.length === 0) {
            A.showToast('Mark some items as owned before publishing!');
            return;
        }

        const linked = hasLinkedProfile();
        const title = document.getElementById('shareModalTitle');
        const subtitle = document.getElementById('shareModalSubtitle');

        if (isShared()) {
            // Manage mode — show update + delete options
            title.textContent = 'Your Public Profile';
            subtitle.textContent = linked
                ? 'Your profile updates automatically as your collection changes'
                : 'Your public page and your spot on the Leaderboard';
            formSection.style.display = 'none';
            successSection.style.display = 'none';
            manageSection.style.display = '';
            const name = getShareName();
            document.getElementById('shareUpdateBtn').hidden = linked;
            document.getElementById('shareAutoNote').hidden = !linked;
            document.getElementById('shareSignInHint').hidden = linked || !A.isSyncEnabled();
            document.getElementById('shareManageName').textContent = name;
            document.getElementById('shareManageOwned').textContent = owned.length;
            document.getElementById('shareManagePct').textContent = pct;
            document.getElementById('shareManageUrl').value = `https://acdb.theprivategeek.com/#profile/${name.toLowerCase()}`;
            document.getElementById('shareUpdateBtn').disabled = false;
            document.getElementById('shareUpdateBtn').textContent = 'Update Profile';
            document.getElementById('shareDeleteBtn').disabled = false;
            document.getElementById('shareDeleteBtn').textContent = 'Delete Profile';
            showShareModal(document.getElementById('shareModalClose'));
            return;
        }

        // Publish mode — show form
        title.textContent = invite ? 'Publish your collection?' : 'Publish Your Collection';
        subtitle.textContent = invite
            ? 'Your collection is private: only you can see it. Publishing gives it a public page to show friends and a spot on the Leaderboard, and keeps both up to date as your collection changes.'
            : A.isSignedIn()
                ? 'Get a public page to show friends, and a spot on the Leaderboard. It updates automatically as your collection changes.'
                : 'Get a public page to show friends, and a spot on the Leaderboard';
        document.getElementById('shareCancel').textContent = invite ? 'Not now' : 'Cancel';
        document.getElementById('shareInviteHint').hidden = !invite;
        document.getElementById('sharePreviewOwned').textContent = owned.length;
        document.getElementById('sharePreviewPct').textContent = pct;
        formSection.style.display = '';
        manageSection.style.display = 'none';
        successSection.style.display = 'none';
        nameInput.value = '';
        submitBtn.disabled = true;
        submitBtn.textContent = 'Publish';
        document.getElementById('shareNameStatus').textContent = '';
        // Signed out, the profile belongs to a token kept in this browser:
        // say so before publishing, with the way round it when there is one
        document.getElementById('sharePublishHint').hidden = A.isSignedIn();
        document.getElementById('sharePublishSignIn').hidden = !A.isSyncEnabled();

        // The place from the board last read, so the line is there as the
        // dialog opens, then from a fresh one (the browser keeps the
        // leaderboard's answer for a minute). An extra: when the board can't
        // be read, the line stays as it is.
        availableName = '';
        showSharePlace();
        fetchLeaderboard().then(() => { if (publishFormShowing()) showSharePlace(); }).catch(() => {});

        // Opened by a button, the cursor goes to the name. Opened by itself
        // it doesn't: on a phone that would bring the keyboard up unasked.
        showShareModal(invite ? document.getElementById('shareModalClose') : nameInput);
    }

    // ---- Asking once, after signing in ----
    // Signing in publishes nothing, and a collector who expects otherwise
    // only finds an empty spot on the leaderboard. So a signed-in collector
    // with items and no profile is asked once whether to publish, in the
    // publish dialog itself: as the first sync finishes after signing in, or
    // on the next visit of someone who was signed in already. Only when
    // nothing else is open and the visitor isn't typing; otherwise it waits
    // for the next page load. This browser remembers that it has asked (and
    // a collector who has published needs no asking).
    const INVITED_KEY = 'acdb_publish_invited';

    function invitePublish() {
        if (!A.isSignedIn() || isShared() || hasUnclaimedProfile()) return;
        if (A.store.get(INVITED_KEY) === '1') return;
        // Until this device's first sync has finished, the collection here
        // isn't the account's yet
        if (A.getSyncOwner() !== A.getAccount().id || getOwnedItemIds().length === 0) return;
        const focused = document.activeElement;
        const busy = document.querySelector('.modal-overlay.active, .lightbox-overlay.active, .multi-select.open, #acdb-celebration.visible')
            || A.isAccountMenuOpen()
            || (focused && /^(INPUT|TEXTAREA|SELECT)$/.test(focused.tagName));
        if (busy) return;
        A.store.set(INVITED_KEY, '1');
        openShareDialog(true);
    }

    function closeShareModal() {
        document.getElementById('shareModalOverlay').classList.remove('active');
        document.body.style.overflow = '';
        if (!releaseShareFocus) return;
        releaseShareFocus();
        releaseShareFocus = null;
        const opener = shareOpener && shareOpener.isConnected && shareOpener.getClientRects().length > 0
            ? shareOpener : document.getElementById('accountBtn');
        opener.focus();
        shareOpener = null;
    }

    async function checkNameAvailability(name) {
        const status = document.getElementById('shareNameStatus');
        const submitBtn = document.getElementById('shareSubmit');

        // The place said goes back to the one that needs no name, until
        // this name is known to be free
        availableName = '';
        showSharePlace();

        if (name.length < 5) {
            status.textContent = name.length > 0 ? 'Minimum 5 characters' : '';
            status.style.color = 'var(--text-3)';
            submitBtn.disabled = true;
            return;
        }
        if (!/^[a-zA-Z0-9_-]{5,25}$/.test(name)) {
            status.textContent = 'Only letters, numbers, hyphens, underscores';
            status.style.color = 'var(--danger-solid)';
            submitBtn.disabled = true;
            return;
        }

        status.textContent = 'Checking...';
        status.style.color = 'var(--text-3)';

        try {
            const res = await fetch(`${A.API_URL}/check-name/${encodeURIComponent(name)}`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            if (data.available) {
                status.textContent = 'Available!';
                status.style.color = 'var(--owned)';
                submitBtn.disabled = false;
                availableName = name;
                showSharePlace();
            } else {
                status.textContent = 'Already taken';
                status.style.color = 'var(--danger-solid)';
                submitBtn.disabled = true;
            }
        } catch {
            status.textContent = 'Could not check. Try again.';
            status.style.color = 'var(--danger-solid)';
            submitBtn.disabled = true;
        }
    }

    async function performShare() {
        const nameInput = document.getElementById('shareDisplayName');
        const submitBtn = document.getElementById('shareSubmit');
        const displayName = nameInput.value.trim();

        if (!displayName || displayName.length < 5) {
            A.showToast('Please enter a valid display name', 'error');
            return;
        }

        const owned = getOwnedItemIds();

        submitBtn.disabled = true;
        submitBtn.textContent = 'Publishing...';

        try {
            // Signed in: the profile is linked to the account and the Worker
            // reads its items from the synced collection.
            const signedIn = A.isSignedIn();
            const request = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(signedIn ? { displayName } : { displayName, ownedItems: owned })
            };
            const res = signedIn ? await A.authFetch('/share', request) : await fetch(`${A.API_URL}/share`, request);
            const data = await res.json();

            if (data.success) {
                A.store.set(INVITED_KEY, '1');
                if (signedIn) {
                    A.setShareName(data.displayName);
                } else {
                    A.store.set(A.SHARE_TOKEN_KEY, data.token);
                    A.store.set(A.SHARE_NAME_KEY, data.displayName);
                }

                // Show success
                document.getElementById('shareFormSection').style.display = 'none';
                document.getElementById('shareSuccessSection').style.display = '';
                document.getElementById('shareUrl').value = data.shareUrl;
                // The Publish button has just been hidden with the form
                document.getElementById('shareCopyUrl').focus();
                boardChanged = true;
                updateShareButton();
                A.showToast('Collection published!', 'success');
            } else {
                A.showToast(data.error || 'Publishing failed', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Publish';
            }
        } catch (err) {
            A.showToast('Error: ' + (err.message || 'Network error'), 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Publish';
        }
    }

    async function performUpdate(owned) {
        const token = A.store.get(A.SHARE_TOKEN_KEY);
        if (!token) return;

        const updateBtn = document.getElementById('shareUpdateBtn');
        updateBtn.disabled = true;
        updateBtn.textContent = 'Updating...';

        try {
            // The board as it stands before the update, to tell a climb by
            const boardBefore = await fetchLeaderboard().catch(() => null);
            const res = await fetch(`${A.API_URL}/update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token
                },
                body: JSON.stringify({ ownedItems: owned })
            });
            const data = await res.json();

            if (data.success) {
                closeShareModal();
                boardChanged = true;
                // A climb up the leaderboard says so itself (js/rank.js)
                if (!(boardBefore && A.rank.published(boardBefore, getShareName(), data.ownedCount))) {
                    A.showToast(`Profile updated: ${data.ownedCount} items.`, 'success');
                }
            } else {
                A.showToast(data.error || 'Update failed', 'error');
                updateBtn.disabled = false;
                updateBtn.textContent = 'Update Profile';
            }
        } catch {
            A.showToast('Network error. Try again.', 'error');
            updateBtn.disabled = false;
            updateBtn.textContent = 'Update Profile';
        }
    }

    async function deleteProfile() {
        const linked = hasLinkedProfile();
        const token = A.store.get(A.SHARE_TOKEN_KEY);
        if (!linked && !token) return;

        const deleteBtn = document.getElementById('shareDeleteBtn');
        deleteBtn.disabled = true;
        deleteBtn.textContent = 'Deleting...';

        try {
            const res = linked
                ? await A.authFetch('/profile', { method: 'DELETE' })
                : await fetch(`${A.API_URL}/profile`, { method: 'DELETE', headers: { 'Authorization': token } });
            const data = await res.json();

            if (data.success) {
                if (linked) {
                    A.setShareName(null);
                } else {
                    A.store.remove(A.SHARE_TOKEN_KEY);
                    A.store.remove(A.SHARE_NAME_KEY);
                }
                A.rank.forget();
                boardChanged = true;
                updateShareButton();
                closeShareModal();
                A.showToast('Profile deleted.', 'success');
            } else {
                A.showToast(data.error || 'Delete failed', 'error');
                deleteBtn.disabled = false;
                deleteBtn.textContent = 'Delete Profile';
            }
        } catch {
            A.showToast('Network error. Try again.', 'error');
            deleteBtn.disabled = false;
            deleteBtn.textContent = 'Delete Profile';
        }
    }

    // ---- Profile View ----
    // A profile's completion in whole percent. The Worker only counts ids up
    // to its catalog ceiling, which sits a little above the catalog, so the
    // count can pass the catalog's size; the percentage stops at 100.
    function completion(ownedCount) {
        return Math.min(100, Math.round((Number(ownedCount) / AC_DATABASE.length) * 100));
    }

    // Highlight the header tab for the visible view (null: none, e.g. a profile).
    function setActiveNav(view) {
        document.querySelectorAll('.main-nav-link').forEach(link => {
            const active = link.dataset.view === view;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        // On phones the nav row scrolls sideways: bring the current link into view
        const nav = document.querySelector('.main-nav');
        const current = nav.querySelector('.main-nav-link.active');
        if (!current || nav.scrollWidth <= nav.clientWidth) return;
        const row = nav.getBoundingClientRect();
        const link = current.getBoundingClientRect();
        if (link.left < row.left) nav.scrollLeft -= row.left - link.left;
        else if (link.right > row.right) nav.scrollLeft += link.right - row.right;
    }

    // ---- Top collectors (Collection view) ----
    // The top LEADERBOARD_SIZE profiles and how many profiles there are. The
    // Worker sends the total from version 2026-11-14; an older one sends only
    // the list, which is everyone while it is shorter than a full board.
    // Browsers keep the answer for a minute; after this browser has changed
    // its own profile (published, updated by hand, taken over by the account
    // or deleted), the next read asks the Worker again.
    let boardChanged = false;

    async function fetchLeaderboard() {
        const res = await fetch(`${A.API_URL}/leaderboard`, boardChanged ? { cache: 'reload' } : undefined);
        boardChanged = false;
        const data = await res.json();
        const profiles = data.profiles;
        let total = Number.isInteger(data.total) ? data.total : null;
        if (total === null && profiles.length < LEADERBOARD_SIZE) total = profiles.length;
        lastBoard = { profiles, total };
        return lastBoard;
    }

    // The leaderboard's top three beside "Showing all N items", read once per
    // page load, the first time the collection shows. It is an extra: with no
    // collectors, or when the request fails, the line is hidden and says
    // nothing. Until then it is empty and keeps its height (see the CSS).
    let topCollectorsAsked = false;

    async function loadTopCollectors() {
        if (topCollectorsAsked) return;
        topCollectorsAsked = true;
        const line = document.getElementById('topCollectors');
        try {
            const { profiles, total } = await fetchLeaderboard();
            const top = profiles.slice(0, 3);
            if (top.length === 0) throw new Error('No collectors');
            const medals = ['gold', 'silver', 'bronze'];
            // The list numbers the ranks for screen readers; the medal is decoration
            line.innerHTML = `
                <span class="label" id="topCollectorsLabel">${top.length === 1 ? 'Top collector' : 'Top collectors'}</span>
                <ol class="top-collectors-list" aria-labelledby="topCollectorsLabel">${top.map((profile, idx) => `
                    <li><a class="top-collector" href="#profile/${A.escapeHTML(profile.displayName.toLowerCase())}">
                        <span class="medal medal-sm ${medals[idx]}" aria-hidden="true">${idx + 1}</span>
                        <span class="top-collector-name">${A.escapeHTML(profile.displayName)}</span>
                        <span class="top-collector-count">${Number(profile.ownedCount)}<span class="sr-only"> items owned</span></span>
                    </a></li>`).join('')}
                </ol>
                <a class="link" href="#leaderboard">${total > top.length ? `All ${total} collectors` : 'See the leaderboard'} →</a>`;
            // On phones the line scrolls sideways. A browser brings a focused
            // link into view only when none of it shows, so one that is half
            // off the edge is brought in here, with room for its ring.
            line.addEventListener('focusin', event => {
                const row = line.getBoundingClientRect();
                const link = event.target.getBoundingClientRect();
                const ring = 4;
                if (link.left - ring < row.left) line.scrollLeft -= row.left - link.left + ring;
                else if (link.right + ring > row.right) line.scrollLeft += link.right - row.right + ring;
            });
        } catch {
            line.hidden = true;
        }
    }

    function showMainContent() {
        setActiveNav('collection');
        loadTopCollectors();
        document.querySelector('.toolbar').style.display = '';
        document.querySelector('.game-timeline').style.display = '';
        document.querySelector('.stats-dashboard').style.display = '';
        document.querySelector('.main-content').style.display = '';
        document.getElementById('profileView').style.display = 'none';
        document.getElementById('leaderboardView').style.display = 'none';
        document.getElementById('readingView').style.display = 'none';
        document.getElementById('gamesView').style.display = 'none';
        document.getElementById('charactersView').style.display = 'none';
        A.renderSyncBanner();
    }

    function hideMainContent(view = null) {
        setActiveNav(view);
        document.querySelector('.toolbar').style.display = 'none';
        document.querySelector('.game-timeline').style.display = 'none';
        document.querySelector('.stats-dashboard').style.display = 'none';
        document.querySelector('.main-content').style.display = 'none';
        A.renderSyncBanner();
    }

    // The items of the profile on screen, in catalog order, and its grid in
    // the order the Sort pick asks for.
    //
    // "Recently Added to Collection" is the order the collector's items
    // became owned in, newest first. Only a profile that follows a signed-in
    // collection knows it (the Worker's `addedOrder`, from 2026-12-29); for
    // any other the option is taken out of the list.
    //
    // The pick isn't a saved setting: it is kept from one profile to the next
    // until the page is reloaded. A profile without the order shows the
    // default instead, and the pick is back on the next one that has it.
    const PROFILE_SORT_DEFAULT = 'year-desc';
    let profileItems = [];
    let profileAdded = null;
    let profileSortPick = PROFILE_SORT_DEFAULT;
    let addedOption = null;

    function renderProfileItems() {
        const grid = document.getElementById('profileItemsGrid');
        const sort = document.getElementById('profileSort').value;
        const sorted = sort === 'added' && profileAdded ? profileAdded : A.sortItems([...profileItems], sort);
        const fragment = document.createDocumentFragment();
        sorted.forEach(item => fragment.appendChild(A.createCard(item)));
        grid.innerHTML = '';
        grid.appendChild(fragment);
    }

    // The visitor picked an order
    function sortProfile() {
        profileSortPick = document.getElementById('profileSort').value;
        renderProfileItems();
    }

    // A profile has loaded: offer the orders it has, and show the visitor's
    // pick when it is one of them
    function setProfileSort() {
        const select = document.getElementById('profileSort');
        addedOption = addedOption || select.querySelector('option[value="added"]');
        if (profileAdded) select.appendChild(addedOption);
        else addedOption.remove();
        select.value = profileSortPick === 'added' && !profileAdded ? PROFILE_SORT_DEFAULT : profileSortPick;
        document.getElementById('profileSortRow').hidden = profileItems.length < 2;
    }

    async function showProfile(name, fromLeaderboard = false) {
        hideMainContent();
        document.getElementById('leaderboardView').style.display = 'none';
        document.getElementById('readingView').style.display = 'none';
        document.getElementById('gamesView').style.display = 'none';
        document.getElementById('charactersView').style.display = 'none';
        profileFromLeaderboard = fromLeaderboard;
        // The breadcrumb names where the visitor came from, like the old back button
        const backLink = document.getElementById('profileBackBtn');
        backLink.textContent = fromLeaderboard ? 'Leaderboard' : 'Collection';
        backLink.href = fromLeaderboard ? '#leaderboard' : './';
        const profileView = document.getElementById('profileView');
        profileView.style.display = '';
        document.getElementById('profileName').textContent = 'Loading...';
        document.getElementById('profileCrumbName').textContent = name;
        document.getElementById('profileOwned').textContent = '';
        document.getElementById('profilePct').textContent = '';
        document.getElementById('profileUpdated').textContent = '';
        document.getElementById('profileItemsGrid').innerHTML = '';
        profileItems = [];
        profileAdded = null;
        document.getElementById('profileSortRow').hidden = true;

        try {
            const res = await fetch(`${A.API_URL}/profile/${encodeURIComponent(name)}`);
            if (!res.ok) {
                document.getElementById('profileName').textContent = res.status === 404 ? 'Profile not found' : 'Error loading profile';
                return;
            }
            const data = await res.json();
            const pct = completion(data.ownedCount);
            const updated = A.formatDate(data.lastUpdated);

            document.getElementById('profileName').textContent = data.displayName;
            document.getElementById('profileCrumbName').textContent = data.displayName;
            // The figures in gold mono, like other counts (both are numbers, so no escaping)
            document.getElementById('profileOwned').innerHTML = `<span class="profile-stat">${Number(data.ownedCount)}</span> items owned`;
            document.getElementById('profilePct').innerHTML = `<span class="profile-stat">${pct}%</span> complete`;
            document.getElementById('profileUpdated').textContent = `Updated ${updated}`;

            // Render owned items as cards (once each: profiles saved before the
            // Worker dropped duplicates may list an item more than once, and
            // an old profile's item name can lead to an id it also lists).
            // Kept in catalog order, which the sort's ties rely on.
            const items = new Set(data.ownedItems.map(ref => A.findItemByRef(ref)).filter(Boolean));
            profileItems = AC_DATABASE.filter(item => items.has(item));
            // The same items, newest added first; any the order leaves out
            // go last, so every order shows the same cards
            if (Array.isArray(data.addedOrder)) {
                const added = new Set(data.addedOrder.map(ref => A.findItemByRef(ref)).filter(item => items.has(item)));
                profileAdded = [...added, ...profileItems.filter(item => !added.has(item))];
            }
            setProfileSort();
            renderProfileItems();
        } catch {
            document.getElementById('profileName').textContent = 'Error loading profile';
        }
    }

    // ---- Leaderboard View ----
    // The visitor's row has climbed since the board was last drawn: it starts
    // where it stood and slides up to its place, while the rows it passed
    // move down one. Once per climb, and not at all under reduced motion.
    function slideIntoPlace(list, index, places) {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const rows = [...list.children];
        const row = rows[index];
        const passed = rows.slice(index + 1, index + 1 + places);
        if (!row || !row.animate || passed.length === 0) return;
        const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
        const down = row.offsetHeight + gap;
        const up = passed.reduce((sum, other) => sum + other.offsetHeight + gap, 0);
        const timing = {
            duration: Math.min(1200, 500 + 100 * passed.length),
            delay: 300,
            easing: getComputedStyle(document.documentElement).getPropertyValue('--ease').trim() || 'ease',
            fill: 'backwards'
        };
        row.classList.add('lb-moving');
        row.animate([{ transform: `translateY(${up}px)` }, { transform: 'none' }], timing)
            .addEventListener('finish', () => row.classList.remove('lb-moving'));
        passed.forEach(other => other.animate([{ transform: `translateY(${-down}px)` }, { transform: 'none' }], timing));
    }

    // The invitation above the leaderboard, for a visitor who isn't on it.
    // A signed-in collector is told why they aren't: signing in publishes
    // nothing. With the board read, it says where their items would put
    // them, when that is a place worth saying (wouldPlace in js/rank.js).
    function inviteHTML(board) {
        const owned = getOwnedItemIds().length;
        const rank = board ? A.rank.wouldPlace(board, owned) : null;
        const place = rank === null ? ''
            : `With your ${owned} ${owned === 1 ? 'item' : 'items'} you'd be <strong class="place-figure">#${rank}</strong>.`;
        if (owned > 0 && A.isSignedIn() && !hasUnclaimedProfile()) {
            return `Your collection is private, so you're not on here.${place ? ' ' + place : ''}`;
        }
        return place || 'Want to be on here?';
    }

    async function showLeaderboard() {
        hideMainContent('leaderboard');
        document.getElementById('profileView').style.display = 'none';
        document.getElementById('readingView').style.display = 'none';
        document.getElementById('gamesView').style.display = 'none';
        document.getElementById('charactersView').style.display = 'none';
        const leaderboardView = document.getElementById('leaderboardView');
        leaderboardView.style.display = '';
        document.getElementById('leaderboardBody').innerHTML = '<li class="leaderboard-loading">Loading leaderboard...</li>';
        // Under the collectors, apart from them (js/item-stats.js)
        A.renderMostOwned();

        // The line above the list opens with how many collectors there are,
        // once the list has loaded ("10 collectors so far.")
        const totalHTML = text => `<span id="leaderboardTotal"${text ? '' : ' hidden'}>${text}</span>`;
        const ctaEl = document.getElementById('leaderboardCta');
        if (isShared()) {
            const name = getShareName();
            ctaEl.innerHTML = `${totalHTML('')}You're on the board as <a class="link" href="#profile/${name.toLowerCase()}">${A.escapeHTML(name)}</a>`;
        } else {
            ctaEl.innerHTML = `${totalHTML('')}<span id="leaderboardInvite">${inviteHTML(null)}</span><button class="btn btn-sm btn-publish" id="leaderboardShareLink">Join the Leaderboard</button>`;
            document.getElementById('leaderboardShareLink').addEventListener('click', openShareModal);
        }

        try {
            const data = await fetchLeaderboard();
            const list = document.getElementById('leaderboardBody');
            list.innerHTML = '';

            // The invitation can now say where the visitor would stand
            const inviteEl = document.getElementById('leaderboardInvite');
            if (inviteEl) inviteEl.innerHTML = inviteHTML(data);

            if (data.profiles.length === 0) {
                list.innerHTML = '<li class="leaderboard-loading">No collectors yet. Be the first!</li>';
                return;
            }

            const totalText = data.total ? `${data.total} ${data.total === 1 ? 'collector' : 'collectors'} so far.` : '';
            const totalEl = document.getElementById('leaderboardTotal');
            if (totalEl && totalText) {
                totalEl.textContent = totalText;
                totalEl.hidden = false;
            }

            // A profile that follows the collection shows this browser's own
            // count, in the place that gives it: the Worker's answer can be
            // a minute or two behind a collection that has just changed.
            const name = getShareName();
            const profiles = name && hasLinkedProfile()
                ? A.rank.placeOwn(data.profiles, name, getOwnedItemIds().length)
                : data.profiles;

            // One card per collector, the whole card a link to the profile.
            // The list numbers the ranks for screen readers, so the medal is
            // decoration; hidden words give the bare figures their meaning.
            // The visitor's own card is marked "You", and says how far it
            // has climbed since they last looked (js/rank.js).
            let ownIndex = -1;
            let climbed = null;
            profiles.forEach((profile, idx) => {
                const rank = idx + 1;
                const pct = completion(profile.ownedCount);
                const updated = A.formatDate(profile.lastUpdated);
                const rankClass = rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : '';
                const own = !!name && profile.displayName.toLowerCase() === name.toLowerCase();
                if (own) {
                    ownIndex = idx;
                    climbed = A.rank.seenOnBoard(name, rank);
                }
                const note = !own ? '' : `<span class="lb-note"><span class="lb-you">You</span>${climbed.up
                    ? ` · <span aria-hidden="true">↑ </span><span class="sr-only">up </span>${climbed.up} ${climbed.up === 1 ? 'place' : 'places'} since your last visit`
                    : ''}</span>`;

                const li = document.createElement('li');
                li.innerHTML = `
                    <a class="lb-card${own ? ' is-you' : ''}" href="#profile/${profile.displayName.toLowerCase()}">
                        <span class="medal ${rankClass}" aria-hidden="true">${rank}</span>
                        <span class="lb-name">${A.escapeHTML(profile.displayName)}</span>
                        <span class="lb-date">Updated ${updated}</span>
                        <span class="lb-count">${Number(profile.ownedCount)}<span class="sr-only"> items owned,</span></span>
                        <span class="lb-pct">${pct}%<span class="sr-only"> complete</span></span>
                        <span class="progress lb-bar" aria-hidden="true"><span class="progress-fill" style="width:${pct}%"></span></span>
                        ${note}
                    </a>`;
                list.appendChild(li);
            });
            if (climbed && climbed.slide) slideIntoPlace(list, ownIndex, climbed.slide);

            // The Worker sends the top 100 only
            if (name && data.profiles.length >= LEADERBOARD_SIZE
                && !data.profiles.some(profile => profile.displayName.toLowerCase() === name.toLowerCase())) {
                ctaEl.innerHTML = `${totalHTML(totalText)}The board shows the top ${LEADERBOARD_SIZE}. Your profile: <a class="link" href="#profile/${name.toLowerCase()}">${A.escapeHTML(name)}</a>`;
            }

        } catch {
            document.getElementById('leaderboardBody').innerHTML = '<li class="leaderboard-loading">Error loading leaderboard</li>';
        }
    }

    // After signing in: link this browser's token-owned profile (if any) to
    // the account, so it follows the synced collection from now on.
    async function claimLegacyProfile() {
        const legacyToken = A.store.get(A.SHARE_TOKEN_KEY);
        if (!legacyToken || !A.isSignedIn()) return;
        const legacyName = A.store.get(A.SHARE_NAME_KEY);
        try {
            const res = await A.authFetch('/profile/claim', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ legacyToken })
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success) {
                A.store.remove(A.SHARE_TOKEN_KEY);
                A.store.remove(A.SHARE_NAME_KEY);
                A.setShareName(data.displayName);
                // It now counts the synced collection
                boardChanged = true;
                A.showToast(`Your public profile ${data.displayName} now updates automatically.`, 'success');
            } else if (res.status === 404) {
                // The profile was deleted elsewhere; the token is useless now.
                A.store.remove(A.SHARE_TOKEN_KEY);
                A.store.remove(A.SHARE_NAME_KEY);
            } else if (data.code === 'has_profile') {
                // Keep the token so that profile can still be managed when signed out.
                A.setShareName(data.displayName);
                A.showToast(`This account already shares as ${data.displayName}. ${legacyName} wasn't changed.`);
            }
        } catch { /* try again on the next sign-in */ }
        updateShareButton();
    }

    // Expose on namespace
    A.claimLegacyProfile = claimLegacyProfile;
    A.getShareName = getShareName;
    A.hasLinkedProfile = hasLinkedProfile;
    A.fetchLeaderboard = fetchLeaderboard;
    A.getOwnedItemIds = getOwnedItemIds;
    A.isShared = isShared;
    A.updateShareButton = updateShareButton;
    A.openShareModal = openShareModal;
    A.invitePublish = invitePublish;
    A.closeShareModal = closeShareModal;
    A.checkNameAvailability = checkNameAvailability;
    A.performShare = performShare;
    A.performUpdate = performUpdate;
    A.deleteProfile = deleteProfile;
    A.showMainContent = showMainContent;
    A.hideMainContent = hideMainContent;
    A.showProfile = showProfile;
    A.sortProfile = sortProfile;
    A.showLeaderboard = showLeaderboard;
    A.nameCheckTimer = nameCheckTimer;
    A.getProfileFromLeaderboard = () => profileFromLeaderboard;

})();
