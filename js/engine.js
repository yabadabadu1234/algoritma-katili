/* Vaka motoru: arayüzden ve yapay zekâdan bağımsızdır.
   Doğruluk yalnız vaka dosyasındaki sabit gerçeklerden gelir. */

export const RED_ALANLARI = ["id", "title", "brief", "causes", "truth", "suspects", "evidence", "dialogues", "deductions"];

const sirala = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const cift = (a, b) => [a, b].sort(sirala).join("|");

/* Dışarıdan yüklenen JSON dosyasını denetler; hata ve uyarıları açıkça söyler. */
export function validateCase(c) {
  const errors = [];
  const warnings = [];
  if (!c || typeof c !== "object") return { ok: false, errors: ["Dosya bir vaka nesnesi değil."], warnings };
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
    if (!Array.isArray(e.tags)) warnings.push(`Delil ${e.id}: etiket listesi yok.`);
  }
  for (const s of c.suspects) {
    const n = c.dialogues.filter((d) => d.suspectId === s.id).length;
    if (n < 3) warnings.push(`${s.name || s.id}: ${n} soru var; şartname en az 3 ister.`);
  }
  for (const d of c.dialogues) {
    if (!suIds.has(d.suspectId)) errors.push(`Soru ${d.id}: bilinmeyen şüpheli "${d.suspectId}".`);
    for (const u of d.unlocks || []) if (!evIds.has(u)) errors.push(`Soru ${d.id}: bilinmeyen delil "${u}" açılmak isteniyor.`);
  }
  for (const d of c.deductions) {
    if (!Array.isArray(d.evidenceIds) || d.evidenceIds.length !== 2) errors.push(`Çıkarım ${d.id}: tam iki delil kimliği gerekir.`);
    else for (const e of d.evidenceIds) if (!evIds.has(e)) errors.push(`Çıkarım ${d.id}: bilinmeyen delil "${e}".`);
  }
  const t = c.truth || {};
  if (!suIds.has(t.culpritId)) errors.push(`Gerçek: bilinmeyen sorumlu "${t.culpritId}".`);
  if (!causeIds.has(t.causeId)) errors.push(`Gerçek: bilinmeyen neden "${t.causeId}".`);
  for (const e of t.requiredEvidence || []) if (!evIds.has(e)) errors.push(`Gerçek: bilinmeyen zorunlu delil "${e}".`);
  if (!(t.requiredEvidence || []).length) errors.push("Gerçek: zorunlu delil listesi boş.");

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
    this.c = caseData;
    const s = saved && saved.caseId === caseData.id ? saved : null;
    this.state = {
      caseId: caseData.id,
      discovered: s ? [...s.discovered] : caseData.evidence.filter((e) => !e.locked).map((e) => e.id),
      asked: s ? [...s.asked] : [],
      shown: s ? { ...s.shown } : {}, // soru kimliği → ekranda gösterilen cevap metni
      deductions: s ? [...s.deductions] : [],
      attempts: s ? [...s.attempts] : [],
      report: s ? s.report : null,
    };
    this.evById = new Map(caseData.evidence.map((e) => [e.id, e]));
    this.pairs = new Map(caseData.deductions.map((d) => [cift(...d.evidenceIds), d]));
  }

  evidence(id) { return this.evById.get(id); }
  visibleEvidence() { return this.state.discovered.map((i) => this.evById.get(i)).filter(Boolean); }
  lockedCount() { return this.c.evidence.length - this.state.discovered.length; }
  hasAsked(id) { return this.state.asked.includes(id); }

  ask(dialogueId, shownText) {
    const d = this.c.dialogues.find((x) => x.id === dialogueId);
    if (!d) throw new Error("Bilinmeyen soru: " + dialogueId);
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
    this.state.deductions.push(d.id);
    this.state.attempts.push({ a, b, ok: true });
    return { status: "bulundu", deduction: d, message: d.finding };
  }

  deductions() { return this.state.deductions.map((i) => this.c.deductions.find((d) => d.id === i)).filter(Boolean); }

  /* Zaman çizelgesi: ilan edilmiş sabit olaylar + ulaşılan delillerin saatleri, saate göre. */
  timeline() {
    const sabit = (this.c.brief.fixed || []).map((f) => ({ t: f.t, text: f.text, kind: "sabit" }));
    const delil = this.visibleEvidence().map((e) => ({ t: e.timestamp, text: `${e.title}`, kind: "delil", id: e.id, type: e.type }));
    return [...sabit, ...delil].sort((x, y) => sirala(x.t, y.t) || (x.kind === "sabit" ? -1 : 1));
  }

  /* Nihaî rapor: tahmin, kanıt ve güven düzeyi; gerekçeli geri bildirim. */
  submit({ suspectId, causeId, evidenceIds, confidence }) {
    const T = this.c.truth;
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

    let puan = 0;
    puan += kisi ? 30 : 0;
    puan += neden ? 20 : 0;
    puan += Math.round((kapsam / gerekli.length) * 30);
    puan += destekSayisi > 0 ? 10 : 0;
    puan += Math.round((Math.min(5, cikarim) / 5) * 10);
    puan -= tuzakSayisi * 5;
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
      mesajlar.push(`Seçtiğin neden ("${secilen ? secilen.label : causeId}") kayıtlarla örtüşmüyor. 08:42 ve 09:00 kayıtlarına yeniden bak.`);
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

    const r = {
      puan, karar, kisi, neden, kapsam, gerekliSayisi: gerekli.length, destekSayisi, tuzakSayisi, cikarim,
      mesajlar, guvenNotu, aciklama: T.explanation, zaman: T.timeline, secim: { suspectId, causeId, evidenceIds: [...sec], confidence: guven },
    };
    this.state.report = r;
    return r;
  }

  reset() {
    this.state.discovered = this.c.evidence.filter((e) => !e.locked).map((e) => e.id);
    this.state.asked = []; this.state.shown = {}; this.state.deductions = []; this.state.attempts = []; this.state.report = null;
  }
}
