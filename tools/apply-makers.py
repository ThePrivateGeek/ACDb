#!/usr/bin/env python3
"""Write makers into js/database.js from a table of id;maker lines.

    python3 tools/apply-makers.py table.txt
    python3 tools/apply-makers.py table.txt --replace     also change a maker an item already has
    python3 tools/apply-makers.py table.txt --dry-run     say what would change, write nothing

The table has one item per line, its id and its maker with a semicolon
between them. Empty lines and lines starting with # are skipped:

    64;PureArts
    121;Titan Books

Each maker must be in tools/makers.txt (add a new one there first). The
maker goes on a line of its own straight before the entry's "type" line, so
a batch shows in git as one added line per item and nothing else. Nothing
is written unless the whole table is good, and running it twice changes
nothing the second time.

tools/propose-makers.py writes such a table (--table) from what it finds
in the entries. Afterwards run python3 tools/validate-catalog.py, and once
item pages show the maker, python3 tools/build-item-pages.py.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATABASE_JS = ROOT / "js" / "database.js"
MAKERS_TXT = ROOT / "tools" / "makers.txt"

RE_ID = re.compile(r'^    "id": (\d+),\s*$')
RE_TYPE = re.compile(r'^    "type": ')
RE_MAKER = re.compile(r'^    "maker": (".*"),\s*$')


def load_makers(path=MAKERS_TXT):
    """The names in tools/makers.txt, in file order, without comments."""
    names = []
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            names.append(line)
    return names


def read_table(path):
    """{id: maker} from a table file; a list of what is wrong with it."""
    table, problems = {}, []
    for number, line in enumerate(Path(path).read_text(encoding="utf-8-sig").splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        left, sep, maker = line.partition(";")
        maker = maker.strip()
        if not sep or not left.strip().isdigit() or not maker:
            problems.append(f'line {number}: expected "id;maker", got "{line}"')
            continue
        item_id = int(left)
        if table.get(item_id, maker) != maker:
            problems.append(f'line {number}: id {item_id} is listed twice, as "{table[item_id]}" and "{maker}"')
        table[item_id] = maker
    return table, problems


def apply(text, table, makers, replace=False):
    """The new text of database.js, how many entries changed, and what is
    wrong (when anything is, the text comes back unchanged)."""
    newline = "\r\n" if "\r\n" in text else "\n"
    lines = text.split(newline)

    # Where each entry's "type" line and "maker" line (if any) are.
    entries, current = {}, None
    for index, line in enumerate(lines):
        m = RE_ID.match(line)
        if m:
            current = int(m.group(1))
            entries[current] = {"type": None, "maker": None}
        elif current is not None and RE_TYPE.match(line):
            entries[current]["type"] = index
        elif current is not None and RE_MAKER.match(line):
            entries[current]["maker"] = index

    problems = [f'"{maker}" (id {item_id}) is not in tools/makers.txt'
                for item_id, maker in table.items() if maker not in makers]
    edits = []  # (line index, "insert" or "replace", the line)
    for item_id, maker in sorted(table.items()):
        entry = entries.get(item_id)
        if entry is None:
            problems.append(f"id {item_id}: no such item")
            continue
        if entry["type"] is None:
            problems.append(f'id {item_id}: found no "type" line to put the maker before')
            continue
        new_line = f'    "maker": {json.dumps(maker, ensure_ascii=False)},'
        if entry["maker"] is None:
            edits.append((entry["type"], "insert", new_line))
            continue
        has = json.loads(RE_MAKER.match(lines[entry["maker"]]).group(1))
        if has == maker:
            continue
        if not replace:
            problems.append(f'id {item_id}: already has the maker "{has}", not "{maker}" (use --replace to change it)')
            continue
        edits.append((entry["maker"], "replace", new_line))

    if problems:
        return text, 0, problems
    for index, kind, new_line in sorted(edits, reverse=True):  # from the end, so indexes stay true
        if kind == "insert":
            lines.insert(index, new_line)
        else:
            lines[index] = new_line
    return newline.join(lines), len(edits), []


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("table", help="a file of id;maker lines")
    ap.add_argument("--replace", action="store_true", help="change a maker an item already has")
    ap.add_argument("--dry-run", action="store_true", help="write nothing")
    args = ap.parse_args()

    table, problems = read_table(args.table)
    if not problems:
        with open(DATABASE_JS, encoding="utf-8", newline="") as f:
            text = f.read()
        new_text, changed, problems = apply(text, table, set(load_makers()), args.replace)
    if problems:
        print(f"Nothing written: {len(problems)} problem(s) in {args.table}", file=sys.stderr)
        for p in problems:
            print("  " + p, file=sys.stderr)
        return 1

    same = len(table) - changed
    if changed and not args.dry_run:
        with open(DATABASE_JS, "w", encoding="utf-8", newline="") as f:
            f.write(new_text)
    verb = "would change" if args.dry_run else "changed"
    print(f"{verb} {changed} of {len(table)} items" + (f"; {same} already had that maker" if same else ""))
    if changed and not args.dry_run:
        print("next: python3 tools/validate-catalog.py")
    return 0


if __name__ == "__main__":
    sys.exit(main())
