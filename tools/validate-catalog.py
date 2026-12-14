#!/usr/bin/env python3
"""
validate-catalog.py - check js/database.js and js/images.js for mistakes
before they ship.

Runs automatically from the pre-commit hook in .githooks/ (enable once per
clone with `git config core.hooksPath .githooks`). Can also be run by hand:

    python3 tools/validate-catalog.py

Errors block the commit; warnings are printed but don't. Exit code 1 when
there are errors.

Checks:
  ids        every entry has a positive whole-number id, ids are unique, and
             each new entry's id is higher than all before it (append rule)
  names      present and unique; no two names produce the same URL slug
  fields     required fields present with the right type
  values     game is on the timeline (SHORT_GAME_NAMES in js/app.js), category
             is one the "Suggest a missing item" form offers
             (.github/ISSUE_TEMPLATE/missing-item.yml), year is plausible
  images     every item has a mapping in js/images.js, every mapped file
             exists, and no mapping points at an item that doesn't exist
  read       archive paths are plain (unencoded) and readLang only appears
             with read
  series     no two series names that differ only in case or punctuation
  makers     an item's "maker" is one of the names in tools/makers.txt,
             spelled as it is there; the list has no two spellings of one
             maker; a warning for a listed maker no item has; and no
             item's "type" is a maker's name
  share      every item has its s/<slug>.html share page
  aliases    js/slug-aliases.js: every old slug points at an existing item,
             isn't a current item's slug, and has its share page
  collects   collected editions point at existing readable items that are
             not collections themselves
  reading    js/reading-orders.js: every entry points at an existing item of
             a readable type (READABLE_TYPES in js/utils.js), at most once
             per order, with a setting and a valid release date; years
             (needed for era headings) never go backwards
  games      js/games.js: every game and DLC has a permanent id as its first
             key, unique across games and DLCs. Every game is listed once,
             in release order, with
             a kind (GAME_KINDS), a developer, its platforms (from PLATFORMS,
             in that order), a description, a setting and a valid release
             date; a start year unless it is a mobile, browser or VR game;
             a main game or spin-off is on the timeline (SHORT_GAME_NAMES);
             a cover, when given, is in images/games/; no two games share a
             URL slug; re-releases are named and dated; a remake points at
             another game in the list. Each DLC has a type (DLC_TYPES), a
             setting and a valid release date, a year only when it has a
             place in the lore ("marker", expansions and story DLCs only),
             its episodes dated, the first on the DLC's date
  characters js/characters.js: every character has a unique positive id
             (each new one higher than all before it), a unique name and
             URL slug, a side (CHARACTER_GROUPS), a year, a portrait (when
             given) in images/characters/<slug>.webp, games from GAMES
             (main, spin-off or handheld, each once, in release order),
             "stories" when they're in no game, and a description (an
             "aside" writes its links as [words](https://address)); "family"
             links other characters by id with a relation (FAMILY_RELATIONS),
             and each link is returned on the relative's own entry. An
             item's "characters" lists existing character ids, each once
  worker     the highest item id is within CATALOG_MAX_ID in
             worker/acdb-worker.js (the Worker counts no higher ids towards
             the leaderboard); a warning when fewer than 25 ids are left.
             Likewise the highest game id and MAX_GAME_ID (the Worker syncs
             no played progress for higher ids)
  thumbs     every card image (each item's first image) has an up-to-date
             entry from tools/build-thumbs.py, and its small copy when it
             has one; js/thumbs.js matches images/thumbs/manifest.json; a
             warning for copies no card uses
  sizes      a new or replaced image under images/ (content not in the last
             commit) is at most 1600x2400 (MAX_WIDTH, MAX_HEIGHT in
             tools/convert-to-webp.py, which shrinks it)
  count      a warning when the "680+ official" count in index.html's
             descriptions is COUNT_CLAIM_MARGIN or more items behind the
             catalog
  preloads   a warning when a script tag in index.html has no preload line
             in the head, or a preload line has no script tag
  emblem     a warning when the brand mark in images/emblem-festive.svg
             (the December tab icon) isn't the one in images/emblem.svg
  item pages the pages in item/ and items/ and sitemap.xml match what
             tools/build-item-pages.py would write now: none missing, out
             of date or left over
"""
from __future__ import annotations

import datetime
import difflib
import importlib.util
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP_JS = ROOT / "js" / "app.js"
IMAGES_JS = ROOT / "js" / "images.js"
ISSUE_FORM = ROOT / ".github" / "ISSUE_TEMPLATE" / "missing-item.yml"
SHARE_DIR = ROOT / "s"
UTILS_JS = ROOT / "js" / "utils.js"
READING_ORDERS_JS = ROOT / "js" / "reading-orders.js"
GAMES_JS = ROOT / "js" / "games.js"
CHARACTERS_JS = ROOT / "js" / "characters.js"
WORKER_JS = ROOT / "worker" / "acdb-worker.js"
INDEX_HTML = ROOT / "index.html"
CEILING_WARN_MARGIN = 25
COUNT_CLAIM_MARGIN = 50

# Reuse the share-page builder's database parser and slug logic so all the
# tools agree on how database.js is read and how slugs are made.
_spec = importlib.util.spec_from_file_location("share_pages", ROOT / "tools" / "build-share-pages.py")
share_pages = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(share_pages)

# And the thumbnail builder's paths and fingerprints (it loads Pillow only
# when it makes a copy, so the validator doesn't need Pillow).
_spec = importlib.util.spec_from_file_location("thumbs", ROOT / "tools" / "build-thumbs.py")
thumbs = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(thumbs)

# And the converter's size limit for new images, and how it finds them.
_spec = importlib.util.spec_from_file_location("converter", ROOT / "tools" / "convert-to-webp.py")
converter = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(converter)

# And the item page builder, to re-render its pages in memory and compare.
_spec = importlib.util.spec_from_file_location("item_pages", ROOT / "tools" / "build-item-pages.py")
item_pages = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(item_pages)

# And the tool that writes makers, for its reading of tools/makers.txt.
_spec = importlib.util.spec_from_file_location("apply_makers", ROOT / "tools" / "apply-makers.py")
apply_makers = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(apply_makers)

REQUIRED = {
    "id": int,
    "name": str,
    "game": str,
    "year": int,
    "category": str,
    "description": str,
    "contents": str,
    "type": str,
}
OPTIONAL = {"series": str, "read": str, "readLang": str, "maker": str}
FIRST_YEAR = 2005  # Assassin's Creed was announced in 2005; nothing licensed predates it

# js/games.js values. A game's platforms are listed in PLATFORMS order; add a
# platform here (in its place) when a game needs one that isn't listed yet.
# Only versions made for a platform count: Stadia got its own ports, but
# streaming an existing build (Luna, OnLive, GeForce NOW, Switch "Cloud
# Version") doesn't, so those aren't listed.
GAME_KINDS = {"main", "spin-off", "handheld", "mobile", "browser", "vr"}
YEARLESS_KINDS = {"mobile", "browser", "vr"}   # may span eras, so "year" is optional
TIMELINE_KINDS = {"main", "spin-off"}          # always have items, so must be on the timeline
LORE_KINDS = {"main", "spin-off", "handheld"}  # the games Complete Lore places among the books (LORE_KINDS in js/reading.js)
DLC_TYPES = {"expansion", "story", "mode", "discovery-tour"}
LORE_DLC_TYPES = {"expansion", "story"}        # the only DLCs that can have a place in the lore
PLATFORMS = (
    "PS3", "PS4", "PS5", "PSP", "PS Vita",
    "Xbox 360", "Xbox One", "Xbox Series X|S",
    "Wii U", "Switch", "Switch 2", "DS",
    "PC", "Mac", "Stadia",
    "iOS", "Android", "Windows Phone", "webOS", "Symbian", "Java ME",
    "Facebook", "Browser", "Meta Quest", "Location-based",
)
DESCRIPTION_MAX = 300
GAME_FIELDS = {"id", "name", "kind", "developer", "platforms", "image", "year", "setting", "released",
               "releasedPrecision", "rereleases", "remakeOf", "description", "dlcs"}
DLC_FIELDS = {"id", "name", "type", "image", "year", "setting", "released", "releasedPrecision",
              "marker", "note", "episodes"}
CHARACTER_GROUPS = {"assassin", "templar", "isu", "other"}
CHARACTER_FIELDS = {"id", "name", "aka", "group", "historical", "born", "year", "image", "games", "stories",
                    "family", "description", "aside"}
# A link in a character's "aside": [words](https://address)
ASIDE_LINK = re.compile(r"\[[^\]]+\]\(https://[^\s)\"]+\)")
# What a relative is to the character whose entry lists them. A new word
# also needs a drawing rule in js/family-tree.js (tools/test-family-tree.mjs
# fails until it has one).
FAMILY_RELATIONS = {
    "father", "mother", "son", "daughter", "brother", "sister", "twin brother", "twin sister",
    "half-brother", "half-sister", "husband", "wife",
    "grandfather", "grandmother", "grandson", "granddaughter",
    "great-grandfather", "great-grandmother", "great-grandson", "great-granddaughter",
    "uncle", "aunt", "nephew", "niece", "great-uncle", "great-aunt", "great-nephew", "great-niece",
    "cousin", "stepfather", "stepmother", "stepson", "stepdaughter",
    "adoptive father", "adoptive mother", "adopted son", "adopted daughter",
    "foster brother", "foster sister", "ancestor", "descendant",
}

STR = r'"((?:[^"\\]|\\.)*)"'


def load_game_names():
    text = APP_JS.read_text(encoding="utf-8")
    m = re.search(r"const SHORT_GAME_NAMES = \{(.*?)\};", text, re.S)
    if not m:
        raise SystemExit("validate-catalog: could not find SHORT_GAME_NAMES in js/app.js")
    return set(re.findall(r'^\s*' + STR + r'\s*:', m.group(1), re.M))


# The catalogue's categories are the ones the "Suggest a missing item" form
# offers visitors, so the two can't drift apart ("Not sure" is the form's
# own way out, not a category)
def load_categories():
    text = ISSUE_FORM.read_text(encoding="utf-8")
    m = re.search(r"^\s*id: category\s*$(.*?)^\s*validations:", text, re.S | re.M)
    if not m:
        raise SystemExit("validate-catalog: could not find the category list in " + str(ISSUE_FORM.relative_to(ROOT)))
    values = {v.strip().strip("'\"") for v in re.findall(r"^\s*- (.+)$", m.group(1), re.M)}
    values.discard("Not sure")
    if not values:
        raise SystemExit("validate-catalog: the category list in " + str(ISSUE_FORM.relative_to(ROOT)) + " is empty")
    return values


def load_image_mappings():
    """Item name -> every image path mapped to it, in order."""
    mappings = {}
    key = None
    for line in IMAGES_JS.read_text(encoding="utf-8").splitlines():
        m = re.match(r'^\s*' + STR + r'\s*:\s*\[(.*)$', line)
        if m:
            key = m.group(1)
            mappings[key] = re.findall(STR, m.group(2))
            if "]" in m.group(2):
                key = None
            continue
        if key is not None:
            mappings[key].extend(re.findall(STR, line))
            if "]" in line:
                key = None
    return mappings


def load_readable_types():
    text = UTILS_JS.read_text(encoding="utf-8")
    m = re.search(r"const READABLE_TYPES = new Set\(\[(.*?)\]\)", text, re.S)
    if not m:
        raise SystemExit("validate-catalog: could not find READABLE_TYPES in js/utils.js")
    return set(re.findall(r"'([^']+)'", m.group(1)))


def load_reading_orders():
    """The READING_ORDERS array; its body is written as plain JSON."""
    text = READING_ORDERS_JS.read_text(encoding="utf-8")
    start = text.find("[", text.find("const READING_ORDERS ="))
    end = text.rfind("]")
    try:
        return json.loads(text[start:end + 1])
    except json.JSONDecodeError as e:
        raise SystemExit(f"validate-catalog: js/reading-orders.js did not parse as JSON: {e}")


def check_reading_orders(items, errors, warnings):
    by_id = {item.get("id"): item for item in items}
    readable = load_readable_types()
    seen_orders = set()
    for n, order in enumerate(load_reading_orders(), 1):
        oid = order.get("id")
        label = f"reading order {oid or '#' + str(n)}"
        if not isinstance(oid, str) or not re.fullmatch(r"[a-z0-9-]+", oid):
            errors.append(f"{label}: id should be lowercase letters, digits and hyphens")
        elif oid in seen_orders:
            errors.append(f"{label}: id is used by another order")
        seen_orders.add(oid)
        for field in ("name", "description"):
            if not isinstance(order.get(field), str) or not order[field].strip():
                errors.append(f"{label}: missing \"{field}\"")
        entries = order.get("entries")
        if not isinstance(entries, list) or not entries:
            errors.append(f"{label}: no entries")
            continue
        seen_items = set()
        previous_year = None
        for entry in entries:
            iid = entry.get("item")
            item = by_id.get(iid)
            if item is None:
                errors.append(f"{label}: item {iid!r} does not exist")
                continue
            elabel = f"{label}, item {iid} \"{item['name']}\""
            if item.get("type") not in readable:
                errors.append(f"{elabel}: type \"{item.get('type')}\" is not in READABLE_TYPES")
            if iid in seen_items:
                errors.append(f"{elabel}: listed twice")
            seen_items.add(iid)
            if not isinstance(entry.get("setting"), str) or not entry["setting"].strip():
                errors.append(f"{elabel}: missing \"setting\"")
            year = entry.get("year")
            if year is None:
                if order.get("eras"):
                    errors.append(f"{elabel}: missing \"year\" (the order has era headings)")
            elif not isinstance(year, int) or isinstance(year, bool):
                errors.append(f"{elabel}: \"year\" should be a whole number, got {year!r}")
            else:
                if previous_year is not None and year < previous_year:
                    warnings.append(f"{elabel}: year {year} comes after {previous_year}; check the order")
                previous_year = year
            released = entry.get("released")
            try:
                date = datetime.date.fromisoformat(released)
                if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", released) or date.year < FIRST_YEAR or date > datetime.date.today():
                    raise ValueError
            except (TypeError, ValueError):
                errors.append(f"{elabel}: \"released\" should be a past date like \"2009-11-26\", got {released!r}")
            precision = entry.get("releasedPrecision")
            if precision is not None and precision not in ("month", "year"):
                errors.append(f"{elabel}: \"releasedPrecision\" should be \"month\" or \"year\", got {precision!r}")


def load_games():
    """The GAMES array; its body is written as plain JSON."""
    text = GAMES_JS.read_text(encoding="utf-8")
    start = text.find("[", text.find("const GAMES ="))
    end = text.rfind("]")
    try:
        return json.loads(text[start:end + 1])
    except json.JSONDecodeError as e:
        raise SystemExit(f"validate-catalog: js/games.js did not parse as JSON: {e}")


def check_released(label, entry, errors):
    """A past release date like the orders', with an optional precision."""
    released = entry.get("released")
    try:
        date = datetime.date.fromisoformat(released)
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", released) or date.year < FIRST_YEAR or date > datetime.date.today():
            raise ValueError
    except (TypeError, ValueError):
        errors.append(f"{label}: \"released\" should be a past date like \"2009-11-17\", got {released!r}")
        return False
    precision = entry.get("releasedPrecision")
    if precision is not None and precision not in ("month", "year"):
        errors.append(f"{label}: \"releasedPrecision\" should be \"month\" or \"year\", got {precision!r}")
    return True


def check_story_fields(label, entry, errors, year_required=True):
    """year, setting and release date of a game or DLC."""
    year = entry.get("year")
    if year is None and not year_required:
        pass
    elif not isinstance(year, int) or isinstance(year, bool):
        errors.append(f"{label}: \"year\" should be a whole number, got {year!r}")
    if not isinstance(entry.get("setting"), str) or not entry["setting"].strip():
        errors.append(f"{label}: missing \"setting\"")
    return check_released(label, entry, errors)


def is_text(value):
    return isinstance(value, str) and bool(value.strip())


def check_game_facts(label, game, errors, warnings):
    """kind, developer, platforms, description and re-releases of a game."""
    kind = game.get("kind")
    if kind not in GAME_KINDS:
        errors.append(f"{label}: \"kind\" should be one of {', '.join(sorted(GAME_KINDS))}, got {kind!r}")
    if not is_text(game.get("developer")):
        errors.append(f"{label}: missing \"developer\"")
    platforms = game.get("platforms")
    if not isinstance(platforms, list) or not platforms:
        errors.append(f"{label}: \"platforms\" should be a non-empty list")
    else:
        unknown = [p for p in platforms if p not in PLATFORMS]
        if unknown:
            errors.append(f"{label}: unknown platform(s) {unknown}; use the names in PLATFORMS "
                          "(tools/validate-catalog.py) or add the new one there")
        elif len(set(platforms)) != len(platforms):
            errors.append(f"{label}: a platform is listed twice")
        elif platforms != sorted(platforms, key=PLATFORMS.index):
            errors.append(f"{label}: list the platforms in PLATFORMS order: {sorted(platforms, key=PLATFORMS.index)}")
    description = game.get("description")
    if not is_text(description):
        errors.append(f"{label}: missing \"description\"")
    elif len(description) > DESCRIPTION_MAX:
        warnings.append(f"{label}: description is {len(description)} characters; keep it to {DESCRIPTION_MAX}")
    rereleases = game.get("rereleases")
    if rereleases is not None:
        if not isinstance(rereleases, list) or not rereleases:
            errors.append(f"{label}: \"rereleases\" should be a non-empty list")
        else:
            seen = set()
            for rr in rereleases:
                rlabel = f"{label}, re-release {rr.get('name')!r}"
                if not is_text(rr.get("name")):
                    errors.append(f"{label}: a re-release has no name")
                elif rr["name"] in seen:
                    errors.append(f"{rlabel}: listed twice")
                seen.add(rr.get("name"))
                check_released(rlabel, rr, errors)


def check_game_id(label, entry, ids, errors):
    """A game's or DLC's permanent id: a positive whole number, first, unique
    across games and DLCs. No order rule: a new DLC of an old game sits
    mid-list with the next id."""
    gid = entry.get("id")
    if not isinstance(gid, int) or isinstance(gid, bool) or gid <= 0:
        errors.append(f"{label}: \"id\" should be a positive whole number, got {gid!r}")
        return
    if next(iter(entry)) != "id":
        errors.append(f"{label}: \"id\" should be the first key")
    if gid in ids:
        errors.append(f"{label}: id {gid} is also {ids[gid]!r}'s; a new game or DLC takes the highest id + 1")
    else:
        ids[gid] = entry.get("name")


def check_games(errors, warnings):
    """Returns the highest game or DLC id, for check_game_id_ceiling."""
    timeline = load_game_names() - {"General", "Assassin's Creed (Movie)"}
    games = load_games()
    names = [g.get("name") for g in games]
    seen = set()
    slugs = {}
    ids = {}
    previous = None
    for game in games:
        name = game.get("name")
        label = f"js/games.js: game {name!r}"
        for field in game:
            if field not in GAME_FIELDS:
                warnings.append(f"{label}: unknown field \"{field}\"")
        check_game_id(label, game, ids, errors)
        if name in seen:
            errors.append(f"{label}: listed twice")
        seen.add(name)
        if is_text(name):
            # Mirror of ACDB.gameUrlSlug(): accents folded, then slugify
            slug = share_pages.slugify("".join(c for c in unicodedata.normalize("NFD", name) if not unicodedata.combining(c)))
            if slug in slugs and slugs[slug] != name:
                errors.append(f"{label}: URL slug \"{slug}\" is also {slugs[slug]!r}'s")
            slugs.setdefault(slug, name)
        check_game_facts(label, game, errors, warnings)
        kind = game.get("kind")
        # Main games and spin-offs always have items, so a name off the
        # timeline is a typo; other kinds may have none
        if kind in TIMELINE_KINDS and name not in timeline:
            errors.append(f"{label}: a main game or spin-off must be on the timeline (SHORT_GAME_NAMES in js/app.js)")
        if check_story_fields(label, game, errors, year_required=kind not in YEARLESS_KINDS):
            if previous is not None and game["released"] < previous:
                warnings.append(f"{label}: released before the game above it; GAMES is in release order")
            previous = game["released"]
        if "image" in game:
            image = game["image"]
            if not isinstance(image, str) or not image.startswith("images/games/"):
                errors.append(f"{label}: \"image\" should be a cover in images/games/, got {image!r}")
            elif not (ROOT / image).is_file():
                errors.append(f"{label}: image file not found: {image}")
        remake_of = game.get("remakeOf")
        if remake_of is not None and (remake_of not in names or remake_of == name):
            errors.append(f"{label}: \"remakeOf\" should name another game in the list, got {remake_of!r}")
        dlcs = game.get("dlcs", [])
        if not isinstance(dlcs, list):
            errors.append(f"{label}: \"dlcs\" should be a list")
            continue
        dlc_names = set()
        for dlc in dlcs:
            dlabel = f"{label}, DLC {dlc.get('name')!r}"
            for field in dlc:
                if field not in DLC_FIELDS:
                    warnings.append(f"{dlabel}: unknown field \"{field}\"")
            check_game_id(dlabel, dlc, ids, errors)
            if not isinstance(dlc.get("name"), str) or not dlc["name"].strip():
                errors.append(f"{label}: a DLC has no name")
            elif dlc["name"] in dlc_names:
                errors.append(f"{dlabel}: listed twice")
            dlc_names.add(dlc.get("name"))
            dlc_type = dlc.get("type")
            if dlc_type not in DLC_TYPES:
                errors.append(f"{dlabel}: \"type\" should be one of {', '.join(sorted(DLC_TYPES))}, got {dlc_type!r}")
            # The year places a DLC in the lore, so only one with a place needs it
            check_story_fields(dlabel, dlc, errors, year_required=bool(dlc.get("marker")))
            if "marker" in dlc and not isinstance(dlc["marker"], bool):
                errors.append(f"{dlabel}: \"marker\" should be true or false")
            if dlc.get("marker") and dlc_type in DLC_TYPES and dlc_type not in LORE_DLC_TYPES:
                errors.append(f"{dlabel}: only expansions and story DLCs can have a place in the lore (\"marker\")")
            if dlc.get("marker") and (kind not in LORE_KINDS or game.get("year") is None):
                errors.append(f"{dlabel}: only a main game, spin-off or handheld game with a year "
                              "places its DLCs in the lore (\"marker\")")
            if "image" in dlc:
                dimage = dlc["image"]
                if not isinstance(dimage, str) or not dimage.startswith("images/games/dlc/"):
                    errors.append(f"{dlabel}: \"image\" should be a cover in images/games/dlc/, got {dimage!r}")
                elif not (ROOT / dimage).is_file():
                    errors.append(f"{dlabel}: image file not found: {dimage}")
            if "note" in dlc and (not isinstance(dlc["note"], str) or not dlc["note"].strip()):
                errors.append(f"{dlabel}: \"note\" should be text")
            episodes = dlc.get("episodes")
            if episodes is not None:
                if not isinstance(episodes, list) or not episodes:
                    errors.append(f"{dlabel}: \"episodes\" should be a non-empty list")
                else:
                    for ep in episodes:
                        if not isinstance(ep.get("name"), str) or not ep["name"].strip():
                            errors.append(f"{dlabel}: an episode has no name")
                        check_released(f"{dlabel}, episode {ep.get('name')!r}", ep, errors)
                    if episodes[0].get("released") != dlc.get("released"):
                        errors.append(f"{dlabel}: \"released\" should be the first episode's date")
            if dlc.get("marker") and remake_of:
                errors.append(f"{dlabel}: a remake's DLC can't have a place in the lore (its original has it)")
    return max(ids, default=0)


def url_slug(name):
    """Mirror of ACDB.gameUrlSlug() and the character slug: accents folded, then slugify."""
    return share_pages.slugify("".join(c for c in unicodedata.normalize("NFD", name) if not unicodedata.combining(c)))


def load_characters():
    """The CHARACTERS array; its body is written as plain JSON."""
    text = CHARACTERS_JS.read_text(encoding="utf-8")
    start = text.find("[", text.find("const CHARACTERS ="))
    end = text.rfind("]")
    try:
        return json.loads(text[start:end + 1])
    except json.JSONDecodeError as e:
        raise SystemExit(f"validate-catalog: js/characters.js did not parse as JSON: {e}")


def check_characters(items, errors, warnings):
    games = load_games()
    order = {g.get("name"): i for i, g in enumerate(games)}
    kinds = {g.get("name"): g.get("kind") for g in games}
    ids, names, slugs = set(), set(), {}
    families = {}  # id -> (label, the ids its "family" links to)
    highest = 0
    for character in load_characters():
        name = character.get("name")
        label = f"js/characters.js: {name!r}"
        for field in character:
            if field not in CHARACTER_FIELDS:
                warnings.append(f"{label}: unknown field \"{field}\"")
        cid = character.get("id")
        if not isinstance(cid, int) or isinstance(cid, bool) or cid <= 0:
            errors.append(f"{label}: \"id\" should be a positive whole number, got {cid!r}")
        elif cid in ids:
            errors.append(f"{label}: id {cid} is used twice")
        else:
            if cid <= highest:
                warnings.append(f"{label}: id {cid} is lower than an earlier character's {highest}; "
                                "new characters go at the end with the next id")
            highest = max(highest, cid)
            ids.add(cid)
        if not is_text(name):
            errors.append(f"js/characters.js: character {cid!r} has no name")
        else:
            if name in names:
                errors.append(f"{label}: listed twice")
            names.add(name)
            slug = url_slug(name)
            if slug in slugs and slugs[slug] != name:
                errors.append(f"{label}: URL slug \"{slug}\" is also {slugs[slug]!r}'s")
            slugs.setdefault(slug, name)
        aka = character.get("aka")
        if aka is not None and (not isinstance(aka, list) or not aka or not all(is_text(a) for a in aka)):
            errors.append(f"{label}: \"aka\" should be a non-empty list of names")
        if character.get("group") not in CHARACTER_GROUPS:
            errors.append(f"{label}: \"group\" should be one of {', '.join(sorted(CHARACTER_GROUPS))}, "
                          f"got {character.get('group')!r}")
        if not isinstance(character.get("historical"), bool):
            errors.append(f"{label}: \"historical\" should be true or false")
        if "born" in character and not is_text(character["born"]):
            errors.append(f"{label}: \"born\" should be text like \"1459\" or \"c. 1680\"")
        year = character.get("year")
        if not isinstance(year, int) or isinstance(year, bool):
            errors.append(f"{label}: \"year\" should be a whole number, got {year!r}")
        appears = character.get("games")
        if not isinstance(appears, list):
            errors.append(f"{label}: \"games\" should be a list")
        else:
            for game in appears:
                if game not in order:
                    errors.append(f"{label}: game {game!r} is not in js/games.js")
                elif kinds[game] not in LORE_KINDS:
                    errors.append(f"{label}: {game!r} is a {kinds[game]} game; only main, spin-off "
                                  "and handheld games are listed")
            if not appears and not is_text(character.get("stories")):
                errors.append(f"{label}: a character in no game needs \"stories\" (where they come from)")
            known = [g for g in appears if g in order]
            if len(set(known)) != len(known):
                errors.append(f"{label}: a game is listed twice")
            elif known != sorted(known, key=order.get):
                warnings.append(f"{label}: list the games in release order (the order of js/games.js)")
        if "stories" in character and not is_text(character["stories"]):
            errors.append(f"{label}: \"stories\" should be text like \"Comics: Assassins, Uprising\"")
        if "family" in character:
            family = character["family"]
            if not isinstance(family, list) or not family or not all(
                    isinstance(f, dict) and set(f) == {"id", "relation"} and isinstance(f["id"], int)
                    and not isinstance(f["id"], bool) and isinstance(f["relation"], str) for f in family):
                errors.append(f"{label}: \"family\" should be a non-empty list of {{\"id\", \"relation\"}}")
            else:
                for f in family:
                    if f["relation"] not in FAMILY_RELATIONS:
                        errors.append(f"{label}: family relation {f['relation']!r} isn't one of FAMILY_RELATIONS")
                relatives = [f["id"] for f in family]
                if len(set(relatives)) != len(relatives):
                    errors.append(f"{label}: a relative is listed twice in \"family\"")
                if cid in relatives:
                    errors.append(f"{label}: lists themselves in \"family\"")
                families[cid] = (label, set(relatives))
        if "image" in character:
            image = character["image"]
            expected = f"images/characters/{url_slug(name)}.webp" if is_text(name) else None
            if not isinstance(image, str) or not image.startswith("images/characters/") or not image.endswith(".webp"):
                errors.append(f"{label}: \"image\" should be a WebP portrait in images/characters/, got {image!r}")
            elif not (ROOT / image).is_file():
                errors.append(f"{label}: image file not found: {image}")
            elif expected and image != expected:
                warnings.append(f"{label}: portrait should be named after the character's slug: {expected}")
        description = character.get("description")
        if not is_text(description):
            errors.append(f"{label}: missing \"description\"")
        elif len(description) > DESCRIPTION_MAX:
            warnings.append(f"{label}: description is {len(description)} characters; keep it to {DESCRIPTION_MAX}")
        if "aside" in character:
            aside = character["aside"]
            if not is_text(aside):
                errors.append(f"{label}: \"aside\" should be text")
            elif "[" in ASIDE_LINK.sub("", aside) or "]" in ASIDE_LINK.sub("", aside):
                errors.append(f"{label}: a link in \"aside\" should read [words](https://address)")

    # Every family link exists and is returned on the relative's own entry
    for cid, (label, relatives) in families.items():
        for rid in sorted(relatives, key=str):
            if rid not in ids:
                errors.append(f"{label}: \"family\" names id {rid!r}, which isn't in js/characters.js")
            elif cid not in families.get(rid, (None, set()))[1]:
                errors.append(f"{label}: lists id {rid} in \"family\", but that character doesn't list them back")

    for item in items:
        if "characters" not in item:
            continue
        label = f'item {item.get("id")} ("{item.get("name", "?")}")'
        refs = item["characters"]
        if not isinstance(refs, list) or not refs or not all(isinstance(r, int) and not isinstance(r, bool) for r in refs):
            errors.append(f"{label}: \"characters\" should be a non-empty list of character ids")
            continue
        if len(set(refs)) != len(refs):
            errors.append(f"{label}: a character is listed twice in \"characters\"")
        for ref in refs:
            if ref not in ids:
                errors.append(f"{label}: \"characters\" names id {ref}, which isn't in js/characters.js")


def check_collects(items, errors):
    """"collects" lists the items a collected edition reprints, so marking it
    read can mark them read too. Collections and their parts must be
    readable, exist, and not nest (a part is never a collection itself)."""
    by_id = {item.get("id"): item for item in items}
    readable = load_readable_types()
    for item in items:
        if "collects" not in item:
            continue
        label = f"item {item.get('id')} \"{item.get('name')}\""
        parts = item["collects"]
        if not isinstance(parts, list) or not parts or not all(isinstance(p, int) and not isinstance(p, bool) for p in parts):
            errors.append(f"{label}: \"collects\" should be a non-empty list of item ids")
            continue
        if item.get("type") not in readable:
            errors.append(f"{label}: only readable types can collect others, got \"{item.get('type')}\"")
        if len(set(parts)) != len(parts):
            errors.append(f"{label}: \"collects\" lists an id twice")
        for pid in parts:
            part = by_id.get(pid)
            if pid == item.get("id"):
                errors.append(f"{label}: collects itself")
            elif part is None:
                errors.append(f"{label}: collects {pid}, which does not exist")
            elif part.get("type") not in readable:
                errors.append(f"{label}: collects {pid} \"{part.get('name')}\", which is not a readable type")
            elif "collects" in part:
                errors.append(f"{label}: collects {pid} \"{part.get('name')}\", which is itself a collection")


def check_slug_aliases(items, errors, warnings):
    by_id = {item.get("id"): item for item in items}
    current = {share_pages.slugify(item["name"]) for item in items if isinstance(item.get("name"), str)}
    for old_slug, item_id in share_pages.load_slug_aliases().items():
        label = f'js/slug-aliases.js "{old_slug}"'
        if old_slug != share_pages.slugify(old_slug):
            errors.append(f"{label}: not a slug (lowercase letters, digits and dashes)")
        if old_slug in current:
            errors.append(f"{label}: is the slug of a current item; remove it")
        if item_id not in by_id:
            errors.append(f"{label}: id {item_id} matches no item")
        elif not (SHARE_DIR / f"{old_slug}.html").is_file():
            warnings.append(f"{label}: no share page; run python3 tools/build-share-pages.py")


def series_key(name):
    return re.sub(r"[^a-z0-9]+", "", name.lower())


def maker_key(name):
    """A maker's name without capitals, accents, spaces or punctuation, so
    "Pure Arts" and "PureArts" count as one maker."""
    plain = "".join(c for c in unicodedata.normalize("NFKD", name) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "", plain.casefold())


def maker_key_words(name):
    """A name as its words, each without capitals, accents or punctuation."""
    return [word for word in (maker_key(part) for part in name.split()) if word]


def check_makers(items, makers, errors, warnings):
    """An item's maker must be on the list in tools/makers.txt, spelled as
    it is there, and the list must name each maker once."""
    listed = {}
    for name in makers:
        key = maker_key(name)
        if key not in listed:
            listed[key] = name
        elif listed[key] == name:
            errors.append(f'tools/makers.txt: "{name}" is listed twice')
        else:
            errors.append(f'tools/makers.txt: "{listed[key]}" and "{name}" are two spellings of one maker')
    for before, after in zip(makers, makers[1:]):
        if maker_key(after) < maker_key(before):
            warnings.append(f'tools/makers.txt: "{after}" is out of A-Z order (it comes after "{before}")')
            break

    used = set()
    for pos, item in enumerate(items, 1):
        maker = item.get("maker")
        if not isinstance(maker, str) or not maker.strip():
            continue  # the fields check has reported it
        if maker in makers:
            used.add(maker)
            continue
        close = listed.get(maker_key(maker))
        if not close:
            near = difflib.get_close_matches(maker, makers, n=1, cutoff=0.8)
            close = near[0] if near else None
        errors.append(f'entry {pos} ("{item.get("name", "?")}"): maker "{maker}" is not in tools/makers.txt'
                      + (f'; did you mean "{close}"?' if close else "; add it there first, or fix the spelling"))
    for name in makers:
        if name not in used:
            warnings.append(f'tools/makers.txt: no item has the maker "{name}"')

    # A type says what the item is, never who made it. Until Dec 2026 about
    # 240 items had a brand as their type (PureArts, Funko Pop, McFarlane);
    # this keeps one from coming back. A type and a listed maker clash when
    # one's words begin the other's ("Funko Pop" and "Funko", "McFarlane" and
    # "McFarlane Toys"). A product line that isn't a maker's name (Nendoroid,
    # TUBBZ) gets past this: it is a brand all the same.
    maker_words = [(name, maker_key_words(name)) for name in makers]
    reported = set()
    for pos, item in enumerate(items, 1):
        kind = item.get("type")
        if not isinstance(kind, str) or kind in reported:
            continue
        words = maker_key_words(kind)
        for name, other in maker_words:
            shorter = min(len(words), len(other))
            if shorter and words[:shorter] == other[:shorter]:
                reported.add(kind)
                errors.append(f'entry {pos} ("{item.get("name", "?")}"): type "{kind}" is the maker "{name}"; '
                              'the type says what the item is (Statue, Vinyl Figure), the maker goes in "maker"')
                break


def check_worker_ceiling(highest_id, errors, warnings):
    match = re.search(r"^const CATALOG_MAX_ID = (\d+);", WORKER_JS.read_text(encoding="utf-8"), re.M)
    if not match:
        errors.append("worker/acdb-worker.js: CATALOG_MAX_ID not found")
        return
    ceiling = int(match.group(1))
    advice = (f"raise CATALOG_MAX_ID ({ceiling}) in worker/acdb-worker.js, change WORKER_VERSION, "
              "and deploy the Worker (worker/README.md)")
    if highest_id > ceiling:
        errors.append(f"item id {highest_id} is above the Worker's CATALOG_MAX_ID, so the leaderboard "
                      f"won't count it: {advice}")
    elif highest_id > ceiling - CEILING_WARN_MARGIN:
        warnings.append(f"item ids are close to the Worker's ceiling: {advice}")


def check_game_id_ceiling(highest_id, errors, warnings):
    """The Worker stores played progress only for game ids up to MAX_GAME_ID."""
    match = re.search(r"^const MAX_GAME_ID = (\d+);", WORKER_JS.read_text(encoding="utf-8"), re.M)
    if not match:
        errors.append("worker/acdb-worker.js: MAX_GAME_ID not found")
        return
    ceiling = int(match.group(1))
    advice = (f"raise MAX_GAME_ID ({ceiling}) in worker/acdb-worker.js, change WORKER_VERSION, "
              "and deploy the Worker (worker/README.md)")
    if highest_id > ceiling:
        errors.append(f"game id {highest_id} is above the Worker's MAX_GAME_ID, so its played "
                      f"progress can't sync: {advice}")
    elif highest_id > ceiling - CEILING_WARN_MARGIN:
        warnings.append(f"game ids are close to the Worker's ceiling: {advice}")


def check_item_count_claims(items, warnings):
    """The homepage's descriptions round the item count down ("680+"); a
    warning, never an error, so it can't block adding an item."""
    text = INDEX_HTML.read_text(encoding="utf-8")
    tags = re.findall(r'<meta (?:name|property)="(?:description|og:description|twitter:description)" content="([^"]*)"', text)
    for claimed in sorted({int(n) for tag in tags for n in re.findall(r"(\d+)\+ official", tag)}):
        if len(items) - claimed >= COUNT_CLAIM_MARGIN:
            warnings.append(f"index.html says {claimed}+ items; the catalog has {len(items)}: "
                            "update the three descriptions and the README")


def check_script_preloads(warnings):
    """Every script tag in index.html has a preload line in the head, and the
    other way round. Without its line a script downloads only after the one
    before it; a line with no script downloads a file nothing runs."""
    text = INDEX_HTML.read_text(encoding="utf-8")
    scripts = re.findall(r'<script src="(js/[^"]+)"', text)
    preloads = re.findall(r'<link rel="preload" as="script" href="([^"]+)"', text)
    for src in scripts:
        if src not in preloads:
            warnings.append(f'index.html: {src} has no <link rel="preload" as="script"> line in the head, '
                            "so it downloads late")
    for href in preloads:
        if href not in scripts:
            warnings.append(f"index.html: the preload line for {href} has no script tag")


def check_emblem_copies(warnings):
    """The brand mark is drawn once, in images/emblem.svg, and every page
    draws from that file. The December tab icon can't, so
    images/emblem-festive.svg repeats the path; the two must stay alike."""
    paths = []
    for name in ("emblem.svg", "emblem-festive.svg"):
        file = ROOT / "images" / name
        if not file.exists():
            warnings.append(f"images/{name} is missing: the logo or the tab icon won't show")
            return
        found = re.search(r'<path\b[^>]*\bd="([^"]+)"', file.read_text(encoding="utf-8"))
        paths.append(found.group(1) if found else None)
    if None in paths or paths[0] != paths[1]:
        warnings.append("images/emblem-festive.svg: its brand mark differs from the one in images/emblem.svg; "
                        "copy that path's d into it")


def check_thumbs(images, errors, warnings):
    advice = "run python3 tools/build-thumbs.py"
    manifest = thumbs.load_manifest()
    if manifest.get("settings") != thumbs.SETTINGS:
        errors.append(f"card thumbnails are missing or were made with other settings: {advice}")
        return
    entries = manifest["images"]
    cards = {paths[0] for paths in images.values() if paths}
    stale = []
    for rel in sorted(cards):
        if not (ROOT / rel).is_file():
            continue  # reported with the item
        entry = entries.get(rel)
        if (not entry or entry["source"] != thumbs.fingerprint(rel)
                or (entry["thumb"] and not (ROOT / thumbs.thumb_path(rel)).is_file())):
            stale.append(rel)
    if stale:
        shown = ", ".join(stale[:3]) + (f" and {len(stale) - 3} more" if len(stale) > 3 else "")
        errors.append(f"{len(stale)} card image(s) new, replaced or missing their small copy ({shown}): {advice}")
    with_thumb = {rel for rel, entry in entries.items() if entry["thumb"]}
    if thumbs.read_thumbs_js() != with_thumb:
        errors.append(f"js/thumbs.js doesn't match images/thumbs/manifest.json: {advice}")
    leftovers = sorted(set(entries) - cards)
    wanted = {thumbs.thumb_path(rel) for rel in with_thumb}
    strays = sorted(p.relative_to(ROOT).as_posix() for p in thumbs.THUMBS_DIR.rglob("*.webp")
                    if p.relative_to(ROOT).as_posix() not in wanted)
    if leftovers or strays:
        warnings.append(f"images/thumbs/ has copies or entries no card uses ({', '.join((leftovers + strays)[:3])}): {advice}")


def webp_size(path):
    """(width, height) read from a WebP file's header, or None."""
    with open(path, "rb") as f:
        head = f.read(30)
    if len(head) < 30 or head[:4] != b"RIFF" or head[8:12] != b"WEBP":
        return None
    chunk = head[12:16]
    if chunk == b"VP8 ":   # lossy
        return int.from_bytes(head[26:28], "little") & 0x3FFF, int.from_bytes(head[28:30], "little") & 0x3FFF
    if chunk == b"VP8L":   # lossless
        bits = int.from_bytes(head[21:25], "little")
        return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    if chunk == b"VP8X":   # extended (alpha, colour profile, animation)
        return int.from_bytes(head[24:27], "little") + 1, int.from_bytes(head[27:30], "little") + 1
    return None


def check_item_pages(errors):
    """Stale pages would be indexed with old text, so they block a commit."""
    advice = "run python3 tools/build-item-pages.py"
    try:
        missing, stale, strays = item_pages.check()
    except SystemExit:
        # The builder printed why (a slug collision, a category with no plural)
        errors.append(f"tools/build-item-pages.py can't render the pages (see its error above): fix it, then {advice}")
        return
    files = missing + stale + strays
    if files:
        shown = ", ".join(files[:3]) + (f" and {len(files) - 3} more" if len(files) > 3 else "")
        parts = [f"{n} {label}" for n, label in ((len(missing), "missing"), (len(stale), "out of date"),
                                                 (len(strays), "left over")) if n]
        errors.append(f"item or list pages are not current ({', '.join(parts)}: {shown}): {advice}")


def check_new_image_sizes(errors, warnings):
    paths = converter.uncommitted_images()
    if paths is None:
        return  # no git to compare with
    limit_w, limit_h = converter.MAX_WIDTH, converter.MAX_HEIGHT
    for rel in paths:
        if not rel.lower().endswith(".webp"):
            continue
        size = webp_size(ROOT / rel)
        if size is None:
            warnings.append(f"{rel}: can't read its size (not a WebP file?)")
        elif size[0] > limit_w or size[1] > limit_h:
            errors.append(f"{rel} is {size[0]}x{size[1]}; new images are at most {limit_w}x{limit_h}: "
                          "run python3 tools/convert-to-webp.py to shrink it")


def main():
    errors, warnings = [], []
    items = share_pages.load_database()
    games = load_game_names()
    categories = load_categories()
    images = load_image_mappings()
    max_year = datetime.date.today().year + 3

    seen_ids, seen_names, seen_slugs = {}, {}, {}
    highest_id = 0
    series_spellings = {}

    for pos, item in enumerate(items, 1):
        label = f'entry {pos} ("{item.get("name", "?")}")'

        for field, kind in REQUIRED.items():
            if field not in item:
                errors.append(f"{label}: missing \"{field}\"")
            elif not isinstance(item[field], kind) or isinstance(item[field], bool):
                errors.append(f"{label}: \"{field}\" should be {kind.__name__}, got {item[field]!r}")
            elif kind is str and field != "description" and not item[field].strip():
                errors.append(f"{label}: \"{field}\" is empty")
        for field, kind in OPTIONAL.items():
            if field in item and (not isinstance(item[field], kind) or not item[field].strip()):
                errors.append(f"{label}: \"{field}\" should be a non-empty {kind.__name__}")
        for field in item:
            if field not in REQUIRED and field not in OPTIONAL and field not in ("collects", "characters"):
                warnings.append(f"{label}: unknown field \"{field}\"")

        # ids
        iid = item.get("id")
        if isinstance(iid, int) and not isinstance(iid, bool):
            if iid <= 0:
                errors.append(f"{label}: id must be positive, got {iid}")
            elif iid in seen_ids:
                errors.append(f"{label}: id {iid} is already used by \"{seen_ids[iid]}\"")
            else:
                if iid <= highest_id:
                    warnings.append(f"{label}: id {iid} is lower than an earlier entry's id {highest_id}; "
                                    "new entries go at the end with the next id")
                highest_id = max(highest_id, iid)
            seen_ids.setdefault(iid, item.get("name"))

        # names and slugs
        name = item.get("name")
        if isinstance(name, str) and name.strip():
            if name in seen_names:
                errors.append(f"{label}: duplicate name (also entry {seen_names[name]})")
            seen_names.setdefault(name, pos)
            slug = share_pages.slugify(name)
            if slug in seen_slugs and seen_slugs[slug] != name:
                errors.append(f"{label}: URL slug \"{slug}\" collides with \"{seen_slugs[slug]}\"")
            seen_slugs.setdefault(slug, name)

        # known values
        if isinstance(item.get("game"), str) and item["game"] not in games:
            errors.append(f"{label}: game \"{item['game']}\" is not in SHORT_GAME_NAMES (js/app.js)")
        if isinstance(item.get("category"), str) and item["category"] not in categories:
            errors.append(f"{label}: category \"{item['category']}\" is not one of the categories in the missing-item form (.github/ISSUE_TEMPLATE/missing-item.yml)")
        year = item.get("year")
        if isinstance(year, int) and not (FIRST_YEAR <= year <= max_year):
            errors.append(f"{label}: year {year} is outside {FIRST_YEAR}-{max_year}")

        # read links
        read = item.get("read")
        if isinstance(read, str) and not re.match(r"^https?://", read):
            if re.search(r"%[0-9A-Fa-f]{2}", read):
                errors.append(f"{label}: read path looks URL-encoded; store it plain, e.g. \"07. AC Templars/AC Templars 2016 (3)\"")
            if read.startswith("/") or read.endswith("/") or "_jp2" in read:
                errors.append(f"{label}: read path should be the book path without slashes at the ends or \"_jp2\"")
        if "readLang" in item:
            if "read" not in item:
                errors.append(f"{label}: readLang without read")
            if isinstance(item["readLang"], str) and not re.fullmatch(r"[a-z]{2}", item["readLang"]):
                errors.append(f"{label}: readLang should be a two-letter lowercase code like \"fr\"")

        # series spellings
        if isinstance(item.get("series"), str):
            series_spellings.setdefault(series_key(item["series"]), set()).add(item["series"])

        # images
        if isinstance(name, str):
            paths = images.get(name)
            if not paths:
                errors.append(f"{label}: no image mapping in js/images.js")
            else:
                for p in paths:
                    if not (ROOT / p).is_file():
                        errors.append(f"{label}: image file not found: {p}")

        # share page
        if isinstance(name, str) and not (SHARE_DIR / f"{share_pages.slugify(name)}.html").is_file():
            warnings.append(f"{label}: no share page; run python3 tools/build-share-pages.py")

    for key in images:
        if key not in seen_names:
            errors.append(f"js/images.js: mapping for \"{key}\" matches no item name")

    for spellings in series_spellings.values():
        if len(spellings) > 1:
            warnings.append("series spelled more than one way: " + " / ".join(f'"{s}"' for s in sorted(spellings)))

    check_makers(items, apply_makers.load_makers(), errors, warnings)
    check_reading_orders(items, errors, warnings)
    highest_game_id = check_games(errors, warnings)
    check_characters(items, errors, warnings)
    check_collects(items, errors)
    check_slug_aliases(items, errors, warnings)
    check_worker_ceiling(highest_id, errors, warnings)
    check_game_id_ceiling(highest_game_id, errors, warnings)
    check_thumbs(images, errors, warnings)
    check_new_image_sizes(errors, warnings)
    check_item_count_claims(items, warnings)
    check_script_preloads(warnings)
    check_emblem_copies(warnings)
    check_item_pages(errors)

    for w in warnings:
        print(f"warning: {w}")
    for e in errors:
        print(f"ERROR: {e}")
    status = f"{len(items)} items checked: {len(errors)} error(s), {len(warnings)} warning(s)."
    print(("validate-catalog: " + status) if errors or warnings else f"validate-catalog: OK. {status}")
    return 1 if errors else 0


if __name__ == "__main__":
    # Windows sends piped output (Git Bash, the pre-commit hook) as cp1252,
    # which can't print names like "Tantō"
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    sys.exit(main())
