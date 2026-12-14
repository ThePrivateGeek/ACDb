#!/usr/bin/env python3
"""Propose a maker for every catalog item that has none.

A helper for filling in the "maker" field in batches. It changes nothing in
the catalog: it reads js/database.js and writes a review sheet for the owner
to read. What is approved is then applied with tools/apply-makers.py.

    python3 tools/propose-makers.py                    a summary only
    python3 tools/propose-makers.py --md sheet.md      the sheet to read
    python3 tools/propose-makers.py --csv sheet.csv    the same, for a spreadsheet
    python3 tools/propose-makers.py --table out.txt    id;maker lines for apply-makers.py
                                                       (add --tiers A,B to pick tiers)

How an item is sorted:

  A  certain    its type is a brand, or its name starts with the maker
  B  probable   its text names exactly one known maker
  C  your call  two makers are named (a translation and its original, a
                collaboration), or the item was sold under Ubisoft's own name
  E  editions   a game edition (collector's edition, special edition,
                steelbook): Ubisoft, by the owner's rule of 14 Dec 2026
  D  look up    nothing in the entry names a maker

The rules behind a proposal are in tools/makers.txt: the brand the item was
sold under, the publisher of the edition the entry describes, never a guess.
"""
from __future__ import annotations

import argparse
import csv
import importlib.util
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

_spec = importlib.util.spec_from_file_location("share_pages", ROOT / "tools" / "build-share-pages.py")
share_pages = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(share_pages)

# The list name of each maker, and the other spellings entries use for it.
# A spelling is matched as whole words, with its capitals as written.
MAKERS = {
    "404 Éditions": ["404 Editions", "404 éditions"],
    "ABYstyle": [],
    "Abrams Books": ["Abrams"],
    "Accutime": ["Accutime Watch Corp"],
    "Aconyte Books": ["Aconyte"],
    "Art4Fans": [],
    "Attakus": [],
    "BIXLER": [],
    "Blend Cota Studios": ["Blend Cota"],
    "Bona Fide Studio": ["MeoWorld"],
    "Bra*Jeux": [],
    "CITIC Press Group": ["CITIC Press"],
    "Coarse": [],
    "Cryptozoic Entertainment": ["Cryptozoic"],
    "DPI Merchandising": [],
    "Damtoys": ["DAMTOYS"],
    "Dark Horse": ["Dark Horse Comics", "Dark Horse Books", "Dark Horse Deluxe"],
    "Daytoner": [],
    "Displate": [],
    "Elbenwald": [],
    "Exquisite Gaming": ["EXG", "Cable Guys"],
    "FiGPiN": [],
    "First 4 Figures": [],
    "Flydigi": [],
    "Funko": [],
    "GB eye": [],
    "GUNNAR": ["GUNNAR Optiks", "Gunnar"],
    "Glénat": ["Glénat Editions", "Glenat"],
    "Good Loot": [],
    "Good Smile Company": ["Good Smile", "Nendoroid"],
    "GravaStar": [],
    "Hachette": ["Hachette Partworks", "Hachette Heroes", "Hachette Collections"],
    "Hot Toys": [],
    "Insight Editions": [],
    "Iron Studios": [],
    "Jazwares": [],
    "Jumbo": ["Jumbo International"],
    "King Ice": [],
    "Kodansha": [],
    "Laced Records": [],
    "Lakeshore Records": [],
    "Landstalker Props": [],
    "Larousse": [],
    "Les Arènes": [],
    "Les Deux Royaumes": [],
    "Lofi Records": [],
    "Loot Crate": [],
    "Makeship": [],
    "Mana Books": [],
    "Mantic Games": [],
    "Massive Publishing": [],
    "McFarlane Toys": ["McFarlane"],
    "Mega Bloks": ["Mega Construx"],
    "Milan Records": [],
    "Mixed Dimensions": [],
    "NECA": ["Neca"],
    "Neamedia Icons": [],
    "Nemesis Now": [],
    "Numskull": ["Numskull Designs", "TUBBZ"],
    "Piggyback": ["Piggyback Interactive"],
    "Prima Games": [],
    "PureArts": ["Pure Arts"],
    "Ravenforge": [],
    "Room One": [],
    "Scholastic": [],
    "Shueisha": [],
    "Square Enix": [],
    "SuperGroupies": [],
    "Titan Books": [],
    "Titan Comics": [],
    "Tokyopop": ["TOKYOPOP"],
    "Trefl": [],
    "Triforce": [],
    "Triton Noir": [],
    "UbiWorkshop": ["Ubi Workshop"],
    "Ubicollectibles": ["UbiCollectibles"],
    "Unimax": [],
    "Unsolved Hunts": [],
    "VIZ Media": [],
    "WISEBLOCK": [],
    "WildStorm": ["Wildstorm"],
    "Winning Moves": [],
    "Wizards of the Coast": [],
    "Wrebbit3D": ["Wrebbit"],
    "Xtreme Play": [],
    "Youtooz": ["YouTooz"],
}

# Types that are a brand: the type itself names the maker.
TYPE_MAKERS = {
    "Attakus": "Attakus", "Coarse": "Coarse", "Damtoys": "Damtoys", "FiGPiN": "FiGPiN",
    "Funko Pop": "Funko", "Hot Toys": "Hot Toys", "Iron Studios": "Iron Studios",
    "Jazwares": "Jazwares", "Loot Crate": "Loot Crate", "Makeship": "Makeship",
    "McFarlane": "McFarlane Toys", "Mega Bloks": "Mega Bloks", "Neca": "NECA",
    "Nemesis Now": "Nemesis Now", "Nendoroid": "Good Smile Company", "PureArts": "PureArts",
    "Square Enix": "Square Enix", "TUBBZ": "Numskull", "Triforce": "Triforce",
    "Ubicollectibles": "Ubicollectibles", "Ubicollectibles Bust": "Ubicollectibles",
    "Unimax": "Unimax", "WISEBLOCK": "WISEBLOCK", "Xtreme Play": "Xtreme Play",
    "YouTooz": "Youtooz",
}

# Game editions take Ubisoft, their publisher (the owner's rule, 14 Dec 2026).
# The text of an edition often names the maker of a statue inside it, so what
# the text says is shown but doesn't decide.
EDITION_CATEGORIES = ("Collector's Edition", "Special Edition", "Steelbook")
EDITION_MAKER = "Ubisoft"

# Words that mean the text is telling who made or published the thing.
CUES = r"(?:[Pp]ublished(?: in \w+)? by|[Ee]dition by|[Mm]ade by|[Mm]anufactured by|[Pp]roduced by|[Cc]rafted by|[Rr]eleased by|[Ff]rom|[Bb]y)"
STRONG_CUES = r"(?:[Pp]ublished(?: in \w+)? by|[Mm]ade(?: in [\w ]+)? by|[Mm]anufactured by|[Pp]roduced by|[Cc]rafted by|[Rr]eleased by)"
# Words before a maker that mean it published the original, not the edition
# the entry describes.
ORIGINAL = r"(?i)(?:originally|first)\s+(?:published|serialized|serialised|released)[^.;]*$|serialized in\s*$"
# "(GameStop Exclusive)" in a name is where it was sold, not who made it.
EXCLUSIVE = r"\([^()]*Exclusive[^()]*\)"

TIER_NAMES = {
    "A": "A. Certain: the type is the brand, or the name starts with it",
    "B": "B. Probable: the text names one maker",
    "C": "C. Your call: two makers named, or sold under Ubisoft's own name",
    "E": "E. Game editions: Ubisoft, by rule",
    "D": "D. Look up: the entry names no maker",
}


def spellings():
    """Every spelling with its list name, longest first, so "Dark Horse
    Comics" is tried before "Dark Horse"."""
    pairs = [(s, name) for name, others in MAKERS.items() for s in [name] + others]
    return sorted(pairs, key=lambda p: -len(p[0]))


SPELLINGS = spellings()


def find(text):
    """The makers a text names: {list name: the words around the first mention}."""
    found, taken = {}, []
    for spelling, name in SPELLINGS:
        for m in re.finditer(r"(?<![\w])" + re.escape(spelling) + r"(?![\w])", text):
            if any(m.start() < e and s < m.end() for s, e in taken):
                continue  # inside a longer spelling already counted
            taken.append((m.start(), m.end()))
            if name not in found:
                found[name] = snippet(text, m.start(), m.end())
    return found


def snippet(text, start, end, pad=38):
    a, b = max(0, start - pad), min(len(text), end + pad)
    return ("…" if a else "") + " ".join(text[a:b].split()) + ("…" if b < len(text) else "")


def unlisted(text):
    """Names after a cue word that the list doesn't know: a hint for a
    look-up, or a maker to add to MAKERS."""
    out = []
    for m in re.finditer(STRONG_CUES + r"\s+((?:[A-Z0-9][\w&'*\-]*\.?\s?){1,4})", text):
        phrase = m.group(1).strip().rstrip(".,")
        if phrase and not find(phrase) and "Ubisoft" not in phrase:
            out.append(phrase)
    return out


def originals(text, named):
    """The makers a text names only as the publisher of the original."""
    out = set()
    for name in named:
        mentions = [m for s, n in SPELLINGS if n == name
                    for m in re.finditer(r"(?<![\w])" + re.escape(s) + r"(?![\w])", text)]
        if mentions and all(re.search(ORIGINAL, text[max(0, m.start() - 60):m.start()]) for m in mentions):
            out.add(name)
    return out


# Items already looked up with nothing to confirm a maker (the record is in
# tools/makers.txt). They are never proposed again from their text or type:
# id 467's type says Ubicollectibles and nothing else does.
LOOKED_UP = {363, 455, 467, 468, 469, 589, 611, 730}


def propose(item):
    """(tier, maker or "", why) for one item."""
    if item["id"] in LOOKED_UP:
        return "D", "", "looked up on 15 Dec 2026: nothing confirms a maker (see tools/makers.txt)"
    name, kind = re.sub(EXCLUSIVE, "", item["name"]), item["type"]
    text = item["description"] + " " + item["contents"]
    in_name, in_text = find(name), find(text)

    if item["category"] in EDITION_CATEGORIES:
        if "Movie" in item["game"] or "Movie" in name or "Film" in item["game"]:
            return "D", "", "a film disc, not a game edition: its publisher needs looking up"
        why = "game edition"
        named = {**in_text, **in_name}
        if named:
            why += "; the text also names " + ", ".join(sorted(named)) + " (" + next(iter(named.values())) + ")"
        return "E", EDITION_MAKER, why

    if kind in TYPE_MAKERS:
        maker = TYPE_MAKERS[kind]
        others = sorted(set(in_name) - {maker})
        if others:
            return "C", maker, f'type "{kind}", but the name also has ' + ", ".join(others)
        return "A", maker, f'type "{kind}"'

    starts = [(s, n) for s, n in SPELLINGS if name.startswith(s)]
    if starts:
        spelling, maker = starts[0]
        others = sorted(set(in_name) - {maker})
        if others:
            return "C", maker, f'name starts with "{spelling}", but the name also has ' + ", ".join(others)
        return "A", maker, f'name starts with "{spelling}"'

    named = {**in_text, **in_name}
    if len(named) == 1:
        maker, words = next(iter(named.items()))
        return "B", maker, words
    if len(named) > 1:
        first = originals(text, named)
        rest = [n for n in named if n not in first]
        if first and len(rest) == 1:
            return "C", rest[0], ("translation: the publisher of this edition; the original was "
                                  + ", ".join(sorted(first)) + " (" + named[rest[0]] + ")")
        cued = [n for n in named if re.search(CUES + r"\s+(?:the\s+)?" + "(?:" + "|".join(
            re.escape(s) for s, nm in SPELLINGS if nm == n) + ")", name + " " + text)]
        if len(cued) == 1:
            others = ", ".join(sorted(n for n in named if n != cued[0]))
            return "C", cued[0], f"the text gives it as the publisher ({named[cued[0]]}); it also names {others}"
        return "C", "", "names " + "; ".join(f"{n} ({w})" for n, w in sorted(named.items()))

    hints = unlisted(text)
    whole = item["name"] + " " + text
    if item["name"].startswith("Ubisoft"):
        why = "sold or given out under Ubisoft's own name"
        if hints:
            why += "; made by " + ", ".join(dict.fromkeys(hints))
        return "C", "Ubisoft", why
    if hints:
        return "D", "", "names a maker that isn't on the list: " + ", ".join(dict.fromkeys(hints))
    if "Ubisoft" in whole:
        m = re.search(r"Ubisoft", whole)
        return "D", "", "only Ubisoft is named (" + snippet(whole, m.start(), m.end()) + ")"
    return "D", "", ""


def by_series(items, proposals):
    """A second look at the items nothing was found for: when at least two
    other items of the same series and category have a maker and they all
    agree, propose it. One translated volume among them is enough to leave
    the item alone, and a novel never takes its comics' publisher."""
    makers = defaultdict(lambda: defaultdict(list))
    for item in items:
        tier, maker, _ = proposals[item["id"]]
        if item.get("series") and maker and tier != "D":
            makers[item["series"], item["category"]][maker].append(item["id"])
    for item in items:
        tier, maker, why = proposals[item["id"]]
        found = makers.get((item.get("series"), item["category"]), {})
        if tier == "D" and not why and len(found) == 1:
            (maker, ids), = found.items()
            if len(ids) >= 2:
                proposals[item["id"]] = ("B", maker, f'the entry names no publisher; the {len(ids)} other items '
                                         f'of its series, "{item["series"]}", are all {maker}')


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--md", help="write the review sheet as Markdown")
    ap.add_argument("--csv", help="write the review sheet as CSV (semicolons, for a spreadsheet)")
    ap.add_argument("--table", help="write id;maker lines for tools/apply-makers.py")
    ap.add_argument("--tiers", default="A,B,C,D,E", help="the tiers to write, e.g. A,B (default: all)")
    args = ap.parse_args()
    tiers = {t.strip().upper() for t in args.tiers.split(",")}

    items = share_pages.load_database()
    rows, have = [], 0
    todo = [item for item in items if not item.get("maker")]
    proposals = {item["id"]: propose(item) for item in todo}
    by_series(todo, proposals)
    for item in items:
        if item.get("maker"):
            have += 1
            continue
        tier, maker, why = proposals[item["id"]]
        if tier in tiers:
            rows.append({"id": item["id"], "name": item["name"], "category": item["category"],
                         "type": item["type"], "tier": tier, "maker": maker, "why": why})

    order = "ABCED"
    rows.sort(key=lambda r: (order.index(r["tier"]), r["maker"].lower(), r["category"], r["id"]))

    print(f"{len(items)} items; {have} already have a maker; {len(rows)} in this sheet")
    for tier in order:
        part = [r for r in rows if r["tier"] == tier]
        if part:
            print(f"  {tier}: {len(part):>3}   " + TIER_NAMES[tier][3:])
    counts = Counter(r["maker"] for r in rows if r["maker"])
    print(f"{len(counts)} makers proposed: " + ", ".join(f"{m} {n}" for m, n in counts.most_common()))

    if args.csv:
        with open(args.csv, "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f, delimiter=";")
            w.writerow(["tier", "maker", "id", "name", "category", "type", "why"])
            for r in rows:
                w.writerow([r["tier"], r["maker"], r["id"], r["name"], r["category"], r["type"], r["why"]])
        print("wrote", args.csv)

    if args.table:
        with open(args.table, "w", encoding="utf-8", newline="\n") as f:
            for r in sorted((r for r in rows if r["maker"]), key=lambda r: r["id"]):
                f.write(f'{r["id"]};{r["maker"]}\n')
        print("wrote", args.table)

    if args.md:
        out = ["# Makers: review sheet", "",
               f"{len(items)} items, {have} with a maker already, {len(rows)} listed here. "
               "Nothing in the catalog has changed.", ""]
        for tier in order:
            part = [r for r in rows if r["tier"] == tier]
            if not part:
                continue
            out += [f"## {TIER_NAMES[tier]} ({len(part)})", ""]
            groups = defaultdict(list)
            for r in part:
                groups[r["maker"] or "(no proposal)"].append(r)
            for maker, group in groups.items():
                out += [f"### {maker} ({len(group)})", ""]
                show_why = tier not in ("A",)
                out += ["| id | item | category | why |" if show_why else "| id | item | category | type |",
                        "|---|---|---|---|"]
                for r in group:
                    last = r["why"] if show_why else r["type"]
                    cells = [str(r["id"]), r["name"], r["category"], last]
                    out.append("| " + " | ".join(c.replace("|", "/") for c in cells) + " |")
                out.append("")
        Path(args.md).write_text("\n".join(out), encoding="utf-8", newline="\n")
        print("wrote", args.md)


if __name__ == "__main__":
    sys.exit(main())
