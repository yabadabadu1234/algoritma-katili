import { FIQH_CLASSES, Game, validateCase } from "./engine.js";
import { yenidenSoyle } from "./ai.js";
import { DEFAULT_FLAGS, DIFFICULTIES, mergeFlags, parseUrlOverrides } from "./features.js";
import { createStorage } from "./storage.js";
import { BADGES, emptyStats, recordRun, summarizeStats } from "./stats.js";
import { reportToClipboardText, reportToJson, reportToMarkdown } from "./export.js";
import { formatDuration, t } from "./i18n.js";

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const depo = createStorage();
const urlOv = parseUrlOverrides(typeof location !== "undefined" ? location.search : "");

const VARSAYILAN_AYAR = {
  ai: false, key: "", model: "gemini-flash-latest", timeout: 8, delay: 0.6,
  theme: "auto", font: "normal",
};
let ayar = { ...VARSAYILAN_AYAR, ...depo.read("ak.ayar", {}), ...(urlOv.settings || {}) };
let flags = mergeFlags(depo.read("ak.flags", {}), urlOv.flags);
if (urlOv.settings?.ai !== undefined) flags.aiEnabled = urlOv.settings.ai;
let stats = { ...emptyStats(), ...depo.read("ak.stats", {}) };

const U = {
  game: null, vakaListesi: [], seciliSuphe: null, suzgec: "hepsi", arama: "",
  acik: new Set(), slotA: null, slotB: null, sekme: "vaka", yeni: new Set(),
  sonMesaj: null, yaziyor: null, bekleyen: null, aiNotu: null,
  lastHint: null, tabScroll: {}, lastFocus: null,
};

let timerHandle = null;
let expiryHandle = null;
let searchDebounce = null;

function applyPreferences() {
  const root = document.documentElement;
  if (flags.highContrast) root.setAttribute("data-theme", "high-contrast");
  else if (ayar.theme && ayar.theme !== "auto") root.setAttribute("data-theme", ayar.theme);
  else root.removeAttribute("data-theme");
  if (ayar.font && ayar.font !== "normal") root.setAttribute("data-font", ayar.font);
  else root.removeAttribute("data-font");
  if (flags.reducedMotion) root.setAttribute("data-motion", "reduce");
  else root.removeAttribute("data-motion");
  $("#b-rehber").textContent = t("nav.how");
  $("#b-ayar").textContent = t("nav.settings");
  $("#b-istatistik").textContent = t("nav.stats");
  $("#b-istatistik").hidden = !flags.stats;
  const tabMap = { vaka: "tab.case", arsiv: "tab.archive", sorgu: "tab.interrogate", pano: "tab.board", zaman: "tab.timeline" };
  $$(".sekmeler button").forEach((b) => { if (tabMap[b.dataset.sekme]) b.textContent = t(tabMap[b.dataset.sekme]); });
  const aiBadge = $("#ai-durum");
  const aiOn = Boolean(ayar.ai && ayar.key);
  aiBadge.textContent = aiOn ? t("status.aiOn") : t("status.aiOff");
  aiBadge.classList.toggle("ai-acik", aiOn);
}

function announce(msg) {
  const el = $("#sr-duyuru");
  if (el) { el.textContent = ""; setTimeout(() => { el.textContent = msg; }, 30); }
}

/* ---- Vaka yükleme ---- */
async function vakalariYukle() {
  const liste = [];
  try {
    const m = await (await fetch("data/cases.json")).json();
    for (const dosya of m.cases) {
      const c = await (await fetch("data/" + dosya)).json();
      const v = validateCase(c);
      if (v.ok) liste.push(c); else console.warn("Vaka geçersiz:", dosya, v.errors);
    }
  } catch (e) { console.error(e); }
  const ozel = depo.read("ak.ozelVaka", null);
  if (ozel && validateCase(ozel).ok) {
    const idx = liste.findIndex((x) => x.id === ozel.id);
    if (idx >= 0) liste[idx] = ozel; else liste.push(ozel);
  }
  return liste;
}

function startTimer() {
  clearInterval(timerHandle);
  const el = $("#zamanlayici");
  if (!flags.timer) { el.hidden = true; return; }
  el.hidden = false;
  const tick = () => {
    if (!U.game || U.game.state.report) return;
    U.game.state.elapsedSec = (U.game.state.elapsedSec || 0) + 1;
    const rem = Math.max(0, (flags.timerSeconds || 900) - U.game.state.elapsedSec);
    const lbl = U.game.c.client?.deadlineLabel || "Kriz toplantısı";
    el.textContent = `⏱️ ${lbl}: ${formatDuration(rem)}`;
    el.classList.toggle("zaman-uyari", rem <= 60);
    if (U.game.state.elapsedSec % 5 === 0) kaydet();
    if (rem === 0) {
      clearInterval(timerHandle);
      tost(`⏱️ ${U.game.c.client?.name || "Müvekkil"}: "Toplantı başladı, elindekilerle raporu sun!"`);
    }
  };
  const rem0 = Math.max(0, (flags.timerSeconds || 900) - (U.game?.state.elapsedSec || 0));
  const lbl0 = U.game?.c.client?.deadlineLabel || "Kriz toplantısı";
  el.textContent = `⏱️ ${lbl0}: ${formatDuration(rem0)}`;
  timerHandle = setInterval(tick, 1000);
}

function startExpiryTimer() {
  clearInterval(expiryHandle);
  if (!flags.kriz2Expiry) return;
  expiryHandle = setInterval(() => {
    if (!U.game || U.game.state.report) return;
    const ttl = Math.max(10, Number(flags.kriz2TtlSeconds) || 120);
    const arsivlenen = U.game.tickExpiry(ttl, true);
    if (arsivlenen.length) {
      kaydet();
      cizArsiv();
      tost(`📦 Süresi dolan delil arşivlendi: ${arsivlenen.join(", ")} (arşivden geri getirilebilir).`);
    } else {
      $$(".kalan-sure[data-ev]").forEach((el) => {
        const rem = U.game.evidenceRemainingSec(el.dataset.ev, ttl);
        if (rem !== null && Number.isFinite(rem)) el.textContent = `⏳ ${formatDuration(rem)}`;
      });
    }
    if (U.game.state.activeSec % 5 === 0) kaydet();
  }, 1000);
}

function oyunuBaslat(caseData) {
  const rawSave = depo.read("ak.kayit." + caseData.id, null);
  const kayit = depo.sanitizeSaveState(rawSave, caseData.id);
  U.game = new Game(caseData, kayit);
  if (urlOv.difficulty) U.game.setDifficulty(urlOv.difficulty);
  if (urlOv.kriz3Now) U.game.triggerRetraction(flags.kriz3Retraction);
  U.seciliSuphe = caseData.suspects[0].id;
  U.slotA = U.slotB = null; U.sonMesaj = null; U.lastHint = null; U.yeni.clear(); U.acik.clear();
  $("#vaka-baslik").textContent = caseData.title;
  $("#vaka-alt").textContent = `${caseData.brief.company} · ${t("app.subtitle")}`;
  document.title = caseData.title;
  hepsiniCiz();
  startTimer();
  startExpiryTimer();
}

function kaydet() {
  if (!U.game) return;
  const res = depo.write("ak.kayit." + U.game.c.id, U.game.state);
  if (res.firstWarning) tost("⚠️ Tarayıcı depolama alanı dolu; ilerleme yalnız bu oturumda tutuluyor.");
}

/* ---- Biçimlendiriciler ---- */
function highlightSearch(text, q) {
  const safe = esc(text);
  if (!q) return safe;
  const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return safe.replace(new RegExp(`(${escapedQ})`, "gi"), "<mark>$1</mark>");
}

function formatEvidenceContent(text, q) {
  let html = highlightSearch(text, q);
  html = html.replace(/\b(\d{2}:\d{2}(?::\d{2})?)\b/g, '<span class="log-time">$1</span>');
  html = html.replace(/\b(UYARI|YÜKSEK ALARM|HATA|KeyError|HTTP 500|HAYIR)\b/g, '<span class="log-err">$1</span>');
  html = html.replace(/\b(SONUÇ|Erişim reddedildi|atlandı|KAPALI)\b/g, '<span class="log-warn">$1</span>');
  html = html.replace(/\b(OK|durum=OK)\b/g, '<span class="log-ok">$1</span>');
  return html;
}

/* ---- Çizim ---- */
function hepsiniCiz() {
  cizVaka(); cizSorgu(); cizPano(); cizArsiv(); cizZaman();
  cizUst(); cizOneriCubugu(); cizMiniPano(); cizSekmeNoktalari();
}

function cizUst() {
  const g = U.game; const toplam = g.c.evidence.length;
  $("#ilerleme").textContent = t("status.progress", {
    disc: g.state.discovered.length, total: toplam,
    ded: g.state.deductions.length, dedTotal: g.c.deductions.length,
  });
}

function cizOneriCubugu() {
  const msg = U.game.getClientReaction();
  $("#oneri-cubugu").innerHTML = `<span>💬 ${esc(msg)}</span><a href="editor.html" class="alt" style="color:var(--bilgi)">🛠️ ${esc(t("nav.editor"))}</a>`;
}

function cizMiniPano() {
  const el = $("#mini-pano");
  if (!U.slotA && !U.slotB) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<span>🧵 ${esc(t("board.miniTitle"))} <b>${esc(U.slotA || "—")}</b> ⟷ <b>${esc(U.slotB || "—")}</b></span>
    <div class="satir">
      ${U.slotA && U.slotB ? `<button class="dugme kucuk" type="button" id="b-mini-bagla">${esc(t("board.miniLink"))}</button>` : ""}
      <button class="dugme ikincil kucuk" type="button" data-sekme="pano">${esc(t("board.miniGo"))}</button>
    </div>`;
}

function cizVaka() {
  const g = U.game, c = g.c, b = c.brief, cl = c.client;
  const diff = DIFFICULTIES[g.state.difficulty] || DIFFICULTIES.dedektif;
  const hintsLeft = Math.max(0, diff.maxHints - g.state.hintsUsed);

  const vakaKartlari = U.vakaListesi.length > 1 ? `<div class="satir" style="margin:8px 0">
    <label for="v-secim" class="ipucu" style="margin:0">Çağrı:</label>
    <select id="v-secim" style="flex:1;min-height:44px" aria-label="${esc(t("case.select"))}">
      ${U.vakaListesi.map((vc) => {
        const st = stats.solvedCases?.[vc.id];
        return `<option value="${esc(vc.id)}" ${vc.id === c.id ? "selected" : ""}>${esc(vc.title)}${st ? ` (🤝 %${st.bestScore})` : ""}</option>`;
      }).join("")}
    </select>
  </div>` : "";

  $("#p-vaka").innerHTML = `
    <h2 id="h-vaka">📁 ${esc(t("case.summary"))}</h2>
    <p class="ipucu">${esc(b.company)} · ${esc(b.date)}</p>
    ${vakaKartlari}
    <div class="muvekkil-kart">
      <div class="muv-ust"><span style="font-size:22px" aria-hidden="true">${esc(cl.emoji || "😰")}</span>
        <div><b>${esc(cl.name)}</b> <small class="ipucu">(${esc(cl.role)})</small></div></div>
      <div>${esc(cl.openingMessage || b.summary)}</div>
      ${(cl.stakes || cl.initialHunch || cl.blindSpot) ? `<details class="muv-detay"><summary>Müvekkilin durumu, ilk şüphesi ve sınırı</summary>
        ${cl.stakes ? `<div class="muv-kor"><b>${esc(t("case.stakes"))}</b> ${esc(cl.stakes)}</div>` : ""}
        ${cl.initialHunch ? `<div class="muv-kor"><b>${esc(t("case.hunch"))}</b> "${esc(cl.initialHunch)}"</div>` : ""}
        ${cl.blindSpot ? `<div class="muv-kor"><b>${esc(t("case.blindSpot"))}</b> "${esc(cl.blindSpot)}"</div>` : ""}
      </details>` : ""}
    </div>
    <p class="ozet">${esc(b.summary)}</p>
    <div class="hedef"><b>${esc(t("case.goal"))}</b> ${esc(b.goal)}</div>
    <div class="satir" style="margin-top:10px">
      <label for="v-zorluk" class="ipucu" style="margin:0">${esc(t("case.strictness"))}</label>
      <select id="v-zorluk" style="width:auto;min-height:38px">
        ${Object.values(DIFFICULTIES).map((d) => `<option value="${d.id}" ${g.state.difficulty === d.id ? "selected" : ""}>${esc(t(d.labelKey))}</option>`).join("")}
      </select>
    </div>
    ${U.lastHint ? `<div class="sonuc-kutu iyi" role="status">💬 ${esc(U.lastHint)}</div>` : ""}
    <div class="satir" style="margin-top:12px">
      <button class="dugme" id="b-rapor" type="button">${esc(t("case.submit"))}</button>
      ${flags.hints ? `<button class="dugme ikincil" id="b-ipucu" type="button" ${hintsLeft <= 0 ? "disabled" : ""}>💬 ${esc(t("case.hint", { left: hintsLeft }))}</button>` : ""}
      <button class="dugme ikincil" id="b-sifirla" type="button">${esc(t("case.reset"))}</button>
    </div>`;
}

function cizSorgu() {
  const g = U.game, c = g.c;
  const s = c.suspects.find((x) => x.id === U.seciliSuphe) || c.suspects[0];
  const sorular = c.dialogues.filter((d) => d.suspectId === s.id && (!d.requiresRetraction || (flags.kriz3Retraction && g.state.retracted)));
  const konusma = g.state.asked.map((id) => c.dialogues.find((d) => d.id === id)).filter((d) => d && d.suspectId === s.id);
  const diff = DIFFICULTIES[g.state.difficulty] || DIFFICULTIES.dedektif;
  const ret = flags.kriz3Retraction && g.state.retracted ? c.truth?.retraction : null;

  const sup = c.suspects.map((x) => {
    const celiskiSay = g.contradictionsForSuspect(x.id).length;
    const isaret = g.state.suspectMarks[x.id];
    const retBadge = ret && ret.suspectId === x.id ? `<span class="durum-rozet durum-supheli" style="position:absolute;bottom:6px;right:6px">🔄 İfade Değişti</span>` : "";
    return `<button class="suphe" type="button" data-suphe="${esc(x.id)}" aria-pressed="${x.id === s.id}">
      ${celiskiSay ? `<span class="celiski-rozet" title="Bulunan çelişki">⚡ ${celiskiSay}</span>` : ""}
      ${retBadge}
      <span class="emoji" aria-hidden="true">${esc(x.emoji || "👤")}</span>
      <b>${esc(x.name)} ${isaret ? esc(isaret) : ""}</b>
      <small>${esc(x.role)}</small></button>`;
  }).join("");

  const sorulanSay = sorular.filter((d) => g.hasAsked(d.id)).length;
  const celiskiler = flags.confrontation ? g.contradictionsForSuspect(s.id) : [];

  $("#p-sorgu").innerHTML = `
    <h2 id="h-sorgu">🕵️ ${esc(t("interrogate.title"))}</h2>
    <p class="ipucu">${esc(t("interrogate.hint"))}</p>
    <div class="supheliler">${sup}</div>
    ${ret && ret.suspectId === s.id ? `<div class="sonuc-kutu kotu">🔄 <b>Tanık Geri Çekilme:</b> ${esc(ret.announcement)}</div>` : ""}
    <div class="profil">
      <b>${esc(s.name)}</b> · ${esc(s.role)}<br>${esc(s.profile)}<br>
      ${(s.traits || []).map((tr) => `<span class="etiket">${esc(tr)}</span>`).join("")}
      <div class="satir" style="margin-top:8px">
        <span class="ipucu" style="margin:0">${esc(t("interrogate.markLabel"))}</span>
        ${[["", t("interrogate.markClear")], ["⚠️", t("interrogate.markSuspect")], ["❓", t("interrogate.markWatch")], ["✓", t("interrogate.markCleared")]].map(([mk, lbl]) => `<button type="button" class="dugme ikincil kucuk" data-isaret="${esc(s.id)}:${esc(mk)}" style="min-height:34px;padding:2px 8px">${mk ? mk + " " : ""}${esc(lbl)}</button>`).join("")}
      </div>
    </div>
    ${celiskiler.length ? `<div class="sonuc-kutu kotu">⚡ <b>${esc(t("interrogate.contradiction"))}</b> ${celiskiler.map((x) => esc(x.finding)).join(" ")}</div>` : ""}
    <div class="ipucu">${esc(t("interrogate.questions", { asked: sorulanSay, total: sorular.length }))}</div>
    <div class="sorular">${sorular.map((d) => {
      const kilitli = !g.canAsk(d.id, flags.kriz3Retraction);
      const ipucuRozet = diff.showQuestionHint && (d.unlocks || []).length && !g.hasAsked(d.id) ? `<span class="etiket">🔓 ${esc(t("interrogate.mayHide"))}</span>` : "";
      const yeniDalRozet = d.requiresRetraction ? `<span class="durum-rozet durum-supheli">🆕 Yeni Dal</span>` : "";
      const geriCekildi = ret && ret.retractedDialogueId === d.id ? ` <span class="durum-rozet durum-gecersiz">Geri çekildi</span>` : "";
      return `<button class="soru ${g.hasAsked(d.id) ? "sorulmus" : ""} ${kilitli ? "kilitli-soru" : ""}" type="button" data-soru="${esc(d.id)}" ${U.yaziyor || kilitli ? "disabled" : ""}>
        <span>${kilitli ? `🔒 (${esc(t("interrogate.requires", { reqs: (d.requires || []).join(", ") }))}) ` : ""}${esc(d.question)}${geriCekildi}</span>${yeniDalRozet}${ipucuRozet}
      </button>`;
    }).join("")}</div>
    <div class="konusma" id="konusma" aria-live="polite">${konusma.length ? konusma.map((d) => `
      <div class="balon ben"><span class="kim">${esc(t("interrogate.you"))}</span>${esc(d.question)}</div>
      ${U.bekleyen === d.id ? "" : `<div class="balon o"><span class="kim">${esc(s.name)}</span>${esc(g.state.shown[d.id] || d.answer)}</div>`}`).join("")
      : `<div class="ipucu">${esc(t("interrogate.emptyLog"))}</div>`}
      ${U.yaziyor === s.id ? `<div class="balon o yaziyor">${esc(t("interrogate.thinking", { name: s.name }))}</div>` : ""}
      ${U.aiNotu ? `<div class="ipucu">ℹ️ ${esc(U.aiNotu)}</div>` : ""}</div>`;
  const k = $("#konusma"); if (k) k.scrollTop = k.scrollHeight;
}

function slotHtml(id, harf) {
  const e = id && U.game.evidence(id);
  return `<div class="yuva ${e ? "dolu" : ""}" data-yuva="${harf}" tabindex="0" aria-label="Delil yuvası ${harf}">
    ${e ? `<b>${esc(e.id)} · ${esc(e.title)}</b><small>${esc(e.type)} · ${esc(e.timestamp)}</small>
        <button class="dugme ikincil kucuk" type="button" data-bosalt="${harf}" style="margin-top:6px;align-self:flex-start">${esc(t("board.remove"))}</button>`
      : `<small>${esc(t("board.slotEmpty", { slot: harf }))}</small>`}</div>`;
}

function cizPano() {
  const g = U.game;
  const ded = g.deductions();
  const sonuc = U.sonMesaj ? `<div class="sonuc-kutu ${U.sonMesaj.status === "bulundu" ? "iyi" : U.sonMesaj.status === "yinelendi" ? "" : "kotu"}" role="status">${esc(U.sonMesaj.message)}</div>` : "";
  $("#p-pano").innerHTML = `
    <h2 id="h-pano">🧵 ${esc(t("board.title"))}</h2>
    <p class="ipucu">${esc(t("board.hint"))}</p>
    <div class="yuva-satir">${slotHtml(U.slotA, "A")}<div class="ip" aria-hidden="true">⟷</div>${slotHtml(U.slotB, "B")}</div>
    <div class="satir">
      <button class="dugme" id="b-bagla" type="button" ${U.slotA && U.slotB ? "" : "disabled"}>${esc(t("board.link"))}</button>
      <button class="dugme ikincil kucuk" id="b-geri-al" type="button" ${g.undoStack.length ? "" : "disabled"}>↩️ ${esc(t("board.undo"))}</button>
    </div>
    ${sonuc}
    <h3 style="font-size:.9375rem;margin:14px 0 4px">${esc(t("board.deductions", { count: ded.length, total: g.c.deductions.length }))}${flags.wk4SameSource ? ` · <small class="ipucu">Bağımsız doğrulama: ${g.independentVerificationCount(flags.kriz1Timestamp, true)}</small>` : ""}</h3>
    <div class="cikarimlar">${ded.length ? [...ded].reverse().map((d) => {
      const inv = g.deductionHasInvalid(d, flags.kriz1Timestamp);
      const sameSrc = g.deductionSameSource(d, flags.wk4SameSource);
      const retAff = g.deductionAffectedByRetraction(d, flags.kriz3Retraction);
      return `<div class="cikarim ${d.kind === "çelişki" ? "celiski" : ""} ${inv ? "gecersiz-bag" : ""}"><b>${d.kind === "çelişki" ? "⚡ Tenakuz (Çelişki)" : "🔗 Teyit / Bağ"} · ${esc(d.evidenceIds.join(" ↔ "))}${inv ? " · ⚠️ Geçersiz Delil" : ""}${sameSrc ? " · ⚠️ Aynı Kaynak" : ""}${retAff ? " · 🔄 Etkilenmiş / Şüpheli" : ""}</b>${esc(d.finding)}${inv ? `<div class="hata" style="margin-top:4px">⚠️ Uyarı: Geçersiz delile dayanan bu bağlantı hükme esas alınamaz.</div>` : ""}${sameSrc ? `<div class="uyari" style="margin-top:4px">⚠️ Aynı kaynak (${esc(sameSrc)}): Bu iki delil aynı kaynaktan geldiği için birbirini bağımsız doğrulamıyor.</div>` : ""}${retAff ? `<div class="uyari" style="margin-top:4px">🔄 Uyarı: Tanık ifadesini geri çektiği için bu çıkarım etkilenmiş / şüpheli durumdadır.</div>` : ""}</div>`;
    }).join("")
      : `<div class="bos">${esc(t("board.empty"))}</div>`}</div>`;
}

function usedInDeductionsSet() {
  const s = new Set();
  for (const d of U.game.deductions()) for (const id of d.evidenceIds) s.add(id);
  return s;
}

function arsivSuzulmus() {
  const g = U.game; const q = U.arama.trim().toLowerCase();
  const used = usedInDeductionsSet();
  const sirali = [...g.visibleEvidence()].sort((a, b) => (U.yeni.has(b.id) - U.yeni.has(a.id)) || (a.timestamp < b.timestamp ? -1 : 1));
  return sirali.filter((e) => {
    const matchFilter = U.suzgec === "hepsi"
      || (U.suzgec === "__yeni__" && U.yeni.has(e.id))
      || (U.suzgec === "__kullanilmamis__" && !used.has(e.id))
      || e.type === U.suzgec || (e.tags || []).includes(U.suzgec);
    const matchQ = !q || [e.id, e.title, e.content, e.type, e.source, ...(e.tags || [])].join(" ").toLowerCase().includes(q);
    return matchFilter && matchQ;
  });
}

function cizArsiv() {
  const g = U.game;
  const turler = ["hepsi", "__yeni__", "__kullanilmamis__", ...new Set(g.c.evidence.map((e) => e.type))];
  const etiketAdi = (v) => v === "hepsi" ? t("archive.all") : v === "__yeni__" ? `${t("archive.onlyNew")} (${U.yeni.size})` : v === "__kullanilmamis__" ? t("archive.onlyUnused") : v;
  const liste = arsivSuzulmus();
  const kilitli = g.lockedCount();
  const q = U.arama.trim();
  $("#p-arsiv").innerHTML = `
    <h2 id="h-arsiv">🗄️ ${esc(t("archive.title"))}</h2>
    <p class="ipucu">${esc(t("archive.hint"))}${flags.kriz2Expiry ? ` · <b>🔐 Kanıt Kasası: ${g.state.vault.length}/${g.vaultCapacity(flags.kriz2VaultCapacity)}</b>` : ""}</p>
    <div class="suzgec" role="group" aria-label="Kategori süzgeci">${turler.map((v) => `<button type="button" data-suzgec="${esc(v)}" aria-pressed="${U.suzgec === v}">${esc(etiketAdi(v))}</button>`).join("")}</div>
    <input class="arama" type="search" id="arama" placeholder="${esc(t("archive.searchPlaceholder"))}" value="${esc(U.arama)}" aria-label="Delillerde ara">
    ${liste.length ? liste.map((e) => {
      const acik = U.acik.has(e.id);
      const not = g.state.notes[e.id] || "";
      const tartim = g.state.weights?.[e.id] || "";
      const durum = (flags.kriz1Timestamp || flags.kriz2Expiry) ? g.evidenceStatus(e.id, flags.kriz1Timestamp, flags.kriz2Expiry) : null;
      const inVault = flags.kriz2Expiry && g.state.vault.includes(e.id);
      const isArch = flags.kriz2Expiry && g.state.archived.includes(e.id);
      const rem = flags.kriz2Expiry ? g.evidenceRemainingSec(e.id, flags.kriz2TtlSeconds) : null;
      const durumCls = (durum === "geçersiz" || durum === "arşivlendi") ? "durum-gecersiz" : durum === "şüpheli" ? "durum-supheli" : "durum-dogrulandi";
      const durumTxt = durum === "geçersiz" ? "✗ Geçersiz" : durum === "arşivlendi" ? "📦 Arşivlendi" : durum === "şüpheli" ? "? Şüpheli" : "✓ Doğrulandı";
      const peers = g.sameSourcePeers(e.id, flags.wk4SameSource);
      const retAff = g.evidenceAffectedByRetraction(e.id, flags.kriz3Retraction);
      // Kapalı kartta kalabalığı önlemek için yalnızca kritik/eylem gerektiren tek rozet gösterilir; tüm rozetler kart açılınca görünür.
      const kritikRozet = durum === "geçersiz" ? `<span class="durum-rozet durum-gecersiz">✗ Geçersiz</span>`
        : isArch ? `<span class="durum-rozet durum-gecersiz">📦 Arşivlendi</span>`
        : retAff ? `<span class="durum-rozet durum-supheli">🔄 İfade Değişti</span>`
        : inVault ? `<span class="durum-rozet durum-dogrulandi">🔐 Kasada</span>`
        : rem !== null && Number.isFinite(rem) ? `<span class="durum-rozet durum-supheli kalan-sure" data-ev="${esc(e.id)}">⏳ ${formatDuration(rem)}</span>`
        : "";
      return `<article class="delil ${U.yeni.has(e.id) ? "yeni" : ""} ${U.slotA === e.id ? "secili-a" : ""} ${U.slotB === e.id ? "secili-b" : ""}" draggable="true" data-delil="${esc(e.id)}">
        <button class="delil-baslik" type="button" data-ac="${esc(e.id)}" aria-expanded="${acik}">
          <span><span class="kimlik">${esc(e.id)}</span>${highlightSearch(e.title, q)}${not ? " 📝" : ""}${tartim ? " ⚖️" : ""}${kritikRozet}<br><span class="tur">${esc(e.type)} · ${esc(e.timestamp)}</span></span><span aria-hidden="true">${acik ? "▾" : "▸"}</span></button>
        ${acik ? `<div class="delil-govde"><div class="kaynak-satiri">${esc(t("archive.source"))} ${esc(e.source || "—")}${durum ? ` <span class="durum-rozet ${durumCls}">${durumTxt}</span>` : ""}${peers.length ? ` <span class="durum-rozet durum-supheli">⚠️ Aynı Kaynak</span>` : ""}</div>${durum === "geçersiz" && e.crisisReason ? `<div class="sonuc-kutu kotu">⚠️ ${esc(e.crisisReason)}</div>` : ""}${isArch ? `<div class="sonuc-kutu kotu">📦 Bu belgenin geçerlilik süresi dolduğu için arşivlendi; rapor öncesi geri getirebilirsin.</div>` : ""}${peers.length ? `<div class="sonuc-kutu">⚠️ Aynı kaynak uyarısı (${esc(e.sourceId)}): Bu belge ${esc(peers.join(", "))} ile aynı kaynaktan geliyor; birbirini bağımsız doğrulamıyor.</div>` : ""}${retAff ? `<div class="sonuc-kutu">🔄 Bu belge, tanığın geri çektiği eski ifadeyle ilişkili olduğu için şüpheli / etkilenmiş durumdadır.</div>` : ""}<pre>${formatEvidenceContent(e.content, q)}</pre>
          <div>${(e.tags || []).map((tg) => `<span class="etiket">#${esc(tg)}</span>`).join("")}</div>
          ${flags.kriz2Expiry ? `<div class="satir" style="margin-top:8px">
            ${isArch
              ? `<button class="dugme kucuk" type="button" data-geri-getir="${esc(e.id)}">↩️ Arşivden Geri Getir</button>`
              : `<button class="dugme ikincil kucuk" type="button" data-kasa="${esc(e.id)}">${inVault ? "🔓 Kasadan Çıkar" : "🔐 Kasaya Al"}</button>`}
          </div>` : ""}
          <div class="tartim-satir">
            <label for="w-${esc(e.id)}" class="kaynak-satiri">Bu delili nasıl tartarım?</label>
            <select id="w-${esc(e.id)}" class="tartim-sec" data-tartim="${esc(e.id)}" aria-label="${esc(e.id)} delil tartımı">
              <option value="">Seçilmedi (isteğe bağlı)</option>
              ${Object.entries(FIQH_CLASSES).map(([k, v]) => `<option value="${esc(k)}" ${tartim === k ? "selected" : ""} title="${esc(v.short)}">${esc(v.label)}</option>`).join("")}
            </select>
          </div>
          ${flags.notes ? `<input class="not-alani" type="text" data-not="${esc(e.id)}" placeholder="${esc(t("archive.notePlaceholder"))}" value="${esc(not)}" aria-label="${esc(e.id)} notu">` : ""}
          <div class="satir" style="margin-top:8px">
            <button class="dugme ikincil kucuk" type="button" data-hizli-yuva="${esc(e.id)}">${esc(t("archive.toEmptySlot"))}</button>
            <button class="dugme ikincil kucuk" type="button" data-yuvaya="A:${esc(e.id)}">${esc(t("archive.toSlot", { slot: "A" }))}</button>
            <button class="dugme ikincil kucuk" type="button" data-yuvaya="B:${esc(e.id)}">${esc(t("archive.toSlot", { slot: "B" }))}</button>
          </div></div>` : ""}
      </article>`;
    }).join("") : `<div class="bos">${esc(t("archive.empty"))}</div>`}
    ${kilitli > 0 ? `<div class="kilitli-not">${esc(t("archive.lockedMore", { count: kilitli }))}</div>` : `<div class="kilitli-not">${esc(t("archive.allUnlocked"))}</div>`}`;
}

function cizZaman() {
  const g = U.game; const tl = g.timeline();
  const yuzde = Math.round((g.state.discovered.length / g.c.evidence.length) * 100);
  $("#p-zaman").innerHTML = `
    <h2 id="h-zaman">⏱️ ${esc(t("timeline.title"))}</h2>
    <p class="ipucu">${esc(t("timeline.hint", { pct: yuzde }))}</p>
    <div class="bar" role="progressbar" aria-valuenow="${yuzde}" aria-valuemin="0" aria-valuemax="100" aria-label="Delillere ulaşma oranı"><span style="width:${yuzde}%"></span></div>
    <ol class="zaman">${tl.map((x) => `<li class="${x.kind}"><time>${esc(x.t)}</time>${esc(x.text)}${x.kind === "delil" ? `<br><span class="tur">${esc(x.id)} · ${esc(x.type)}</span>` : ""}</li>`).join("")}</ol>
    <button class="dugme" id="b-rapor2" type="button" style="width:100%">${esc(t("case.submit"))}</button>`;
}

function cizSekmeNoktalari() {
  $$(".sekmeler button").forEach((b) => { const n = b.querySelector(".nokta"); if (n) n.remove(); });
  if (U.yeni.size && U.sekme !== "arsiv") {
    const b = $('.sekmeler [data-sekme="arsiv"]');
    if (b) b.insertAdjacentHTML("beforeend", '<span class="nokta" aria-label="yeni delil"></span>');
  }
}

function sekmeGit(ad) {
  U.tabScroll[U.sekme] = window.scrollY;
  U.sekme = ad;
  $$(".panel").forEach((p) => p.classList.toggle("etkin", p.dataset.panel === ad));
  $$(".sekmeler button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.sekme === ad)));
  if (ad === "arsiv") { U.yeni.clear(); cizSekmeNoktalari(); }
  if (U.tabScroll[ad] !== undefined) window.scrollTo(0, U.tabScroll[ad]);
}

let tostZamani;
function tost(m) {
  const el = $("#tost"); el.textContent = m; el.classList.add("acik");
  clearTimeout(tostZamani); tostZamani = setTimeout(() => el.classList.remove("acik"), 3800);
  announce(m);
}

function openDialog(d) {
  U.lastFocus = document.activeElement;
  d.showModal();
  d.addEventListener("close", () => { if (U.lastFocus && U.lastFocus.focus) U.lastFocus.focus(); }, { once: true });
}

/* ---- Olaylar ---- */
async function soruSor(id) {
  const g = U.game; const d = g.c.dialogues.find((x) => x.id === id);
  const s = g.c.suspects.find((x) => x.id === d.suspectId);
  if (U.yaziyor || !g.canAsk(id, flags.kriz3Retraction)) return;
  U.yaziyor = s.id; U.bekleyen = id; U.aiNotu = null;
  g.state.asked.includes(id) || g.state.asked.push(id);
  cizSorgu();
  const bekle = Math.max(0, Number(ayar.delay) || 0) * 1000;
  const [cevap] = await Promise.all([
    yenidenSoyle({ suspect: s, soru: d.question, kayitliCevap: d.answer, vaka: g.c, ayar: { ...ayar, ai: ayar.ai && flags.aiEnabled } }),
    new Promise((r) => setTimeout(r, bekle)),
  ]);
  const sonuc = g.ask(id, cevap.metin, flags.kriz3Retraction);
  U.yaziyor = null; U.bekleyen = null; U.aiNotu = cevap.neden || null;
  for (const e of sonuc.unlocked) U.yeni.add(e.id);
  const ret = g.checkRetractionTrigger(flags.kriz3Retraction);
  kaydet(); hepsiniCiz();
  if (ret) tost(`🔄 ${ret.announcement}`);
  else if (sonuc.unlocked.length) tost(`🔓 Yeni delil: ${sonuc.unlocked.map((e) => e.id + " · " + e.title).join(", ")}`);
}

function yuvayaKoy(harf, id) {
  if (!U.game.state.discovered.includes(id)) return;
  if (harf === "A") U.slotA = id; else U.slotB = id;
  U.sonMesaj = null; cizPano(); cizArsiv(); cizMiniPano();
}

function hizliYuvayaKoy(id) {
  if (!U.slotA || U.slotA === id) yuvayaKoy("A", id);
  else yuvayaKoy("B", id);
  tost(`${id} panoya konuldu.`);
}

function bagla() {
  const r = U.game.link(U.slotA, U.slotB, flags.kriz1Timestamp, flags.wk4SameSource, flags.kriz3Retraction);
  U.sonMesaj = r;
  if (r.status === "bulundu") { tost(r.invalidWarning || r.sameSourceWarning || r.retractionWarning ? "⚠️ Bağlantı kuruldu (uyarıyı kontrol et)." : "🧵 Yeni çıkarım kuruldu."); U.slotA = U.slotB = null; }
  kaydet(); hepsiniCiz();
}

function raporAc() {
  const g = U.game, c = g.c, cl = c.client; const d = $("#d-sonuc");
  const r = g.state.report;
  if (r) { sonucGoster(r); return; }
  d.innerHTML = `<form class="d-ic" method="dialog" id="f-rapor">
    <div class="d-ust"><h2 id="h-sonuc">⚖️ ${esc(t("report.title"))}</h2><button class="dugme ikincil kucuk" value="kapat" type="submit" formnovalidate>${esc(t("nav.close"))}</button></div>
    <p class="ipucu">${esc(t("report.intro", { name: cl.name }))}</p>
    ${g.deductions().length < 3 ? `<p class="uyari">${esc(t("report.warnFew", { count: g.deductions().length }))}</p>` : ""}
    <fieldset><legend>${esc(t("report.q1"))}</legend>${c.suspects.map((s) => `<label class="secenek"><input type="radio" name="kisi" value="${esc(s.id)}" required><span><b>${esc(s.name)}</b> · ${esc(s.role)}</span></label>`).join("")}</fieldset>
    <fieldset><legend>${esc(t("report.q2"))}</legend>${c.causes.map((x) => `<label class="secenek"><input type="radio" name="neden" value="${esc(x.id)}" required><span><b>${esc(x.label)}</b><br><small class="ipucu">${esc(x.hint || "")}</small></span></label>`).join("")}</fieldset>
    <fieldset><legend>${esc(t("report.q3"))}</legend>${g.visibleEvidence().map((e) => {
      const durum = (flags.kriz1Timestamp || flags.kriz2Expiry) ? g.evidenceStatus(e.id, flags.kriz1Timestamp, flags.kriz2Expiry) : null;
      const durumBadge = durum ? ` <span class="durum-rozet ${(durum === "geçersiz" || durum === "arşivlendi") ? "durum-gecersiz" : durum === "şüpheli" ? "durum-supheli" : "durum-dogrulandi"}">${durum === "geçersiz" ? "✗ Geçersiz" : durum === "arşivlendi" ? "📦 Arşivlendi" : durum === "şüpheli" ? "? Şüpheli" : "✓ Doğrulandı"}</span>` : "";
      return `<label class="secenek"><input type="checkbox" name="kanit" value="${esc(e.id)}"><span><b>${esc(e.id)}</b> · ${esc(e.title)}${durumBadge} <small class="ipucu">(${esc(e.type)} · ${esc(e.timestamp)})</small></span></label>`;
    }).join("")}</fieldset>
    <fieldset><legend>${esc(t("report.q4"))}</legend>${[
      ["düşük", t("report.confLow")],
      ["orta", t("report.confMed")],
      ["yüksek", t("report.confHigh")],
    ].map(([k, lbl]) => `<label class="secenek"><input type="radio" name="guven" value="${k}" ${k === "orta" ? "checked" : ""}><span>${esc(lbl)}</span></label>`).join("")}</fieldset>
    <button class="dugme" type="submit" value="sun">${esc(t("report.submitBtn"))}</button></form>`;
  openDialog(d);
  $("#f-rapor").addEventListener("submit", (ev) => {
    if (ev.submitter && ev.submitter.value === "kapat") return;
    ev.preventDefault();
    const f = new FormData(ev.target);
    const rr = g.submit({ suspectId: f.get("kisi"), causeId: f.get("neden"), evidenceIds: f.getAll("kanit"), confidence: f.get("guven"), kriz1Active: flags.kriz1Timestamp, kriz2Active: flags.kriz2Expiry, kriz3Active: flags.kriz3Retraction, wk4Active: flags.wk4SameSource });
    stats = recordRun(stats, {
      caseId: c.id, caseTitle: c.title, report: rr, deductions: g.deductions(),
      hintsUsed: g.state.hintsUsed, difficulty: g.state.difficulty, elapsedSec: g.state.elapsedSec,
    });
    depo.write("ak.stats", stats);
    kaydet(); sonucGoster(rr);
  });
}

function downloadText(filename, content, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  URL.revokeObjectURL(a.href);
}

function sonucGoster(r) {
  const g = U.game; const d = $("#d-sonuc"); const c = g.c;
  const adlar = Object.fromEntries(c.suspects.map((s) => [s.id, s.name]));
  const bd = r.breakdown || {};
  d.innerHTML = `<div class="d-ic">
    <div class="d-ust"><h2 id="h-sonuc">📋 ${esc(t("report.resultTitle"))}</h2><form method="dialog"><button class="dugme ikincil kucuk">${esc(t("nav.close"))}</button></form></div>
    <div class="muvekkil-tepki">${esc(r.clientReaction || "")}${r.fiqhVerdict ? `<p class="ipucu" style="margin:6px 0 0;color:var(--metin)">${esc(r.fiqhVerdict.summary)}</p>` : ""}</div>
    <div class="satir" style="justify-content:space-between">
      <div><b>${esc(r.karar)}</b></div>
      <div class="puan" style="font-size:2rem">%${r.puan}<small style="font-size:14px;color:var(--soluk)"> ${esc(t("report.strength"))}</small></div>
    </div>
    <div class="dagilim">
      <div>${esc(t("report.culprit"))}<b>${esc(r.kisi ? t("report.verified") : t("report.mismatch"))}</b></div>
      <div>${esc(t("report.cause"))}<b>${esc(r.neden ? t("report.verified") : t("report.mismatch"))}</b></div>
      <div>${esc(t("report.reqEv"))}<b>${r.kapsam}/${r.gerekliSayisi}</b></div>
      <div>${esc(t("report.supLinks"))}<b>${r.destekSayisi} / ${r.cikarim}${flags.wk4SameSource && r.independentCount !== undefined ? ` (Bağımsız: ${r.independentCount})` : ""}</b></div>
      <div>${esc(t("report.decoyHints"))}<b>${r.tuzakSayisi} / ${r.hintsUsed || 0}</b></div>
    </div>
    ${(r.evidenceRoles || []).length ? `<div><b>${esc(t("report.evImpact"))}</b><br>${r.evidenceRoles.map((x) => `<span class="rol-etiket rol-${esc(x.role)}">${esc(x.id)}: ${esc(x.role)}</span>`).join("")}</div>` : ""}
    ${r.crisisExplanation ? `<div class="sonuc-kutu kotu">🚨 <b>Kriz Açıklaması:</b> ${esc(r.crisisExplanation)}</div>` : ""}
    ${r.mesajlar.map((m) => `<div class="sonuc-kutu kotu">${esc(m)}</div>`).join("")}
    <div class="sonuc-kutu">⚖️ ${esc(r.guvenNotu)}</div>
    <h3>${esc(t("report.behindScenes"))}</h3><p class="ozet">${esc(r.aciklama)}</p>
    <h3>${esc(t("report.chronology"))}</h3>
    <ol class="zaman">${r.zaman.map((x) => `<li><time>${esc(x.t)}</time>${esc(x.text)} <span class="tur">${esc((x.evidence || []).join(", "))}</span></li>`).join("")}</ol>
    <p class="ipucu">${esc(t("report.yourReport"))} ${esc(adlar[r.secim.suspectId] || "—")} · ${esc((c.causes.find((x) => x.id === r.secim.causeId) || {}).label || "—")} · ${esc(r.secim.evidenceIds.join(", ") || "—")}</p>
    <div class="satir">
      <button class="dugme" id="b-tekrar" type="button">${esc(t("report.retry"))}</button>
      <button class="dugme ikincil kucuk" id="b-exp-md" type="button">${esc(t("report.exportMd"))}</button>
      <button class="dugme ikincil kucuk" id="b-exp-json" type="button">${esc(t("report.exportJson"))}</button>
      <button class="dugme ikincil kucuk" id="b-exp-copy" type="button">${esc(t("report.copy"))}</button>
      <button class="dugme ikincil kucuk" id="b-exp-print" type="button">${esc(t("report.print"))}</button>
    </div></div>`;
  if (!d.open) openDialog(d);
  $("#b-tekrar").addEventListener("click", () => { g.state.report = null; kaydet(); d.close(); raporAc(); });
  $("#b-exp-md").addEventListener("click", () => downloadText(`${c.id}-rapor.md`, reportToMarkdown(c, r), "text/markdown"));
  $("#b-exp-json").addEventListener("click", () => downloadText(`${c.id}-rapor.json`, reportToJson(c, r), "application/json"));
  $("#b-exp-copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(reportToClipboardText(c, r)); tost("Rapor panoya kopyalandı."); }
    catch { tost("Pano erişimi engellendi."); }
  });
  $("#b-exp-print").addEventListener("click", () => window.print());
}

function istatistikAc() {
  const d = $("#d-istatistik");
  const sum = summarizeStats(stats);
  d.innerHTML = `<div class="d-ic">
    <div class="d-ust"><h2 id="h-istatistik">📊 ${esc(t("nav.stats"))}</h2><form method="dialog"><button class="dugme ikincil kucuk">Kapat</button></form></div>
    <p class="ipucu">Tüm veriler yalnızca kendi tarayıcında saklanır; hiçbir sunucuya gönderilmez.</p>
    <div class="dagilim">
      <div>Çözülen Vaka<b>${sum.solvedCount}</b></div>
      <div>Toplam Deneme<b>${sum.totalRuns}</b></div>
      <div>En Yüksek Puan<b>${sum.bestOverall}</b></div>
      <div>Ortalama Puan<b>${sum.avgScore}</b></div>
      <div>Rozetler<b>${sum.badgeCount}/${sum.totalBadges}</b></div>
    </div>
    <h3>🏅 Başarım Rozetleri</h3>
    <div class="satir">${BADGES.map((b) => {
      const kazanildi = (stats.badges || []).includes(b.id);
      return `<div class="etiket" style="padding:6px 10px;opacity:${kazanildi ? 1 : 0.45}">${b.icon} <b>${esc(t(b.titleKey))}</b> — ${esc(t(b.descKey))}</div>`;
    }).join("")}</div>
    ${stats.history?.length ? `<h3>Son Denemeler</h3><ul style="margin:0;padding-left:18px;font-size:.875rem">${stats.history.slice(0, 5).map((h) => `<li><b>${esc(h.caseTitle)}</b>: ${h.score}/100 (${esc(h.karar)}, ${esc(h.difficulty)})</li>`).join("")}</ul>` : ""}
    <div class="satir"><button class="dugme tehlike kucuk" id="b-stat-sil" type="button">İstatistikleri sıfırla</button></div>
  </div>`;
  openDialog(d);
  $("#b-stat-sil").addEventListener("click", () => { stats = emptyStats(); depo.write("ak.stats", stats); istatistikAc(); tost("İstatistikler sıfırlandı."); });
}

function kisayolAc() {
  const d = $("#d-kisayol");
  d.innerHTML = `<div class="d-ic">
    <div class="d-ust"><h2 id="h-kisayol">⌨️ Klavye Kısayolları</h2><form method="dialog"><button class="dugme ikincil kucuk">Kapat</button></form></div>
    <ul style="margin:0;padding-left:18px;display:grid;gap:6px;font-size:.9rem">
      <li><code>1</code>–<code>5</code>: Mobil sekmeler arası geçiş (Vaka, Arşiv, Sorgu, Pano, Zaman)</li>
      <li><code>/</code>: Delil arama kutusuna odaklan</li>
      <li><code>?</code>: Bu kısayol penceresini aç</li>
      <li><code>Delete</code> / <code>Backspace</code>: Pano yuvasına odaklıyken yuvayı boşalt</li>
      <li><code>Esc</code>: Açık pencereyi kapat</li>
    </ul>
  </div>`;
  openDialog(d);
}

function ayarAc() {
  const d = $("#d-ayar");
  const secenekler = U.vakaListesi.map((c) => `<option value="${esc(c.id)}" ${U.game.c.id === c.id ? "selected" : ""}>${esc(c.title)}</option>`).join("");
  d.innerHTML = `<form class="d-ic" method="dialog">
    <div class="d-ust"><h2 id="h-ayar">⚙️ ${esc(t("settings.title"))}</h2><button class="dugme ikincil kucuk" type="submit" formnovalidate>Kapat</button></div>
    <div class="alan"><label for="a-vaka"><b>Vaka</b></label><select id="a-vaka">${secenekler}</select></div>
    <div class="satir">
      <div class="alan" style="flex:1"><label for="a-tema"><b>Tema</b></label><select id="a-tema">
        <option value="auto" ${ayar.theme === "auto" ? "selected" : ""}>Sistem</option>
        <option value="dark" ${ayar.theme === "dark" ? "selected" : ""}>Koyu</option>
        <option value="light" ${ayar.theme === "light" ? "selected" : ""}>Açık</option>
      </select></div>
      <div class="alan" style="flex:1"><label for="a-font"><b>Yazı Boyutu</b></label><select id="a-font">
        <option value="normal" ${ayar.font === "normal" ? "selected" : ""}>Normal</option>
        <option value="large" ${ayar.font === "large" ? "selected" : ""}>Büyük</option>
        <option value="xlarge" ${ayar.font === "xlarge" ? "selected" : ""}>Çok Büyük</option>
      </select></div>
    </div>
    <fieldset><legend>Kriz & Erişilebilirlik Anahtarları</legend>
      <label class="secenek"><input type="checkbox" id="f-kriz1" ${flags.kriz1Timestamp ? "checked" : ""}><span><b>Kriz 1 (W-B1): Yanlış zaman damgalı delil denetimi</b> (doğrulandı/şüpheli/geçersiz)</span></label>
      <label class="secenek"><input type="checkbox" id="f-kriz2" ${flags.kriz2Expiry ? "checked" : ""}><span><b>Kriz 2: Delil geçerlilik süresi ve kanıt kasası</b></span></label>
      <label class="secenek"><input type="checkbox" id="f-kriz3" ${flags.kriz3Retraction ? "checked" : ""}><span><b>Kriz 3: Tanık geri çekilme ve yeni diyalog dalı</b></span></label>
      <div class="satir"><button class="dugme ikincil kucuk" type="button" id="b-kriz3-tetikle">⚡ Tanık Geri Çekilmeyi Şimdi Tetikle (Demo)</button></div>
      <div class="satir">
        <div class="alan" style="flex:1"><label for="f-kriz2-ttl">Delil geçerlilik süresi (saniye, demo için 10–3600)</label><input type="number" id="f-kriz2-ttl" min="10" max="3600" value="${esc(flags.kriz2TtlSeconds)}"></div>
        <div class="alan" style="flex:1"><label for="f-kriz2-cap">Kanıt kasası kapasitesi</label><input type="number" id="f-kriz2-cap" min="1" max="10" value="${esc(flags.kriz2VaultCapacity)}"></div>
      </div>
      <label class="secenek"><input type="checkbox" id="f-wk4" ${flags.wk4SameSource ? "checked" : ""}><span><b>W-K4: Aynı kaynaktan iki delil uyarısı</b> (bağımsız doğrulama sayısı)</span></label>
      <label class="secenek"><input type="checkbox" id="f-wk8" ${flags.wk8MidGameReload ? "checked" : ""}><span><b>W-K8: Oyun ortasında güncel vaka JSON yükle</b> (ilerlemeyi koruyarak)</span></label>
      <label class="secenek"><input type="checkbox" id="f-timer" ${flags.timer ? "checked" : ""}><span><b>Vaka zamanlayıcısı</b> (demo testi için süre ayarlanabilir)</span></label>
      <div class="alan"><label for="f-timer-sec">Zamanlayıcı süresi (saniye, min 10)</label><input type="number" id="f-timer-sec" min="10" max="7200" value="${esc(flags.timerSeconds)}"></div>
      <label class="secenek"><input type="checkbox" id="f-hints" ${flags.hints ? "checked" : ""}><span>İpucu sistemi etkin</span></label>
      <label class="secenek"><input type="checkbox" id="f-stats" ${flags.stats ? "checked" : ""}><span>Yerel istatistikler etkin</span></label>
      <label class="secenek"><input type="checkbox" id="f-hc" ${flags.highContrast ? "checked" : ""}><span>Yüksek kontrast modu</span></label>
      <label class="secenek"><input type="checkbox" id="f-rm" ${flags.reducedMotion ? "checked" : ""}><span>Hareketi azalt</span></label>
    </fieldset>
    <fieldset><legend>Yapay zekâ (İsteğe bağlı)</legend>
      <label class="secenek"><input type="checkbox" id="a-ai" ${ayar.ai ? "checked" : ""}><span><b>Yapay zekâ ile ifade üslûbu</b><br><small class="ipucu">Kapalıyken oyun bütünüyle kayıtlı ifadelerle çalışır.</small></span></label>
      <div class="alan"><label for="a-key">Gemini API anahtarı (yalnız bu tarayıcıda saklanır)</label><input type="password" id="a-key" autocomplete="off" value="${esc(ayar.key)}" placeholder="AIza…"></div>
      <div class="satir">
        <div class="alan" style="flex:1"><label for="a-model">Model</label><input type="text" id="a-model" value="${esc(ayar.model)}"></div>
        <div class="alan"><label for="a-sure">Zaman aşımı (sn)</label><input type="number" id="a-sure" min="1" max="60" value="${esc(ayar.timeout)}"></div>
        <div class="alan"><label for="a-gecikme">Cevap gecikmesi (sn)</label><input type="number" id="a-gecikme" min="0" max="10" step="0.1" value="${esc(ayar.delay)}"></div>
      </div>
      <button class="dugme ikincil kucuk" type="button" id="a-key-sil">API Anahtarını Temizle</button>
    </fieldset>
    <fieldset><legend>Vaka JSON & Yedekleme</legend>
      <input type="file" id="a-dosya" accept="application/json,.json" aria-label="Vaka JSON dosyası seç">
      <div id="a-dosya-sonuc" role="status"></div>
      ${flags.wk8MidGameReload ? `<div class="alan" style="margin-top:8px"><label for="a-guncelle-dosya"><b>Oyun ortasında güncel vaka JSON yükle (ilerlemeyi koru)</b></label><input type="file" id="a-guncelle-dosya" accept="application/json,.json" aria-label="Güncel vaka JSON dosyası seç"><div id="a-guncelle-sonuc" role="status"></div></div>` : ""}
      <div class="satir" style="margin-top:8px">
        <button class="dugme ikincil kucuk" type="button" id="a-demo">Jüri Demo İlerlemesi Yükle</button>
        <button class="dugme ikincil kucuk" type="button" id="a-yedek-indir">Durumu Dışa Aktar</button>
        <a class="dugme ikincil kucuk" href="editor.html">🛠️ Vaka Editörü</a>
        <button class="dugme ikincil kucuk" type="button" id="a-ozel-sil">Özel Vakayı Sil</button>
      </div>
    </fieldset>
    <div class="satir"><button class="dugme" type="submit" id="a-kaydet" value="kaydet">${esc(t("settings.save"))}</button></div></form>`;
  openDialog(d);

  $("#b-kriz3-tetikle")?.addEventListener("click", () => {
    flags.kriz3Retraction = true;
    const ret = U.game.triggerRetraction(true);
    kaydet(); hepsiniCiz(); d.close();
    tost(ret ? `🔄 ${ret.announcement}` : "Bu vakada tanık geri çekilme tanımı yok.");
  });
  $("#a-key-sil").addEventListener("click", () => { $("#a-key").value = ""; ayar.key = ""; depo.write("ak.ayar", ayar); tost("API anahtarı silindi."); });
  $("#a-demo").addEventListener("click", () => {
    const g = U.game;
    for (const dlg of g.c.dialogues.filter((x) => (x.unlocks || []).length)) { if (g.canAsk(dlg.id)) g.ask(dlg.id); }
    for (const ded of g.c.deductions.slice(0, 3)) g.link(ded.evidenceIds[0], ded.evidenceIds[1]);
    kaydet(); hepsiniCiz(); d.close(); tost("🎯 Jüri demo ilerlemesi yüklendi.");
  });
  $("#a-yedek-indir").addEventListener("click", () => {
    const bundle = depo.exportBundle({ settings: ayar, flags, stats, saves: { [U.game.c.id]: U.game.state } });
    downloadText("dedektif-yedek.json", JSON.stringify(bundle, null, 2), "application/json");
  });
  $("#a-dosya").addEventListener("change", async (ev) => {
    const f = ev.target.files[0]; const s = $("#a-dosya-sonuc"); if (!f) return;
    try {
      const j = JSON.parse(await f.text()); const v = validateCase(j);
      if (!v.ok) { s.innerHTML = `<p class="hata">Vaka geçersiz:</p><ul>${v.errors.map((e) => `<li class="hata">${esc(e)}</li>`).join("")}</ul>`; return; }
      depo.write("ak.ozelVaka", j);
      U.vakaListesi = U.vakaListesi.filter((c) => c.id !== j.id).concat([j]);
      s.innerHTML = `<p style="color:var(--iyi)">✓ “${esc(j.title)}” yüklendi.</p>`;
      $("#a-vaka").innerHTML = U.vakaListesi.map((c) => `<option value="${esc(c.id)}" ${j.id === c.id ? "selected" : ""}>${esc(c.title)}</option>`).join("");
    } catch (e) { s.innerHTML = `<p class="hata">Dosya okunamadı (${esc(e.message)}).</p>`; }
  });
  $("#a-guncelle-dosya")?.addEventListener("change", async (ev) => {
    const f = ev.target.files[0]; const s = $("#a-guncelle-sonuc"); if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      const res = U.game.updateCaseData(j);
      if (!res.ok) {
        s.innerHTML = `<p class="hata">Güncel vaka geçersiz (mevcut ilerleme korundu):</p><ul>${res.errors.map((e) => `<li class="hata">${esc(e)}</li>`).join("")}</ul>`;
        return;
      }
      depo.write("ak.ozelVaka", U.game.c);
      U.vakaListesi = U.vakaListesi.filter((c) => c.id !== U.game.c.id).concat([U.game.c]);
      kaydet(); hepsiniCiz();
      const dusen = [
        res.dropped.evidence.length ? `Delil: ${res.dropped.evidence.join(", ")}` : "",
        res.dropped.dialogues.length ? `Soru: ${res.dropped.dialogues.join(", ")}` : "",
        res.dropped.deductions.length ? `Bağlantı: ${res.dropped.deductions.join(", ")}` : "",
        res.dropped.report ? "Önceki rapor sıfırlandı" : "",
      ].filter(Boolean);
      s.innerHTML = `<p style="color:var(--iyi)">✓ İlerleme korunarak güncellendi (${res.preserved.discovered} delil, ${res.preserved.asked} soru, ${res.preserved.deductions} bağlantı korundu).</p>${dusen.length ? `<p class="uyari">⚠️ Yeni veride karşılığı kalmayanlar: ${esc(dusen.join(" · "))}</p>` : ""}`;
      tost("🔄 Güncel vaka yüklendi; ilerleme korundu.");
    } catch (e) {
      s.innerHTML = `<p class="hata">Dosya okunamadı: geçerli bir JSON değil (${esc(e.message)}). Mevcut oyun korundu.</p>`;
    }
  });
  $("#a-ozel-sil").addEventListener("click", () => { depo.remove("ak.ozelVaka"); location.reload(); });
  $("#a-kaydet").addEventListener("click", () => {
    ayar = {
      ...ayar, ai: $("#a-ai").checked, key: $("#a-key").value.trim(),
      model: $("#a-model").value.trim() || VARSAYILAN_AYAR.model,
      timeout: Number($("#a-sure").value) || 8, delay: Math.max(0, Number($("#a-gecikme").value) || 0),
      theme: $("#a-tema").value, font: $("#a-font").value,
    };
    flags = {
      ...flags, aiEnabled: ayar.ai, kriz1Timestamp: $("#f-kriz1").checked,
      kriz2Expiry: $("#f-kriz2").checked,
      kriz3Retraction: $("#f-kriz3").checked,
      kriz2TtlSeconds: Math.max(10, Number($("#f-kriz2-ttl").value) || 120),
      kriz2VaultCapacity: Math.max(1, Number($("#f-kriz2-cap").value) || 3),
      wk4SameSource: $("#f-wk4").checked, wk8MidGameReload: $("#f-wk8").checked,
      timer: $("#f-timer").checked,
      timerSeconds: Math.max(10, Number($("#f-timer-sec").value) || 900),
      hints: $("#f-hints").checked, stats: $("#f-stats").checked,
      highContrast: $("#f-hc").checked, reducedMotion: $("#f-rm").checked,
    };
    depo.write("ak.ayar", ayar);
    depo.write("ak.flags", flags);
    applyPreferences();
    const secili = $("#a-vaka").value;
    if (secili !== U.game.c.id) oyunuBaslat(U.vakaListesi.find((c) => c.id === secili));
    else { hepsiniCiz(); startTimer(); startExpiryTimer(); }
    tost(t("settings.saved"));
  });
  /* Ayar alanları değişince hemen kalıcı olsun: Kaydet'e basmadan Vaka Editörü'ne geçilse de zamanlayıcı ve kriz anahtarları kaybolmasın. */
  for (const id of ["f-timer", "f-timer-sec", "f-kriz1", "f-kriz2", "f-kriz3", "f-kriz2-ttl", "f-kriz2-cap", "f-wk4", "f-wk8", "f-hints", "f-stats", "f-hc", "f-rm"]) {
    const el = $("#" + id); if (el) el.addEventListener("change", () => $("#a-kaydet").click());
  }
}

function rehberAc() {
  const d = $("#d-rehber");
  const cl = U.game?.c.client;
  d.innerHTML = `<div class="d-ic"><div class="d-ust"><h2 id="h-rehber">🔎 Müvekkil Görüşmesi ve Görev Brifingi</h2><form method="dialog"><button class="dugme ikincil kucuk">Kapat</button></form></div>
    <p><b>Sen dışarıdan çağrılan bağımsız bir dedektifsin.</b> ${cl ? `<b>${esc(cl.name)}</b> (${esc(cl.role)})` : "Müvekkilin"} teknik kayıtlardan anlamıyor, ekibi birbirini suçluyor ve toplantı saati yaklaşıyor. Senden gerçeği kanıtıyla bulmanı bekliyor.</p>
    <ol><li><b>Belgeleri tara.</b> Masana bırakılan log, e-posta ve ekran görüntülerindeki saatlere bak.</li>
      <li><b>Ekiple görüş.</b> Çalışanlara sorular sor; bazıları sakladığı belgeleri ancak doğru soruda çıkarır (🔓).</li>
      <li><b>Panoda birleştir.</b> İki belgeyi yan yana koyup aralarındaki bağı ya da ifade çelişkisini dosyaya işle.</li>
      <li><b>Müvekkile rapor ver.</b> Sorumluyu, kök nedeni ve masaya koyduğun belgeleri sun. Müvekkilin kanıtsız iddiayla işlem yapamaz.</li></ol>
    <label class="secenek"><input type="checkbox" id="r-tekrar" ${depo.read("ak.rehberGorulduu", false) ? "checked" : ""}><span>Bu brifingi bir daha otomatik gösterme</span></label>
    <button class="dugme" id="b-basla" type="button">Dosyayı İncelemeye Başla</button></div>`;
  openDialog(d);
  $("#b-basla").addEventListener("click", () => { depo.write("ak.rehberGorulduu", $("#r-tekrar").checked || !depo.read("ak.rehberIlk", false)); depo.write("ak.rehberIlk", true); d.close(); });
}

function olaylariBagla() {
  document.addEventListener("click", (ev) => {
    const tEl = ev.target.closest("button, [data-yuva]"); if (!tEl) return;
    if (tEl.dataset.suphe) { U.seciliSuphe = tEl.dataset.suphe; U.aiNotu = null; cizSorgu(); }
    else if (tEl.dataset.vakaSec) {
      const c = U.vakaListesi.find((x) => x.id === tEl.dataset.vakaSec);
      if (c && c.id !== U.game.c.id) { oyunuBaslat(c); tost(`Vaka açıldı: ${c.title}`); }
    }
    else if (tEl.dataset.isaret) {
      const [sid, mk] = tEl.dataset.isaret.split(":");
      U.game.setSuspectMark(sid, mk); kaydet(); cizSorgu();
    }
    else if (tEl.dataset.soru) soruSor(tEl.dataset.soru);
    else if (tEl.dataset.ac) { const i = tEl.dataset.ac; U.acik.has(i) ? U.acik.delete(i) : U.acik.add(i); U.yeni.delete(i); cizArsiv(); }
    else if (tEl.dataset.suzgec) { U.suzgec = tEl.dataset.suzgec; cizArsiv(); }
    else if (tEl.dataset.hizliYuva) hizliYuvayaKoy(tEl.dataset.hizliYuva);
    else if (tEl.dataset.kasa) { const r = U.game.toggleVault(tEl.dataset.kasa, flags.kriz2VaultCapacity); kaydet(); cizArsiv(); tost(r.message); }
    else if (tEl.dataset.geriGetir) { const r = U.game.restoreFromArchive(tEl.dataset.geriGetir); kaydet(); cizArsiv(); tost(r.message); }
    else if (tEl.dataset.yuvaya) { const [h, id] = tEl.dataset.yuvaya.split(":"); yuvayaKoy(h, id); tost(`${id}, ${h} yuvasına konuldu.`); }
    else if (tEl.dataset.bosalt) { if (tEl.dataset.bosalt === "A") U.slotA = null; else U.slotB = null; cizPano(); cizArsiv(); cizMiniPano(); }
    else if (tEl.id === "b-bagla" || tEl.id === "b-mini-bagla") bagla();
    else if (tEl.id === "b-geri-al") { if (U.game.undo()) { kaydet(); hepsiniCiz(); tost("Son işlem geri alındı."); } }
    else if (tEl.id === "b-ipucu") {
      const h = U.game.getHint(U.game.state.hintsUsed >= 1 ? 2 : 1);
      if (h.ok) { U.lastHint = h.text; kaydet(); cizVaka(); tost("💡 İpucu hazır."); } else tost(h.message);
    }
    else if (tEl.id === "b-rapor" || tEl.id === "b-rapor2") raporAc();
    else if (tEl.id === "b-sifirla") { if (confirm("Bütün ilerlemen silinecek. Emin misin?")) { U.game.reset(); depo.remove("ak.kayit." + U.game.c.id); U.slotA = U.slotB = null; U.sonMesaj = null; U.lastHint = null; hepsiniCiz(); tost("Vaka sıfırlandı."); } }
    else if (tEl.id === "b-ayar") ayarAc();
    else if (tEl.id === "b-rehber") rehberAc();
    else if (tEl.id === "b-istatistik") istatistikAc();
    else if (tEl.id === "b-kisayol") kisayolAc();
    else if (tEl.dataset.sekme) sekmeGit(tEl.dataset.sekme);
  });

  document.addEventListener("change", (ev) => {
    if (ev.target.id === "v-secim") {
      const c = U.vakaListesi.find((x) => x.id === ev.target.value);
      if (c && c.id !== U.game.c.id) { oyunuBaslat(c); tost(`Vaka açıldı: ${c.title}`); }
    } else if (ev.target.id === "v-zorluk") {
      U.game.setDifficulty(ev.target.value); kaydet(); cizVaka(); cizSorgu(); tost(`Zorluk: ${ev.target.value}`);
    } else if (ev.target.dataset.tartim) {
      U.game.setEvidenceWeight(ev.target.dataset.tartim, ev.target.value);
      kaydet();
      cizArsiv();
    }
  });

  document.addEventListener("input", (ev) => {
    if (ev.target.id === "arama") {
      U.arama = ev.target.value;
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => {
        const pos = ev.target.selectionStart;
        cizArsiv();
        const a = $("#arama"); if (a) { a.focus(); a.setSelectionRange(pos, pos); }
      }, 60);
    } else if (ev.target.dataset.not) {
      U.game.setNote(ev.target.dataset.not, ev.target.value);
      kaydet();
    }
  });

  document.addEventListener("dragstart", (ev) => { const d = ev.target.closest("[data-delil]"); if (d) { d.classList.add("surukleniyor"); ev.dataTransfer.setData("text/plain", d.dataset.delil); ev.dataTransfer.effectAllowed = "copy"; } });
  document.addEventListener("dragend", (ev) => { const d = ev.target.closest("[data-delil]"); if (d) d.classList.remove("surukleniyor"); });
  document.addEventListener("dragover", (ev) => { const y = ev.target.closest("[data-yuva]"); if (y) { ev.preventDefault(); y.classList.add("tutuyor"); } });
  document.addEventListener("dragleave", (ev) => { const y = ev.target.closest("[data-yuva]"); if (y) y.classList.remove("tutuyor"); });
  document.addEventListener("drop", (ev) => { const y = ev.target.closest("[data-yuva]"); if (!y) return; ev.preventDefault(); y.classList.remove("tutuyor"); yuvayaKoy(y.dataset.yuva, ev.dataTransfer.getData("text/plain")); });

  document.addEventListener("keydown", (ev) => {
    const tag = ev.target.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    const y = ev.target.closest && ev.target.closest("[data-yuva]");
    if (y && (ev.key === "Delete" || ev.key === "Backspace")) { if (y.dataset.yuva === "A") U.slotA = null; else U.slotB = null; cizPano(); cizArsiv(); cizMiniPano(); return; }
    if (typing) return;
    if (ev.key === "?") { ev.preventDefault(); kisayolAc(); }
    else if (ev.key === "/") { ev.preventDefault(); sekmeGit("arsiv"); setTimeout(() => $("#arama")?.focus(), 20); }
    else if (["1", "2", "3", "4", "5"].includes(ev.key)) {
      const map = ["vaka", "arsiv", "sorgu", "pano", "zaman"];
      sekmeGit(map[Number(ev.key) - 1]);
    }
  });
}

async function basla() {
  applyPreferences();
  olaylariBagla();
  U.vakaListesi = await vakalariYukle();
  if (!U.vakaListesi.length) {
    $("#ana").innerHTML = `<div class="panel" style="grid-column:1/-1"><h2>Vaka yüklenemedi</h2><p class="ipucu">Vaka dosyası okunamadı. Sayfayı yenile veya bir JSON vaka dosyası yükle.</p><div class="satir"><button class="dugme" onclick="location.reload()">Yeniden dene</button><a class="dugme ikincil" href="editor.html">Vaka Editörünü Aç</a></div></div>`;
    return;
  }
  const son = urlOv.caseId || depo.read("ak.sonVaka", null);
  oyunuBaslat(U.vakaListesi.find((c) => c.id === son) || U.vakaListesi[0]);
  sekmeGit("vaka");
  if (!depo.read("ak.rehberGorulduu", false)) rehberAc();
}
window.addEventListener("beforeunload", () => depo.write("ak.sonVaka", U.game && U.game.c.id));
basla();
