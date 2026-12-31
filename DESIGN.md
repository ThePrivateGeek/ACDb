# ACDb Design Book

The rules every page, feature and piece of text on ACDb follows, so the site keeps one design language. **Read this before you add or change any UI, page or user-facing text.** If you need something this book doesn't cover, see [Changing the system](#14-changing-the-system). Don't invent a one-off style.

The values live in the design tokens at the top of [`css/style.css`](css/style.css), followed by the shared components. This book explains what they mean and when to use each one. If the book and the CSS disagree, the CSS is what ships: fix whichever one is wrong in the same change.

Contents: [1. Principles](#1-principles) · [2. Colour](#2-colour) · [3. Type](#3-type) · [4. Space, shape, depth, motion](#4-space-shape-depth-motion) · [5. Layout and widths](#5-layout-and-widths) · [6. Components](#6-components) · [7. Patterns](#7-patterns) · [8. Building a new view](#8-building-a-new-view) · [9. Words](#9-words) · [10. Accessibility floor](#10-accessibility-floor) · [11. Allowed exceptions](#11-allowed-exceptions) · [12. Known gaps](#12-known-gaps-dont-copy-these) · [13. Definition of done](#13-definition-of-done) · [14. Changing the system](#14-changing-the-system) · [15. Decision log](#15-decision-log)

---

## 1. Principles

1. **The dark, Animus-inspired theme is the only theme on screen.** There is no light mode. Content sits on dark surfaces with thin lines, never on bright fills. Paper is the one exception: the printed inventory is dark on white (see Print in [section 7](#7-patterns)).
2. **Each colour has one meaning.** Gold means "you can act here, this is selected, or this is progress". Green, purple and blue mark the state of one item: owned, read (for a game or DLC, played) and wishlist. Red means danger. Don't use any of them for decoration.
3. **Reuse before you add.** Each new screen is built from the components in section 6. If two features need the same thing, it becomes a shared component.
4. **Tokens, not literals.** New CSS uses `var(--…)` for colour, size, space, radius, shadow and motion. A raw hex value or pixel size in new code is a bug, unless it's in [section 11](#11-allowed-exceptions).
5. **Quiet by default.** One gold primary action per view or dialog at most. Everything else is secondary, quiet, or a link.
6. **Every width works.** The layout holds at 1600, 1200, 1000, 390 and 360 px, signed in and signed out, with nothing scrolling sideways.
7. **Everyone can use it.** Keyboard, screen readers and reduced motion work everywhere (see [section 10](#10-accessibility-floor)).
8. **No build step and no new dependencies.** Plain CSS and vanilla JS. Fonts come from Google Fonts; nothing else loads from outside the site (the CSP blocks it anyway).

## 2. Colour

### Roles

| Role | Tokens | Use for | Never for |
|---|---|---|---|
| Page and surfaces | `--surface-page` (body), `--surface-bar` (header, toolbar, menus, footer, inputs in bars), `--surface-card`, `--surface-card-hover`, `--surface-overlay` (dialogs) | Backgrounds, from the darkest to the lightest | Text |
| Lines | `--line` (default border and divider, empty progress track), `--line-strong` (quiet button edge, stronger divider), `--line-control` (switch track edge) | Borders and dividers | Fills behind text |
| Text | `--text` (main), `--text-2` (secondary, 7.2:1 on cards), `--text-3` (meta and labels, 5.3:1 on cards) | All text | Anything lighter or darker than these three |
| **Gold**, interaction and progress | `--gold`, `--gold-strong` (hover), `--gold-deep` (resting borders, card hover edge), `--gold-tint` / `--gold-tint-2` (selected or secondary backgrounds), `--surface-set` (`--gold-tint` mixed into `--surface-page`, opaque, behind a toolbar filter with a value), `--gold-glow` | Primary and secondary buttons, links, the active tab, segment or chip, the focus ring, **every progress bar**, page titles, section heads, names you can click | Status ("owned", "read"), decoration with no meaning |
| **Green**, owned (and publishing) | `--owned`, `--owned-text`, `--owned-solid`, `--owned-tint`, `--owned-edge` | Owned badge, owned card edge, Owned switch, "complete" check when owned, Publish buttons, the success toast icon | Progress fills, generic "OK" or confirm buttons |
| **Purple**, read or played | `--read`, `--read-text`, `--read-solid`, `--read-edge` | Read badge, Read switch, read row edge, "complete" check on reading progress; for games and DLCs, the Played switch, "Played" badge and played card or row edge (purple means "you've been through this story") | Anything not about reading or playing |
| **Blue**, wishlist | `--wish`, `--wish-text`, `--wish-solid`, `--wish-edge` | Wishlist badge, card edge and switch | Links, info messages |
| **Red**, danger | `--danger`, `--danger-text`, `--danger-solid` | Delete or destructive buttons, error toasts, the NEW sticker | Emphasis, prices, warnings that aren't destructive |
| Condition | `--cond-mint` … `--cond-poor` | Only the condition badges (`.condition-*`) | Anything else |
| Paper | `--print-paper` (white page), `--print-ink` (black text and the header rule), `--print-line` (grey rule under each row) | Only inside the print block at the end of `style.css` | Anything on screen |
| Snow | `--snow` | Only the festive season ([section 6](#6-components)): the hat's fur, the flakes, the drifts and the frosty edge | Text, or anything outside the season |

### Which variant of a status colour

- `-solid`: a filled background with **white** text (badges). Passes 4.5:1.
- `-text`: status-coloured **text or icons** on cards.
- The bare token (`--owned`, `--read`, `--wish`): a switch fill when on, a hover edge, or the edge of a lit card in Eagle Vision.
- `-edge`: a resting card or row border that marks the state.
- `-tint`: a very faint background (only green has one, for Publish).

### Rules

- **Progress is always gold**, including the header meter, Insights bars, reading progress and leaderboard bars. A finished set doesn't turn its bar green. Instead, put a green (owned) or purple (read) check and count next to it (`.done-owned`, `.done-read`).
- An item can be owned and read at once. The card edge shows owned (green) or wishlist (blue); read shows as a badge.
- A game card or row is played or not; it has no owned state of its own, so a played one gets the purple edge and the "Played" badge (`badge badge-read`).
- Don't put text on gold except the primary button's dark label (`color: var(--surface-page)`).

## 3. Type

| Token | Font | Use |
|---|---|---|
| `--font-display` | **Cinzel** | Page titles (`.page-title`), section heads (`.section-head`), dialog titles, card titles, the series name, the celebration message, the Assassin's Creed Day bar's name, the footer brand. Never for body text or buttons. |
| `--font-body` | **Raleway** with lining numerals (set on `body`) | Everything else: text, buttons, labels, inputs |
| `--font-data` | **JetBrains Mono** | Counts, fractions and percentages that line up (`12 / 674`, `61%`, `.chip-count`, `.section-head-count`, `.progress-count`, profile stats, leaderboard figures). Add `font-variant-numeric: tabular-nums` where numbers stack in a column. |

Fonts load from Google Fonts with `display=swap` (in `index.html` and `privacy.html`). Keep `swap`: with `optional`, uncached visits showed Segoe UI or Georgia for a whole page view.

### Scale

| Token | Size | Typical use |
|---|---|---|
| `--fs-label` | 11 px | Uppercase labels (`.label`, form labels, badges), chip counts |
| `--fs-xs` | 12 px | Meta lines ("Updated 9 Oct 2026"), hints, footer legal text |
| `--fs-sm` | 13 px | Small buttons, chips, segments, section heads, breadcrumbs, list meta |
| `--fs-md` | 14 px | Buttons, tabs, toasts, secondary body text |
| `--fs-base` | 16 px | Body text, row titles |
| `--fs-lg` | 18 px | Reading numbers, success lines in dialogs |
| `--fs-xl` | 22 px | Dialog titles, series name, page title on phones (≤ 600 px) |
| `--fs-2xl` | 28 px | Page titles |

- Uppercase is only for small labels and section heads, always with `letter-spacing: var(--tracking-label)`.
- Body line-height is 1.6. Headings use 1.15–1.3.
- Long text runs at most about 75ch wide (see `.reading-description`).
- Page titles use `text-wrap: balance`. A title must fit on one line on a 390 px phone; shorten it or rely on the ≤ 600 px size.

## 4. Space, shape, depth, motion

**Spacing** follows a 4 px grid: `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32 · `--s7` 48.
- Gaps between related controls: `--s2`. Card padding: `--s3`/`--s4` (rows), `--s4`/`--s5` (header cards).
- Gaps between stacked list cards: `--s2`. Space before a new section: `--s5`.

**Control heights:** `--h-md` 38 px (default button, input), `--h-sm` 32 px (`.btn-sm`). Chips and segments are 30 px. Icon buttons are 36 px, or 28 px for `.icon-btn-sm`.

**Radii** (pick by what the thing is):

| Token | Use |
|---|---|
| `--r-sm` 4 px | Badges, book covers, small thumbnails |
| `--r-md` 8 px | Buttons, inputs, segments, toasts, **list rows** (reading entries, leaderboard cards) |
| `--r-lg` 12 px | **Content cards** (item cards, series header card, game cards) |
| `--r-xl` 16 px | Dialogs |
| `--r-pill` | Chips, progress bars, switches |
| `50%` | Icon buttons, medals |

**Depth:** `--shadow-pop` for things floating over the page (menus, toasts, Back to Top), `--shadow-modal` for dialogs, `--glow-card` for the item card hover. `--glow-owned` and `--glow-wish` are the light around an owned or a wishlist card in Eagle Vision (Easter eggs in [section 6](#6-components)) and nothing else. Cards at rest have no shadow; a border separates them.

**Motion:**
- Use `transition: var(--transition)`. It covers colour, background, border, shadow, opacity and transform with the right durations. Never use `transition: all`.
- Durations: `--t-fast` 120 ms (colour), `--t` 200 ms (most things), `--t-slow` 320 ms (toasts, dialogs). Easing: `--ease`.
- Hover lifts are subtle: a grid card moves −3 px, a list row +3 px sideways. Nothing bounces. View changes fade (200 ms); they don't slide. (One list does reorder in view: the visitor's own leaderboard row after a climb, see Climbing the leaderboard in [section 6](#6-components).)
- Reduced motion is handled once, globally (`prefers-reduced-motion` in `style.css`). A JS scroll must use `behavior: ACDB.scrollBehavior()`, never a hard-coded `'smooth'`. A new looping or decorative animation must also stop under reduced motion; add it to that block if the global rule doesn't cover it. A new hover lift goes in that block's `transform: none !important` list (`.item-card:hover`, `.game-tile:hover`, `.character-card:hover`); the `!important` is needed because the hover rules come later in the file.

## 5. Layout and widths

### Page containers

| Kind of page | Width | Padding | Examples |
|---|---|---|---|
| Wide content (grids, multi-column lists) | `max-width: 1600px; margin: 0 auto` | `1.5rem 2rem 4rem` (`1rem` on phones) | Collection (`.main-content`), Reading Order, a profile |
| **One-column reading width** | 760 px of content, centred | Same | Leaderboard (`#leaderboardView`), Privacy (`.legal-page`) |
| **Static page** (a real HTML file outside the app) | `max-width: 1000px` including padding, centred (`.static-page` in `css/pages.css`) | `--s5 --s6 --s7` (`--s4` on phones) | The generated item and list pages (`item/`, `items/`); `privacy.html` is the 760 px kind |

On a single-column page, put the **whole view** (title, intro line and list) in the centred column, so the title lines up with the content. Don't centre only the list.

**A full-width bar** (the header, the collection toolbar, the sign-in banner, the Assassin's Creed Day bar) has its padding on the bar and its content in an inner box. That box is `max-width: calc(1600px - 4rem)`, the wide container less its padding, so on a screen wider than the container the bar's edges still line up with the content under it. A new bar copies `.header-inner`.

### Grids

- For responsive columns, use `grid-template-columns: repeat(auto-fill, minmax(min(Npx, 100%), 1fr))`. The `min(…, 100%)` stops a phone from scrolling sideways. Current values: item grid 280 px (240 px on phones), reading rows 520 px, games grid 200 px (150 px on phones, two columns), character cards, a character's game rows and a game's character rows 280 px, a game page's DLC cards 180 px (150 px on phones, two columns).
- Multi-column lists read left to right, then down, like the main grid.
- Inside a grid or flex row, any text that can be long needs `min-width: 0` on its column, then `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` (or a line clamp) so long names never push the layout wider.

### Breakpoints (all `max-width`)

| Width | What changes |
|---|---|
| 1600 px | Header drops the logo subtitle |
| 1550 px | The collection toolbar puts the search and the grid/list control on one row and the filters on the next |
| 1360 px | Header nav moves to its own full-width row |
| 1180 px | The collection's top collectors move to a line of their own under the count |
| 1024 px | Item modal stacks to one column |
| **768 px** | **The phone layout**: header rows, filters behind the "Filters (n)" button, one-column forms, `1rem` page padding, smaller list rows |
| 600 px | Page titles drop to `--fs-xl`; leaderboard cards tighten |
| 480 px, 400 px | Logo and header squeeze for very small phones |

The one `min-width` query, `min-width: 769px` for the list view's single-line row, is the 768 px breakpoint seen from above, not a new one.

**The header's two breakpoints (1600 and 1360) are measured, not chosen.** The header is one row at every width above 1360 px, whoever is looking. Its widest state is "Publish collection" beside the account button (anyone who hasn't published yet, which is every first-time visitor): the row then needs 1574 px of page with the subtitle and 1341 px without, plus up to 17 px for a classic scrollbar. Below each width something has to go (the subtitle, then the nav to its own row), or the meter stacks above the buttons and the header nearly doubles in height. If the nav gains a link, a header button gets a longer label or the nav's spacing changes, measure the row again in all three states (signed out, signed in before publishing, published) and move these two.

**The toolbar's breakpoint (1550) is measured too.** Above it the search, six dropdowns, the status filter, Sort and the grid/list control share one row. That row needs 1460 px (250 of it the search box) and is 1536 px at most, so it holds down to a 1551 px window with a classic scrollbar. It only fits because an untouched dropdown is as wide as its label (112 px at least, `.multi-select`). A picked value widens its dropdown (a game's full name is about 235 px, and 250 is the most), so the search box may narrow to 190 px before anything wraps: one long pick then fits from about 1600 px up, as it did with five dropdowns. Past that the grid/list control drops to a second row. A seventh dropdown, or a longer placeholder, won't fit one row at any width: then the filters get their own row everywhere, or something leaves the toolbar.

Reuse these breakpoints. Don't add a new one for one component unless nothing else works; if you must, note why in a comment.

### Checking a layout

Check at **1600, 1200, 1000, 390 and 360 px**, signed in and signed out. `document.documentElement.scrollWidth - innerWidth` must be 0 at every width.

## 6. Components

All of these live at the top of `style.css`, from "Components: buttons and links" down to "Components: page header and breadcrumb", except where another location is given. Copy the markup below; don't restyle the class in a view.

### Buttons: `.btn`

Use them in this order of strength, from top to bottom. **At most one primary per view or dialog.**

| Class | Look | Use for |
|---|---|---|
| `btn btn-primary` | Gold fill, dark text | The one main action ("Done", the recommended choice) |
| `btn btn-secondary` | Gold tint and gold edge | Supporting actions ("Copy", "Clear search and filters", "Join the Leaderboard") |
| `btn btn-quiet` | Grey outline | Cancel, alternatives, tools |
| `btn btn-danger` | Red outline, red fill on hover | Delete or remove. In `.form-actions` it sits on the far left. |
| `btn btn-publish` / `btn btn-publish-fill` | Green tint / green fill | **Only** for publishing the collection (header "Publish collection", Publish/Update Profile) |
| `+ btn-sm` | 32 px | Inside bars, cards and tight rows |
| `+ btn-block` | Full width | Stacked choices in a dialog |

```html
<button class="btn btn-secondary btn-sm"><svg …aria-hidden="true"></svg>Clear search and filters</button>
```

- A `<button>` does something; an `<a class="btn …">` goes somewhere. Never use `<div onclick>`.
- An icon inside a button is 16 px (14 px in `.btn-sm`) and comes before the text.
- To disable, use the `disabled` attribute (it shows at 50 % opacity). Don't fake it with a class.

### Links: `.link`, `.link-quiet`

- `.link` is gold text and underlines on hover, for actions inside sentences and footers ("Sign in with Google", "Suggest a missing item").
- `.link-quiet` is grey and turns gold on hover, for low-importance links.
- A link that opens another site gets `target="_blank" rel="noopener"`.

### Icon buttons: `.icon-btn`

A round 36 px button with one 18 px icon, used for close, share, previous/next and Back to Top. **It always has an `aria-label`**, and a `title` when the meaning isn't obvious.
- `icon-btn-sm` is 28 px.
- `icon-btn-bare` has no background or border, for use inside a busy surface.
- A dialog's close button is `class="icon-btn modal-close"`.

### Pick-one controls

| Need | Component | Markup |
|---|---|---|
| Move to another view or page | **Tabs** `.tabs` > `a.tab` | `<nav class="tabs" aria-label="…"><a class="tab active" aria-current="page" href="#…">…</a>…</nav>` |
| Change how *this* view is shown (grid or list, chronological or release, sort) | **Segmented control** `.seg` > `button.seg-btn` | `<div class="seg" role="group" aria-label="…"><button class="seg-btn active" aria-pressed="true">…</button>…</div>` |
| Narrow a list (filter by game) | **Chips** `button.chip` (+ `.chip-count`) | `<button class="chip active" aria-pressed="true">All <span class="chip-count">120</span></button>` |
| Pick one of many values for a setting (item condition, the Insights currency, a profile's sort): more than a segmented control holds on a phone | **Native select** `select.modal-select` with a `<label for>` | `<label class="label" for="statsCurrency">Currency</label><select id="statsCurrency" class="modal-select">…</select>` |

- Tabs are links with real `href`s (hash routes), so Back works. The header nav is the larger version of the same idea (`.main-nav-link`, with `aria-current="page"` set by `setActiveNav()`). It has five links: Collection, Reading Order, Games, Characters, Leaderboard. At 400 px and below "Reading Order" shows as "Reading" (the ` Order` part is a `.nav-long` span, hidden there), and its `aria-label` keeps the full name. At 1360 px and below the nav is a full-width row; when its links don't fit (phones), the row scrolls sideways inside itself like a chip row, with no scrollbar, and `setActiveNav()` scrolls the current link into view. The page itself never scrolls sideways.
- Segments and chips are buttons. Keep `.active` **and** `aria-pressed` in step whenever the state changes.
- Put a row of chips in a **chip row**, `<div class="chip-row" role="group" aria-label="…">`. It wraps on wide screens; on phones it becomes one row that scrolls sideways inside itself (like the game timeline), and the page doesn't. A view that re-renders the row keeps its sideways scroll and brings the active chip into view (`restoreChipRow` in `js/reading.js`).
- **A profile's Sort** (`#profileSort` in `index.html`, drawn by `renderProfileItems` in `js/sharing.js`): `<div class="profile-sort"><label class="label" for="profileSort">Sort</label><select id="profileSort" class="modal-select">…</select></div>`, at the right of the figures' line (`.profile-meta`) and under the figures where the two don't fit (phones).
  - Year and Name are the collection's orders with the collection's rules (`ACDB.sortItems` in `js/app.js`). The collection's "Recently Added" (newest in the database) and "Default Order" are left out.
  - **"Recently Added to Collection"** is the collector's own latest additions first: the order their items were marked as owned in (the Worker's `addedOrder`). The name is spelled out so it can't pass for the collection's "Recently Added". Only a profile that follows a signed-in collection has that order; for any other (published without signing in, or a Worker from before 2026-12-29) the option is taken out of the list, not greyed out. Only the order is public, never a date or time ([section 7](#7-patterns)).
  - It starts on "Year (Newest First)", like the collection. The pick carries from one profile to the next until the page is reloaded (a profile without the order shows the default meanwhile); it is not stored, and it never changes the collection's own sort.
  - Hidden until the profile has loaded, and on a profile with fewer than two items.
  - A display name is one word of up to 25 characters, wider than a 360 px phone at the title's size, so a profile's title may break inside the name (`overflow-wrap: anywhere`) rather than widen the page.
- Multi-select filters use the existing `.multi-select` dropdown in the toolbar. Don't build a second dropdown. There are six, in the order they narrow each other: Games, Categories, Types, Makers, Series, Characters. One with nothing to offer under the filters above it is hidden (Series for statues, Makers for the few items without one). A long list gets the search box inside the dropdown (Types, Makers, Series, Characters); it ignores accents and apostrophes and also matches an option's `data-search` text (a character's other names). An option whose value isn't readable (a character's id) shows its `data-name`, and so does the label when it's the only pick.

### Status and progress

- **Badges** (`.badge`) show the state of one item and are never interactive:
  - `badge-owned`, `badge-wishlist` and `badge-read` (solid status colour, white uppercase text);
  - `badge-accent` (gold tint);
  - `badge-plain` (neutral, normal case, for the item type);
  - `badge condition-*` for condition.
- **Progress bar:**
  ```html
  <span class="progress"><span class="progress-fill" style="width:61%"></span></span>
  ```
  - It's 6 px tall (`progress-thin` is 4 px) and always gold.
  - Clamp the width to 100 %.
  - Put the figure beside it in `.progress-count` (JetBrains Mono).
  - If the bar repeats numbers already given as text, give it `aria-hidden="true"`.
  - A bar may also show a share of the largest value in its list rather than progress (Insights' Spent by category and Collected by year rows, `renderValueBars` in `js/stats.js`). It is the same gold `.progress`, always `aria-hidden`, with the figure beside it.
- **Insights rows** (`.stats-bar-row`): label, bar, figure. A row that filters the collection is `<button type="button" class="stats-bar-row clickable" data-label="…">`, so Tab reaches it and the focus ring shows; after the click redraws the panel, focus goes back to the same row. Panels of figures with no bar (Condition Breakdown, Spending) add `stats-figures` to the list: the figures line up on the right, and a label is as wide as its words. In a list with bars the label is 140 px, and narrows with its column (45% of the list, 96 px at least) so the bar keeps some room when four panels share a 1200 px window; the full label is its tooltip.
- **Insights panels** (`.stats-grid` > `.stats-section`): two rows of four, grouped by what they show. Row 1 is completion, four equal columns of "owned of total" bars: By Game, By Category, By maker, Reading Progress. Row 2 (`.stats-grid-spending`) is the visitor's copies and money: Condition Breakdown in a column as wide as its words, then Spending, Spent by category and Collected by year. Two columns at 1024 px and below, one at 768 px. A new panel joins the row it belongs to; a fifth in a row doesn't fit (see the 9 Nov and 14 Dec 2026 entries in [section 15](#15-decision-log)).
- **Complete:** append `<span class="done-owned">✓ 12</span>` or `done-read`. Don't recolour the bar.

### Switches (item modal and reading rows)

```html
<label class="toggle-label">Owned
  <span class="toggle-switch toggle-owned"><input type="checkbox"><span class="toggle-slider"></span></span>
</label>
```
- The real checkbox covers the switch, so it's clickable and focusable, and its focus ring shows on the slider.
- Colour variant by meaning: `toggle-owned` (green), `toggle-wish` (blue), `toggle-read` (purple: Read on books, Played on games and DLCs). With no variant it's gold, for a setting that isn't an item state.
- In a list row the compact form is `<label class="reading-toggle"><span class="reading-toggle-text">Played</span><span class="toggle-switch toggle-read"><input type="checkbox" aria-label="Played: <name>">…</span></label>`: the visible word hides on phones, so the input names what it marks in its `aria-label`. After a switch re-renders its view, focus goes back to the same switch (`refreshViews` in `js/game-progress.js`).

### Check (ticking rows in a list)

```html
<span class="list-check list-check-read">
  <input type="checkbox" aria-label="Played: The Legend of Beowulf">
  <span class="list-check-mark"><svg …check icon…></svg></span>
</span>
```
- A 28 px round tick that goes **first** in a row or small card, before its name, so a list reads as a checklist (a game page's DLC cards, where it sits under the cover, beside the name, and comes first in the markup). Use it where many rows or cards sit side by side and a switch at the end of each would float far from its name; a single setting or a book row keeps the switch.
- Like the switch, the real checkbox covers it, so it's clickable and focusable, Space toggles it and the focus ring shows on the ring. Its `aria-label` says what it marks.
- Empty: a `--line-strong` ring (`--gold-deep` on hover). Ticked: filled with the colour of its meaning and a `--surface-page` tick, like the switch's knob. `list-check-read` is purple (played); with no variant it's gold.

### Headings and labels

- **Page title:** `.page-title` (Cinzel, gold, `--fs-2xl`). Exactly one per view, inside `.page-head`.
- **Section head:** `<h4 class="section-head"><span>Title</span><span class="section-head-count">3/9</span></h4>`. Cinzel overline, gold, with a line under it and an optional count on the right.
- **Label:** `.label` is the small uppercase grey label for meta, form fields and table headers. Form labels inside `.form-row` get this look automatically.

### Page head and breadcrumb

```html
<div class="page-head">
  <nav aria-label="Breadcrumb">
    <ol class="crumbs">
      <li><a href="#leaderboard">Leaderboard</a></li>
      <li aria-current="page">MasyafMentor</li>
    </ol>
  </nav>
  <h2 class="page-title">MasyafMentor</h2>
</div>
```
- `page-head-tight` gives a smaller gap below, for when tabs follow straight after.
- A sub-page (a profile, a series page) gets a breadcrumb back to its parent instead of a "Back" button. The breadcrumb names where the visitor came from.

### Cards and rows

A card is `background: var(--surface-card); border: 1px solid var(--line)`. On hover it gets `border-color: var(--gold-deep); background: var(--surface-card-hover)`.

| Kind | Radius | Examples |
|---|---|---|
| Content card with an image | `--r-lg` | `.item-card`, `.game-tile` (Games grid), `.games-tl-card` (Games timeline), `.series-head` (header card) |
| Content card, text only | `--r-lg` | `.character-card` (Characters grid), `.character-head` (a character's header card) |
| List row | `--r-md` | `.reading-entry`, `.lb-card`, `.character-game` (a character's games, and a game's characters as `.game-character`) |

- If the whole card goes to one place, make the **whole card one `<a>`** (`.lb-card`, `.item-card`) so it's one Tab stop with one focus ring. Don't nest other buttons or links inside it.
- A card that also holds its own controls (a reading row with a Read switch) is a plain container. Its title is the link or button.
- A state edge goes on the border: `.owned` uses `--owned-edge` and `.read` uses `--read-edge`.
- The item card's game line is a row that ends in the item's permanent id: `<div class="card-game-row"><div class="card-game">…</div><span class="badge badge-plain item-id">#14</span></div>`. The pill is a plain badge in `--font-data`, never gold (it isn't interactive). A long game name wraps and the pill lines up with its first line. In list view (above 768 px) a row reads thumb · game · title · type · condition · status badges · year · id, and the id pill has a fixed width (`6ch`, room for "#999"), so every row ends with its year and id at the same x. Phone rows stack and keep the id on the game line. The item modal shows the same pill at the end of its Game line, after the year.
- A game marker in a list of books (`.reading-entry-game`) is a compact row, built like the Games tab's DLC rows so it can't pass for a book: a 48 px cover (40 px on phones, a book cover's width; 3:4, so shorter than a book), with the DLC placeholder below for a DLC without one, the gold kind line on top (`.game-kind`: "Game" or "Story DLC · Black Flag"), the title, then setting and release date; no number, and a Played switch where a book has Read (`.played` gives it the purple edge; the gold stripe stays). A 3 px gold stripe runs down its left edge, drawn as a background gradient so the flash animation's box-shadow can't hide it (not dashed: a dashed edge reads as a placeholder or something deleted). In a one-column list it is indented so its cover lines up with the book covers; when the list has two columns (a container query on `.reading-list`), it starts flush, since an indent inside a grid cell means nothing. It is not a book: it gets no number, and its switch is Played, not Read. It links to the game's page (a DLC's row highlights the DLC there), and Back returns to the same spot in the list.
- **Game cards** (`.game-tile`, the Games tab in release order): the whole card is one `<a href="#games/<slug>">` with box art (3:4, cut to fit, so art of another shape is saved as a 300x400 image shown whole over a blurred copy of itself, as `js/games.js` describes; the controller icon on `--gold-tint-2` when there is no cover), the kind line (`.game-kind`, gold uppercase like an item card's game line), the title (Cinzel, up to three lines: names all start "Assassin's Creed") and plain-badge counts. A played game (`.game-tile.played`) has the purple edge (purple on hover too) and a "Played" badge before the counts. The card is a link, so it shows played state but has no switch: games are ticked on their page. It goes to the game's page. Above the cards, a `.reading-progress games-progress` bar ("4 / 15 played", 420 px at most) counts the games shown, so it follows the kind chip and the search.
- **Character cards** (`.character-card`, the Characters tab): the whole card is one `<a href="#characters/<slug>">`. A 72 px portrait (`.character-portrait`, 3:4, `--r-sm`, `alt=""` beside the visible name; the emblem on `--gold-tint-2` when there is none, like an item card without a photo) sits left of the gold kind line (`.game-kind`: "Assassin", "Templar · Historical figure", or just "Historical figure" for an unaffiliated real person), the name (Cinzel, `--fs-lg`), "Born 1459 · Renaissance", "Also known as …" and, for a character in no game, where they come from ("Comics: Assassins, Uprising") in `--text-3`, the description cut to three lines, and plain-badge counts ("4 games", "62 items") at the foot. In story order the same cards sit in a grid under each era's section head. Above the cards, two chip rows filter the list together and read as one block (`--s3` between them): the faction chips (`.characters-groups`), then the game chips (`.characters-games`): "All games", one chip per game that has characters, in release order, with the collection's short name ("AC2", "Mirage"; the full name as its `title`), and "Books, comics & film" last for the characters in no game. Chip counts are for the whole list, not narrowed by the other row. With nothing to show, the empty state says "No characters match your search." (or "…your filters." when the search box is empty) with "Clear search and filters".
- **A character's page** (`#characters/<slug>`, a sub-page like a series page): a "Characters › Name" breadcrumb and the name as the page title; a header card (`.character-head`, 760 px at most) with Share as a round icon button in its top right corner (`A.headShareHTML('character')`, see **Dialogs** for the share rules), a 160 px portrait (96 px on phones, where the description and the owned bar run full width below it), the side as a `badge-accent` (it stops short of the share button, so a long one, "Templar · Historical figure", wraps onto two or three lines in a phone's narrow column; a character with no side keeps an empty badge row, which shows only on phones, where it holds the facts below the button), the facts as a `.modal-meta` grid (Born, Era, Also known as, a Family row of `.character-relative` links styled like the item modal's character links, "Arbaaz Mir (father), Pyara Kaur (mother)" with the relation in `--text-3`, and Stories), the description (a character with an `aside` gets it as a last sentence in the same paragraph, its links as `.link` opening in a new tab; the card, the share text and the search leave it out), "Show in the collection →" when they have items (a `.head-card-links` row, like a game page's; it opens the grid with the Characters filter set to them) and a gold progress bar of their items owned ("12 / 62 owned 19%"); a Family tree section when their tree holds three or more people (see **Family tree** below); a Games section of compact rows (`.character-game`, built like a game page's DLC rows: 36 px cover, kind line, title, release year), each a link to the game's page; an "In the collection" section of the collection's own item cards (`ACDB.createItemCard`), which open the item modal over the page; and previous/next links in A–Z order (`.series-pager`). Following a card or a pager link moves focus to the new page's title; the breadcrumb or Back returns to the list where it was, with focus on the card. Copy the markup from `pageHTML()` in `js/characters-view.js`.
- **A game's page** (`#games/<slug>`, the same kind of sub-page): a "Games › Name" breadcrumb and the name as the page title; the character page's header card (`.character-head game-head`) with the box art in the portrait's place (`.game-head-cover`, 160 px; on phones 96 px above the facts, which are long and run full width), the kind as a `badge-accent`, the facts (Developer, Set, Released, Platforms, Also released as, Remake of / Remade as as links to the other game's page), the description, a links row (`.head-card-links`: its stories in Complete Lore and "Show in the collection"; left out when the game has neither), Share as a round icon button in the card's top right corner (`A.headShareHTML('game')`, see **Dialogs** for the share rules), a Played row (`.game-played`: the Played switch, a native **Finished** date shown only while played, and "3 / 12 DLCs played" for a game with DLCs) and the owned bar; a Characters section of compact rows (`.character-game game-character`: a 48 px portrait, kind line, name, "Born 1459 · Renaissance"), A–Z, each a link to the character's page (on phones a cast of more than six shows six and a `btn btn-quiet btn-sm` "Show all N characters"); DLCs grouped by type, as cards (`.game-dlc`, see **DLC cards** below); "In the collection" with the collection's item cards, which open the item modal over the page; and previous/next links in release order. Copy the markup from `pageHTML()` in `js/games-view.js`.
- **DLC cards** (`.game-dlc`, a game's page): a grid of small cards (`--surface-card`, `--line` border, `--r-md`, 180 px columns, 150 px and two columns on phones) under a `.label` per DLC type. Each card has the cover across the top (3:4, the full card width), then the Played tick (`list-check list-check-read`) beside the name (`--fs-md`, 600) and the facts stacked one to a line in `--fs-xs` (setting, release date, the note such as "Free update", and "Own place in the lore" in gold); an episodic expansion lists its episodes one to a line. The tick is first in the markup and the cover is placed above it with grid areas, so the tick is still the first thing a keyboard or screen reader meets. A played DLC's card has the purple edge (`.played`). The card isn't a link: the tick is its only control. Arriving from a DLC row elsewhere scrolls to the card and flashes it. Copy the markup from `dlcHTML()` in `js/games-view.js`.
- **DLC covers without art** (`.cover-ph`, from `A.dlcCoverHTML()` in `js/utils.js`): a DLC with no cover of its own shows its game's box art, blurred and darkened (`brightness(0.42)`; a 1.5 px blur in rows, 3 px on a card), under the gold controller icon with a soft shadow. Every DLC then has art and reads as part of its game, and the darkening says the picture isn't the DLC's own. Use the helper for every DLC cover (game page, timeline, Complete Lore); only a game without a cover still shows the plain icon on `--gold-tint-2` (`.game-nocover`).
- **Story timeline** (`.games-tl-list`, the Games tab in story order): under era section heads, each row is a year (`--font-data`, gold) on a rail with a dot, then a game card (`.games-tl-card`: cover, kind line, title, setting and release date, the first three DLC names as plain badges that cut off when long, and story and item counts, with a "Played" badge above them when played). A DLC with its own place in the lore gets a striped row (`.games-tl-dlc`), like a game marker in Complete Lore, with a 64 px cover (48 px on phones, where the game cards' covers are 64 px), always smaller than the game cards' 88 px. Played cards and DLC rows get the purple edge (`.played`). Copy the markup from `timelineHTML()` in `js/games-view.js`.

### Family tree (a character's page)

A drawing of a character's `family` links, under the header card and above Games. `js/family-tree.js` builds it: `ACDB.familyTree.sectionHTML(character)` writes the section (nothing when the character gets no tree) and `ACDB.familyTree.draw(section, character)` lays it out once it is on the page.

```html
<details class="reading-fold ftree-section" data-family-tree open>
  <summary><h3 class="section-head reading-section"><span>Family tree</span><span class="section-head-count">4<span class="sr-only"> people</span></span></h3></summary>
  <div class="ftree-panel">
    <div class="ftree">
      <svg class="ftree-lines" aria-hidden="true" focusable="false">… the lines and rings …</svg>
      <ul class="ftree-people" aria-label="Jacob Frye: family tree">
        <li class="ftree-person"><a class="ftree-node" href="#characters/ethan-frye">
          <span class="character-portrait ftree-portrait"><img src="…" alt="" loading="lazy"></span>
          <span class="ftree-name">Ethan Frye</span><span class="sr-only">, father</span>
        </a></li>
        <li class="ftree-person"><span class="ftree-node is-current">… Jacob Frye …<span class="sr-only">, this page</span></span></li>
      </ul>
    </div>
    <p class="ftree-legend">… one sample and name per kind of line the tree uses …</p>
  </div>
</details>
```

- **Seen from the character:** their own household, everyone they descend from and everyone descending from them. Edward Kenway's page shows Desmond as a descendant, but not Desmond's other ancestors; those are on Desmond's page. Never one drawing of everyone the links join.
- **Who gets one:** a character whose tree holds three or more people. A pair, or a character with no family here, has no section. The Family row in the header card stays for everyone, and is the text version of every tree.
- **It folds under its heading**, with Reading Order's `.reading-fold` (a `<details>`, the section head as its `<summary>`, a small arrow before the title). It is the only section of the page that folds: it is the only one that gets tall, and the others are short or the reason the page exists.
  - It starts open, except a tree more than one and a half times as tall as the window (Desmond's stacked on a phone, about two screens), which starts closed with its heading and count showing.
  - Once the visitor opens or closes one, every character's tree follows that until the visit ends (`ACDB.familyTree.setOpen`). Nothing is stored. A resize never opens or closes it.
  - A tree can't be drawn while it is closed (its names can't be measured), so one that is closed when the page opens, or resized while closed, is drawn when it opens.
- **The panel** is a card (`--surface-card`, `--line`, `--r-lg`, `--s5` padding; `--s3` and `--s2` on phones). It is as wide as its tree and never narrower than the header card above it (760 px), so a small family lines up under the header card and a big one grows to the page's width.
- **A person** is a 3:4 portrait with a `--line-strong` edge (the emblem on `--gold-tint-2` when they have none), the name (`--fs-sm`, 600, `--text`) and the birth year in `--text-3`. The whole of it is one link to their page: on hover the edge turns `--gold-deep` and the name gold. The character whose page it is has the gold frame and name (selected) and is not a link. No faction or status colours.
- **The lines** are `--line-control`, never gold (they can't be clicked):
  - solid: parent and child, and a couple (or two parents of one child) joined side by side;
  - dotted (`.is-adopted`): adopted;
  - dashed (`.is-far`): "many generations between", an `ancestor` link. Only the last of a line carries it (Sef Ibn-La'Ahad, not Altaïr as well). It leaves its ancestor straight down; with family standing under them, sideways from the portrait and down the outside of the household (Edward Kenway, alone in his row); with people on both sides too, out under their own row, on the side away from their husband or wife (Ezio, between Federico and Sofia). It never runs through anybody;
  - a ring (`.ftree-ring`): someone with no page on ACDb, where the drawing needs them (the generation between a grandparent and a grandchild, the parents of two cousins);
  - a bar with nobody above it: brothers and sisters whose parents aren't on ACDb.

  A step-parent, an uncle or a great-aunt gets no line of their own: the lines through the people between already say it.

  A child of one of a couple only hangs from that parent alone. When that child's other parent is here too, but not the husband or wife (Pythagoras, Kassandra's father, beside Myrrine and her husband Nikolaos), or someone has two husbands or wives here (Edward Kenway, between Caroline Scott and Tessa Kenway), the three stand in a row with the shared one in the middle, joined to each side: a child of the left pair hangs from the line between them, a child of the right pair from theirs (Kassandra and her half-brother Alexios; Jennifer and her half-brother Haytham), and a child of one of the three alone from that one (Stentor, Nikolaos's adopted son). When a couple has both kinds of children, the couple stands over the children they share, the others stand on their own parent's side, and the line from that parent alone runs 8 px higher than the couple's (`HIGHER`), so the two never meet. A half-brother or half-sister is drawn by these lines, never by a word of their own.

  When both of a couple have parents on ACDb (Evie Frye and Henry Green), the couple hangs from the family of the one with the lower id (Evie's father, Ethan), with the other on the outside, and the other's parents (Arbaaz Mir and Pyara Kaur) stand in the same row as that family, over their child, or just clear of it when there isn't room. In-laws get no line or word of their own.

  A child whose birth parents are on ACDb as well as the parent who adopted them (Eivor: Varin and Rosta, and Styrbjorn) hangs from the birth parents. The adoptive family is a group of its own, standing just left of the child's, a generation level (Styrbjorn in Varin's row, Sigurd in Eivor's), drawn mirrored so its own children stand nearest the child and a husband or wife on the outside (Randvi left of Sigurd). The dotted line runs from under the adoptive parent along between the rows and down to the child, arriving 8 px beside the birth parents' line (`ARRIVE`); foster brothers and sisters are joined through it, never by a bar. On a phone the two groups stack, the adoptive family above, and the dotted line takes a rail on the left edge like a dashed one.

  A cousin whose own parents are here hangs, through a ring, beside the parent who is the other cousin's aunt or uncle (Bárid mac Ímair beside Rosta, under one bar).
- **The legend** under the tree names only the kinds that tree uses (`--fs-xs`, `--text-3`), in the order solid, dotted, dashed, ring. A tree with solid lines alone has none.
- **Widths:** the script picks the biggest of six node sizes that fits its room (cells from 112 px down to 55 px; the four smallest set the names in `--fs-xs`; the 55 px size is for a phone with five of one family in a row, the Auditore children and Sofia). Groups joined by dashed or dotted lines sit side by side when that fits at one of the three biggest sizes; otherwise they stack in time order, a descendant's own parents (or adoptive family) straight above them, and each set of dashed or dotted lines runs down a rail of its own on the left edge. The page never scrolls sideways (the panel's `overflow-x: auto` is a safety net, not the plan). It is drawn again when the page's width changes, and once more when the web fonts arrive, because the names are measured.
- **Keyboard and screen readers:** the people are a list of links in reading order (top to bottom, left to right), and Tab follows it. A link's name ends with the relation for the people in the character's own Family row and with the birth year ("Evie Frye, twin sister, born 1847"). The lines are `aria-hidden`; the Family row says the relations in words. Focus stays on the same person through a redraw.
- **A new relation word** (`FAMILY_RELATIONS` in `tools/validate-catalog.py`) needs a rule at the top of `js/family-tree.js`. `node tools/test-family-tree.mjs` fails until it has one, and checks that everyone in a Family row is in the tree, that nobody overlaps and that every tree fits the five widths.
- **If the drawing fails**, the section hides itself and the page works without it.

### Static pages (`item/`, `items/`)

Real pages that search engines and visitors without JavaScript can read. **`tools/build-item-pages.py` writes them; never edit them by hand.** Change the templates in the tool and rerun it. They load `css/style.css` then `css/pages.css` (nothing else loads `pages.css`, so the app pays nothing for them), and no script of the site's own.

- **Frame:** the privacy page's header (logo to `/`, then `btn btn-sm btn-quiet` "Open the database"), `<main class="static-page">`, and a footer with "Browse all items", "Open the database", "Privacy" and the two legal lines from `index.html`. Every address starts with `/`, since the pages sit a folder down.
- **Head:** the `.page-head` above, with a breadcrumb from "Items" down (none on `/items/` itself, the top) and the page's **one `<h1 class="page-title">`** (the app's views use `<h2>` because the header holds the app's `<h1>`).
- **Item page:** `.item-page`, a grid of the photo (`.item-page-photo`: the full main image with its real `width` and `height`, not lazy, `--r-lg` on `--surface-card`, at most 380 px wide) and `.item-page-body`: the facts as a `<dl class="modal-meta">` (`dt.modal-meta-label`, `dd.modal-meta-value`: Game, Year, Category, Type when it differs, Maker, Series, the id pill), the description as `p.static-text`, `h2.section-head` sections, and one `btn btn-primary` "Track it in your collection" (`p.static-actions`) linking to `/#<slug>`. One column at 768 px and below.
- **Lists of links:** `<ul class="static-list">`, each row `<li><a class="link" href="/item/…">Name</a> <span class="static-list-meta">2021 · Statue</span></li>`. Add `static-list-cols` for 420 px columns that read left to right, then down. A list page opens with `p.static-intro` (75ch) and groups its rows under `h2.section-head` with a `.section-head-count`.

```html
<main class="static-page">
  <div class="page-head">
    <nav aria-label="Breadcrumb"><ol class="crumbs"><li><a href="/items/">Items</a></li><li aria-current="page">Statues</li></ol></nav>
    <h1 class="page-title">Assassin's Creed statues</h1>
  </div>
  <p class="static-intro">81 official statues, from 2007 to 2026. …</p>
  <h2 class="section-head"><span>Scale Statue</span><span class="section-head-count">33</span></h2>
  <ul class="static-list static-list-cols">…</ul>
</main>
```

### The 404 page (`404.html`)

GitHub Pages serves it for any address that doesn't exist (`python3 tools/serve.py` does the same). It is the game's "Desynchronized" screen in the site's own look: the static pages' header and a short footer, then `<main class="desync">`, one centred column (560 px at most):

- the mark (`.desync-mark`, 88 px, gold at 35 %), the `.label` "Error 404 · Memory not found", and the page's one `<h1 class="desync-title">` "Desynchronized" (Cinzel, 28 to 52 px by width, one line on a 360 px phone);
- two sentences in `--text-2` saying what happened in plain words;
- a sync bar (`.desync-sync`: a `.label`, the gold `.progress`, the figure in `.progress-count`, `aria-hidden`), which drains once as the page opens while the figure counts down with it from 100% to 0% (a registered custom property animated in steps and written out by a CSS counter, since the page has no script);
- one `btn btn-primary` "Return to the database" and a `btn btn-quiet` "Browse all items";
- the empty state's Creed line, ending "... even this address." (the owner's wording) (`.desync-creed`, `--fs-sm`, `--text-3`).

The mark and the title tear: the word (`.desync-word`) is hidden and drawn instead by two copies of itself (`.desync-slice-a` above a cut, `.desync-slice-b` below it, both `aria-hidden`), pushed opposite ways, so it breaks where it stands and is never gone. A third, paler strip (`.desync-slice-c`, `--text`) crosses the title, a thin gold line (`.desync::before`) jumps down the column, and the label blinks with them. One long tear as the page opens (about a second, while the bar drains), then three quick frames every five seconds. Each frame is a hard cut with no easing, the distances are in em so a phone's smaller title tears in proportion, and only gold and `--text` are used (no status colours). Every animation ends on the resting look, so reduced motion shows a still page with an empty bar. The copies are real elements, not `::before`/`::after` text, so a screen reader hears the heading once.

Its styles are a `<style>` block in the page, the one place the site does that: nothing else uses them, and the app shouldn't pay for them. Every address in the page starts with `/`, since it is served at any depth. It is `noindex` and not in the sitemap.

### Easter eggs

Small surprises for fans, never needed to use the site. Keep them few, spoiler-free, and out of the feature list and the changelog.

- **Asides:** a character's `aside` (`js/characters.js`) is a last sentence after the description on their page (see **A character's page**). A handful of characters have one.
- **The Creed answers:** a collection search that is exactly a line of the Creed gets the next line back in `p.search-reply` above the "Understood as" line and the count: the mark (16 px, `aria-hidden`) and the line in Cinzel, `--fs-base`, gold, with no box or background. It fades in over `--t-slow` each time it appears and wraps on a phone. (The owner's calls: a small grey italic line was too easy to miss, and a gold-edged plate at `--fs-lg` was too much.) The lines are `REPLIES` in `js/search.js`. One reply isn't the Creed's: "assassin's creed day" (or "ac day") gets "21 December. Thank you, Desmond.", on any day of the year. The search itself is unchanged, so the items that carry the words still show. It is not a live region.
- **On this day:** on the anniversary of a main game's release (dates known to the day in `js/games.js`, by the visitor's own calendar), the footer gains a `p.footer-legal` line above the version: "On this day in 2007, Assassin's Creed was released." Other dates are `ON_THIS_DAY` in `js/app.js`. Hidden on every other day.
- **Eagle Vision:** on the collection, pressing V (or typing exactly "eagle vision" in the search, the way in on a phone) puts `.eagle-vision` on the grid (`setEagleVision` in `js/app.js`), in grid and list view.
  - **Lit:** an owned card gets the `--owned` edge and `--glow-owned`, a wishlist card `--wish` and `--glow-wish`. Status colours for their status only: gold is never the lit colour, and read lights nothing (its badge stays purple).
  - **Receding:** every other card sits on `--surface-page` with a grey, darkened photo and NEW sticker, its title in `--text-2` and its game line and description in `--text-3`. The card itself is never faded or filtered, so its text passes 4.5:1 and its focus ring is the usual gold.
  - **While it is on,** `p.search-reply.eagle-line` names it: the mark, "Eagle Vision" and a `link link-quiet` "Turn off" (which puts focus in the search box). It floats in the window's bottom left corner, level with Back to Top in the right one, on the toast's surface (`--surface-bar`, `--line-strong`, `--r-md`, `--shadow-pop`), so the grid never moves and the way out is in reach however far the visitor has scrolled. Its markup stays before the grid, so Tab reaches it before the cards and it hides with the collection. At 768 px and below a toast shows above it. A toast says "Eagle Vision on. Press V or Esc to leave." (without the keys on a touch device), then "Eagle Vision off.".
  - **Leaving:** V, Esc (last in the Esc chain, so an open dialog or menu closes first), "Turn off", typing the phrase again, or a reload. Nothing is stored.
  - **V is a letter first:** ignored while typing in a field, with Ctrl, Alt or Cmd, with a dialog, the lightbox, the account menu or a dropdown open, and on any other view.
  - **The start** lasts about a second, so the change can't be missed: the page under the header goes dark and clears (the veil, `.eagle-pulse::before`), two pale rings open from the middle of the window one after the other (`.eagle-pulse span`), and the lit cards on screen flare before they settle (`.eagle-flare`, a stronger light in the card's status colour that only fades). All of it is left out under reduced motion, where the grid simply changes. Nothing loops, and turning it off has no animation.
  - **Only the collection's grid:** not a profile, and not the item cards on a game's or a character's page.
- **The console:** opening the developer tools shows the Creed in gold, the repository and the missing-item form. Two `console.log` lines in `init()` (`js/app.js`); with the festive tab icon below, the only places a colour is written outside the stylesheet.
- **The 404 page** above.

### The festive season

From 1 December to 5 January, by the visitor's own calendar, `init()` puts `.festive` on `<html>` (`isFestive` in `js/app.js`) and the header dresses up. It switches itself on and off, stores nothing, and like the Easter eggs stays out of the feature list and the changelog. Only the app (`index.html`) does it: the privacy page, the 404 page and the item pages keep the plain logo and icon.

- **The hat:** a red hat with white fur and a bobble, tilted on the emblem's peak: `g.festive-hat` inside the logo's SVG, hidden outside the season. Its tip pokes out of the emblem's box (`overflow: visible`), so the logo keeps its size and place. The red is a literal, as the logo's colours may be ([section 11](#11-allowed-exceptions)); it is an illustration, not a danger colour.
- **The tab icon** wears the same hat: in the season `js/app.js` points the icon link at `images/emblem-festive.svg`, the brand mark and the hat in a box a little larger than the emblem's so the hat fits. The hat's shapes are written twice (there and in `index.html`); change both.
- **The flurry:** as the page opens, snow falls in the header for eight seconds and stops. `div.festive-snow` (`aria-hidden`, first in the header) holds two sheets of flakes that slide down once, behind the header's contents, thinning out towards the bottom edge. It plays once per page load, never loops, and never falls over the collection. Under reduced motion it is left out.
- **The drifts:** while the flurry falls, low drifts of snow fade in along the header's bottom edge (`.main-header::after`), and the edge itself turns frosty (`--snow` mixed into `--line`). They stay for the visit. Wide and low on purpose: small bumps on a white line looked like a rendering fault.
- **Nothing moves or takes room:** the header's height is the same in and out of the season, so the toolbar and the grid stay where they are.

### Assassin's Creed Day

21 December, by the visitor's own calendar (`isACDay` in `js/app.js`): the fans' day for the series, on the date of Desmond's "On this day" line. Unlike the Easter eggs it is meant to be seen, so it names the day in plain words. It switches itself on and off, stores nothing, and stays out of the feature list and the changelog. Only the app does it. In 2026, its first year, it runs through 22 December too (it went live late on the 21st); from 2027 it is the 21st alone. The footer's line keeps to the 21st.

```html
<aside class="day-banner" id="dayBanner" aria-labelledby="dayBannerTitle" hidden>
  <div class="day-banner-inner">
    <p class="day-banner-title" id="dayBannerTitle">
      <svg class="day-banner-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="images/emblem.svg#mark"/></svg>
      <span>Assassin's Creed Day</span>
    </p>
    <p class="day-banner-text">Fans celebrate the series every 21 December, the day in 2012 the world was due to end. Desmond Miles had other plans. <em class="day-banner-farewell" lang="it">Requiescat in pace, fratello mio.</em></p>
    <a class="link" href="#characters/desmond-miles">Meet Desmond Miles →</a>
  </div>
</aside>
```

- **The bar** (`.day-banner`) sits under the header, above the sign-in banner, on every view, all day. It is a full-width bar ([section 5](#5-layout-and-widths)) with its content centred: the mark (22 px, no database) and the day's name in Cinzel (`--fs-lg`, gold; `--fs-base` on phones), one sentence in `--text` that says what the day is, Ezio's farewell for Desmond as its last words (`em.day-banner-farewell`, italic, never split across lines), and a `.link` to Desmond's page. One row from about 1500 px up; below that the name, the sentence and the link take a line each, and on a phone the farewell falls on a line of its own. It scrolls away with the page, nothing in it moves, and it has no close button (a dismissal would have to be stored, and it is gone the next day).
- **The greeting:** as the page opens, the centre-screen celebration in gold with the brand mark in the medal's place, "Happy Assassin's Creed Day!" over "Thank you, Desmond.", and the milestone's gold confetti: `ACDB.showCelebration(title, { mark: true, note })` and `ACDB.launchConfetti('rank')` from `greetACDay()`. Once per page load, like the festive flurry: a reload plays it again, changing tab doesn't. Under reduced motion the message shows and nothing falls.
- **The logo glows:** `init()` puts `.ac-day` on `<html>`, and the emblem's faint gold glow, which breathes every day (`symbolPulse`), becomes a bright one on the same four-second rhythm (`dayGlow`: `--gold` at rest, `--gold-strong` and wider at its peak). The festive hat sits inside the glow. No new movement: under reduced motion it is the bright glow, still.
- **The footer's "On this day" line** is there too, as on any anniversary.
- **All year,** the collection search answers "assassin's creed day" or "ac day" (`ACDB.search.isACDay`) twice over: the gold line above the results (see **The Creed answers** under Easter eggs), and a gold message in the middle of the screen, because the line is small and sits behind a phone's keyboard. On 21 December the message is the day's greeting again; on any other day it is the mark, "Thank you, Desmond." and "Assassin's Creed Day, 21 December." (`thankDesmond()`). Neither has confetti, the owner's call: confetti is for the page opening on the day. Once each time the phrase is typed, and never for search text kept from the last visit.
- **Spoilers aren't a worry here**, the owner's call for this day: the greeting thanks Desmond and the bar says farewell to him, which is what the day is about. Descriptions elsewhere stay spoiler-free.

### Dialogs

```html
<div class="modal-overlay" id="xOverlay">
  <div class="modal share-modal" id="x" role="dialog" aria-modal="true" aria-labelledby="xTitle" tabindex="-1">
    <button class="icon-btn modal-close" id="xClose" aria-label="Close">…</button>
    <div class="share-modal-content">
      <h2 class="add-modal-title" id="xTitle">Title</h2>
      <p class="add-modal-subtitle">One line of context.</p>
      … .form-row fields …
      <div class="form-actions">
        <button class="btn btn-quiet">Cancel</button>
        <button class="btn btn-primary">Do it</button>
      </div>
    </div>
  </div>
</div>
```
- Open a dialog by adding `.active` to the overlay.
- **A new dialog meets the accessibility floor.** The model to copy is **Export as spreadsheet** (`#exportModalOverlay` in `index.html`, `openExportModal` and `closeExportModal` in `js/collection.js`), the first dialog built to it since the game dialog became pages on 2 Nov 2026:
  - `role="dialog" aria-modal="true" aria-labelledby="<title id>"` and `tabindex="-1"` on the frame;
  - on open, focus moves to the first control (its Close button: focusing the frame would outline the whole dialog with the focus ring), and `const release = ACDB.trapFocus(frame)` keeps Tab and Shift+Tab inside;
  - on close, `release()`, then focus goes back to the element that opened it (or, after a re-render, the same card found again; for a dialog opened from the account menu, which has closed by then, the account button), and the page title when neither is on screen;
  - it is in the Esc chain below.
  - **A dialog over a dialog:** `ACDB.trapFocus` keeps a stack, and only the newest trap answers Tab. The lightbox opens over the item window and the merge dialog over anything; each takes focus and Tab while it is open and hands both back when it closes (`lightbox.open` and `lightbox.close` in `js/modal.js`).
  - **The item window** (`takeFocus` and `returnFocus` in `js/modal.js`) follows the same rules with five differences:
    - its frame has no `tabindex` (it always has a control to focus);
    - the caller passes what opened it (`openModal(id, false, card)`), since a click doesn't focus a link in every browser, and a card or reading row redrawn under it by an edit is found again by its item id;
    - opened from its address with nothing focused before it (a shared link, a reload), it leaves focus alone, like a page opened from a pasted link, so no ring shows on arrival; the first Tab lands on Close;
    - "Next" in a reading order line keeps focus on Next, so Enter walks the order;
    - a link in it that leads to another view (a game, a character, a reading order) closes it without returning focus (`closeModal({ leaveFocus: true })` from `handleHash()`), so the view it leads to can put focus on its page title.
  - **The publish dialog** (`showShareModal` and `closeShareModal` in `js/sharing.js`) opens on the name field, moves focus to Copy once published, and returns it to the account button when its opener has gone (the header's Publish button after publishing). It is also the one dialog that can open by itself, once, to ask a signed-in collector whether to publish; then focus goes to Close (see **Inviting to publish** below).
  A dialog with an address pushes it on open and pushes the view's address on close, like the item modal. Opened over another view, it pushes a duplicate history entry instead, so Back closes it (`ACDB.pushReadOnlyHistoryState` for the item modal).
- Esc is handled in one place, the `keydown` listener in `initEvents()` in `js/app.js`, in priority order (a confirm question, the account menu, lightbox, dropdown, then dialogs). **Add a new dialog there**; don't add a second Esc listener.
- Esc, the overlay and the close button all close it, **unless a choice is required** (the first sign-in merge dialog has no close button and ignores Esc and overlay clicks).
- Sizes: `.share-modal` is 480 px, for small dialogs. The item modal is 980 px; the item modal grows to 1300 px for a landscape image.
- **The item window's photo stays on screen.** In the two-column window (above 1024 px) the gallery (`.modal-gallery`) is at most as tall as the part of the window on screen and sticks to its top, so in a window taller than the screen (a book with reading orders) the photo is centred in what the visitor sees and stays there while the details scroll. A column beside a longer scrolling one does the same; don't centre it in the full scrolling height. In the one-column window the photo scrolls away with the rest.
- A share button uses `ACDB.shareLink({ title, text, url })`: the native share sheet on touch devices (`ACDB.canWebShare`, which also decides its label, "Share this …"), otherwise copy and "Link copied!".
- **Share is always the round icon button in the top right corner** of the thing it shares: beside Close in the item window, and in the corner of a page's header card (a game's page, a character's page). Never a labelled button among a card's links.
  - A header card's button comes from `ACDB.headShareHTML('game')` in `js/utils.js`, which writes `<button class="icon-btn head-card-share" title="Copy a link to this game" aria-label="Copy a link to this game">`; the view answers a click on `.head-card-share` with `ACDB.shareLink`. The `title` and `aria-label` say "Copy a link to this …", or "Share this …" where the share sheet opens.
  - It is the first thing in the card's markup, so Tab reaches it before the card's links.
  - `.head-card-share` places it inside the `position: relative` card, 8 px into the card's padding (`--s4` from the corner, `--s2` at 768 px and below), which centres it on the badge line. The badge row stops short of it, and nothing else in the card may start beside it: a card with no badge keeps the empty row on phones.
- In a long scrolling dialog, keep close (and share) reachable with the sticky `.modal-actions` bar.
- Actions go bottom right in `.form-actions`, with the primary last and danger on the far left.

### Confirming (before something that can't be undone)

One dialog asks every "are you sure?": `ACDB.confirmDialog` in `js/utils.js`, drawn in `#confirmModalOverlay` in `index.html`. **Never use the browser's own `confirm()`, `alert()` or `prompt()`**: they sit outside the site's look, say "OK", and can't name the action.

```js
if (!(await ACDB.confirmDialog({
    title: 'Delete your ACDb account?',
    message: "Your collection will be removed from ACDb's servers for good. This browser keeps its copy of your collection.",
    confirmLabel: 'Delete account'
}))) return;
```

- **When:** before an action that removes or writes over something the visitor can't get back by doing the opposite. Today there are four: Delete account, Delete Profile, signing out while changes haven't reached the account, and Restore from file while signed in. Not for anything a second click undoes (un-ticking Owned, clearing filters): just do it.
- **It answers `true` or `false`.** The named action is `true`. Cancel, Close, Esc and a click outside are all `false`.
- **Words:**
  - The title is the question and names what happens ("Delete your public profile?", "Sign out and lose 3 changes?").
  - The message is one or two sentences: what goes, and what stays ("Your collection stays as it is.").
  - The action button repeats the title's verb and object ("Delete profile"), never "OK" or "Yes". The other button is always "Cancel".
  - Both buttons share one row on a 360 px phone, where they have 264 px between them: "Sign out anyway" and "Cancel" fit, "Sign out anyway" and "Stay signed in" didn't.
- **Buttons:** an action that destroys is `btn btn-danger` on the far left, with Cancel on the right (the default). One that changes a lot but destroys nothing a backup doesn't hold (Restore) passes `danger: false` and is `btn btn-primary`, last, after Cancel. The dialog puts them in that order itself, so Tab follows what the eye sees.
- **Focus and keys:**
  - The frame is `role="alertdialog"` with `aria-describedby` on the message, so a screen reader reads the consequence with the question.
  - Focus starts on **Cancel**, so a stray Enter changes nothing. Tab stays inside (`ACDB.trapFocus`).
  - On closing, focus goes back to what opened it (pass `opener` when the opener is a button inside another dialog: a click doesn't focus a button in every browser). When that has gone (an account menu item: the menu has closed), it goes to the Close button of a dialog still open behind, or else to the account button.
- **It opens over anything** except the merge dialog: over the profile dialog for Delete Profile, and over an item window if one is open. Esc closes it first and leaves what is behind open. A second question waits until the first is answered.
- **It doesn't stop the page**, as `confirm()` did: sync and the other tabs carry on while it is open. After the `await`, check again whatever the answer depends on. Delete account checks that the same account is still signed in; Restore works out the file's changes again, so an edit that arrived meanwhile isn't written over.

### Forms

- Each field goes in `.form-row`: the label above, then the input, then an optional `.form-hint`.
- `.form-row-group` puts two fields side by side; they stack below 768 px.
- Inputs are `--h-md` tall on `--surface-page` with a `--line` border. They turn gold on focus.
- Every input has a `<label for>`; a placeholder doesn't count as a label.
- Live validation messages (such as name availability) go in a `.form-hint` with a reserved `min-height`, so the dialog doesn't jump.
- Date inputs stay native: the browser shows them in the visitor's locale order.
- **Search box** (`.search-box`, the collection search and any list's search): a field with a search icon and a clear button that shows while there is text. The input gets `.is-set` while it has text, like any filter with a value (section 7). Size and place it with the view's own class (`.search-container` in the collection toolbar).
  ```html
  <div class="search-box">
    <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
    <label class="sr-only" for="fooSearch">Search …</label>
    <input type="search" id="fooSearch" placeholder="Search …" autocomplete="off">
    <button class="icon-btn icon-btn-sm icon-btn-bare clear-search" aria-label="Clear search">…</button>
  </div>
  ```

### Toasts and the celebration

- `ACDB.showToast(message, 'success' | 'error')` shows a short message at the bottom of the screen. It is announced through a polite live region. Use it after an action finishes ("Link copied", "Collection restored") or fails.
- A new error message also says what to do next ("Couldn't publish. Check your connection and try again.").
- Don't use toasts for information the visitor must act on; use a dialog or inline text.
- `ACDB.showToast(message, kind, ms)` keeps a longer message up for `ms` (the leaderboard climb's two sentences get 5 seconds). Leave it out for anything short.
- `ACDB.showCelebration()` and the confetti are only for completing a set, for a leaderboard milestone (see **Climbing the leaderboard** below) and for Assassin's Creed Day (above: its greeting, and the search's answer to the day's name). The set message is green, the owned colour; the milestone and the greeting are gold.
- **The confetti** (`ACDB.launchConfetti(kind)`, one function for both): three volleys about a second apart (`CONFETTI_VOLLEYS` in `js/utils.js`), each a burst from both bottom corners that rises, spreads and falls; a shower falls from the top all the while. The two corners never fire together and no two runs are timed alike: in each volley one corner, picked by chance, goes first and the other answers 0.3 to 0.5 seconds later, the second and third volleys come up to 0.12 seconds early or late, the middle volley reaches a little lower, and each corner's shot a little higher or lower than its volley's. All of it passes behind the message, which stays 5 seconds. 400 pieces (about 200 at 768 px and below) in three shapes, 9 to 16 px (7 to 13 on phones), each turning and fluttering on a path of its own.
  - Its colours are tokens, by what is celebrated: gold, green (owned) and `--text` for a set; gold and `--text` only for a leaderboard milestone and the Assassin's Creed Day greeting (`'rank'`), where nothing was owned or completed.
  - **It lasts about 6 seconds**, the owner's call (it was first built to end inside 5), and the container is removed at 6.5. That is a second past the five after which the accessibility guidelines ask for a way to pause movement; it is accepted here, as with the festive flurry, because it ends by itself, only follows something the visitor has just done (or, on Assassin's Creed Day, plays once as the page opens, like the flurry), and is left out under reduced motion. Don't lengthen or loop it without adding a way to stop it.
  - Left out under reduced motion.

### Empty state (a search or filter that finds nothing)

**One component, `.no-results`, for every list the visitor can search or filter** (the collection, Games, Characters, and any list that gets a search box or filter chips later). When the search or the filters match nothing, the list's place is taken by the faded emblem, the italic grey Creed line and a `btn btn-secondary btn-sm` "Clear search and filters". A view never writes an empty state of its own.

```html
<div class="no-results">
  <svg viewBox="0 0 100 100" class="no-results-icon" aria-hidden="true" focusable="false">
    <use href="images/emblem.svg#mark" opacity="0.2"/><use href="images/emblem.svg#db" opacity="0.2"/>
  </svg>
  <p>Nothing is true, everything is permitted... but no games match your search.</p>
  <button class="btn btn-secondary btn-sm" type="button" data-games-clear>Clear search and filters</button>
</div>
```

- **In a view built by JS, call `ACDB.noResultsHTML(things, clearAttr, by)`** (`js/utils.js`) rather than copying the markup: `ACDB.noResultsHTML('games', 'data-games-clear')`. The collection's is the same markup, written out in `index.html`; a change to one is a change to both.
- **The line** is always "Nothing is true, everything is permitted... but no *things* match your search.", with the list's own plural ("items", "games", "characters"). It ends "... your filters." only when the search box is empty and the chips alone matched nothing (Characters: Isu + Mirage). The grey `#666`, the italics and the wording were the owner's choice ([section 11](#11-allowed-exceptions)); don't change them.
- **The button** always reads "Clear search and filters", even in a view with only one of the two. It empties the search and every filter, keeps the sort or order, shows the whole list again and puts focus in the search box.
- **Nothing else goes in it**: no heading, and no count or progress line above it.
- **Only the collection adds a line under the button**: when there is search text, "Can't find an item? Suggest it on GitHub or by email." (`.no-results-suggest`), pre-filled with the search text. Not when the search asks about the visitor's own collection ("my wishlist"): an empty wishlist doesn't mean the catalogue lacks anything. Games and characters aren't suggested this way, so their empty states end at the button.
- **Not for a list that is empty by itself** (no collectors yet, a character with no items, a request that failed): nothing was searched, so there is nothing to clear. Those use the plain-text line in [section 7](#7-patterns).

### "Understood as" line (collection search)

The collection's search box takes plain questions (`js/search.js`; see Search in [section 7](#7-patterns)). When the text was read as more than plain words, a line above the count says how. Filled by `updateSearchRead()` in `js/app.js`.

```html
<p class="search-read" id="searchRead">
  <span class="label">Understood as</span>
  <span class="search-read-parts" id="searchReadParts">Statue · before 2015 · “ezio”</span>
  <button type="button" class="link" id="searchReadMore">Also show 1 that mentions “statue”</button>
  <span class="search-read-note">Found <a class="link" href="privacy.html#search">in your browser</a> using code, not AI.</span>
</p>
```
- **When it shows:** only when a word was read as a kind, a game, a year, a status, "read online", "not" or "or". A plain search ("ezio", "hidden blade") and filler alone ("how many items are there") show nothing. It also shows over the empty state, where it explains why nothing matched.
- **The parts** are joined with " · ", always in this order: kinds, games, years, status, read online, then the remaining words in curly quotes. Values are written as the dropdowns write them ("Art Book", "Assassin's Creed II"); either/or reads "Novel or Comic Book"; a left-out part reads "not “funko”".
- **The button** is there only when other items mention a word read as a kind, a game or a bare year (a collector's edition with a statue in it). It names the word when there is one ("these words" for several), lets those items in, then reads "Hide the 8 that only mention “art book”". It is a real `<button class="link">`, never re-created, so it keeps the focus when pressed. It lasts until the search text changes and is not saved.
- **The note** "Found in your browser using code, not AI." ends the line (`--fs-xs`, `--text-3`), because a line that says "Understood as" is where a visitor wonders. "In your browser" says that what was typed isn't sent anywhere, and is a `.link` to the privacy page's "Searching" section (`privacy.html#search`), which makes the same promise. Only those three words are the link: gold on the whole note would compete with the button. Keep the claim that narrow: it describes how the search finds items, not the site.
- **The placeholder** of the search box, "Search or ask: statues before 2015", is the only other hint. It fits a 360 px phone with little to spare (about 220 px of text in 246 px), so a longer one needs checking there. Where the box is narrower still (a window just over 1550 px, a phone under 340 px), a `.search-box` placeholder ends in "…" rather than being cut.
- **Text, not chips:** it reports how the text was read; the text itself is edited in the search box. It is `--fs-sm` in `--text-2` with a `.label`, like the top collectors line under it, and it wraps (a long word breaks, so a phone never scrolls sideways).
- It is not a live region: the count beside it isn't one either.

### Top collectors line (collection)

The leaderboard's first three, on the collection's count line (`.results-row`: "Showing all 680 items" on the left, the line on the right). Filled by `loadTopCollectors()` in `js/sharing.js`.

```html
<div class="results-row">
  <div class="results-count" id="resultsCount">Showing all 680 items</div>
  <div class="top-collectors" id="topCollectors">
    <span class="label" id="topCollectorsLabel">Top collectors</span>
    <ol class="top-collectors-list" aria-labelledby="topCollectorsLabel">
      <li><a class="top-collector" href="#profile/masyafmentor">
        <span class="medal medal-sm gold" aria-hidden="true">1</span>
        <span class="top-collector-name">MasyafMentor</span>
        <span class="top-collector-count">412<span class="sr-only"> items owned</span></span>
      </a></li>
      …
    </ol>
    <a class="link" href="#leaderboard">All 10 collectors →</a>
  </div>
</div>
```
- **It doesn't move.** No ticker, no rotation: three names fit on a line, and anything that keeps moving needs a pause control and must stop under reduced motion.
- Medal, name and count are one link to the profile (gold name, underlined on hover like `.link`; the count in `--font-data`). `.medal-sm` is the leaderboard medal at 20 px, for a line of text. A long name cuts off at 22ch.
- The link reads "All N collectors →" when there are more collectors than the line shows, otherwise "See the leaderboard →".
- **Widths:** above 1180 px it shares the count's line; at 1180 px and below it has a line of its own under the count, set by the breakpoint rather than by wrapping, so the grid never moves when the names arrive (the empty line keeps its height while loading). Where it is wider than its room (phones) it is one row that scrolls sideways inside itself with no scrollbar, like a chip row; a focused link that is half off the edge is brought into view, and the row's padding leaves room for the focus ring. The row is `position: relative` so its hidden "items owned" words scroll with it instead of widening the page.
- **It is an extra, not the view's content**, so it has no loading, empty or error text: with no collectors, or when the request fails, the line is hidden. It is read once per page load, the first time the collection shows.
- It stays while the grid is searched or filtered. It is only on the collection, never on a profile or another tab.

### Most owned (leaderboard) and the Collectors line (item modal)

Anonymous counts from the Worker's `/item-stats`, read once per page load by `js/item-stats.js` the first time either needs them. The Worker sends a count only from 3 up, so the page never holds a smaller one.

```html
<section class="most-owned" id="mostOwned" aria-labelledby="mostOwnedHead">
  <h3 class="section-head" id="mostOwnedHead"><span>Most owned</span><span class="section-head-count" aria-hidden="true">Collections</span></h3>
  <ol class="most-owned-list" id="mostOwnedList">
    <li><button type="button" class="most-owned-item" data-open="580">
      <span class="most-owned-thumb"><img src="images/thumbs/…" data-full="images/…" alt="" loading="lazy"></span>
      <span class="most-owned-text">
        <span class="most-owned-name">Assassin's Creed Black Flag Resynced Collectors Edition</span>
        <span class="most-owned-meta">Collector's Edition · Resynced</span>
      </span>
      <span class="most-owned-count">8<span class="sr-only"> collections</span></span>
    </button></li>
    …
  </ol>
  <p class="most-owned-note">Counted anonymously from the collections of 11 signed-in collectors. An item is listed once 3 or more of them own it.</p>
</section>
```
- **Most owned** sits under the collectors in `#leaderboardView`: the five items in the most collections, ties to the lower id. Rows are built like the leaderboard cards (`--surface-card`, `--r-md`, gold-deep edge on hover). The whole row is one button that opens the item over the leaderboard (`ACDB.openModalOverView`); the name is gold because it is what you click, the count is `--text` in `--font-data`, not gold (it is a figure, not progress). The head's right slot names the column ("Collections") instead of a count, so the rows carry the bare number and the names keep their width on phones; screen readers get the word from each row instead.
- Under the list, the note says where the numbers come from and the minimum, in `--fs-xs` `--text-3`.
- **The Collectors line** is the last row of the item modal's facts: `<span class="modal-collectors-row" hidden><span class="modal-meta-label">Collectors</span><span class="modal-meta-value">In 8 collections</span></span>`. Plain text, nothing to click.
- **Both are extras**, like the top collectors line: no loading, empty or error text. They are hidden until the counts arrive, and stay hidden when the request fails, the Worker doesn't have the address yet, or an item is under the minimum.
- **Wishlist counts** come in the same answer (`wished`) but aren't shown. When they are, "Most wished for" is a second list beside Most owned (two columns above 768 px, stacked below) with "Wishlists" in its head, and the line reads "In 8 collections and on 3 wishlists": "and" rather than a "·", which was left hanging at the end of a line on phones.

### Climbing the leaderboard

When a published collector owns more and moves up the board, the site says so (`js/rank.js`). The place is worked out in the browser from the leaderboard's own answer, so nothing new is asked of the Worker. Three strengths, quiet inside the collection and bolder on the board itself:

- **An ordinary climb is a success toast**, up for 5 seconds: "You passed Bayek_Fan. You're #7 on the Leaderboard!" for one collector passed, "You climbed 4 places to #12 on the Leaderboard!" for several, and "You climbed to #7 on the Leaderboard!" when nobody can be named (a tie the board's alphabetical order settled, or a climb onto the board from below it).
- **A milestone is the celebration**, in gold: entering the top 10, reaching the podium, taking first place. The medal of the new place (`medal medal-lg`, 56 px, with the leaderboard's metal for the first three), the title in Cinzel and the toast's sentence under it in `--text-2`. It stays 5 seconds, like a completed set's message. Confetti falls for first place only.
  ```html
  <div id="acdb-celebration" class="celebration-rank visible" role="status" aria-live="polite">
    <span class="medal medal-lg bronze" aria-hidden="true">3</span>
    <span class="celebration-title">On the podium!</span>
    <span class="celebration-note">You passed ConnorKenway. You're #3 on the Leaderboard!</span>
  </div>
  ```
  The titles are "Into the top 10!", "On the podium!" and "Top of the Leaderboard!" (whose line ends "You're #1!"). Call `ACDB.showCelebration(title, { rank, note })`; don't build the markup.
- **The visitor's own row on the leaderboard** is `lb-card is-you`: a `--gold-deep` edge on the gold tint (selected, like the current person in a family tree) and a third line, `.lb-note`, that says "You" in words, so the row isn't marked by colour alone. After a climb the line reads "You · ↑ 3 places since your last visit" for the rest of that page load.
  ```html
  <a class="lb-card is-you" href="#profile/me_myself">
    … medal, name, date, count, %, bar …
    <span class="lb-note"><span class="lb-you">You</span> · <span aria-hidden="true">↑ </span><span class="sr-only">up </span>3 places since your last visit</span>
  </a>
  ```
- **The row slides into place**, once per climb: it starts where it stood and moves up while the rows it passed move down one (`slideIntoPlace` in `js/sharing.js`, 0.6 to 1.2 seconds by distance). It is the one place a list reorders in front of the visitor, on the page the climb is about. Under reduced motion the rows are simply in their new order.
- **Rules:**
  - **Never bad news.** Being overtaken, or dropping a place by taking an item off, says nothing anywhere.
  - **A run of changes is one climb.** The site waits 1.5 seconds after the last tick, so a few items ticked in a row get one message for the whole climb, and off-and-on-again gets none.
  - **A milestone is celebrated once.** The browser keeps the best place reached; winning a place back gets the toast. The first climb seen in a browser starts from where the visitor already stood.
  - **The number always matches the board.** Places follow the Worker's order (most items, then the name), and the visitor's own row on the leaderboard shows this browser's own count in the place that gives it, since the Worker's answer can be a minute or two behind a collection that has just changed.
  - **Who gets it:** a profile that follows the collection (signed in) on each change, and a profile updated by hand when **Update Profile** succeeds, in place of "Profile updated: N items." Nothing for a visitor with no profile.
  - **The top 100 only:** a climb that starts and ends below the board can't be seen, so it says nothing.
  - It is an extra: when the leaderboard can't be read, nothing is said and nothing breaks.
- **Stored:** `acdb_rank` in the browser (the display name, the best place celebrated, the place last seen on the board), never sent, removed on sign-out and when the profile is deleted. `privacy.html` says so.

### Inviting to publish

Signing in publishes nothing: a signed-in collection is private until its owner publishes it. Collectors expected otherwise ("I'm signed in, why can't I see my collection publicly?"), so the site says so in the three places they would ask, and each has the way to publish beside it (`js/sharing.js`).

- **Once, after signing in:** the publish dialog opens by itself and asks (`invitePublish`). Its title is "Publish your collection?", its first line "Your collection is private: only you can see it. …", its Cancel reads **Not now**, and a hint under the counts says "You can publish at any time with **Publish collection**, at the top of the page."
  - Who: a signed-in collector with at least one item and no profile, as their first sync finishes: straight after signing in, or on the next visit of someone signed in already.
  - Never over something else: not while a dialog, the lightbox, a dropdown, the account menu or a celebration is open, and not while the visitor is typing in a field. It then waits for the next page load.
  - Focus goes to Close, not the name field (a dialog nobody asked for mustn't bring a phone's keyboard up). Opened from a button, the same dialog still opens on the name.
  - Once per browser (`acdb_publish_invited`, never sent, named in `privacy.html`). Publishing also sets it, so deleting a profile later doesn't bring the question back.
  - It only asks. Nothing is published unless the collector types a name and presses Publish.
- **The account menu**, signed in, has a line under the sync line (`renderVisibility`):
  ```html
  <div class="account-menu-status" id="accountMenuVisibility">Your collection is private. <button type="button" class="link" role="menuitem" id="accountPublish">Publish collection</button></div>
  ```
  Published, it reads "Public as <a class="link" role="menuitem" href="#profile/name">Name</a>", a link to the profile. Both carry `role="menuitem"`, so a click closes the menu like any other entry. Signed out there is no line (the menu's header is hidden).
- **The line above the leaderboard**, for a visitor who isn't on it (`inviteHTML`): "Your collection is private, so you're not on here." for a signed-in collector with items, then **Join the Leaderboard**. A visitor who is signed out, or owns nothing, still reads "Want to be on here?".
- **"You'd be #7"** (`ACDB.rank.wouldPlace` in `js/rank.js`): where publishing is offered, the site says where the collection would stand, worked out in the browser from the leaderboard's answer and the visitor's own count.
  - In the publish dialog, under the counts: `<p class="share-place">You'd be <strong class="place-figure">#7</strong> on the Leaderboard.</p>`. Above the leaderboard: "With your 45 items you'd be **#7**." in place of "Want to be on here?", signed in or out. `.place-figure` is the gold mono figure of a profile's counts.
  - **Only a place in the top 10 is said**, the board's first milestone. Anything lower is no invitation, and last place is bad news; the line is then left out, and the rest stays as it is.
  - **Never better than the place they get.** Before a display name is chosen a tie counts against the collector; once the dialog knows the typed name is free, the place is the board's own order (most items, then the name).
  - Not in the account menu or on the header's button: the place is said where the board or the publish dialog is already on screen.
  - It is an extra: when the leaderboard can't be read, or the place can't be told (below a full top 100), nothing is said.

### Icons

- Icons are inline SVG, `viewBox="0 0 24 24"`, `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`. They take their colour from the text.
- No icon fonts or libraries.
- A decorative icon gets `aria-hidden="true"`. An icon-only control gets an `aria-label` on the control.
- The brand mark is the Assassin insignia with a database, two discs, standing in its opening: logo, favicon, footer watermark, Back to Top, the empty state and every placeholder.
  - **Drawn once, in `images/emblem.svg`,** in `viewBox="0 0 100 100"`: `#mark` is the insignia, the blades (peak at 50, 5) and the arc beneath them (bottom at 50, 95); `#db` is the database. A new logo is a change to that file and to `images/emblem-festive.svg`, nothing else.
  - **Showing it:** `<svg viewBox="0 0 100 100"><use href="images/emblem.svg#mark"/><use href="images/emblem.svg#db"/></svg>`. It takes the colour of the text around it, so set `color` on the `<svg>` or a parent; `opacity` goes on both `<use>`s.
  - **With the database or without:** the discs blur into a dot when small, so the second `<use>` is left out wherever the mark is drawn under about 40 px or its size varies.
    - With: the header logo on every page, the empty state, an item without a photo (card and item window) and the 404 page's mark.
    - Without: Back to Top, the Creed and Eagle Vision lines' mark, and a character without a portrait (it shrinks with the family tree).
  - **Where the address comes from:**
    - `index.html` and `privacy.html` write the address as above. `404.html` and the generated pages start it with `/`, since they are served from other folders.
    - Markup built in a script uses `ACDB.EMBLEM_HREF` and `ACDB.EMBLEM_DB_HREF` (`js/utils.js`) for the two addresses.
    - Opened by itself the file is gold, and decides about the database itself: shown when drawn larger than 64 px (the footer watermark, a CSS background), left out at 64 px and under (the tab icon, `<link rel="icon" href="images/emblem.svg">`).
    - Never paste the path into a page, a script or the stylesheet again.
  - **The one other copy** is `images/emblem-festive.svg`, the December tab icon: a tab icon can't draw from another file. It has `#mark` and the hat, no database. The validator warns when its path differs.
  - It is drawn heavier than Ubisoft's own so it holds at 48 px and below. Keep the peak at (50, 5): the festive hat sits on it.

## 7. Patterns

- **Loading, empty and error in a list:** one plain line of `--text-2` text, centred and spanning the whole list (`.leaderboard-loading` is the model): "Loading leaderboard...", "No collectors yet. Be the first!", "Error loading leaderboard". No spinners or skeletons. In a `<ol>` or `<ul>`, the message is an `<li>`.
- **Two kinds of empty, never mixed:**
  - The list has nothing in it yet, whatever the visitor does: the plain line above.
  - The visitor's search or filters matched nothing: the `.no-results` empty state ([section 6](#6-components)), the same on every tab.
- **Counts:** "12 / 674" or "3/9" in JetBrains Mono; "61%" as a whole number (`Math.round`).
- **Money:** "€1,240.50": the symbol first, comma thousands, two decimals (`formatMoney` in `js/stats.js`, which adds amounts in whole cents); a currency code gets a space ("NOK 1,240.50"); whole units ("€1,241") in bar rows, with the exact amount as the tooltip. The yen has no decimals anywhere ("¥1,500"). The symbol is the visitor's pick from `CURRENCIES` in `js/stats.js` (`acdb_currency`, this browser only); amounts are never converted. Prices never appear on anything public. On paper an amount uses `ACDB.formatAmount(cents)`, the same format with the visitor's symbol. In a data file (the spreadsheet export) an amount is a plain number with no symbol and no thousands separator ("1234.56", or "1234,56" in the semicolon format), so the column adds up.
- **Dates:** always `ACDB.formatDate(value)`, giving **"9 Oct 2026"**. Never `toLocaleDateString()` with no arguments, and never US order. A release date that may be known only to the month or year (reading orders, games) uses `ACDB.formatReleased(entry)`, which reads `releasedPrecision` and shows "26 Nov 2009", "Nov 2009" or "2009". A data file uses `2026-10-09`, the one form every spreadsheet reads as a date; anything a person reads, paper included, uses "9 Oct 2026".
- **Print:** printing is opt-in. Nothing prints differently from the screen unless a feature asks for it by putting a class on `<body>` while it prints (`printing-inventory`, set by `printInventory` in `js/collection.js` and removed on `afterprint`); every print rule is scoped to that class, and a page margin goes on a named page (`page: inventory` with `@page inventory`), since a plain `@page` rule would change ordinary Ctrl+P too. The printout is a direct child of `<body>` (the rule hides every other child), dark on white with the paper tokens, a table whose header row repeats on every page (`thead { display: table-header-group }`) and whose rows don't split (`break-inside: avoid`), with sizes in pt and mm. Photos are the cards' small copies, not lazy-loaded, and the page waits for them (at most 10 seconds) before printing. Totals go in the heading, once, not in a `<tfoot>` (it repeats on every page).
- **Up next:** a reading order or series page with progress shows a `btn btn-sm btn-secondary` "Up next: <title>" button that jumps to the next unread book and flashes its row (`.flash`).
- **Previous / next:** a series page ends with links to the previous and next series, using the series names.
- **Collected in:** reprint editions (`collects`) stay out of reading lists, so each story appears once. A series page names them under its meta line (`.series-head-editions`), as item names that open the item modal.
- **Links in the item modal:** over the collection grid, the category and type badges, the game, the maker and the series filter it. While they do, each is a button for the keyboard and screen readers (`role="button"`, `tabindex="0"`, an `aria-label` like its tooltip, 'Show all "PureArts" items'; set in `populateItemInfo` in `js/modal.js`), Enter and Space work like a click, and afterwards focus is on the same item's card in the filtered grid. Over another view (a reading order, a game's or a character's page) there is no grid behind the window, so a shortcut leaves for the collection instead: the same button closes the window and shows the collection filtered to that value, like a page's "Show in the collection" (its tooltip ends "in the collection"), and Back returns to the page the window was over (`applyModalFilter` in `js/app.js` turns the window's own history entry into the collection's). The two that have a page of their own there are links to it instead: the game to its page and the series to its series page; "General", the film and the Hachette collection have none, so they filter like the rest. In a read-only modal (profile, leaderboard) all five are plain text. A gold name or a badge in the window always does something, except on a profile. Where one does nothing, it has no role, Tab stop or tooltip.
- **Maker in the item modal:** the row after Game, built like the Series row: `<span class="modal-series-row" id="modalMakerRow"><span class="modal-meta-label">Maker</span><span class="modal-meta-value"><a class="modal-series">PureArts</a><span class="modal-series-count">50 items</span></span></span>`. The label is by category (`ACDB.makerLabel` in `js/utils.js`): "Publisher" on Novel, Comic Book and Art & Reference, "Label" on Music, "Maker" on everything else. The count is the catalog's items by that maker ("1 item"). An item without a maker has no row. The filter and the field are "Makers" and `maker` for all three. An item's static page has the same fact after Type, with the same label and as plain text (`PUBLISHER_CATEGORIES` in `tools/build-item-pages.py` mirrors `ACDB.makerLabel`; change both), and the spreadsheet export has one "Maker" column for all three.
- **Characters in the item modal:** the Characters line lists an item's characters in the item's own order (the lead first, see the notes in `js/characters.js`), comma separated, each a `.modal-reading-name` link to their page. An item with more than eight shows the first six, then `<button type="button" class="link link-quiet" aria-label="Show all 14 characters">Show all 14</button>` (grey, so it can't pass for a name). The button shows the rest in place, is removed, and focus moves to the first name it brought in. There is no "show fewer", and the list folds again each time the window opens. Seven or eight show whole: a button that hides one or two names is worse than the names. The static item pages list everyone.
- **Item names in a list** open the item modal over the current view (`ACDB.openModalOverView`), so closing it returns the visitor where they were.
- **Dialogs or pages:** collection items open as dialogs (they're looked at and ticked by the dozen, and the visitor stays in the grid); things that list other things (a game, a character, a series) are pages with a breadcrumb.
- **Back returns to where you were:** following a site link saves the scroll position and the link in the history entry being left (`rememberPlace` in `js/app.js`), and coming back to it (Back, Forward) restores both, with focus on that link (`restorePlace`, called after a view's route in `handleHash()`). A view that links out to another view's page relies on it. Jumps between pages and views are instant (`window.scrollTo({ top, behavior: 'instant' })`); the page fades in instead.
- **Filters:**
  - Collection filters persist (`saveFilters`). The logo resets everything.
  - "Clear search and filters" keeps the sort order.
  - A filter with a value (search text, a ticked multi-select, a status other than "All Items") gets a `--gold-deep` edge on `--surface-set`: `.has-selection` on a `.multi-select`, `.is-set` on the search box and `.filter-select`, toggled in `updateFilterCount()`. Sort is not a filter and never gets it. Focus and an open dropdown still show the bright `--gold` edge.
  - On phones the filters fold behind "Filters (n)", where n is the number of active filters.
- **Search (collection):** the box takes plain questions, read in the browser by `js/search.js` with no AI and nothing sent anywhere.
  - Words that name a category, a main type, a game or a year filter like the dropdowns do, so the count for "statues" is the Statue category's; two of a kind show either. Status words ("I own", "unread") are checked like the status dropdown and add to it. Everything typed works on top of the dropdowns, never instead of them: the search never ticks or clears a filter, and never changes the sort.
  - Nothing today's visitors rely on may get lost: an item is always found by typing its name (an "or" inside a name, as in "join or die", is a word and not a choice), quoted text is always plain text, makers stay plain text (an item's `maker` is part of the text searched, so "penguin" finds the novels whose entries don't name their publisher; the Makers dropdown is the strict way), and items that only mention a kind, game or year word are one button away (the "Understood as" line in [section 6](#6-components)).
  - A new word goes in the lists at the top of `js/search.js`, with a test in `tools/test-search.mjs`. Don't add a word collectors search for on its own to the filler list ("display", "new", "first", "pieces"): a filler word typed alone finds every item. Don't read a bare "read", "want" or "need" as a status ("mary read" is a character).
  - The Games and Characters tabs keep their plain search boxes.
- **Sign-in is optional everywhere.** Every feature must work signed out, from this browser's own copy of the collection. Signed-in-only extras say so with a `.link` to sign in, never a wall.
- **Signing in publishes nothing.** A collection becomes public only when its owner types a display name and presses Publish. The site may ask and may invite (Inviting to publish in [section 6](#6-components)); it never publishes for anyone.
- **Anything public** (profiles, the leaderboard, the collection's top collectors) shows the display name and counts only. A profile also lists the items owned, and one that follows a signed-in collection can be sorted by the order they were added in; the dates and times behind that order never leave the Worker.
- **Numbers about everyone's collections** (Most owned, the Collectors line) are totals with no names, and a total under 3 never leaves the Worker: with a few dozen collectors, "on 1 wishlist" could point at someone. The minimum is applied where the data is, never only in the page.
- **How many collectors:** the number of public profiles is said in words where it invites ("All 10 collectors →" on the collection, "10 collectors so far." above the leaderboard), never as a number on a header tab: there it reads as a notification, and on phones the Leaderboard tab is off the edge of the row.

## 8. Building a new view

1. **Markup:** add a top-level `<div id="fooView" style="display:none;">` next to the other views in `index.html`, starting with `.page-head` and a `.page-title` (`<h2>`).
2. **Container:** give it the wide container (copy the `#readingView` rule) or the 760 px one (copy `#leaderboardView`). See [section 5](#5-layout-and-widths).
3. **Route:** add a hash route in `handleHash()` in `js/app.js` (for example `#foo` or `#foo/<id>`), *before* the item-slug fallback.
4. **Show and hide:**
   - Showing the view: call `ACDB.hideMainContent('foo')` (which also sets the header nav state), hide the other views and show yours.
   - Add your view to `showMainContent()` and to the other `show…` functions, so it hides when someone navigates away.
   - If it's a top-level section, add a `.main-nav-link` with `data-view="foo"` to the header nav.
5. **Rendering:**
   - Build HTML with template strings and **pass every piece of data through `ACDB.escapeHTML`** (reading.js aliases it as `esc`). It escapes quotes too, so it is safe inside attribute values.
   - No inline `<script>` blocks or `on…=` attributes: the CSP has no `'unsafe-inline'` for scripts, so they won't run. Attach listeners from JS.
   - Put inline styles only on dynamic values (bar widths).
   - Show and hide parts with the `hidden` attribute or `style.display = ''`. Never set `display: block` on something whose CSS uses grid or flex.
   - A list with a search box or filter chips shows `ACDB.noResultsHTML(…)` when they match nothing (Empty state in [section 6](#6-components)); don't write the view its own message.
6. **Code:**
   - New code lives in its own file wrapped in an IIFE (`(function () { 'use strict'; const A = window.ACDB; … })()`) and exports through `A.foo = foo` at the bottom.
   - The file gets a `<script>` tag in `index.html` before `app.js` (load order matters), and a matching `<link rel="preload" as="script">` line in the head. Without that line the script downloads only after the one before it, because Chrome doesn't look ahead for scripts on a page with a CSP `<meta>`. The validator warns when the two lists differ.
   - Read and write LocalStorage through `ACDB.store` (`get`, `set`, `remove`), never `localStorage` directly: storage can be blocked or full, and an exception there must not stop the page.
   - New CSS goes in its own `/* ---- Foo View ---- */` block in `style.css`, near related views, using tokens only.
7. **Docs:**
   - Add a section to `TESTING.md` and a feature bullet to the README.
   - Hash routes never go in the sitemap. A page with its own address that isn't a hash route goes in `sitemap.xml` through `tools/build-item-pages.py`, which writes the file (add it to the tool's address list; editing `sitemap.xml` by hand is undone by the next run).

## 9. Words

- **British English** (colour, favourite, catalogue text as written).
- **Plain and short.** Use the words collectors use: owned, wishlist, read, collected edition, reading order.
- **Sentence case** for new buttons, headings and labels ("Publish collection", "Clear search and filters", "Combine your collections"). Some older strings are in Title Case ("Delete Profile"). Leave them unless you're reworking that screen.
- **Buttons say what happens:** a verb plus an object ("Copy", "Publish", "Download a backup…"). Avoid "OK", "Submit" and "Yes".
- **Exclamation marks only for good news:** success toasts ("Link copied!", "Collection published!"), celebrations and invitations ("Be the first!"). Never in errors, labels or headings.
- **Proper names:**
  - Write *Assassin's Creed* with a straight apostrophe in data (slugs depend on it).
  - Game names must match the `game` values in `database.js` and `SHORT_GAME_NAMES` in `app.js`.
  - The brand is **ACDb** (capital D, small b), or "Assassin's Creed Collector's Database" in full.
- **Fan site:**
  - Never imply Ubisoft endorsement.
  - No ads, donations, affiliate or "where to buy" links, or paid perks. ACDb stays free and informational.
  - Outbound read and listen links don't go to Amazon, Audible, Goodreads or Libby/OverDrive.
- **Privacy:** the site promises no ads and no advertising trackers, and no cookies for analytics (Cloudflare Web Analytics). New features must keep that promise, and anything new that's stored or sent goes in `privacy.html`.

## 10. Accessibility floor

None of these are optional for new UI:

- **Focus:**
  - The global `:focus-visible` ring (`--focus`, 2 px gold, 2 px offset) shows on every control. Never write `outline: none` or `outline: 0`.
  - If a control clips its outline, use `outline-offset: -2px` (like `.tab`), or show the ring on a sibling (like the switch).
- **Keyboard:**
  - Everything you can click works with Tab, Enter and Space.
  - Dialogs close with Esc unless a choice is required.
  - Use real `<button>` and `<a href>` elements.
- **Contrast:**
  - Text uses `--text`, `--text-2` or `--text-3` (all ≥ 4.5:1 on cards). Status text uses the `-text` tokens; filled status backgrounds use the `-solid` tokens with white text.
  - The only exception is the empty-state line ([section 11](#11-allowed-exceptions)).
- **Screen readers:**
  - Icon-only controls need an `aria-label`.
  - So does any control with no visible label: the toolbar's status and sort selects ("Filter by status", "Sort by"), a dropdown's search box, the gallery dots ("Image 2 of 5", with `aria-current` on the one showing), the copies − and + buttons.
  - Bare numbers need words: add `<span class="sr-only"> items owned,</span>` after the figure.
  - `.sr-only` text is absolutely placed, so inside a row that scrolls sideways (`overflow-x: auto`) it isn't clipped by the row unless the row is `position: relative`. Without that, the hidden words past the screen's edge widen the page and a phone can zoom the whole site out (the top collectors line did this).
  - Decorative bars and icons get `aria-hidden="true"`.
  - Lists are `<ol>` or `<ul>`, and breadcrumbs are `<nav aria-label="Breadcrumb"><ol>`.
  - Toggles keep `aria-pressed` or `aria-current` up to date.
- **Announcements:** status messages go through `showToast` (a polite live region). Don't add more live regions without a reason.
- **Motion:** respect `prefers-reduced-motion` (see [section 4](#4-space-shape-depth-motion)).
- **Images:**
  - Item images use `alt` with the item name.
  - Covers next to a visible title use `alt=""`.
  - Images below the first screen get `loading="lazy"`.
  - Anywhere an item's first image is shown small (cards, reading-order covers), build the `<img>` with `A.thumbSrcAttrs(path)` so it loads the small copy from `images/thumbs/`, and send its `error` event to `A.loadFullImage(img)` so a missing copy falls back to the full image. The item window and lightbox show the full image.
- **Numbers:** lining figures are set site-wide (`font-variant-numeric: lining-nums` on `body`, and form controls inherit it). Don't override it.

## 11. Allowed exceptions

These keep literal values on purpose. Don't "fix" them, and don't copy them elsewhere:

- The **logo** (and its festive hat), the **header meter's numbers**, the **Google sign-in button** (Google's brand colours), the **lightbox**.
- The **NEW sticker** (`.badge-new`): a red gradient, rotated and poking outside the card.
- **Leaderboard medals** (`.medal.gold/.silver/.bronze`): metal colours, and their sizes in px (28, 20 for `.medal-sm`, or 56 for `.medal-lg` in a milestone's celebration).
- The **empty-state line** (`.no-results p`, on every tab that has the empty state): `#666`, italic, 1.1rem. The owner chose to keep the original look (3.4:1 contrast).
- The **footer emblem watermark**: gold at 5 % opacity.
- `#fff` as text on `-solid` status fills and on hover of `.btn-danger`.
- **pt and mm** inside the print block at the end of `style.css` (the printed inventory): sizes for paper, not the screen.
- The **family tree's geometry**: the node sizes and gaps at the top of `js/family-tree.js`, and the stroke widths and dashes of `.ftree-line` and `.ftree-ring`, are in px, because the lines are worked out from them. Its colours, type, radii and padding use tokens.

## 12. Known gaps (don't copy these)

Older code that doesn't meet this book yet. Fix it when you're working on that screen anyway; don't spread it:

- In the item window, the photo that opens the lightbox is click-only: the keyboard can't reach it. (The five shortcuts that filter the grid are a `<div>` or an `<a>` with no `href` made into buttons with `role` and `tabindex`; a new control is a real `<button>`.)
- With the item window open, the Left and Right arrow keys turn the gallery even while the visitor is typing in a field (Notes, Price paid) or changing Condition.
- The toolbar's multi-select buttons don't say whether their dropdown is open (no `aria-expanded`), and their × is a click-only `<span>` inside the button.
- The merge dialog traps Tab and hands focus back after the choice, but doesn't move focus into itself when it opens (focus on a choice would let a stray Enter pick it).
- A header-nav click while a dialog is open over a view (the item modal over a reading order or a page) leaves its duplicate history entry behind, so Back takes one extra step.
- Some per-view rules still use literal `rem` values for padding and margin instead of `--s*` tokens. New rules use tokens.
- Views switch with `style.display` (from before the `[hidden]` rule). New parts use `hidden`.
- Some older button and dialog titles are in Title Case.
- The rows of four Insights panels (By Game, By Category, By maker, Reading Progress) are click-only `<div>`s, so the keyboard can't reach them; By maker joined the other three on purpose, so one row of panels behaves one way, and the Makers dropdown is its keyboard path. The spending rows are buttons. Making the four buttons adds about 150 Tab stops between the toolbar and the grid whenever Insights is open, so fix them only with the owner's decision on that.

## 13. Definition of done

Before handing over any UI change:

- [ ] Built from the components and tokens above. No new hex values, pixel sizes or `transition: all` outside [section 11](#11-allowed-exceptions).
- [ ] Checked at 1600, 1200, 1000, 390 and 360 px, signed in **and** signed out. Nothing scrolls sideways; long names cut off cleanly.
- [ ] Tab reaches every control with the gold ring; Enter, Space and Esc work.
- [ ] Reduced motion: nothing slides, pulses or scrolls smoothly.
- [ ] Loading, empty and error states exist and follow [section 7](#7-patterns). A search or filter that finds nothing shows the shared `.no-results` empty state, not a message of the view's own.
- [ ] Dates use `formatDate`; counts use JetBrains Mono.
- [ ] Wording follows [section 9](#9-words).
- [ ] No console errors.
- [ ] `TESTING.md` updated (the feature's section, plus section 19 if the design system changed). The README feature list updated if visitors will notice.
- [ ] If you added or changed a component, this book is updated in the same change.

## 14. Changing the system

When nothing here fits:

1. Check again whether an existing component with a modifier class would do (`btn-sm`, `progress-thin`, `page-head-tight`, `icon-btn-bare` are all modifiers).
2. If it's genuinely new, add a token or component **at the top of `style.css`** with the other components (not inside a view block), with a one-line comment saying what it's for.
3. Document it here, in the right section, with markup to copy and when to use it.
4. A change to colour meanings, fonts, the dark theme or the overall look is the **owner's decision**. Propose it with a before-and-after; don't just ship it.

## 15. Decision log

Owner decisions this book rests on, so they aren't reopened:

- **10 Oct 2026, design system (v3.0):**
  - One design language across the site, keeping the dark background, gold accent, Cinzel headings, green = owned, purple = read.
  - Progress bars gold everywhere.
  - Publish buttons green.
  - Phone filters behind a "Filters (n)" button.
  - "Clear search and filters" in the empty state (keeps the sort; the logo resets everything).
  - Series pages: a breadcrumb "By Series › X", a header card, previous/next series links and a 200 ms fade.
  - Dates "9 Oct 2026" everywhere.
  - Sticky share and close buttons in the item modal.
- **10 Oct 2026:**
  - Google Fonts load with `display=swap`.
  - The empty state keeps its original wording, italic style and `#666` grey; it gets no heading.
  - Date inputs stay native.
- **18 Oct 2026, leaderboard:** one card per collector at every width (medal or rank, name, update date, count, % and a gold bar), in one centred 760 px column like the Privacy page, with the whole card as one link.
- **23 Oct 2026, Games tab:**
  - A top-level Games tab (`#games`) for every released game and its DLCs, replacing the Games sub-tab of Reading Order.
  - Release order is a grid of box-art cards like the collection; story order is a timeline under era headings, with the DLCs that have their own place in the lore as rows of their own.
  - A card opens a game dialog styled like the item modal (box art left, facts, description, links and DLCs grouped by type right). Game rows in Complete Lore open the same dialog over the list. (Replaced by game pages on 2 Nov 2026, below.)
  - Left out: cosmetic packs, multiplayer map and character packs, seasonal festivals. Mobile, browser and VR games stay off Complete Lore unless decided otherwise. A "Played" switch may come later.
  - Game rows among the books and DLC rows in the story timeline have a gold stripe on the left, not a dashed gold border (it looked deleted). Game rows among the books are also compact and indented like the timeline's DLC rows, with the kind line on top, because a book-sized row with game art looked like a book missing its number. Gold because they open the game dialog; not a new colour, since blue, green, purple and red already mean something.
  - No kind icons on the cards or chips for now: the gold kind line already says it.
- **30 Oct 2026, Characters tab:**
  - A top-level Characters tab (`#characters`; the name may change later) for the characters of the main, spin-off and handheld games, each with a couple of spoiler-free sentences, the games they appear in and their items in the collection. Search, A–Z or story order, and faction chips (Assassins, Templars, Isu, Others). Pictures come later. It starts with a 25-character pilot and grows in batches.
  - Characters are not catalog items: they live in `js/characters.js` with permanent ids, and an item lists the characters it shows or tells the story of in its own `characters` field. The item modal links back to them.
  - A character is a sub-page with a breadcrumb, not a dialog, so their items can be the collection's own cards and open the item modal over it.
  - Story order places a character where the player first meets them in the story, not by birth year (Desmond sits in Modern Day, not the 20th Century).
  - The header nav has a fifth link; on phones the nav row scrolls sideways inside itself rather than shortening the other labels.
- **1 Nov 2026, character families:** a Family row on a character's page links their relatives who are characters too, rather than naming them in the description: the links work both ways and the description stays about who they are. Both entries list each other (the data stays readable, and each side gets its own word: father, son), and the validator checks they match. Cards don't show it.
- **31 Oct 2026, Characters game filter:** a second chip row picks one game, like Reading Order's game filter, rather than a dropdown: the games are the main way visitors think of characters, and chips show the counts at a glance. Only games with characters get a chip, plus "Books, comics & film" so the characters of the novels, comics and film are one tap away. Black Flag and Black Flag Resynced stay two chips, as on the Games tab. Like the faction chip, the pick lasts for the visit and survives a trip to a character's page, not a reload.
- **31 Oct 2026, character portraits:** official Ubisoft art only (renders, database portraits, fan-kit art, a screenshot as a last resort; never fan art, cosplay, film stills or merchandise photos), cropped to head and shoulders at 3:4, 300x400 WebP, credited "Character art © Ubisoft" on the tab and in the footer. One look for every card, whatever the source.
- **2 Nov 2026, game pages:** a game is a page (`#games/<slug>`), not a dialog, like a character: with its characters, DLCs and items the dialog would have been crowded. The game dialog is gone; every link to a game (the Games tab, Complete Lore, a character's page) goes to its page, and Back returns the visitor to where they were. Collection items stay dialogs: they're looked at and ticked by the dozen from a grid, list nothing themselves, and already have their own addresses and share pages.
- **2 Nov 2026, Characters filter:** the collection gets a fifth multi-select, Characters, rather than chips (126 characters would bury the toolbar). It lists only characters with items, follows the other filters like Series, and two picks show items with either. The main search also matches the names (and other names) of the characters an item shows, and ignores accents and apostrophes like the Games and Characters tabs. A character's page links to the filtered grid.
- **4 Nov 2026, Played games:** visitors mark each game and each DLC as played, with an optional Finished date, like Read on books.
  - Purple, the read colour, now means "you've been through this story": read for books, played for games. No new colour; a played game row and a read book look finished in the same way in Complete Lore.
  - Ticking happens on a game's page (the game with a switch in its header card, each DLC with a round tick in front of its cover) and on the game rows in Complete Lore (a switch, like Read). The DLCs get a tick rather than a switch because they sit in up to three columns, where a switch at the end of each row floated far from its name; first in the row, the tick makes the list read as a checklist. Cards on the Games tab are whole-card links, so they show a "Played" badge and the purple edge but no switch.
  - The Games tab's "N / M played" bar counts the games shown (it follows the kind chip and the search), not DLCs. Complete Lore's progress and era counts stay books only.
  - Played games are kept like the collection: in the browser (`acdb_games_v1`), in the account when signed in (a `game_progress` table, synced in the same requests as items), and in backups. They are not on public profiles or the leaderboard.
  - Not in this version: "Want to play", a "Not played" filter, counts on profiles.
- **9 Nov 2026, spending in Insights:** Collection Insights gets a second row of three panels (Spending, Spent by category, Collected by year) under the four it had; a fifth column was too narrow at 1200 px.
  - The currency is a symbol the visitor picks once, kept in the browser and never synced; nothing is converted, so two currencies add up as the numbers were entered. The pick is a dropdown of nine currencies (British pound, Canadian dollar, Chinese yuan, Danish krone, Euro, Japanese yen, Norwegian krone, Swedish krona, US dollar) plus "No symbol"; at first a segmented control of €, $ and £, until the owner asked for the Nordic, Chinese, Japanese and Canadian currencies, which a segmented control can't hold on a phone. The three kroner show their codes (NOK, SEK, DKK) rather than the "kr" they share, because Nordic collectors often buy across the border and the code says which krone it was. The yuan and yen keep "¥", the symbol their buyers know (a visitor rarely buys in both, and the yen shows no decimals). The Canadian dollar is "CA$" so it can't pass for US dollars.
  - A price counts once per item, whatever its number of copies. Only owned items count; a price of 0 is a price (a gift), and text or a negative number is none.
  - Category rows filter the collection; year rows don't. Neither follows the % / # / Timeline control.
  - Prices never appear on profiles, the leaderboard or anything else public.
- **9 Nov 2026, spreadsheet export and printable inventory:** two entries in the account menu, under Restore from file.
  - **Export as spreadsheet…** saves a CSV of every item with any data (17 columns, notes included). Excel reads a double-clicked CSV by the computer's regional settings, so there are two formats: commas with 1234.56 (Google Sheets, English Excel) and semicolons with 1234,56 (Excel in most of Europe). A small dialog picks one; the site guesses from how the browser writes numbers and remembers the pick in the browser. Yes/no columns say `yes` and `no`; the read columns are empty for items that aren't books. It can't be restored; Back up to file stays the backup.
  - **Print inventory** prints the owned items with no dialog: small photos, condition, box, copies, price paid and acquired date, by game in release order then by name, with the totals in the heading. Notes stay off paper.
  - Ordinary printing (Ctrl+P) is unchanged: the print rules apply only while the inventory prints.
- **9 Nov 2026, item pages for search engines:** every item gets a static page at `/item/<slug>`, and `/items/` lists them by category and by game, so search engines (which never see `#` addresses) can find the catalog.
  - The `/s/<slug>` share pages stay exactly as they are: `noindex` redirects into the app, with no canonical link to the item page (a page that says "don't index me" and "the real page is elsewhere" gives two instructions).
  - No prices, shop links, ratings or `Product` markup: the pages are a reference, so they carry only breadcrumb structured data.
  - One photo per page, no gallery, no "Read online" link and no owned or wishlist state: tracking stays in the app, one "Track it in your collection" button away.
  - Pages that no longer match the catalog are a validator error, like stale thumbnails, so a commit can't ship old text for search engines to index.
  - Game and character pages (`/game/`, `/character/`) wait until these pages show a gain in search after four weeks.
- **27 Nov 2026, family trees:**
  - A character's page draws their family as a tree, under the header card. It is the tree seen from that character (their household, everyone they descend from, everyone descending from them), not one tree of everyone the links join: the family around Desmond Miles had reached 24 people with four separate descendants, and grows with every new one. No page or tab of its own.
  - Only for three or more people. The Family row stays on every page.
  - The section folds under its heading, open unless the tree is much taller than the window (more than one and a half times); the visitor's choice lasts for the visit. The Games and "In the collection" sections don't fold. (28 Nov 2026, as a trial: the owner may change it after seeing it.)
  - Lines are grey: solid for parent and child, dotted for adopted, dashed for "many generations between".
  - The spoiler rule for family links is relaxed: a link held back as a reveal may be shown once its game is five or more years old (Odyssey and Valhalla now; Mirage and Shadows not yet). Descriptions stay spoiler-free.
  - Not in this version: mother's side and father's side on a descendant's ancestors, and faction marks on the portraits.
- **27 Oct 2026, Games tab:** the tab opens on the Main games chip rather than All. Most visitors come for the console games, and 42 cards with the phone tie-ins first buried them; All and the other kinds stay one chip away, and "Clear search and filters" still shows everything.
- **14 Nov 2026, top collectors:** the leaderboard's top three are named on the collection, on the "Showing all N items" line, as a still line of links.
  - Not a ticker: the owner's first idea was a tape moving across the page, dropped because three names fit on one line and nothing else on the site moves by itself.
  - Not at the end of the game chips' second row (the owner's first spot): that space is there only at some widths and with the current number of chips, and on phones the chips are one swiping row.
  - The number of collectors goes in the line's link and above the leaderboard, not on the Leaderboard tab.
  - The privacy page says the top three are named on the front page.
- **22 Nov 2026, questions in the search box:** the owner's old idea of an AI search ("how many apples of eden are there in the database?", "list all art books") is built without AI: the search box reads plain questions itself.
  - No model and no Worker call: free with no quota, instant, nothing typed leaves the browser, and nothing new is stored or sent. An AI layer stays possible later if visitors type questions this can't read.
  - Kind, game and year words answer like the dropdowns ("statues" is the 81 in the Statue category, not the 90 items that mention one), because a count that disagrees with the dropdowns and the `/items/` pages is no answer to "how many". The items that only mention the word are offered on the "Understood as" line.
  - Sorting words ("newest", "oldest") are ignored for now rather than obeyed: the sort is a saved setting with its own control.
  - The placeholder invites questions with one example, "Search or ask: statues before 2015". It is as long as the box allows on a 360 px phone, so it doesn't also carry the "not AI" message.
  - The site says the search isn't AI where a visitor would wonder: at the end of the "Understood as" line, "Found in your browser using code, not AI." (the owner's wording: plain words for how it works, and "in your browser" because nothing typed is sent anywhere). The claim is about how the search works, never about the site as a whole, which is built with AI help.
  - "In your browser" links to the privacy page, which gained a short "Searching" section saying the same (the owner's idea). An AI layer later would mean changing both. The privacy page's headings have a scroll margin, so a link to a section lands below the sticky header.
  - A code review before release settled four readings. A "not" also covers the next of its kind after "and" or "or" ("except comics and novels" leaves out both). An "or" inside an item's name is a word ("join or die"). A year word with no year after it is ignored, so "statues before" still lists the statues on the way to "statues before 2012". The missing-item suggestion isn't offered when the search asks about the visitor's own collection.
- **26 Nov 2026, share buttons on pages:** a game page's share button is the round icon button in the header card's top right corner, as in the item window, instead of a labelled "Copy link" button at the end of the links row. There it was the only bordered thing among two links, and the heaviest; the corner is where the item window taught visitors to look, and it is free at every width. The words "Copy link" are now the tooltip and the `aria-label`. A character's page gets the same button (it had none, for no reason but history: the game's came from the old game dialog, and characters were pages from the start); it copies `#characters/<slug>`.
- **26 Nov 2026, portraits of film characters:** a character of the 2016 film may use a still, poster or frame of the film, since Ubisoft licensed it (the 31 Oct rule said never film stills, though Aguilar, María, Callum and others already used them). Fan art, cosplay and merchandise photos stay out. Same crop and size as every other portrait.
- **27 Nov 2026, Easter eggs:** the owner's idea, starting with Dag's link to r/fuckdag. Asides are a field of their own rather than markup in the description, which also feeds the card, the share text and the search. The Creed's reply sits above the results rather than in place of the empty state, because "nothing is true" finds a real item (the Apple of Eden bookends). The 404 page keeps to gold and the text colours: the game's screen is white and blue, but blue here means wishlist. A count of the eggs a visitor has found is an idea for later; it would be new stored data, so it needs a line in `privacy.html`.
- **27 Nov 2026, Eagle Vision:** a hidden mode that dims the collection's grid and lights the cards by status.
  - Owned glows green and wishlist blue, the site's own status colours. The first pitch had owned in gold like the games, dropped because gold here means interaction and progress, never status. Read lights nothing: an item can be owned and read at once, and the card edge already shows only owned or wishlist.
  - V switches it on and off (the games' key on PC) and Esc leaves. Not held down: a held key is hard for some visitors and can't be combined with scrolling by keyboard.
  - Phones have no key, so typing "eagle vision" in the search switches it too, on any device, like the Creed answers. Not a long press on the logo: phones show their own link menu there.
  - The collection's grid only, not saved (a reload ends it, so `privacy.html` is unchanged), and announced by a toast so a screen-reader user hears the change.
  - While it is on, a line names it and has "Turn off": on a phone, retyping the phrase would otherwise be the only way out. It was first a row above the count; the owner kept the line but not its side effect (the grid jumped down a row as Eagle Vision started), so it floats in the bottom left corner instead.
  - The start was first one faint ring; the owner liked the rings and asked for a clearer start, so the page now blinks dark, a second ring follows and the lit cards flare.
- **27 Nov 2026, one empty state:** a search or filter that finds nothing looks the same on every tab: the collection's emblem, Creed line and "Clear search and filters", with the list's own noun. Games and Characters had a plain grey "No games match your search." of their own (the 23 Oct Games tab followed this book's old rule that only the collection used the Creed line); the owner spotted the difference. The rule is now the other way round, and the markup comes from one helper (`ACDB.noResultsHTML`) so a new list can't drift. The collection's button became `btn-secondary` as this book always said (its markup had `btn-quiet`).
- **26 Nov 2026, casts of novels and comics:** a novel or comic lists the lead and every named character with a real part in its story who is on the Characters tab, not the lead alone, so a character's page shows the stories they are in. Because that makes some lists long, the item window shows the first six of a list longer than eight, with "Show all N"; each item's list is therefore in order of importance to that item, the lead first. Six, not ten: ten names are already five or six lines on a phone, above the description.
- **1 Dec 2026, Most owned:** the leaderboard lists the five items in the most signed-in collections, and the item window says "In 8 collections".
  - Counted from every signed-in collection, published or not, as anonymous totals, shown only from 3 collectors up; the privacy page says so. Signed-out collections stay in their browsers and are never counted.
  - "Most wished for" waits: on 1 Dec 2026 only 2 of the 14 signed-in collectors used the wishlist, so no item reached 3 and the list would have opened empty. The Worker already counts wishlists, so showing them later is a site change only.
  - "Least owned" was dropped: with about 700 of 730 items in nobody's collection, it would be a list of ties at zero. It may come back once there are many more collectors.
  - On the leaderboard, under the collectors, rather than on the collection: it is about everyone, like the board. The counts are not live: the Worker and the browser each keep them for ten minutes.
- **3 Dec 2026, the logo:** the brand mark became the Assassin insignia itself, blades and arc, in place of the plain chevron that only hinted at it. The owner checked that drawing and using the insignia is fine with Ubisoft, and picked the bold drawing out of four (blades alone, an angular one, bold, and one faithful to the original).
  - Bold rather than faithful: the original's slim legs and thin arc look wiry in the 48 px header. In a 16 px browser tab the arc all but disappears and the mark reads as a small spade; accepted.
  - It keeps the chevron's box and peak, so nothing around it moved and the festive hat fits as it did.
  - The same day the drawing moved into a file of its own, `images/emblem.svg`, which every page draws from. It had been pasted into about 25 places, and changing it rewrote every item page. The cost, accepted: the logo comes in a small request of its own, and is missing from a page opened straight from disk (use `tools/serve.py`).
- **3 Dec 2026, the database in the logo:** the owner's idea: a database symbol in the insignia's opening, so the mark says both halves of the name. Out of four drawings the owner picked two thick discs: three discs, an outline and a version with opened blades all closed up or thinned out at the header's 48 px.
  - It is left out of the small marks (the tab icon, Back to Top, the 16 px line marks), where it is a dot that only muddies the opening. Claude's recommendation, built without an explicit yes; reopen it if the owner wants the database everywhere.
- **2 Dec 2026, the festive season:** the owner's idea: a Christmas hat on the logo, and a little frost or snow.
  - The season is 1 December to 5 January (Twelfth Night), and the tab icon wears the hat too; both the owner's calls.
  - The snow stays in the header: a flurry as the page opens, then drifts left on the bottom edge. Snow falling over the collection for a whole visit would sit between the visitor and the cards, and anything that keeps moving needs a pause control.
  - The flurry lasts eight seconds, the owner's call (it was first five). That is three seconds past the five after which the accessibility guidelines ask for a way to pause movement; it is accepted here because the flurry ends by itself, plays once per page load, sits behind the header's contents and is left out under reduced motion. Don't lengthen or loop it without adding a way to stop it.
  - The hat is red although red means danger here: it is a drawing on the logo, which keeps its own colours, and no control or message uses it.
- **14 Dec 2026, makers:** every item names its manufacturer or publisher in one field, `maker`, and the collection gets a sixth multi-select, Makers, between Types and Series.
  - One field and one filter for manufacturers, publishers and record labels; authors, artists and sculptors stay out. The item window calls it "Publisher" on books and comics, "Label" on music and "Maker" elsewhere, by category.
  - The name is the brand the item was sold under, spelled the maker's own way; a game edition is Ubisoft; a translation takes its own edition's publisher; an item nothing confirms a maker for has none (8 of 769). The rules and the allowed names are in `tools/makers.txt`.
  - Makers sits above Series in the cascade: a maker narrows which series are offered, not the other way round.
  - In the search a maker stays plain text, as before, but the field is searched, so a publisher is found where the entry's own text doesn't name it. The Makers dropdown is the strict way to ask.
  - Six dropdowns didn't fit the toolbar's one row at any width (1578 px in a row of 1536 at most). Rather than give wide screens a second toolbar row, an untouched dropdown is now as wide as its label (112 px at least, where every one was 140), the row's breakpoint moved from 1520 to 1550 px, and the search box may narrow to 190 px when a picked value widens a dropdown. The owner's yes, over the filters on a row of their own at every width.
  - The Maker row sits between Game and Series in the item window, as in the toolbar, so the reading order lines stay under Series.
  - Over another view (a reading order, a game's or a character's page) the maker is a link too: it leaves for the collection filtered to that maker (15 Dec 2026). It was first built as plain text there, since a maker has no page to link to; the owner found a gold name that did nothing. The category and type badges follow, the owner's call the same day, and so do a game and a series with no page of their own ("General", the Hachette collection), which had been gold and dead in the same way.
  - A game's page keeps its Developer row and gets no Publisher row for now (the owner, 15 Dec 2026): it would read Ubisoft on nearly every game.
  - The item window's five filter shortcuts (category, type, game, maker, series) work from the keyboard, the owner's call when the maker made a fifth: Tab reaches each, Enter and Space filter, and focus returns to the item's card. It adds up to five Tab stops to the window.
  - Insights is two rows of four, grouped by what they show: completion (By Game, By Category, By maker, Reading Progress), then the visitor's copies and money (Condition Breakdown, Spending, Spent by category, Collected by year). Condition Breakdown moved down to make room. By maker follows the % and # sort, and its rows filter the collection. Completing a maker isn't celebrated: confetti stays for games and categories.
  - The spreadsheet export gains a Maker column between Type and Series (18 columns, where the 9 Nov entry says 17), and each item's static page names its maker among the facts, as plain text.
  - The brand-name types get real types as the next step (done the same day, the next entry). Not in this version: maker pages and maker list pages for search engines, a maker on the grid's cards or in the printed inventory, and leaderboards per maker.
- **14 Dec 2026, types say what a thing is:** the 244 items whose `type` was a brand (PureArts, Funko Pop, McFarlane, Mega Bloks…) got a real type, now that `maker` holds the brand; the item window had been naming the brand twice.
  - Ten type values are new: Scale Statue, Bust, 1/6 Scale Figure, Vinyl Figure, Plush, Bobblehead, Building Set, Pin, Vehicle (one item), and Action Figure as a type. Statue, Figurine and Replica took the rest. An item that is simply its category's kind has the category's name as its type and shows no type badge (30 statues, 53 action figures, 29 figurines, after the review below).
  - A type must be decidable from the entry's own text for every item, so there is no "Diorama" or "Mini Figure". One "Scale Statue" for every scale, the owner's call: the scale is in each name, and five small types would crowd the dropdown.
  - The owner left the per-item calls to Claude, with look-ups for the ones that turned on a fact. Looked up: the two Animus statues whose entries give no scale are 1/4 scale (Scale Statue); the TUBBZ ducks are PVC and nobody calls them vinyl (Figurine); Trial of the Gods was sold as a figurine of three "miniature busts" (Bust); the NECA Head Knockers are bobbleheads; the two Loot Crate figures have no confirmed material (Figurine).
  - Two items changed category, the owner's call: the PureArts 1/6 articulated figures of Desmond (id 441, from Figurine) and Eivor (id 444, from Statue) joined the Damtoys and Hot Toys ones in Action Figure.
  - Then, on the owner's word, the Figurine items that are really action figures moved too: 23 more, each looked up first. An item is an Action Figure when a source shows it is an articulated figure sold as one: NECA's thirteen 7-inch figures, Unimax's six and Jazwares' three 4-inch ones. NECA's Da Vinci's Flying Machine, which no figure comes with, went with them as the one "Vehicle". The static ones stayed Figurine: Xtreme Play's 3-inch figures, Jazwares' mystery minis. Action Figure has 66 items, Figurine 75.
  - The same look-ups corrected eleven years the sources contradict (NECA's Altaïr is from 2007, three Brotherhood Ezios from 2011, the Revelations reissue from 2024, the two Head Knockers from 2012; Jazwares' three 4-inch figures from 2018; the Loot Crate Edward Kenway from 2017), and the entries now say what the thing is. NECA's Ezio 2-Pack, a Brotherhood and a Revelations Ezio that had been filed under Assassin's Creed II, is filed under Revelations as NECA's own post names it: the owner's call. Sources are kept with the review sheet, outside the repo.
  - The validator rejects a maker's name as a type, so a brand can't come back. A product line that isn't a maker's name (Nendoroid, TUBBZ) gets past it; it is a brand all the same.
  - The search reads "busts", "plushies", "bobbleheads", "vinyl figures" and "scale statues" as kinds, like "art books". Brands stay plain words.
  - A visitor's saved Type filter naming a brand is dropped without a message when the page opens: nothing to tell them that they could act on.
- **20 Dec 2026, climbing the leaderboard:** the owner's idea: a celebration for a collector who adds to their collection and moves up the board. Built as a preview in three strengths, for the owner to look at: a toast for an ordinary climb; the centre-screen celebration with the place's medal for the top 10, the podium and first place (confetti for first place only); and the visitor's own row marked on the leaderboard, sliding up to its new place.
  - The celebration and the confetti had been for completing a set only; a milestone now shares them, in gold rather than the owned green.
  - Being overtaken is never mentioned, and a milestone is celebrated once per browser.
  - Worked out in the browser from the leaderboard's answer: no Worker change, and one new stored value (`acdb_rank`), named on the privacy page.
  - The owner, on seeing it: the confetti should be more substantial and last longer, for sets and places alike. It went from 60 pieces falling for at most 3.5 seconds to corner bursts and a shower. Built first to end inside 5 seconds; the owner then asked for about 6 seconds and more than one firing, so it is three volleys, 400 pieces, about 6 seconds (see The confetti in [section 6](#6-components)). Then, to give it some life, the corners stopped firing together: one leads by chance and the other answers a moment later, differently every time. The messages stay 5 seconds (a set's was 3) so they don't leave long before the confetti does. A place's confetti also lost its green.
  - Floated and not built: "2 more to pass …" beside the row (it nudges people to compete) and Brotherhood titles for the milestones.
- **21 Dec 2026, Assassin's Creed Day:** the footer's line for 21 December never named the day, and the owner wanted it prominent, special and clear. Built as a preview for the owner to look at: a bar under the header that names the day all day, a gold greeting with confetti as the page opens and, the owner's pick from the ideas left over, a bright glow on the logo.
  - Once per page load and no close button on the bar, so nothing is stored and `privacy.html` is unchanged. Once a day per browser, or a bar that can be dismissed, would each need a stored value and a line there.
  - The celebration and the confetti now have a third use, and the only one that doesn't follow something the visitor did.
  - It went live late on the 21st, and the owner's Reddit post about it sat in a moderation queue, so in 2026 it runs to the end of 22 December (the owner's call). That one year only: built so, without asking, because the reason was this year's; make it both days every year if the owner prefers.
  - Desmond gives his life on this day in the story, so the owner asked whether confetti fits. It stays: fans and Ubisoft keep the day as a celebration of the series, and the confetti is gold and white only. The greeting's second line became "Thank you, Desmond." (it was the Creed's first line), and the bar's sentence ends with Ezio's farewell, "Requiescat in pace, fratello mio.", the owner's addition. The owner's call with it: don't worry about spoilers on this day.
- **11 Nov 2026, DLC cards:** a game's page shows its DLCs as cover cards rather than rows with a 36 px cover, which made the art hard to see. Elsewhere the DLC rows keep their shape with bigger covers: 64 px in the Games tab's story order (smaller than the game cards' 88 px) and 48 px in Complete Lore (a book cover's width; the gold stripe, kind line and missing number still keep them from passing for books). A DLC without a cover of its own (32 of 72 at the time) shows its game's art, blurred and darkened, under the controller icon, so a page like Shadows' isn't a wall of empty boxes.
- **30 Dec 2026, signing in publishes nothing, and the site says so:** the owner proposed publishing every collection at sign-in, since few collectors seemed to know about publishing (4 of the 15 syncing collections were public) and a signed-in collector expects to be visible. Not done: a profile needs a name the collector picks (the only automatic one is the Google name, often a real name), the collectors already signed in had been promised a private collection, and what someone owns is theirs to show. Built in its place, with the owner's yes: the site asks once after signing in, the account menu says "Your collection is private" with the way to publish, and the line above the leaderboard tells a signed-in collector why they aren't on it (Inviting to publish in [section 6](#6-components)).
  - The asking is the publish dialog opening by itself, for collectors already signed in too, on their next visit. One mechanism for both, and once per browser.
  - "You'd be #7 on the Leaderboard." is the owner's idea of an incentive, reworded. It is said in the publish dialog and above the leaderboard, and only for a place in the top 10: on the day it was built, eight of the eleven unpublished collections would have stood there, and the two with one item each would have been told they were last.
  - Publishing stays a choice, so the privacy page only gained a sentence saying that signing in doesn't publish, and one about the question being asked once.
- **31 Dec 2026, the site's own confirm dialog:** the owner noticed that Delete account asked in the browser's own pop-up. Four questions did (delete account, delete profile, sign out with unsent changes, restore a file over an account), the only UI outside the site's look. All four now use one dialog built from `.share-modal` (Confirming in [section 6](#6-components)); no new CSS.
  - The action button names the action, and the other is "Cancel" on all four. "Stay signed in" was tried for the sign-out question and dropped: the two buttons didn't fit one row at 360 px.
  - Restore is gold, not red: it changes the account's items, and red is for deleting.
  - Focus starts on Cancel, where the browser's box started on OK.
  - The wording was split into a title and a sentence, and tightened on the way: "Delete your shared profile? This cannot be undone." became a question about the "public profile" (what the menu and its window call it) with what stays; "1 change haven't reached" is now "It hasn't"; the restore question says "Restore", the menu's word, where it said "Import".
