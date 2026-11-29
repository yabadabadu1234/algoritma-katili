/* Vaka motoru: arayüzden ve yapay zekâdan bağımsızdır.
   Doğruluk yalnız vaka dosyasındaki sabit gerçeklerden gelir. */

import { DIFFICULTIES } from "./features.js";

export const RED_ALANLARI = ["id", "title", "brief", "causes", "truth", "suspects", "evidence", "dialogues", "deductions"];
const SAAT_BICIMI = /^\d{2}:\d{2}$/;

export const FIQH_CLASSES = {
  ikrar: { label: "İkrar (Kendi aleyhine kabul)", short: "Kişinin kendi aleyhine açık kabulü; yalnız ikrar edeni bağlar." },
  "yazili-belge": { label: "Resmî / Yazılı Kayıt", short: "Sistem sicili, git veya yetki kaydı; zaman ve kaynak tutarlıysa kuvvetlidir." },
  "ehl-i-hibre": { label: "Bilirkişi / Teknik Tespit", short: "İzleme grafiği veya uzman analizi; teknik sebebi gösterir." },
  "karine-i-katia": { label: "Güçlü Karîne / Çıkarım", short: "Başka kayıtla birleşince şüphe bırakmayan emare." },
  sehadet: { label: "Tanık / Kişi Beyanı", short: "Bir kişinin sözlü/yazılı anlatımı; çelişki ve güvenilirlik denetimi gerekir." },
  "zanni-karine": { label: "Zayıf İz / Kulaktan Dolma", short: "Tek başına hüküm kurdurmaz; olayla bağı zayıf veya teyide muhtaçtır." },
};

function inferFiqhClass(e, decoySet) {
  if (e.fiqhClass && FIQH_CLASSES[e.fiqhClass]) return e.fiqhClass;
  if (decoySet.has(e.id)) return "zanni-karine";
  const t = String(e.type || "").toLowerCase();
  if (t.includes("sistem") || t.includes("git")) return "yazili-belge";
  if (t.includes("ekran")) return "ehl-i-hibre";
  if (t.includes("e-posta") || t.includes("toplantı")) return "sehadet";
  if (t.includes("mesaj")) return "sehadet";
  return "zanni-karine";
}

const sirala = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const cift = (a, b) => [a, b].sort(sirala).join("|");

/* Eksik opsiyonel alanları güvenli varsayılanlarla tamamlar. */
export function normalizeCase(c) {
  if (!c || typeof c !== "object") return c;
  const defaultClient = {
    name: "Müvekkil",
    role: "Yetkili",
    emoji: "😰",
    stakes: c.brief?.summary || "",
    deadlineLabel: "Kriz toplantısı",
    blindSpot: "Teknik kayıtları tek başıma yorumlayamıyorum.",
    initialHunch: "",
    openingMessage: c.brief?.goal || "Lütfen ne olduğunu kanıtıyla bul.",
    reactions: {
      early: "Müvekkil: \"Ekip üyeleriyle görüşüp belgeleri inceler misin?\"",
      unlocked: "Müvekkil: \"Yeni bir belge çıkmış, lütfen diğerleriyle karşılaştır.\"",
      contradiction: "Müvekkil: \"İfadelerle kayıtlar çelişiyor mu?!\"",
      ready: "Müvekkil: \"Bulguların hazırsa lütfen raporunu sun.\"",
    },
    clientTips: [],
    verdictReactions: {},
  };
  const decoySet = new Set(c.truth?.decoyEvidence || []);
  return {
    schema: c.schema ?? 1,
    lang: c.lang || "tr",
    difficultyHint: c.difficultyHint || "standart",
    estimatedMinutes: c.estimatedMinutes || 10,
    ...c,
    client: { ...defaultClient, ...(c.client || {}) },
    suspects: (c.suspects || []).map((s) => ({ traits: [], emoji: "👤", ...s })),
    evidence: (c.evidence || []).map((e) => {
      const fc = inferFiqhClass(e, decoySet);
      return { tags: [], source: "—", locked: false, fiqhClass: fc, ...e };
    }),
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
      weights: s && s.weights ? { ...s.weights } : {},
      vault: s && Array.isArray(s.vault) ? [...s.vault] : [],
      archived: s && Array.isArray(s.archived) ? [...s.archived] : [],
      discoveredAt: s && s.discoveredAt ? { ...s.discoveredAt } : {},
      activeSec: s && Number.isFinite(s.activeSec) ? s.activeSec : 0,
      retracted: s ? Boolean(s.retracted) : false,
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

  evidenceStatus(id, kriz1Active = false, kriz2Active = false) {
    const e = this.evById.get(id);
    if (!e) return "doğrulandı";
    if (kriz1Active) {
      if (e.crisisStatus) return e.crisisStatus;
      if ((this.c.truth?.crisis?.invalidEvidence || []).includes(id)) return "geçersiz";
      if ((this.c.truth?.crisis?.suspectEvidence || []).includes(id)) return "şüpheli";
      if ((this.c.truth?.decoyEvidence || []).includes(id)) return "şüpheli";
    }
    if (kriz2Active && this.state.archived.includes(id)) return "arşivlendi";
    return e.status || "doğrulandı";
  }

  vaultCapacity(overrideCap) {
    return Math.max(1, Number(overrideCap || this.c.vaultCapacity || 3));
  }

  toggleVault(evId, overrideCap) {
    const e = this.evById.get(evId);
    if (!e || !this.state.discovered.includes(evId)) return { ok: false, message: "Bu belge henüz açılmadı." };
    if (this.state.archived.includes(evId)) return { ok: false, message: "Arşivlenen belgeyi önce geri getirmelisin." };
    const idx = this.state.vault.indexOf(evId);
    if (idx >= 0) {
      this.state.vault.splice(idx, 1);
      this.state.discoveredAt[evId] = this.state.activeSec;
      return { ok: true, inVault: false, message: `${evId} kanıt kasasından çıkarıldı.` };
    }
    const cap = this.vaultCapacity(overrideCap);
    if (this.state.vault.length >= cap) {
      return { ok: false, message: `Kanıt kasası dolu (en fazla ${cap} delil korunabilir). Önce kasadan bir delil çıkar.` };
    }
    this.state.vault.push(evId);
    return { ok: true, inVault: true, message: `${evId} kanıt kasasına alındı; süresi dolmayacak.` };
  }

  restoreFromArchive(evId) {
    const idx = this.state.archived.indexOf(evId);
    if (idx < 0) return { ok: false, message: "Bu belge arşivde değil." };
    this.state.archived.splice(idx, 1);
    this.state.discoveredAt[evId] = this.state.activeSec;
    return { ok: true, message: `${evId} arşivden geri getirildi ve yeniden geçerli sayıldı.` };
  }

  evidenceRemainingSec(evId, ttlSeconds = 120) {
    const e = this.evById.get(evId);
    if (!e || !e.expirable) return null;
    if (this.state.vault.includes(evId)) return Infinity;
    if (this.state.archived.includes(evId)) return 0;
    const start = this.state.discoveredAt[evId] ?? 0;
    return Math.max(0, ttlSeconds - (this.state.activeSec - start));
  }

  tickExpiry(ttlSeconds = 120, kriz2Active = false) {
    if (!kriz2Active || this.state.report) return [];
    this.state.activeSec += 1;
    const newlyArchived = [];
    for (const id of this.state.discovered) {
      const e = this.evById.get(id);
      if (!e || !e.expirable) continue;
      if (this.state.vault.includes(id) || this.state.archived.includes(id)) continue;
      if (this.state.discoveredAt[id] === undefined) this.state.discoveredAt[id] = 0;
      if (this.state.activeSec - this.state.discoveredAt[id] >= ttlSeconds) {
        this.state.archived.push(id);
        newlyArchived.push(id);
      }
    }
    return newlyArchived;
  }

  deductionHasInvalid(ded, kriz1Active = false) {
    if (!kriz1Active || !ded) return false;
    return (ded.evidenceIds || []).some((id) => this.evidenceStatus(id, true) === "geçersiz");
  }

  deductionSameSource(ded, wk4Active = false) {
    if (!wk4Active || !ded || !Array.isArray(ded.evidenceIds) || ded.evidenceIds.length < 2) return null;
    const e1 = this.evById.get(ded.evidenceIds[0]);
    const e2 = this.evById.get(ded.evidenceIds[1]);
    if (e1?.sourceId && e2?.sourceId && e1.sourceId === e2.sourceId) return e1.sourceId;
    return null;
  }

  sameSourcePeers(evId, wk4Active = false) {
    if (!wk4Active) return [];
    const e = this.evById.get(evId);
    if (!e?.sourceId) return [];
    return this.visibleEvidence().filter((x) => x.id !== evId && x.sourceId === e.sourceId).map((x) => x.id);
  }

  independentVerificationCount(kriz1Active = false, wk4Active = false) {
    const valid = this.deductions().filter((d) => !this.deductionHasInvalid(d, kriz1Active));
    if (!wk4Active) return valid.length;
    return valid.filter((d) => !this.deductionSameSource(d, true)).length;
  }

  canAsk(dialogueId, kriz3Active = false) {
    const d = this.c.dialogues.find((x) => x.id === dialogueId);
    if (!d) return false;
    if (d.requiresRetraction && (!kriz3Active || !this.state.retracted)) return false;
    return (d.requires || []).every((evId) => this.state.discovered.includes(evId));
  }

  triggerRetraction(kriz3Active = false) {
    const ret = this.c.truth?.retraction;
    if (!kriz3Active || !ret) return null;
    if (this.state.retracted) return ret;
    this.state.retracted = true;
    return ret;
  }

  checkRetractionTrigger(kriz3Active = false) {
    const ret = this.c.truth?.retraction;
    if (!kriz3Active || !ret || this.state.retracted) return null;
    if (this.state.asked.length >= (ret.triggerAfterAsked || 3)) {
      return this.triggerRetraction(true);
    }
    return null;
  }

  evidenceAffectedByRetraction(evId, kriz3Active = false) {
    if (!kriz3Active || !this.state.retracted) return false;
    return (this.c.truth?.retraction?.affectedEvidenceIds || []).includes(evId);
  }

  deductionAffectedByRetraction(ded, kriz3Active = false) {
    if (!kriz3Active || !this.state.retracted || !ded) return false;
    const aff = new Set(this.c.truth?.retraction?.affectedEvidenceIds || []);
    return (ded.evidenceIds || []).some((id) => aff.has(id));
  }

  ask(dialogueId, shownText, kriz3Active = false) {
    const d = this.c.dialogues.find((x) => x.id === dialogueId);
    if (!d) throw new Error("Bilinmeyen soru: " + dialogueId);
    if (!this.canAsk(dialogueId, kriz3Active)) throw new Error("Önkoşul deliller henüz açılmadı: " + dialogueId);
    const yeni = [];
    if (!this.hasAsked(dialogueId)) this.state.asked.push(dialogueId);
    this.state.shown[dialogueId] = shownText || d.answer;
    for (const u of d.unlocks || []) {
      if (!this.state.discovered.includes(u)) {
        this.state.discovered.push(u);
        this.state.discoveredAt[u] = this.state.activeSec;
        yeni.push(this.evById.get(u));
      }
    }
    return { dialogue: d, unlocked: yeni };
  }

  /* İki delili bağlamayı dener. Sonuç: bulundu / yinelendi / dayanak yok. */
  link(a, b, kriz1Active = false, wk4Active = false, kriz3Active = false) {
    if (!a || !b) return { status: "eksik", message: "Önce iki delil seçmelisin." };
    if (a === b) return { status: "ayni", message: "Bir delili kendisiyle bağlayamazsın; iki ayrı delil seç." };
    if (!this.state.discovered.includes(a) || !this.state.discovered.includes(b))
      return { status: "kilitli", message: "Henüz ulaşmadığın bir delili bağlayamazsın." };
    const d = this.pairs.get(cift(a, b));
    if (!d) {
      this.state.attempts.push({ a, b, ok: false });
      return { status: "yok", message: "Bu iki belge arasında doğrudan bir zaman veya kişi bağı görünmüyor; belki başka bir kayıtla birleşir." };
    }
    if (this.state.deductions.includes(d.id)) return { status: "yinelendi", deduction: d, message: "Bu bağlantıyı dosyaya zaten işledin." };
    this.undoStack.push({ type: "deduction", id: d.id });
    this.state.deductions.push(d.id);
    this.state.attempts.push({ a, b, ok: true });
    const hasInvalid = this.deductionHasInvalid(d, kriz1Active);
    const sameSrc = this.deductionSameSource(d, wk4Active);
    const retAff = this.deductionAffectedByRetraction(d, kriz3Active);
    const warnings = [];
    if (hasInvalid) warnings.push("⚠️ Uyarı: Bu bağlantı geçersiz bir delile dayanıyor.");
    if (sameSrc) warnings.push(`⚠️ Aynı kaynak uyarısı (${sameSrc}): İki delil aynı kaynaktan geldiği için birbirini bağımsız doğrulamıyor.`);
    if (retAff) warnings.push("⚠️ Tanık geri çekilmesi: Bu bağlantı geri çekilen eski ifadeyle ilgili olduğu için şüpheli.");
    return {
      status: "bulundu",
      deduction: d,
      invalidWarning: hasInvalid,
      sameSourceWarning: Boolean(sameSrc),
      retractionWarning: retAff,
      message: warnings.length ? `${warnings.join(" ")} (${d.finding})` : d.finding,
    };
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

  setEvidenceWeight(evId, weight) {
    if (!weight || !FIQH_CLASSES[weight]) delete this.state.weights[evId];
    else this.state.weights[evId] = weight;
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

  getClientReaction() {
    const r = this.c.client?.reactions || {};
    if (this.state.report) return this.state.report.clientReaction || r.ready || "";
    const p = this.analyzeProgress();
    const hasContradiction = this.deductions().some((d) => d.kind === "çelişki");
    if (p.readyForReport && r.ready) return r.ready;
    if (hasContradiction && r.contradiction) return r.contradiction;
    if (this.state.discovered.length > this.c.evidence.filter((e) => !e.locked).length && r.unlocked) return r.unlocked;
    return r.early || "";
  }

  /* Müvekkilin bildiği ofis bağlamından, çözümü açık etmeyen danışma notu üretir. */
  getHint(level = 1) {
    const diff = DIFFICULTIES[this.state.difficulty] || DIFFICULTIES.dedektif;
    const clName = this.c.client?.name || "Müvekkil";
    if (this.state.hintsUsed >= diff.maxHints) {
      return { ok: false, message: `${clName}: "Bildiğim her şeyi paylaştım, artık elindeki belgelerle kararı senin vermen gerekiyor."` };
    }
    const tips = this.c.client?.clientTips || [];
    if (this.state.hintsUsed < tips.length) {
      const text = tips[this.state.hintsUsed];
      this.state.hintsUsed += 1;
      return { ok: true, level, text };
    }
    const locked = this.c.evidence.filter((e) => !this.state.discovered.includes(e.id));
    if (locked.length > 0) {
      const targetEv = locked[0];
      const dlg = this.c.dialogues.find((d) => (d.unlocks || []).includes(targetEv.id) && this.canAsk(d.id));
      if (dlg) {
        const suspect = this.c.suspects.find((s) => s.id === dlg.suspectId);
        this.state.hintsUsed += 1;
        return {
          ok: true, level,
          text: `${clName}: "${suspect?.name || dlg.suspectId} bu konuda bana net bir şey söylemedi, onunla tekrar konuşsan iyi olur."`,
        };
      }
    }
    const remainingDed = this.c.deductions.find(
      (d) => !this.state.deductions.includes(d.id) && d.evidenceIds.every((id) => this.state.discovered.includes(id))
    );
    if (remainingDed) {
      this.state.hintsUsed += 1;
      const [a, b] = remainingDed.evidenceIds;
      const evA = this.evById.get(a);
      return {
        ok: true, level,
        text: level >= 2
          ? `Saha Notu: ${a} ile ${b} belgelerini yan yana koyup zaman ve kişi bağını kontrol et.`
          : `Saha Notu: ${a} (${evA?.title || ""}) belgesi elindeki başka bir kayıtla örtüşüyor olabilir.`,
      };
    }
    this.state.hintsUsed += 1;
    return { ok: true, level, text: `${clName}: "Bütün belgeler ve bağlantılar masada gibi görünüyor; artık raporunu verebilir misin?"` };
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
    // Gece yarısını aşan vakalarda (hem 18:00 sonrası hem 12:00 öncesi saat varsa) akşam saatleri önceki günün olayıdır.
    const hepsi = [...(this.c.brief.fixed || []).map((f) => f.t), ...this.c.evidence.map((e) => e.timestamp)];
    const geceAsar = hepsi.some((t) => t >= "18:00") && hepsi.some((t) => t < "12:00");
    const anahtar = (t) => (geceAsar && t >= "18:00" ? "0" : "1") + t;
    return [...sabit, ...delil].sort((x, y) => sirala(anahtar(x.t), anahtar(y.t)) || (x.kind === "sabit" ? -1 : 1));
  }

  evidenceRole(id) {
    const T = this.c.truth;
    if ((T.requiredEvidence || []).includes(id)) return "zorunlu";
    if ((T.supportingEvidence || []).includes(id)) return "destek";
    if ((T.decoyEvidence || []).includes(id)) return "tuzak";
    return "nötr";
  }

  /* Nihaî rapor: tahmin, kanıt ve güven düzeyi; gerekçeli geri bildirim. */
  submit({ suspectId, causeId, evidenceIds, confidence, kriz1Active = false, kriz2Active = false, kriz3Active = false, wk4Active = false }) {
    const T = this.c.truth;
    const W = { suspect: 30, cause: 20, required: 30, support: 10, deduction: 10, ...(this.c.scoring || {}) };
    const diff = DIFFICULTIES[this.state.difficulty] || DIFFICULTIES.dedektif;
    const sec = new Set(evidenceIds || []);
    const invalidSelected = (kriz1Active || kriz2Active)
      ? [...sec].filter((id) => ["geçersiz", "arşivlendi"].includes(this.evidenceStatus(id, kriz1Active, kriz2Active)))
      : [];
    const validSec = new Set([...sec].filter((id) => !invalidSelected.includes(id)));

    const kisi = suspectId === T.culpritId;
    const neden = causeId === T.causeId;
    const gerekli = T.requiredEvidence;
    const destek = T.supportingEvidence || [];
    const tuzak = T.decoyEvidence || [];
    const kapsam = gerekli.filter((e) => validSec.has(e)).length;
    const destekSayisi = destek.filter((e) => validSec.has(e)).length;
    const tuzakSayisi = tuzak.filter((e) => validSec.has(e)).length;
    const allDed = this.deductions();
    const invalidDeductions = kriz1Active ? allDed.filter((d) => this.deductionHasInvalid(d, true)) : [];
    const sameSourceDeductions = wk4Active ? allDed.filter((d) => !this.deductionHasInvalid(d, kriz1Active) && this.deductionSameSource(d, true)) : [];
    const retractionAffectedDeductions = kriz3Active ? allDed.filter((d) => this.deductionAffectedByRetraction(d, true)) : [];
    const cikarim = allDed.length - invalidDeductions.length;
    const independentCount = this.independentVerificationCount(kriz1Active, wk4Active);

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

    const selectedEvs = [...sec].map((id) => this.evById.get(id)).filter(Boolean);
    const strongTypes = new Set(["ikrar", "yazili-belge", "ehl-i-hibre", "karine-i-katia"]);
    const strongCount = selectedEvs.filter((e) => strongTypes.has(e.fiqhClass)).length;
    const weakCount = selectedEvs.filter((e) => e.fiqhClass === "zanni-karine").length;

    // Oyuncunun kendi tartımını değerlendir (doğru/yanlış demeden müvekkil sorusu üretir).
    const weightQuestions = [];
    let weightPenalty = 0;
    for (const e of selectedEvs) {
      const uw = this.state.weights[e.id];
      if (!uw) continue;
      const uStrong = strongTypes.has(uw);
      const rStrong = strongTypes.has(e.fiqhClass);
      if (uw === "ikrar" && e.fiqhClass !== "ikrar") {
        weightPenalty += 3;
        weightQuestions.push(`${e.id} (${e.title}) belgesini "ikrar" gibi tartmışsın ama kişi kendi aleyhine açıkça kabulde bulunmuş mu? Savunma yapan birinin sözüne tek başına güvenebilir miyim?`);
      } else if (uStrong && e.fiqhClass === "zanni-karine") {
        weightPenalty += 4;
        weightQuestions.push(`${e.id} (${e.title}) belgesini kuvvetli delil saymışsın ama olayla doğrudan bağı görünmüyor; toplantıda biri "bunun olayla ilgisi ne?" diye sorsa ne diyeceğiz?`);
      } else if (uStrong && !rStrong && e.fiqhClass === "sehadet") {
        weightPenalty += 2;
        weightQuestions.push(`${e.id} (${e.title}) bir kişinin beyanı veya yazışması; bunu kesin sicil gibi koymuşsun ama başka bir kayıtla teyit etmeden buna güvenebilir miyim?`);
      } else if (uw === "zanni-karine" && rStrong) {
        weightPenalty += 2;
        weightQuestions.push(`${e.id} (${e.title}) belgesini zayıf iz gibi işaretlemişsin ama burada somut saat ve sistem kaydı duruyor; bunu neden bu kadar düşük tarttın?`);
      }
    }
    puan = Math.max(0, Math.min(100, puan - weightPenalty));

    const kanitYetersiz = kapsam < Math.ceil(gerekli.length / 2) || strongCount === 0;
    if (kanitYetersiz) puan = Math.min(puan, 40); // delilsiz veya yalnız zannî emareyle hüküm kurulmaz
    const teyitEksik = cikarim < 3;
    if (teyitEksik && !kanitYetersiz) puan = Math.min(puan, 85);

    const mesajlar = [...weightQuestions];
    const vr = this.c.client?.verdictReactions || {};
    let karar;
    let clientReaction;
    if (kisi && neden && !kanitYetersiz && kapsam === gerekli.length && !teyitEksik) {
      karar = "Dosya Kanıtla Kapandı (Hüküm Sabit)";
      clientReaction = vr.solved || "Müvekkil: \"Elindeki belgelerle artık harekete geçebilirim. Teşekkür ederim.\"";
    } else if (kisi && neden && kanitYetersiz) {
      karar = "Yetersiz Beyyine — Beraat (Berâet-i Zimmet)";
      clientReaction = vr.noEvidence || "Müvekkil: \"Doğru kişiyi söylüyor olabilirsin ama belgesiz kimsenin karşısına çıkamam!\"";
    } else if (kisi && neden && teyitEksik) {
      karar = "Eksik Teyit — Hüküm Kesinleşmedi";
      clientReaction = vr.partialChain || "Müvekkil: \"Belgeleri getirmişsin ama panoda bunları birbirine bağlamamışsın; kurulda hikâyeyi nasıl birleştireceğim?\"";
    } else if (kisi && neden) {
      karar = "Eksik Kanıt Zinciri (Şüphe Giderilemedi)";
      clientReaction = vr.partialChain || "Müvekkil: \"Yönün doğru ama zincirde eksik belgeler var; kurulda sorulursa açıklayamam.\"";
    } else if (kisi || neden) {
      karar = "Kısmen Doğru Tespit (Hüküm Kurulamadı)";
      clientReaction = vr.wrong || "Müvekkil: \"Bir kısmı oturuyor ama diğer parçalar elimizdeki kayıtlarla çelişiyor.\"";
    } else {
      karar = "Yanlış Tespit — Beraat Asıldır";
      clientReaction = vr.wrong || "Müvekkil: \"Dur bir dakika... Bu sonuca göre masum birini suçluyor olabiliriz.\"";
    }

    const fiqhRationale = kanitYetersiz
      ? "Berâet-i zimmet asıldır; tek başına zayıf emare veya eksik beyyineyle kişi aleyhine hüküm kurulamaz, şüphe giderilmeden suçlama yapılamaz."
      : teyitEksik
        ? "Belgeler tek tek sunulsa da aralarındaki zaman ve sebep bağlantısı panoda en az 3 teyitle kurulmadığı için hüküm kesinleşmedi."
        : kapsam < gerekli.length
          ? "Bazı zorunlu halkalar eksik kaldığından şüphe bütünüyle ortadan kalkmadı; zincir tamamlanmadan kesin hüküm verilemez."
          : "İspat yükü yerine getirildi; sunulan kuvvetli kayıtlar ve panodaki teyit zinciri şüpheyi gidererek hükmü sabit kıldı.";

    const fiqhVerdict = {
      beraatAsildi: kisi && !kanitYetersiz && kapsam === gerekli.length && !teyitEksik,
      supheGiderildi: !kanitYetersiz && !teyitEksik && tuzakSayisi === 0,
      teyitYeterli: !teyitEksik,
      strongCount,
      weakCount,
      weightPenalty,
      summary: fiqhRationale,
    };

    if (!kisi) {
      const crisisFb = kriz1Active ? (T.crisis?.wrongSuspectFeedback || {})[suspectId] : null;
      mesajlar.push(crisisFb || (T.wrongSuspectFeedback || {})[suspectId] || "Seçtiğin kişiyi suçlayan zorunlu bir delil zinciri yok; belgelere tekrar bak.");
    }
    if (!neden) {
      const secilen = this.c.causes.find((c) => c.id === causeId);
      mesajlar.push(`Önerdiğin neden ("${secilen ? secilen.label : causeId}") eldeki sistem kayıtlarıyla örtüşmüyor.`);
    }
    if (kanitYetersiz) mesajlar.push("Dayanaksız iddia: zorunlu kanıt belgelerinin yarısından azını dosyaya koydun, müvekkil bu raporla işlem yapamaz.");
    else if (kapsam < gerekli.length) {
      const eksik = gerekli.filter((e) => !sec.has(e)).join(", ");
      mesajlar.push(`Kanıt zincirinde eksik halka(lar) var (${eksik}); müvekkil toplantıda bu boşluğu savunamaz.`);
    }
    if (tuzakSayisi) mesajlar.push(`${tuzakSayisi} belge olayla ilgisiz (yanlış iz): bunları masaya koymak dosyanın inandırıcılığını zayıflattı.`);
    if (invalidSelected.length) mesajlar.push(`Geçersiz delil(ler) (${invalidSelected.join(", ")}) yanlış zaman damgası nedeniyle doğru kanıt sayılmadı.`);
    if (invalidDeductions.length) mesajlar.push(`Geçersiz delile dayanan ${invalidDeductions.length} pano bağlantısı (${invalidDeductions.map((d) => d.id).join(", ")}) uyarı aldı ve hükme esas alınmadı.`);
    if (sameSourceDeductions.length) mesajlar.push(`Aynı kaynaktan gelen delil uyarısı: ${sameSourceDeductions.map((d) => d.id).join(", ")} bağlantıları aynı kaynaktan çıktığı için bağımsız doğrulama sayısında tek sayıldı (bağımsız doğrulama: ${independentCount}).`);
    if (retractionAffectedDeductions.length) mesajlar.push(`Tanık geri çekilmesi uyarısı: ${retractionAffectedDeductions.map((d) => d.id).join(", ")} bağlantıları geri çekilen eski ifadeyle ilişkili olduğu için şüpheli olarak işaretlendi.`);
    if (cikarim < 3) mesajlar.push(`Panoda yalnızca ${cikarim} geçerli bağlantı kurdun; müvekkile olayın akışını göstermek için en az 3 bağlantı gerekir.`);

    const guven = confidence || "orta";
    let guvenNotu = "";
    if (guven === "yüksek" && puan < 70) guvenNotu = "Riskli güvence: Kesin kanıt var dedin ama elindeki belgeler bu iddiayı taşımıyor; müvekkil haksız işlem yapma riskiyle karşı karşıya.";
    else if (guven === "düşük" && puan >= 90) guvenNotu = "Elindeki belgeler taş gibi sağlamdı; müvekkiline çok daha güçlü bir güvence verebilirdin.";
    else if (puan >= 70 && guven === "yüksek") guvenNotu = "Verdiğin güvence, masaya koyduğun belgelerin gücüyle tam uyumlu.";
    else guvenNotu = "Verdiğin güvence düzeyi mevcut kanıtların gücüyle dengeli.";

    const evidenceRoles = [...sec].map((id) => ({ id, role: this.evidenceRole(id), title: this.evById.get(id)?.title || id }));

    const crisisExplanation = kriz1Active && (T.crisis?.explanation || invalidSelected.length || invalidDeductions.length)
      ? (T.crisis?.explanation || "Yanlış zaman damgalı geçersiz deliller doğru kanıt sayılmadı ve bunlara dayanan bağlantılar uyarı aldı.")
      : null;

    const r = {
      puan, karar, clientReaction, fiqhVerdict, crisisExplanation,
      invalidSelected, invalidDeductions: invalidDeductions.map((d) => d.id),
      sameSourceDeductions: sameSourceDeductions.map((d) => d.id), independentCount,
      retractionAffectedDeductions: retractionAffectedDeductions.map((d) => d.id),
      kisi, neden, kapsam, gerekliSayisi: gerekli.length, destekSayisi, tuzakSayisi, cikarim,
      breakdown, evidenceRoles, hintsUsed: this.state.hintsUsed,
      mesajlar, guvenNotu, aciklama: T.explanation, zaman: T.timeline,
      secim: { suspectId, causeId, evidenceIds: [...sec], confidence: guven },
    };
    this.state.report = r;
    return r;
  }

  /* W-K8: Oyun ortasında güncel vaka JSON'u yükler; karşılığı olan ilerlemeyi korur, olmayanları bildirir. */
  updateCaseData(newCaseData) {
    const v = validateCase(newCaseData);
    if (!v.ok) return { ok: false, errors: v.errors, warnings: v.warnings };
    const next = normalizeCase(newCaseData);
    const nextEvIds = new Set(next.evidence.map((e) => e.id));
    const nextDlgIds = new Set(next.dialogues.map((d) => d.id));
    const nextDedIds = new Set(next.deductions.map((d) => d.id));
    const nextSuIds = new Set(next.suspects.map((s) => s.id));
    const nextCauseIds = new Set(next.causes.map((x) => x.id));

    const dropped = { evidence: [], dialogues: [], deductions: [], notes: [], weights: [], report: false };
    const keptDisc = [];
    for (const id of this.state.discovered) {
      if (nextEvIds.has(id)) keptDisc.push(id);
      else dropped.evidence.push(id);
    }
    const addedEvidence = [];
    for (const e of next.evidence) {
      if (!e.locked && !keptDisc.includes(e.id)) { keptDisc.push(e.id); addedEvidence.push(e.id); }
    }

    const keptAsked = [];
    const keptShown = {};
    for (const id of this.state.asked) {
      if (nextDlgIds.has(id)) {
        keptAsked.push(id);
        if (this.state.shown[id] !== undefined) keptShown[id] = this.state.shown[id];
      } else {
        dropped.dialogues.push(id);
      }
    }

    const keptDed = [];
    for (const id of this.state.deductions) {
      if (nextDedIds.has(id)) keptDed.push(id);
      else dropped.deductions.push(id);
    }

    const keptNotes = {};
    for (const [k, val] of Object.entries(this.state.notes || {})) {
      if (nextEvIds.has(k)) keptNotes[k] = val;
      else dropped.notes.push(k);
    }

    const keptWeights = {};
    for (const [k, val] of Object.entries(this.state.weights || {})) {
      if (nextEvIds.has(k)) keptWeights[k] = val;
      else dropped.weights.push(k);
    }

    let keptReport = this.state.report;
    if (keptReport && (!nextSuIds.has(keptReport.secim?.suspectId) || !nextCauseIds.has(keptReport.secim?.causeId))) {
      keptReport = null;
      dropped.report = true;
    }

    this.c = next;
    this.evById = new Map(next.evidence.map((e) => [e.id, e]));
    this.pairs = new Map(next.deductions.map((d) => [cift(...d.evidenceIds), d]));
    this.state = {
      ...this.state,
      caseId: next.id,
      discovered: keptDisc,
      asked: keptAsked,
      shown: keptShown,
      deductions: keptDed,
      notes: keptNotes,
      weights: keptWeights,
      report: keptReport,
    };
    return {
      ok: true,
      warnings: v.warnings,
      addedEvidence,
      dropped,
      preserved: {
        discovered: keptDisc.length,
        asked: keptAsked.length,
        deductions: keptDed.length,
        notes: Object.keys(keptNotes).length,
      },
    };
  }

  reset() {
    this.state.discovered = this.c.evidence.filter((e) => !e.locked).map((e) => e.id);
    this.state.asked = []; this.state.shown = {}; this.state.deductions = []; this.state.attempts = [];
    this.state.weights = {};
    this.state.vault = []; this.state.archived = []; this.state.discoveredAt = {}; this.state.activeSec = 0;
    this.state.retracted = false;
    this.state.hintsUsed = 0; this.state.elapsedSec = 0; this.state.report = null;
    this.undoStack = [];
  }
}
