# Arabic ↔ Franco — Blood Edition

[العربية](README.ar.md) · [Live demo](https://el3ssal.github.io/arabic-franco-blood/) · [Original JavaScript edition](https://el3ssal.github.io/arabic-franco/)

Convert between Arabic script and Franco (Latin-script Arabic as written in
Egypt) — `ازيك عامل ايه؟` ↔ `ezayak 3amel eh?`

This is an experimental edition of
[arabic-franco](https://github.com/el3ssal/arabic-franco). The dictionaries,
conversion rules, and interface are the same as the original. What changed is
the engine: instead of JavaScript, the conversion core is written in
[Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly, so
it runs entirely in your browser.

Blood's first public release came out on 22 December 2026. This project was
ported during its first week, as a real-world test of a pre-alpha language —
not as a claim that Blood is production-ready. The original JavaScript
edition remains the stable one.

![The converter, light theme](assets/site-light.png)

## What is verified

- The Blood engine passes the original edition's test cases verbatim, in
  both directions, plus a round-trip and a property-based test
  (`blood test`, 5 tests).
- `blood check` and `blood lint` are clean (0 findings).
- The WebAssembly module is 93.6 KB, 33.7 KB after gzip. First page load is
  about 41 KB gzipped in total — heavier than the original single file, and
  that trade-off is stated plainly rather than hidden.
- A sentence conversion takes roughly 17 microseconds in Node, including
  allocation across the JavaScript/WebAssembly boundary
  (2,000 conversions in about 30–35 ms, measured locally).

## Features

- Arabic ↔ Franco with an Egyptian dialect dictionary (82 Arabic and 104
  Franco entries) and pronunciation rules, identical to the original
- Automatic direction detection
- Arabic/English interface, light/dark themes, both remembered
- Paste / clear / copy, character and word counts, letter legend
- Offline PWA after first load; no account, no tracking, text never leaves
  the device
- Shareable links with `?q=` prefilled text

## How it works

`main.blood` is the whole engine: dictionary and letter-map lookup as
`match` expressions, a tokenizer, and the two converters. The tables are
generated from `data/tables.json` (copied from the original edition) by
`tools/gen_tables.py`, so the two editions cannot silently drift apart.

The browser bridge is one exported function:

```blood
@export("convert")
pub fn convert_export(input: [u8], mut output: [u8], mode: u32) -> i32
```

Mode `1` is Arabic → Franco, `2` is Franco → Arabic, `0` auto-detects. It
returns the number of bytes written, or the negative of the exact buffer
size it needs. JavaScript in `docs/index.html` allocates through
`blood_alloc`/`blood_free` and retries with the reported size.

If the engine fails to load, the page says so and links to the original
edition. There is deliberately no silent JavaScript fallback — this edition
exists to run Blood, and pretending otherwise would be dishonest.

## Build it yourself

You need Blood 0.0.28 (the version this port is pinned to; Blood is
pre-alpha and breaks compatibility between releases).

```bash
blood test
blood check
blood lint
blood build franco_blood.convert_export --emit cdylib \
  --target wasm32-unknown-unknown --opt z -o docs/franco.wasm
node tests/wasm_test.mjs
```

The same core also builds as a native CLI:

```bash
blood build franco_blood.main -o franco-blood
./franco-blood "أنا عايز أروح بكرة"
./franco-blood "ana 3ayez aro7 bokra"
```

Then serve `docs/` with any static server and open it in a browser.

## Honest limits

- Blood is pre-alpha: no backward-compatibility promise before 1.0, and its
  ownership checker has known gaps. Pin the toolchain version.
- Conversion quality is exactly the original's — a dictionary plus rules,
  not a language model. Words outside the dictionary are transliterated by
  letter, which is sometimes wrong in the same ways the original is wrong.
- Whitespace handling covers the common cases (space, tab, newline, NBSP);
  exotic Unicode spaces the JavaScript `\s` class matches are not all
  covered yet.

## License

Dual-licensed under MIT OR Apache-2.0, same as the original. See
[LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
