// Çalıştırma: node tests/zaman.test.mjs  (gece yarısını aşan vakalarda zaman çizelgesi sırası)
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
const yukle = (ad) => JSON.parse(readFileSync(new URL(`../data/${ad}`, import.meta.url)));
const m = JSON.parse(readFileSync(new URL("../data/cases.json", import.meta.url)));
let gece = 0;
for (const ad of m.cases) {
  const c = yukle(ad); const g = new Game(c);
  for (const d of c.dialogues) { try { g.ask(d.id); } catch { /* önkoşullu soru: sonra */ } }
  for (const d of c.dialogues) { try { g.ask(d.id); } catch { /* yoksay */ } }
  const t = g.timeline().map((x) => x.t);
  const hepsi = c.evidence.map((e) => e.timestamp);
  if (hepsi.some((x) => x >= "18:00") && hepsi.some((x) => x < "12:00")) {
    gece++;
    const ilkAksam = t.findIndex((x) => x >= "18:00"); const ilkSabah = t.findIndex((x) => x < "12:00");
    assert.ok(ilkAksam !== -1 && ilkAksam < ilkSabah, `${ad}: akşam olayları sabahtan önce gelmeli: ${t.join(",")}`);
  } else assert.deepEqual(t, [...t].sort(), `${ad}: sıralı olmalı`);
}
assert.ok(gece >= 1, "gece yarısını aşan en az bir vaka bekleniyordu");
console.log(`✓ zaman çizelgesi sırası (${m.cases.length} vaka, ${gece} gece vakası)`);
