# Contributing

Thanks for your interest. This repository is an experimental Blood edition
of [arabic-franco](https://github.com/el3ssal/arabic-franco); dictionary and
rule changes belong in the original first, then get copied here so both
editions stay identical.

## Ground rules

- Conversion behaviour must match the original edition. Any change needs a
  test case in `main.blood` (and ideally the same case in the original).
- The Blood toolchain is pinned to 0.0.28. Do not bump it in the same change
  as a feature; version bumps are their own change with full re-testing.
- No silent JavaScript fallback in the page. If the engine cannot load, the
  page must say so.

## Before opening a pull request

```bash
blood test
blood check
blood lint
blood build franco_blood.convert_export --emit cdylib \
  --target wasm32-unknown-unknown --opt z -o docs/franco.wasm
node tests/wasm_test.mjs
```

If you edited `data/tables.json`, regenerate the tables first:

```bash
python3 tools/gen_tables.py
```
