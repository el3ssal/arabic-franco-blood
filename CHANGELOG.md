# Changelog

## Unreleased

- Bump the pinned Blood toolchain from 0.0.26 to 0.0.28 (skipping 0.0.27)
  and rebuild the WebAssembly engine. No conversion behaviour change: the
  full test suite, check, lint, Wasm bridge test, and native CLI smoke test
  pass unchanged. Engine size 93,592 -> 89,830 bytes (gzip 34,028 ->
  33,585).

## 0.1.0 — 2026-12-29

- First release of the Blood edition, ported during Blood's first public
  week (Blood 0.0.26).
- Conversion engine in Blood compiled to WebAssembly; dictionaries and
  rules identical to the original JavaScript edition, verified against its
  test cases.
- Arabic/English interface, light/dark themes, offline PWA.
