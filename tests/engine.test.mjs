// Çalıştırma: node tests/engine.test.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { Game, validateCase } from "../js/engine.js";
import { uydurmaVarMi } from "../js/ai.js";

const c = JSON.parse(readFileSync(new URL("../data/case1.json", import.meta.url)));
let n = 0; const ok = (ad, f) => { f(); n++; console.log("✓", ad); };

ok("vaka şartnameyi karşılar (4 şüpheli, ≥8 delil, ≥3 soru, ≥3 çıkarım)", () => {
  const v = validateCase(c);
  assert.deepEqual(v.errors, []); assert.deepEqual(v.warnings, []);
  assert.ok(c.suspects.length >= 4); assert.ok(c.evidence.filter((e) => !e.locked).length >= 8);
});
ok("kilitli deliller başta görünmez, soruyla açılır", () => {
  const g = new Game(c); assert.equal(g.visibleEvidence().length, 8);
  const r = g.ask("mert-2"); assert.equal(r.unlocked[0].id, "E10"); assert.equal(g.visibleEvidence().length, 9);
});
ok("doğru bağ kurulur, yinelenen bağ yinelendi der, ilgisiz bağ reddedilir", () => {
  const g = new Game(c);
  assert.equal(g.link("E3", "E5").status, "bulundu");
  assert.equal(g.link("E5", "E3").status, "yinelendi"); // sıra önemsiz
  assert.equal(g.link("E9", "E5").status, "yok");
  assert.equal(g.link("E5", "E5").status, "ayni");
});
ok("kilitli delil bağlanamaz", () => { assert.equal(new Game(c).link("E10", "E5").status, "kilitli"); });
ok("tam kanıtla doğru çözüm: 90+ puan", () => {
  const g = new Game(c);
  ["mert-2", "kaan-3", "mert-3", "selin-2"].forEach((i) => g.ask(i));
  [["E3", "E5"], ["E5", "E6"], ["E2", "E3"], ["E4", "E10"], ["E2", "E11"]].forEach(([a, b]) => assert.equal(g.link(a, b).status, "bulundu"));
  const r = g.submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E2", "E3", "E5", "E6", "E10", "E11"], confidence: "yüksek" });
  assert.equal(r.karar, "Kanıtla çözüldü"); assert.ok(r.puan >= 90, "puan " + r.puan);
});
ok("delilsiz rastgele doğru tahmin tam puan alamaz (tavan 40)", () => {
  const r = new Game(c).submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: [], confidence: "yüksek" });
  assert.ok(r.puan <= 40); assert.equal(r.karar, "Doğru tahmin, kanıt yetersiz"); assert.match(r.guvenNotu, /Aşırı güven/);
});
ok("yanlış şüpheli: gerekçeli geri bildirim verilir", () => {
  const r = new Game(c).submit({ suspectId: "mert", causeId: "kotu-niyet", evidenceIds: ["E4"], confidence: "orta" });
  assert.equal(r.karar, "Yanlış sonuç"); assert.match(r.mesajlar.join(" "), /KAPATMAYA/);
});
ok("ilgisiz (tuzak) delil sunmak puan düşürür", () => {
  const a = new Game(c).submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E2", "E3", "E5", "E6"], confidence: "orta" });
  const b = new Game(c).submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E2", "E3", "E5", "E6", "E9", "E12"], confidence: "orta" });
  assert.equal(a.puan - b.puan, 10);
});
ok("zaman çizelgesi saate göre sıralı", () => {
  const g = new Game(c); const t = g.timeline().map((x) => x.t);
  assert.deepEqual(t, [...t].sort());
});
ok("kayıt geri yüklenir (ilerleme korunur)", () => {
  const g = new Game(c); g.ask("mert-2"); g.link("E3", "E5");
  const g2 = new Game(c, JSON.parse(JSON.stringify(g.state)));
  assert.equal(g2.visibleEvidence().length, 9); assert.equal(g2.deductions().length, 1);
});
ok("bozuk vaka dosyası açıkça reddedilir", () => {
  assert.equal(validateCase({}).ok, false);
  const kotu = JSON.parse(JSON.stringify(c)); kotu.dialogues[0].unlocks = ["E99"];
  assert.match(validateCase(kotu).errors.join(), /E99/);
  const kilit = JSON.parse(JSON.stringify(c)); kilit.dialogues.forEach((d) => (d.unlocks = []));
  assert.match(validateCase(kilit).errors.join(), /çözülemez|erişilemez/);
});
ok("yapay zekâ koruması: vakada olmayan saat/sayı yakalanır", () => {
  assert.equal(uydurmaVarMi("Saat 08:41'de girdim.", ["08:41'de sunucuya girdim"]), null);
  assert.equal(uydurmaVarMi("Saat 03:17'de girdim.", ["08:41'de sunucuya girdim"]), "03:17");
});
console.log(`\n${n} sınama geçti.`);
