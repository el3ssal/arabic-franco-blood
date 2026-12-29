#!/usr/bin/env python3
"""Regenerate the dictionary/letter-map section of main.blood.

Source of truth for the tables is data/tables.json, copied from the
original JavaScript edition (el3ssal/arabic-franco) so both editions
convert identically. Run after editing tables.json:

    python3 tools/gen_tables.py
    blood test
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
tables = json.loads((ROOT / "data" / "tables.json").read_text(encoding="utf-8"))
BEGIN = "// BEGIN GENERATED TABLES (tools/gen_tables.py from data/tables.json)"
END = "// END GENERATED TABLES"


def esc(s):
    return s.replace("\\", "\\\\").replace('"', '\\"')


def dict_fn(name, mapping):
    lines = [f"priv fn {name}(w: str) -> str {{", "    match w {"]
    for k, v in mapping.items():
        lines.append(f'        "{esc(k)}" => "{esc(v)}",')
    lines += ['        _ => "",', "    }", "}", ""]
    return lines


def char_map_fn(name, mapping):
    lines = [f"priv fn {name}(c: std.text.Char) -> Option<str> {{", "    match c {"]
    for k, v in mapping.items():
        assert len(k) == 1, (name, k)
        lines.append(f'        {ord(k)} => .Some("{esc(v)}"),  // {k}')
    lines += ["        _ => .None,", "    }", "}", ""]
    return lines


section = []
section += dict_fn("ar_dict", tables["ar_to_franco_dict"])
section += dict_fn("fr_dict", tables["franco_to_ar_dict"])
section += char_map_fn("ar_letter", tables["ar_to_franco_map"])
section += char_map_fn("franco_letter", tables["franco_to_ar_map"])
generated = BEGIN + "\n" + "\n".join(section).rstrip() + "\n" + END + "\n"

main = ROOT / "main.blood"
src = main.read_text(encoding="utf-8")
if BEGIN in src:
    before, rest = src.split(BEGIN, 1)
    _, after = rest.split(END, 1)
    after = after.lstrip("\n")
    new = before + generated + "\n" + after
else:
    # First run: wrap the existing generated functions (ar_dict..franco_letter).
    start = src.index("priv fn ar_dict")
    end = src.index("priv fn is_space")
    new = src[:start] + generated + "\n" + src[end:]
main.write_text(new, encoding="utf-8")
print("regenerated tables section in main.blood")
