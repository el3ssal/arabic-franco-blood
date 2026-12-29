import { readFileSync } from "node:fs";
const wasmPath = process.argv[2] || new URL("../docs/franco.wasm", import.meta.url);
const bytes = readFileSync(wasmPath);
const { instance } = await WebAssembly.instantiate(bytes, {});
const e = instance.exports;
console.log("exports:", Object.keys(e).join(", "));
if (e.__wasm_call_ctors) e.__wasm_call_ctors();
const enc = new TextEncoder(), dec = new TextDecoder();
function convert(text, mode = 0) {
  const input = enc.encode(text);
  const inPtr = e.blood_alloc(input.length || 1, 16) >>> 0;
  new Uint8Array(e.memory.buffer, inPtr, input.length).set(input);
  let cap = Math.max(4096, input.length * 4);
  for (;;) {
    const outPtr = e.blood_alloc(cap, 16) >>> 0;
    const n = e.convert(inPtr, input.length, outPtr, cap, mode);
    if (n >= 0) {
      const out = dec.decode(new Uint8Array(e.memory.buffer, outPtr, n));
      e.blood_free(outPtr, cap);
      e.blood_free(inPtr, input.length || 1);
      return out;
    }
    e.blood_free(outPtr, cap);
    cap = -n;
  }
}
const cases = [
  ["ازيك عامل ايه؟", 0, "ezayak 3amel eh?"],
  ["ezayak 3amel eh?", 0, "إزيك عامل إيه؟"],
  ["أنا عايز أروح بكرة", 1, "ana 3ayez arw7 bokra"],
  ["ana 3ayez arw7 bokra", 2, "أنا عايز أروح بكرة"],
  ["المدرسة كبيرة", 0, "elmdrsa kbyra"],
  ["", 0, ""],
];
let fail = 0;
for (const [input, mode, want] of cases) {
  const got = convert(input, mode);
  const ok = got === want;
  if (!ok) fail++;
  console.log(ok ? "OK " : "FAIL", JSON.stringify(input), "->", JSON.stringify(got));
}
// long input to exercise buffer growth
const long = "ازيك عامل ايه يا صاحبي ".repeat(500);
const longOut = convert(long, 0);
console.log("long:", long.length, "chars ->", longOut.length, "chars, starts:", longOut.slice(0, 30));
// speed: 2000 conversions of a sentence
const t0 = performance.now();
for (let i = 0; i < 2000; i++) convert("أنا عايز أروح بكرة إن شاء الله", 0);
console.log("2000 conversions ms:", (performance.now() - t0).toFixed(1));
process.exit(fail ? 1 : 0);
