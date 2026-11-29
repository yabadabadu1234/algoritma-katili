/* Vaka motoru: arayüzden ve yapay zekâdan bağımsızdır.
   Doğruluk yalnız vaka dosyasındaki sabit gerçeklerden gelir. */

import { DIFFICULTIES } from "./features.js";

export const RED_ALANLARI = ["id", "title", "brief", "causes", "truth", "suspects", "evidence", "dialogues", "deductions"];
const SAAT_BICIMI = /^\d{2}:\d{2}$/;

const sirala = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const cift = (a, b) => [a, b].sort(sirala).join("|");

/* Eksik opsiyonel alanları güvenli varsayılanlarla tamamlar. */
export function normalizeCase(c) {
  if (!c || typeof c !== "object") return c;
  return {
    schema: c.schema ?? 1,
    lang: c.lang || "tr",
    difficultyHint: c.difficultyHint || "orta",
    estimatedMinutes: c.estimatedMinutes || 10,
    ...c,
    suspects: (c.suspects || []).map((s) => ({ traits: [], emoji: "👤", ...s })),
    evidence: (c.evidence || []).map((e) => ({ tags: [], source: "—", locked: false, ...e })),
    dialogues: (c.dialogues || []).map((d) => ({ unlocks: [], requires: [], ...d })),
    deductions: (c.deductions || []).map((d) => ({ kind: "ilişki", ...d })),
    truth: {
      supportingEvidence: [],
      decoyEvidence: [],
      timeline: [],
      wrongSuspectFeedback: {},
      ...(c.truth || {}),
    },
  };
}

/* Dışarıdan yüklenen JSON dosyasını denetler; hata ve uyarıları açıkça söyler. */
export function validateCase(c) {
  const errors = [];
  const warnings = [];
  if (!c || typeof c !== "object") return { ok: false, errors: ["Dosya bir vaka nesnesi değil."], warnings };
  if (c.schema !== undefined && c.schema !== 1) warnings.push(`Vaka şema sürümü (${c.schema}) güncel sürümden (1) farklı.`);
  for (const k of RED_ALANLARI) if (!(k in c)) errors.push(`Eksik alan: "${k}"`);
  if (errors.length) return { ok: false, errors, warnings };

  const ids = (arr) => new Set((arr || []).map((x) => x.id));
  const evIds = ids(c.evidence);
  const suIds = ids(c.suspects);
  const causeIds = ids(c.causes);
  if (evIds.size !== c.evidence.length) errors.push("Delil kimlikleri benzersiz değil.");
  if (suIds.size !== c.suspects.length) errors.push("Şüpheli kimlikleri benzersiz değil.");

  if (c.suspects.length < 4) warnings.push(`Şüpheli sayısı ${c.suspects.length}; şartname en az 4 ister.`);
  if (c.evidence.length < 8) warnings.push(`Delil sayısı ${c.evidence.length}; şartname en az 8 ister.`);
  if (c.deductions.length < 3) warnings.push(`Çıkarım (delil bağlantısı) sayısı ${c.deductions.length}; şartname en az 3 ister.`);

  for (const e of c.evidence) {
    for (const k of ["id", "type", "title", "timestamp", "content"])
      if (!e[k]) errors.push(`Delil ${e.id || "?"}: "${k}" alanı boş.`);
    if (e.timestamp && !SAAT_BICIMI.test(String(e.timestamp))) warnings.push(`Delil ${e.id}: saat biçimi HH:MM değil ("${e.timestamp}").`);
    if (!Array.isArray(e.tags)) warnings.push(`Delil ${e.id}: etiket listesi yok.`);
  }
  for (const s of c.suspects) {
    const n = c.dialogues.filter((d) => d.suspectId === s.id).length;
    if (n < 3) warnings.push(`${s.name || s.id}: ${n} soru var; şartname en az 3 ister.`);
  }
  for (const d of c.dialogues) {
    if (!suIds.has(d.suspectId)) errors.push(`Soru ${d.id}: bilinmeyen şüpheli "${d.suspectId}".`);
    if (!d.question || !d.answer) errors.push(`Soru ${d.id}: soru veya cevap metni boş.`);
    for (const u of d.unlocks || []) if (!evIds.has(u)) errors.push(`Soru ${d.id}: bilinmeyen delil "${u}" açılmak isteniyor.`);
    for (const r of d.requires || []) if (!evIds.has(r)) errors.push(`Soru ${d.id}: bilinmeyen önkoşul delil "${r}".`);
  }
  const seenPairs = new Set();
  for (const d of c.deductions) {
    if (!Array.isArray(d.evidenceIds) || d.evidenceIds.length !== 2) errors.push(`Çıkarım ${d.id}: tam iki delil kimliği gerekir.`);
    else {
      if (d.evidenceIds[0] === d.evidenceIds[1]) errors.push(`Çıkarım ${d.id}: aynı iki delil kendisiyle bağlanamaz.`);
      for (const e of d.evidenceIds) if (!evIds.has(e)) errors.push(`Çıkarım ${d.id}: bilinmeyen delil "${e}".`);
      const key = cift(d.evidenceIds[0], d.evidenceIds[1]);
      if (seenPairs.has(key)) warnings.push(`Çıkarım ${d.id}: aynı delil çifti birden fazla tanımlanmış.`);
      seenPairs.add(key);
    }
  }
  const t = c.truth || {};
  if (!suIds.has(t.culpritId)) errors.push(`Gerçek: bilinmeyen sorumlu "${t.culpritId}".`);
  if (!causeIds.has(t.causeId)) errors.push(`Gerçek: bilinmeyen neden "${t.causeId}".`);
  for (const e of t.requiredEvidence || []) if (!evIds.has(e)) errors.push(`Gerçek: bilinmeyen zorunlu delil "${e}".`);
  if (!(t.requiredEvidence || []).length) errors.push("Gerçek: zorunlu delil listesi boş.");
  for (const tl of t.timeline || []) {
    for (const e of tl.evidence || []) if (!evIds.has(e)) warnings.push(`Zaman çizelgesi (${tl.t}): bilinmeyen delil "${e}".`);
  }

  // Erişilebilirlik: kilitli her delil bir soruyla açılabilmeli, yoksa vaka çözülemez.
  const acilanlar = new Set(c.dialogues.flatMap((d) => d.unlocks || []));
  for (const e of c.evidence) if (e.locked && !acilanlar.has(e.id)) errors.push(`Delil ${e.id} kilitli ama hiçbir soru onu açmıyor; vaka çözülemez.`);
  for (const e of t.requiredEvidence || []) {
    const ev = c.evidence.find((x) => x.id === e);
    if (ev && ev.locked && !acilanlar.has(e)) errors.push(`Zorunlu delil ${e} hiçbir yoldan erişilemez.`);
  }
  return { ok: errors.length === 0, errors, warnings };
}

export class Game {
  constructor(caseData, saved) {
    this.c = normalizeCase(caseData);
    const s = saved && saved.caseId === this.c.id ? saved : null;
    this.state = {
      caseId: this.c.id,
      discovered: s ? [...s.discovered] : this.c.evidence.filter((e) => !e.locked).map((e) => e.id),
      asked: s ? [...s.asked] : [],
      shown: s ? { ...s.shown } : {}, // soru kimliği → ekranda gösterilen cevap metni
      deductions: s ? [...s.deductions] : [],
      attempts: s ? [...s.attempts] : [],
      notes: s && s.notes ? { ...s.notes } : {},
      suspectMarks: s && s.suspectMarks ? { ...s.suspectMarks } : {},
      hintsUsed: s && Number.isFinite(s.hintsUsed) ? s.hintsUsed : 0,
      difficulty: s && DIFFICULTIES[s.difficulty] ? s.difficulty : "dedektif",
      elapsedSec: s && Number.isFinite(s.elapsedSec) ? s.elapsedSec : 0,
      report: s ? s.report : null,
    };
    this.undoStack = [];
    this.evById = new Map(this.c.evidence.map((e) => [e.id, e]));
    this.pairs = new Map(this.c.deductions.map((d) => [cift(...d.evidenceIds), d]));
  }

  evidence(id) { return this.evById.get(id); }
  visibleEvidence() { return this.state.discovered.map((i) => this.evById.get(i)).filter(Boolean); }
  lockedCount() { return this.c.evidence.length - this.state.discovered.length; }
  hasAsked(id) { return this.state.asked.includes(id); }

  canAsk(dialogueId) {
    const d = this.c.dialogues.find((x) => x.id === dialogueId);
    if (!d) return false;
    return (d.requires || []).every((evId) => this.state.discovered.includes(evId));
  }

  ask(dialogueId, shownText) {
    const d = this.c.dialogues.find((x) => x.id === dialogueId);
    if (!d) throw new Error("Bilinmeyen soru: " + dialogueId);
    if (!this.canAsk(dialogueId)) throw new Error("Önkoşul deliller henüz açılmadı: " + dialogueId);
    const yeni = [];
    if (!this.hasAsked(dialogueId)) this.state.asked.push(dialogueId);
    this.state.shown[dialogueId] = shownText || d.answer;
    for (const u of d.unlocks || []) {
      if (!this.state.discovered.includes(u)) { this.state.discovered.push(u); yeni.push(this.evById.get(u)); }
    }
    return { dialogue: d, unlocked: yeni };
  }

  /* İki delili bağlamayı dener. Sonuç: bulundu / yinelendi / dayanak yok. */
  link(a, b) {
    if (!a || !b) return { status: "eksik", message: "Önce iki delil seçmelisin." };
    if (a === b) return { status: "ayni", message: "Bir delili kendisiyle bağlayamazsın; iki ayrı delil seç." };
    if (!this.state.discovered.includes(a) || !this.state.discovered.includes(b))
      return { status: "kilitli", message: "Henüz ulaşmadığın bir delili bağlayamazsın." };
    const d = this.pairs.get(cift(a, b));
    if (!d) {
      this.state.attempts.push({ a, b, ok: false });
      return { status: "yok", message: "Bu iki delil arasında dayanaklı bir bağ bulamadım. Zaman, kişi ya da dosya bakımından ortak bir nokta ara." };
    }
    if (this.state.deductions.includes(d.id)) return { status: "yinelendi", deduction: d, message: "Bu bağlantıyı zaten kurmuştun." };
    this.undoStack.push({ type: "deduction", id: d.id });
    this.state.deductions.push(d.id);
    this.state.attempts.push({ a, b, ok: true });
    return { status: "bulundu", deduction: d, message: d.finding };
  }

  undo() {
    const last = this.undoStack.pop();
    if (!last) return null;
    if (last.type === "deduction") {
      this.state.deductions = this.state.deductions.filter((id) => id !== last.id);
      return last;
    }
    if (last.type === "note") {
      this.state.notes[last.targetId] = last.prev;
      return last;
    }
    return null;
  }

  setNote(targetId, text) {
    const prev = this.state.notes[targetId] || "";
    if (prev !== text) this.undoStack.push({ type: "note", targetId, prev });
    if (!text || !text.trim()) delete this.state.notes[targetId];
    else this.state.notes[targetId] = text;
  }

  setSuspectMark(suspectId, mark) {
    if (!mark) delete this.state.suspectMarks[suspectId];
    else this.state.suspectMarks[suspectId] = mark;
  }

  setDifficulty(diffId) {
    if (DIFFICULTIES[diffId]) this.state.difficulty = diffId;
  }

  deductions() { return this.state.deductions.map((i) => this.c.deductions.find((d) => d.id === i)).filter(Boolean); }

  contradictionsForSuspect(suspectId) {
    const s = this.c.suspects.find((x) => x.id === suspectId);
    if (!s) return [];
    const firstName = s.name.split(" ")[0].toLowerCase();
    return this.deductions().filter((d) =>
      d.kind === "çelişki" && (d.finding.toLowerCase().includes(firstName) || d.finding.toLowerCase().includes(suspectId.toLowerCase()))
    );
  }

  /* Dinamik, veri-bağımsız 3 kademeli ipucu üretici. */
  getHint(level = 1) {
    const diff = DIFFICULTIES[this.state.difficulty] || DIFFICULTIES.dedektif;
    if (this.state.hintsUsed >= diff.maxHints) {
      return { ok: false, message: `Bu zorluk düzeyinde (${diff.maxHints}) tüm ipucu haklarını kullandın.` };
    }
    // 1. Öncelik: Açılmamış kilitli delil varsa ilgili şüpheliyi veya soruyu öner
    const locked = this.c.evidence.filter((e) => !this.state.discovered.includes(e.id));
    if (locked.length > 0) {
      const targetEv = locked[0];
      const dlg = this.c.dialogues.find((d) => (d.unlocks || []).includes(targetEv.id) && this.canAsk(d.id));
      if (dlg) {
        const suspect = this.c.suspects.find((s) => s.id === dlg.suspectId);
        this.state.hintsUsed += 1;
        if (level >= 2) {
          return { ok: true, level, text: `${suspect?.name || dlg.suspectId} adlı şüpheliye "${dlg.question}" sorusunu sormayı dene.` };
        }
        return { ok: true, level, text: `${suspect?.name || dlg.suspectId} henüz gizli bir delil saklıyor; onunla tekrar konuş.` };
      }
    }
    // 2. Öncelik: Kurulmamış bir çıkarım varsa keşfedilmiş iki delilden ipucu ver
    const remainingDed = this.c.deductions.find(
      (d) => !this.state.deductions.includes(d.id) && d.evidenceIds.every((id) => this.state.discovered.includes(id))
    );
    if (remainingDed) {
      this.state.hintsUsed += 1;
      const [a, b] = remainingDed.evidenceIds;
      if (level >= 2) {
        return { ok: true, level, text: `Panoda ${a} ve ${b} delillerini birleştirmeyi dene (${remainingDed.kind}).` };
      }
      const evA = this.evById.get(a);
      return { ok: true, level, text: `${a} (${evA?.title || ""}) ile ilişkili başka bir delil panoda eşleşmeyi bekliyor.` };
    }
    // 3. Tüm delil ve çıkarımlar tamamsa rapor öner
    this.state.hintsUsed += 1;
    return { ok: true, level, text: "Yeterli delil ve çıkarıma ulaştın. Zaman çizelgesini gözden geçirip Final Raporunu sunabilirsin." };
  }

  analyzeProgress() {
    const totalEv = this.c.evidence.length;
    const discEv = this.state.discovered.length;
    const totalDed = this.c.deductions.length;
    const foundDed = this.state.deductions.length;
    const totalQ = this.c.dialogues.length;
    const askedQ = this.state.asked.length;
    const readyForReport = discEv >= Math.min(totalEv, 8) && foundDed >= 3;
    return { totalEv, discEv, totalDed, foundDed, totalQ, askedQ, readyForReport };
  }

  /* Zaman çizelgesi: ilan edilmiş sabit olaylar + ulaşılan delillerin saatleri, saate göre. */
  timeline() {
    const sabit = (this.c.brief.fixed || []).map((f) => ({ t: f.t, text: f.text, kind: "sabit" }));
    const delil = this.visibleEvidence().map((e) => ({ t: e.timestamp, text: `${e.title}`, kind: "delil", id: e.id, type: e.type }));
    return [...sabit, ...delil].sort((x, y) => sirala(x.t, y.t) || (x.kind === "sabit" ? -1 : 1));
  }

  evidenceRole(id) {
    const T = this.c.truth;
    if ((T.requiredEvidence || []).includes(id)) return "zorunlu";
    if ((T.supportingEvidence || []).includes(id)) return "destek";
    if ((T.decoyEvidence || []).includes(id)) return "tuzak";
    return "nötr";
  }

  /* Nihaî rapor: tahmin, kanıt ve güven düzeyi; gerekçeli geri bildirim. */
  submit({ suspectId, causeId, evidenceIds, confidence }) {
    const T = this.c.truth;
    const W = { suspect: 30, cause: 20, required: 30, support: 10, deduction: 10, ...(this.c.scoring || {}) };
    const diff = DIFFICULTIES[this.state.difficulty] || DIFFICULTIES.dedektif;
    const sec = new Set(evidenceIds || []);
    const kisi = suspectId === T.culpritId;
    const neden = causeId === T.causeId;
    const gerekli = T.requiredEvidence;
    const destek = T.supportingEvidence || [];
    const tuzak = T.decoyEvidence || [];
    const kapsam = gerekli.filter((e) => sec.has(e)).length;
    const destekSayisi = destek.filter((e) => sec.has(e)).length;
    const tuzakSayisi = tuzak.filter((e) => sec.has(e)).length;
    const cikarim = this.state.deductions.length;

    const breakdown = {
      culprit: kisi ? W.suspect : 0,
      cause: neden ? W.cause : 0,
      required: Math.round((kapsam / gerekli.length) * W.required),
      support: destekSayisi > 0 ? W.support : 0,
      deductions: Math.round((Math.min(5, cikarim) / 5) * W.deduction),
      decoyPenalty: -(tuzakSayisi * diff.decoyPenalty),
      hintPenalty: -(this.state.hintsUsed * diff.hintPenalty),
    };

    let puan = breakdown.culprit + breakdown.cause + breakdown.required + breakdown.support + breakdown.deductions + breakdown.decoyPenalty + breakdown.hintPenalty;
    puan = Math.max(0, Math.min(100, puan));

    const kanitYetersiz = kapsam < Math.ceil(gerekli.length / 2);
    if (kanitYetersiz) puan = Math.min(puan, 40); // delilsiz tahmin tam puan kazanamaz
    const mesajlar = [];
    let karar;
    if (kisi && neden && !kanitYetersiz && kapsam === gerekli.length) karar = "Kanıtla çözüldü";
    else if (kisi && neden && kanitYetersiz) karar = "Doğru tahmin, kanıt yetersiz";
    else if (kisi && neden) karar = "Doğru sonuç, kanıt zinciri eksik";
    else if (kisi || neden) karar = "Kısmen doğru";
    else karar = "Yanlış sonuç";

    if (!kisi) mesajlar.push((T.wrongSuspectFeedback || {})[suspectId] || "Seçtiğin kişiyi suçlayan zorunlu bir delil zinciri yok; delillerine yeniden bak.");
    if (!neden) {
      const secilen = this.c.causes.find((c) => c.id === causeId);
      mesajlar.push(`Seçtiğin neden ("${secilen ? secilen.label : causeId}") kayıtlarla örtüşmüyor. Kritik zaman kayıtlarına yeniden bak.`);
    }
    if (kanitYetersiz) mesajlar.push("Rastgele doğru tahmin tam puan kazandırmaz: zorunlu delillerin yarısından azını seçtin, bu yüzden puan sınırlandı.");
    else if (kapsam < gerekli.length) {
      const eksik = gerekli.filter((e) => !sec.has(e)).join(", ");
      mesajlar.push(`Zincirde eksik halka(lar) var: ${eksik}. Kanıt, çıkarım ile sonucu bağlayan her halkayı içermeli.`);
    }
    if (tuzakSayisi) mesajlar.push(`${tuzakSayisi} delil sonucu desteklemiyor (ilgisiz iz): bunları kanıt olarak sunmak puanı düşürdü.`);
    if (cikarim < 3) mesajlar.push(`Yalnızca ${cikarim} çıkarım kurdun; en az 3 delil bağlantısı kurmak gerekir.`);

    const guven = confidence || "orta";
    let guvenNotu = "";
    if (guven === "yüksek" && puan < 70) guvenNotu = "Aşırı güven: kanıtın bu güveni taşımıyordu. Kuşku duymak dedektifin işidir.";
    else if (guven === "düşük" && puan >= 90) guvenNotu = "Kanıtın çok sağlamdı; kendine daha fazla güvenebilirdin.";
    else if (puan >= 70 && guven === "yüksek") guvenNotu = "Güven düzeyin kanıtınla uyumlu.";
    else guvenNotu = "Güven düzeyin kanıt gücüne yakın.";

    const evidenceRoles = [...sec].map((id) => ({ id, role: this.evidenceRole(id), title: this.evById.get(id)?.title || id }));

    const r = {
      puan, karar, kisi, neden, kapsam, gerekliSayisi: gerekli.length, destekSayisi, tuzakSayisi, cikarim,
      breakdown, evidenceRoles, hintsUsed: this.state.hintsUsed,
      mesajlar, guvenNotu, aciklama: T.explanation, zaman: T.timeline,
      secim: { suspectId, causeId, evidenceIds: [...sec], confidence: guven },
    };
    this.state.report = r;
    return r;
  }

  reset() {
    this.state.discovered = this.c.evidence.filter((e) => !e.locked).map((e) => e.id);
    this.state.asked = []; this.state.shown = {}; this.state.deductions = []; this.state.attempts = [];
    this.state.hintsUsed = 0; this.state.elapsedSec = 0; this.state.report = null;
    this.undoStack = [];
  }
}
