// Çalıştırma: node tests/engine.test.mjs (veya bun tests/engine.test.mjs)
import { existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { Game, normalizeCase, validateCase } from "../js/engine.js";
import { istem, uydurmaVarMi } from "../js/ai.js";
import { mergeFlags, parseUrlOverrides } from "../js/features.js";
import { createStorage } from "../js/storage.js";
import { emptyStats, recordRun, summarizeStats } from "../js/stats.js";
import { reportToClipboardText, reportToJson, reportToMarkdown } from "../js/export.js";
import { formatDuration, t } from "../js/i18n.js";

const c = JSON.parse(readFileSync(new URL("../data/case1.json", import.meta.url)));
const c2 = JSON.parse(readFileSync(new URL("../data/case2.json", import.meta.url)));
const c3 = JSON.parse(readFileSync(new URL("../data/case3.json", import.meta.url)));

let n = 0; const ok = (ad, f) => { f(); n++; console.log("✓", ad); };

ok("tüm yerleşik vakalar (case1, case2, case3) şartnameyi hatasız karşılar", () => {
  for (const vc of [c, c2, c3]) {
    const v = validateCase(vc);
    assert.deepEqual(v.errors, [], vc.id);
    assert.deepEqual(v.warnings, [], vc.id);
    assert.ok(vc.suspects.length >= 4);
    assert.ok(vc.evidence.filter((e) => !e.locked).length >= 8);
  }
});

ok("kilitli deliller başta görünmez, soruyla açılır", () => {
  const g = new Game(c); assert.equal(g.visibleEvidence().length, 8);
  const r = g.ask("mert-2"); assert.equal(r.unlocked[0].id, "E10"); assert.equal(g.visibleEvidence().length, 9);
});

ok("önkoşullu (requires) soru kilitli delil açılmadan sorulamaz", () => {
  const g = new Game(c2);
  assert.equal(g.canAsk("tarik-4"), false);
  assert.throws(() => g.ask("tarik-4"), /Önkoşul/);
  g.ask("tarik-3"); // F8'i açar
  assert.equal(g.canAsk("tarik-4"), true);
  assert.equal(g.ask("tarik-4").unlocked[0].id, "F9");
});

ok("doğru bağ kurulur, yinelenen bağ yinelendi der, ilgisiz bağ reddedilir", () => {
  const g = new Game(c);
  assert.equal(g.link("E3", "E5").status, "bulundu");
  assert.equal(g.link("E5", "E3").status, "yinelendi");
  assert.equal(g.link("E9", "E5").status, "yok");
  assert.equal(g.link("E5", "E5").status, "ayni");
});

ok("kilitli delil bağlanamaz", () => { assert.equal(new Game(c).link("E10", "E5").status, "kilitli"); });

ok("geri alma (undo) son çıkarım ve notu geri alır", () => {
  const g = new Game(c);
  g.link("E3", "E5");
  assert.equal(g.deductions().length, 1);
  g.undo();
  assert.equal(g.deductions().length, 0);
  g.setNote("E1", "ilk not");
  assert.equal(g.state.notes.E1, "ilk not");
  g.undo();
  assert.equal(g.state.notes.E1, "");
});

ok("dinamik ipucu üretici ve zorluk sınırı çalışır", () => {
  const g = new Game(c);
  g.setDifficulty("basmufettis"); // maxHints = 1
  const h1 = g.getHint(1);
  assert.equal(h1.ok, true);
  assert.ok(h1.text.length > 10);
  const h2 = g.getHint(2);
  assert.equal(h2.ok, false);
});

ok("tam kanıtla doğru çözüm: 90+ puan ve ayrıntılı breakdown", () => {
  const g = new Game(c);
  ["mert-2", "kaan-3", "mert-3", "selin-2"].forEach((i) => g.ask(i));
  [["E3", "E5"], ["E5", "E6"], ["E2", "E3"], ["E4", "E10"], ["E2", "E11"]].forEach(([a, b]) => assert.equal(g.link(a, b).status, "bulundu"));
  const r = g.submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E2", "E3", "E5", "E6", "E10", "E11"], confidence: "yüksek" });
  assert.equal(r.karar, "Dosya Kanıtla Kapandı (Hüküm Sabit)");
  assert.equal(r.fiqhVerdict.beraatAsildi, true);
  assert.ok(r.puan >= 90, "puan " + r.puan);
  assert.ok(r.clientReaction && r.clientReaction.includes("Emre"));
  assert.equal(r.breakdown.culprit, 30);
  assert.equal(r.breakdown.cause, 20);
  assert.ok(r.evidenceRoles.some((x) => x.id === "E2" && x.role === "zorunlu"));
});

ok("çelişki çıkarımı şüpheli bazında tespit edilir", () => {
  const g = new Game(c);
  g.ask("kaan-3"); // E11
  g.link("E2", "E11"); // D5 çelişki (Kaan)
  assert.equal(g.contradictionsForSuspect("kaan").length, 1);
  assert.equal(g.contradictionsForSuspect("mert").length, 0);
});

ok("delilsiz rastgele doğru tahmin tam puan alamaz (tavan 40)", () => {
  const r = new Game(c).submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: [], confidence: "yüksek" });
  assert.ok(r.puan <= 40); assert.equal(r.karar, "Yetersiz Beyyine — Beraat (Berâet-i Zimmet)"); assert.match(r.guvenNotu, /Riskli güvence/);
});

ok("yalnız zannî emare ile mahkûmiyet verilmez (berâet-i zimmet asıldır)", () => {
  const r = new Game(c).submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E9", "E12"], confidence: "yüksek" });
  assert.ok(r.puan <= 40);
  assert.equal(r.fiqhVerdict.beraatAsildi, false);
  assert.match(r.karar, /Beraat/);
});

ok("pano bağlantısı 3'ten azsa Hüküm Sabit verilmez (Eksik Teyit — iç çelişki yok)", () => {
  const g = new Game(c);
  const r = g.submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E2", "E3", "E5", "E6"], confidence: "yüksek" });
  assert.equal(r.karar, "Eksik Teyit — Hüküm Kesinleşmedi");
  assert.equal(r.fiqhVerdict.beraatAsildi, false);
  assert.ok(r.puan <= 85);
});

ok("oyuncu delili yanlış tartarsa raporda müvekkil sorusu olarak döner", () => {
  const g = new Game(c);
  ["mert-2", "kaan-3", "mert-3", "selin-2"].forEach((i) => g.ask(i));
  [["E3", "E5"], ["E5", "E6"], ["E2", "E3"], ["E4", "E10"], ["E2", "E11"]].forEach(([a, b]) => g.link(a, b));
  g.setEvidenceWeight("E11", "ikrar"); // E11 bir sohbet mesajı (sehadet), ikrar değil
  const r = g.submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E2", "E3", "E5", "E6", "E11"], confidence: "yüksek" });
  assert.ok(r.fiqhVerdict.weightPenalty > 0);
  assert.ok(r.mesajlar.some((m) => m.includes("E11") && m.includes("?")));
});

ok("yanlış şüpheli: gerekçeli geri bildirim verilir", () => {
  const r = new Game(c).submit({ suspectId: "mert", causeId: "kotu-niyet", evidenceIds: ["E4"], confidence: "orta" });
  assert.equal(r.karar, "Yanlış Tespit — Beraat Asıldır"); assert.match(r.mesajlar.join(" "), /KAPATMAYA/);
});

ok("ilgisiz (tuzak) delil sunmak puan düşürür", () => {
  const a = new Game(c).submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E2", "E3", "E5", "E6"], confidence: "orta" });
  const b = new Game(c).submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E2", "E3", "E5", "E6", "E9", "E12"], confidence: "orta" });
  assert.equal(a.puan - b.puan, 10);
});

ok("normalizeCase eksik opsiyonel alanları tamamlar", () => {
  const norm = normalizeCase({ ...c, suspects: [{ id: "x", name: "X" }] });
  assert.deepEqual(norm.suspects[0].traits, []);
  assert.equal(norm.suspects[0].emoji, "👤");
});

ok("zaman çizelgesi saate göre sıralı", () => {
  const g = new Game(c); const tl = g.timeline().map((x) => x.t);
  assert.deepEqual(tl, [...tl].sort());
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

ok("yapay zekâ koruması: vakada olmayan saat/sayı ve dosya adı yakalanır", () => {
  assert.equal(uydurmaVarMi("Saat 08:41'de girdim.", ["08:41'de sunucuya girdim"]), null);
  assert.equal(uydurmaVarMi("Saat 03:17'de girdim.", ["08:41'de sunucuya girdim"]), "03:17");
  assert.equal(uydurmaVarMi("secret.yaml dosyasına baktım.", ["ranker.yaml dosyasına baktım"]), "secret.yaml");
});

ok("özellik bayrakları ve URL parametreleri doğru ayrıştırılır", () => {
  const ov = parseUrlOverrides("?case=gece-sizintisi&ai=off&delay=0&timer=45&flags=hints=0");
  assert.equal(ov.caseId, "gece-sizintisi");
  assert.equal(ov.settings.ai, false);
  assert.equal(ov.settings.delay, 0);
  assert.equal(ov.flags.timer, true);
  assert.equal(ov.flags.timerSeconds, 45);
  assert.equal(ov.flags.hints, false);
  const merged = mergeFlags({}, ov.flags);
  assert.equal(merged.timerSeconds, 45);
});

ok("depolama katmanı bozuk JSON'u kurtarır ve yedekte API anahtarını siler", () => {
  const fakeBackend = {
    store: { "ak.bozuk": "{bozuk-json" },
    getItem(k) { return this.store[k] ?? null; },
    setItem(k, v) { this.store[k] = v; },
    removeItem(k) { delete this.store[k]; },
  };
  const s = createStorage(fakeBackend);
  assert.deepEqual(s.read("ak.bozuk", { ok: true }), { ok: true });
  const bundle = s.exportBundle({ settings: { ai: true, key: "SECRET_KEY" }, flags: {}, saves: {}, stats: {} });
  assert.equal(bundle.settings.key, undefined);
  assert.equal(s.validateBundle(bundle).ok, true);
});

ok("istatistik ve rozet motoru doğru çalışır", () => {
  let st = emptyStats();
  st = recordRun(st, {
    caseId: c.id, caseTitle: c.title,
    report: { puan: 96, karar: "Kanıtla çözüldü", kisi: true, neden: true },
    deductions: [{ kind: "çelişki" }], hintsUsed: 0, difficulty: "dedektif", elapsedSec: 120,
  });
  const sum = summarizeStats(st);
  assert.equal(sum.solvedCount, 1);
  assert.equal(sum.bestOverall, 96);
  assert.ok(st.badges.includes("ilk-cozum"));
  assert.ok(st.badges.includes("keskin-goz"));
  assert.ok(st.badges.includes("celiski-avcisi"));
  assert.ok(st.badges.includes("sifir-ipucu"));
});

ok("rapor dışa aktarma (Markdown, JSON, pano) geçerli çıktı üretir", () => {
  const r = new Game(c).submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E2", "E3", "E5", "E6"], confidence: "yüksek" });
  const md = reportToMarkdown(c, r);
  assert.match(md, /# 🔎/);
  const js = JSON.parse(reportToJson(c, r));
  assert.equal(js.caseId, c.id);
  const txt = reportToClipboardText(c, r);
  assert.match(txt, /Puan:|Sonuç:/);
});

ok("Türkçe arayüz metinleri ve süre biçimlendirme çalışır", () => {
  assert.equal(t("case.hint", { left: 2 }), "Müvekkile Danış (2 kaldı)");
  assert.equal(formatDuration(65), "01:05");
});

ok("Vaka 2 ve Vaka 3 baştan sona kanıtla çözülebilir (90+ puan)", () => {
  // Vaka 2
  const g2 = new Game(c2);
  g2.ask("tarik-2"); g2.ask("tarik-3"); g2.ask("tarik-4"); g2.ask("elif-2");
  [["F2", "F4"], ["F2", "F8"], ["F8", "F9"], ["F4", "F6"], ["F4", "F5"]].forEach(([a, b]) => assert.equal(g2.link(a, b).status, "bulundu"));
  const r2 = g2.submit({ suspectId: "tarik", causeId: "yanlis-yetki", evidenceIds: ["F2", "F4", "F6", "F8", "F5"], confidence: "yüksek" });
  assert.equal(r2.karar, "Dosya Kanıtla Kapandı (Hüküm Sabit)");
  assert.ok(r2.puan >= 95, "Vaka 2 puan: " + r2.puan);
  assert.ok(r2.clientReaction && r2.clientReaction.includes("Nihal"));

  // Vaka 3
  const g3 = new Game(c3);
  g3.ask("defne-1"); g3.ask("defne-2"); g3.ask("kerem-2"); g3.ask("zeynep-1");
  [["M2", "M4"], ["M2", "M9"], ["M4", "M6"], ["M1", "M2"], ["M3", "M9"]].forEach(([a, b]) => assert.equal(g3.link(a, b).status, "bulundu"));
  const r3 = g3.submit({ suspectId: "kerem", causeId: "veri-hatasi", evidenceIds: ["M2", "M4", "M6", "M9", "M5"], confidence: "yüksek" });
  assert.equal(r3.karar, "Dosya Kanıtla Kapandı (Hüküm Sabit)");
  assert.ok(r3.puan >= 95, "Vaka 3 puan: " + r3.puan);
  assert.ok(r3.clientReaction && r3.clientReaction.includes("Murat"));
});

ok("tüm vakalarda müvekkil (client) verisi ve çözümü açık etmeyen ipuçları bulunur", () => {
  for (const vc of [c, c2, c3]) {
    assert.ok(vc.client?.name, vc.id);
    assert.ok(vc.client?.stakes, vc.id);
    assert.ok(vc.client?.blindSpot, vc.id);
    assert.ok(vc.client?.initialHunch, vc.id);
    assert.ok((vc.client?.clientTips || []).length >= 3, vc.id);
    const g = new Game(vc);
    const hint = g.getHint(1);
    assert.equal(hint.ok, true);
    assert.ok(hint.text.includes(vc.client.name.split(" ")[0]));
  }
});

ok("üç vakanın tüm şüphelileri için ai_talimat rol dosyaları mevcut ve istemle uyumlu", () => {
  for (const vc of [c, c2, c3]) {
    for (const s of vc.suspects) {
      const url = new URL(`../ai_talimat/${vc.id}-${s.id}.md`, import.meta.url);
      assert.ok(existsSync(url), `Eksik talimat: ${vc.id}-${s.id}.md`);
      const txt = readFileSync(url, "utf8");
      assert.ok(txt.includes(s.name), `İsim eksik: ${s.id}`);
      assert.match(txt, /ASLA uydurma/);
      const prompt = istem(s, "Test sorusu?", "Test cevabı.", txt);
      assert.ok(prompt.includes("DEDEKTİFİN SORUSU"));
    }
  }
});

ok("Kriz 1 (W-B1): geçersiz delil kanıt sayılmaz, bağlı çıkarım uyarılır ve kriz açıklaması döner", () => {
  const g = new Game(c);
  ["mert-2", "kaan-3", "mert-3", "selin-2"].forEach((i) => g.ask(i));
  assert.equal(g.evidenceStatus("E4", true), "geçersiz");
  assert.equal(g.evidenceStatus("E2", true), "doğrulandı");
  const linkRes = g.link("E4", "E10", true);
  assert.equal(linkRes.status, "bulundu");
  assert.equal(linkRes.invalidWarning, true);
  assert.match(linkRes.message, /Uyarı/);
  [["E3", "E5"], ["E5", "E6"], ["E2", "E3"], ["E2", "E11"]].forEach(([a, b]) => g.link(a, b, true));
  const r = g.submit({
    suspectId: "kaan", causeId: "hatali-surum",
    evidenceIds: ["E2", "E3", "E5", "E6", "E4"], confidence: "yüksek", kriz1Active: true,
  });
  assert.equal(r.karar, "Dosya Kanıtla Kapandı (Hüküm Sabit)");
  assert.deepEqual(r.invalidSelected, ["E4"]);
  assert.deepEqual(r.invalidDeductions, ["D4"]);
  assert.ok(r.crisisExplanation && r.crisisExplanation.includes("NTP"));
  assert.ok(r.mesajlar.some((m) => m.includes("E4") && m.includes("doğru kanıt sayılmadı")));
  // Kriz kapalıyken eski akış bozulmaz:
  assert.equal(g.evidenceStatus("E4", false), "doğrulandı");
  // Kriz açıkken yanlış tahminde müvekkil E4'ü geçerli delil gibi anmaz:
  const wrongKriz = g.submit({ suspectId: "mert", causeId: "kotu-niyet", evidenceIds: ["E10"], confidence: "orta", kriz1Active: true });
  assert.ok(wrongKriz.mesajlar.some((m) => m.includes("geçersiz sayıldı")));
});

ok("W-K4: aynı kaynaktan gelen deliller tespit edilir, uyarılır ve bağımsız doğrulama sayısı hesaplanır", () => {
  const g = new Game(c);
  assert.ok(g.sameSourcePeers("E2", true).includes("E3"));
  const res = g.link("E2", "E3", true, true);
  assert.equal(res.status, "bulundu");
  assert.equal(res.sameSourceWarning, true);
  assert.match(res.message, /Aynı kaynak uyarısı/);
  g.link("E3", "E5", true, true);
  g.link("E5", "E6", true, true);
  assert.equal(g.independentVerificationCount(true, true), 2); // D3 aynı kaynak olduğu için hariç
  const r = g.submit({
    suspectId: "kaan", causeId: "hatali-surum",
    evidenceIds: ["E2", "E3", "E5", "E6"], confidence: "yüksek", kriz1Active: true, wk4Active: true,
  });
  assert.equal(r.independentCount, 2);
  assert.deepEqual(r.sameSourceDeductions, ["D3"]);
  assert.ok(r.mesajlar.some((m) => m.includes("Aynı kaynaktan")));
});

ok("W-K8: oyun ortasında güncel JSON yüklenince ilerleme korunur, düşenler bildirilir, bozuk JSON reddedilir", () => {
  const g = new Game(c);
  g.ask("mert-2");
  g.link("E3", "E5");
  g.setNote("E2", "önemli not");

  // Geçersiz JSON oyunu bozmaz:
  const bad = g.updateCaseData({ id: "bozuk" });
  assert.equal(bad.ok, false);
  assert.equal(g.deductions().length, 1);

  // Güncel JSON: D1 ve E2 korunur, yeni açık delil E14 eklenir, olmayan soru varsa düşenlerde bildirilir:
  const updated = JSON.parse(JSON.stringify(c));
  updated.evidence.push({ id: "E14", type: "sistem logu", title: "Ek log", timestamp: "09:08", source: "Sistem", content: "ek", tags: ["ek"] });
  const res = g.updateCaseData(updated);
  assert.equal(res.ok, true);
  assert.ok(res.addedEvidence.includes("E14"));
  assert.equal(g.hasAsked("mert-2"), true);
  assert.equal(g.deductions().length, 1);
  assert.equal(g.state.notes.E2, "önemli not");
});

ok("Kriz 2: süresi dolan delil silinmez arşivlenir, kanıt kasası korur, arşivden geri getirilebilir", () => {
  const g = new Game(c);
  // E3 ve E5 süreli (expirable: true); E3'ü kasaya al, E5'i kasaya alma:
  const v1 = g.toggleVault("E3", 2);
  assert.equal(v1.ok, true);
  assert.equal(v1.inVault, true);

  // Kasa kapasitesi (2) aşılınca reddedilir:
  g.toggleVault("E1", 2);
  const vFull = g.toggleVault("E5", 2);
  assert.equal(vFull.ok, false);

  // 60 saniye aktif oturum ilerlet (TTL = 60 sn):
  for (let i = 0; i < 60; i++) g.tickExpiry(60, true);
  assert.equal(g.state.vault.includes("E3"), true);
  assert.equal(g.evidenceStatus("E3", false, true), "doğrulandı");
  assert.equal(g.state.archived.includes("E5"), true);
  assert.equal(g.evidenceStatus("E5", false, true), "arşivlendi");
  assert.ok(g.visibleEvidence().some((e) => e.id === "E5")); // silinmedi, arşivde görünür

  // Arşivlenen E5 kanıt sayılmaz; geri getirilince yeniden geçerli olur:
  const rBad = g.submit({ suspectId: "kaan", causeId: "hatali-surum", evidenceIds: ["E2", "E3", "E5", "E6"], confidence: "yüksek", kriz2Active: true });
  assert.ok(rBad.invalidSelected.includes("E5"));
  const rest = g.restoreFromArchive("E5");
  assert.equal(rest.ok, true);
  assert.equal(g.evidenceStatus("E5", false, true), "doğrulandı");
});

ok("Kriz 3: tanık geri çekilince yeni diyalog dalı açılır, eski ifadeye bağlı çıkarım uyarılır", () => {
  const g = new Game(c);
  // Başta selin-5 kilitli (geri çekilme yok):
  assert.equal(g.canAsk("selin-5", true), false);
  g.link("E1", "E3", true, true, true); // D7 (E1 içeren çıkarım)

  // 3 soru sorulunca veya triggerRetraction ile otomatik tetiklenir:
  const ret = g.triggerRetraction(true);
  assert.ok(ret && ret.suspectId === "selin");
  assert.equal(g.canAsk("selin-5", true), true);
  assert.equal(g.evidenceAffectedByRetraction("E1", true), true);
  assert.equal(g.deductionAffectedByRetraction(g.deductions()[0], true), true);

  // Raporda etkilenmiş çıkarımlar uyarısı görünür ama vaka çözülebilir kalır:
  ["mert-2", "kaan-3", "mert-3", "selin-2"].forEach((i) => g.ask(i));
  g.link("E3", "E5", true, true, true);
  g.link("E5", "E6", true, true, true);
  g.link("E2", "E11", true, true, true);
  const r = g.submit({
    suspectId: "kaan", causeId: "hatali-surum",
    evidenceIds: ["E2", "E3", "E5", "E6"], confidence: "yüksek",
    kriz1Active: true, kriz2Active: true, kriz3Active: true, wk4Active: true,
  });
  assert.equal(r.karar, "Dosya Kanıtla Kapandı (Hüküm Sabit)");
  assert.ok(r.retractionAffectedDeductions.includes("D7"));
  assert.ok(r.mesajlar.some((m) => m.includes("Tanık geri çekilmesi uyarısı")));

  // Vaka 2'de de Kriz 3 geri çekilen ifadeye dayanan pano çıkarımı (FD9: F3<->F8) uyarı alır:
  const g2 = new Game(c2);
  g2.ask("tarik-3"); // F8 açılır
  g2.link("F3", "F8", true, true, true); // FD9
  g2.triggerRetraction(true);
  assert.equal(g2.canAsk("tarik-5", true), true);
  assert.equal(g2.deductionAffectedByRetraction(g2.deductions()[0], true), true);
});

console.log(`\n${n} sınama geçti.`);
