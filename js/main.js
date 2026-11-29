import { Game, validateCase } from "./engine.js";
import { yenidenSoyle } from "./ai.js";

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---- Tarayıcı belleği: kapalı/engelli olsa da oyun çalışır ---- */
const depo = {
  oku(k, yedek) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : yedek; } catch { return yedek; } },
  yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sessiz: oyun bellekte sürer */ } },
  sil(k) { try { localStorage.removeItem(k); } catch { /* yoksay */ } },
};
const VARSAYILAN_AYAR = { ai: false, key: "", model: "gemini-2.5-flash", timeout: 8, delay: 0.6 };
let ayar = { ...VARSAYILAN_AYAR, ...depo.oku("ak.ayar", {}) };

const U = { // arayüz durumu
  game: null, vakaListesi: [], seciliSuphe: null, suzgec: "hepsi", arama: "", acik: new Set(), slotA: null, slotB: null,
  sekme: "vaka", yeni: new Set(), sonMesaj: null, yaziyor: null, aiNotu: null,
};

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
  const ozel = depo.oku("ak.ozelVaka", null);
  if (ozel && validateCase(ozel).ok) liste.push(ozel);
  return liste;
}

function oyunuBaslat(caseData) {
  const kayit = depo.oku("ak.kayit." + caseData.id, null);
  U.game = new Game(caseData, kayit);
  U.seciliSuphe = caseData.suspects[0].id;
  U.slotA = U.slotB = null; U.sonMesaj = null; U.yeni.clear(); U.acik.clear();
  $("#vaka-baslik").textContent = caseData.title;
  document.title = caseData.title;
  hepsiniCiz();
}
const kaydet = () => depo.yaz("ak.kayit." + U.game.c.id, U.game.state);

/* ---- Çizim ---- */
function hepsiniCiz() { cizVaka(); cizSorgu(); cizPano(); cizArsiv(); cizZaman(); cizUst(); cizSekmeNoktalari(); }

function cizUst() {
  const g = U.game; const toplam = g.c.evidence.length;
  $("#ilerleme").textContent = `Delil ${g.state.discovered.length}/${toplam} · Çıkarım ${g.state.deductions.length}/${g.c.deductions.length}`;
}

function cizVaka() {
  const c = U.game.c, b = c.brief;
  $("#p-vaka").innerHTML = `
    <h2 id="h-vaka">📁 Vaka özeti</h2>
    <p class="ipucu">${esc(b.company)} · ${esc(b.date)}</p>
    <p class="ozet">${esc(b.summary)}</p>
    <div class="hedef"><b>Hedefin:</b> ${esc(b.goal)}</div>
    <p class="ipucu" style="margin-top:12px">Yapman gerekenler: <b>1)</b> Arşivdeki delilleri oku · <b>2)</b> Şüphelileri sorgula, yeni deliller aç · <b>3)</b> Panoda iki delili bağla · <b>4)</b> Raporunu sun.</p>
    <div class="satir" style="margin-top:12px">
      <button class="dugme" id="b-rapor" type="button">Raporu sun ⚖️</button>
      <button class="dugme ikincil" id="b-sifirla" type="button">Baştan başla</button>
    </div>`;
}

function cizSorgu() {
  const g = U.game, c = g.c;
  const s = c.suspects.find((x) => x.id === U.seciliSuphe) || c.suspects[0];
  const sorular = c.dialogues.filter((d) => d.suspectId === s.id);
  const konusma = g.state.asked.map((id) => c.dialogues.find((d) => d.id === id)).filter((d) => d && d.suspectId === s.id);
  const sup = c.suspects.map((x) => `<button class="suphe" type="button" data-suphe="${esc(x.id)}" aria-pressed="${x.id === s.id}">
      <span class="emoji" aria-hidden="true">${esc(x.emoji || "👤")}</span><b>${esc(x.name)}</b><small>${esc(x.role)}</small></button>`).join("");
  const sorulanSay = sorular.filter((d) => g.hasAsked(d.id)).length;
  $("#p-sorgu").innerHTML = `
    <h2 id="h-sorgu">🕵️ Sorgu odası</h2>
    <p class="ipucu">Bir şüpheli seç, ona soru sor. Cevaplar yeni deliller açabilir.</p>
    <div class="supheliler">${sup}</div>
    <div class="profil"><b>${esc(s.name)}</b> · ${esc(s.role)}<br>${esc(s.profile)}<br>${(s.traits || []).map((t) => `<span class="etiket">${esc(t)}</span>`).join("")}</div>
    <div class="ipucu">Sorular (${sorulanSay}/${sorular.length})</div>
    <div class="sorular">${sorular.map((d) => `<button class="soru ${g.hasAsked(d.id) ? "sorulmus" : ""}" type="button" data-soru="${esc(d.id)}" ${U.yaziyor ? "disabled" : ""}>${esc(d.question)}</button>`).join("")}</div>
    <div class="konusma" id="konusma" aria-live="polite">${konusma.map((d) => `
      <div class="balon ben"><span class="kim">Sen</span>${esc(d.question)}</div>
      ${U.bekleyen === d.id ? "" : `<div class="balon o"><span class="kim">${esc(s.name)}</span>${esc(g.state.shown[d.id] || d.answer)}</div>`}`).join("")}
      ${U.yaziyor === s.id ? `<div class="balon o yaziyor">${esc(s.name)} düşünüyor…</div>` : ""}
      ${U.aiNotu ? `<div class="ipucu">ℹ️ ${esc(U.aiNotu)}</div>` : ""}</div>`;
  const k = $("#konusma"); if (k) k.scrollTop = k.scrollHeight;
}

function slotHtml(id, harf) {
  const e = id && U.game.evidence(id);
  return `<div class="yuva ${e ? "dolu" : ""}" data-yuva="${harf}" tabindex="0" aria-label="Delil yuvası ${harf}">
    ${e ? `<b>${esc(e.id)} · ${esc(e.title)}</b><small>${esc(e.type)} · ${esc(e.timestamp)}</small>
        <button class="dugme ikincil kucuk" type="button" data-bosalt="${harf}" style="margin-top:6px;align-self:flex-start">Kaldır</button>`
      : `<small>Delil ${harf}: Arşivden buraya sürükle ya da delildeki “${harf} yuvasına” düğmesini kullan.</small>`}</div>`;
}

function cizPano() {
  const g = U.game;
  const ded = g.deductions();
  const sonuc = U.sonMesaj ? `<div class="sonuc-kutu ${U.sonMesaj.status === "bulundu" ? "iyi" : U.sonMesaj.status === "yinelendi" ? "" : "kotu"}" role="status">${esc(U.sonMesaj.message)}</div>` : "";
  $("#p-pano").innerHTML = `
    <h2 id="h-pano">🧵 Delil panosu</h2>
    <p class="ipucu">İki delili yuvalara koy ve bağla. Gerçek bir bağ varsa çıkarım olarak kayda geçer; çelişkileri de burada yakalarsın.</p>
    <div class="yuva-satir">${slotHtml(U.slotA, "A")}<div class="ip" aria-hidden="true">⟷</div>${slotHtml(U.slotB, "B")}</div>
    <div class="satir"><button class="dugme" id="b-bagla" type="button" ${U.slotA && U.slotB ? "" : "disabled"}>Delilleri bağla</button></div>
    ${sonuc}
    <h3 style="font-size:15px;margin:14px 0 4px">Kurduğun çıkarımlar (${ded.length}/${g.c.deductions.length})</h3>
    <div class="cikarimlar">${ded.length ? [...ded].reverse().map((d) => `<div class="cikarim ${d.kind === "çelişki" ? "celiski" : ""}"><b>${esc(d.kind)} · ${esc(d.evidenceIds.join(" ↔ "))}</b>${esc(d.finding)}</div>`).join("")
      : `<div class="bos">Henüz çıkarım yok. İlk önerin: aynı saatte ya da aynı dosyada buluşan iki delili dene.</div>`}</div>`;
}

function arsivSuzulmus() {
  const g = U.game; const q = U.arama.trim().toLowerCase();
  // Yeni açılan deliller en üstte; gerisi saat sırasıyla.
  const sirali = [...g.visibleEvidence()].sort((a, b) => (U.yeni.has(b.id) - U.yeni.has(a.id)) || (a.timestamp < b.timestamp ? -1 : 1));
  return sirali.filter((e) => (U.suzgec === "hepsi" || e.type === U.suzgec || (e.tags || []).includes(U.suzgec))
    && (!q || [e.title, e.content, e.type, e.source, ...(e.tags || [])].join(" ").toLowerCase().includes(q)));
}

function cizArsiv() {
  const g = U.game;
  const turler = ["hepsi", ...new Set(g.c.evidence.map((e) => e.type))];
  const liste = arsivSuzulmus();
  const kilitli = g.lockedCount();
  $("#p-arsiv").innerHTML = `
    <h2 id="h-arsiv">🗄️ Delil arşivi</h2>
    <p class="ipucu">Bir delile dokun, içini oku. Kategoriye göre süz ya da ara.</p>
    <div class="suzgec" role="group" aria-label="Kategori süzgeci">${turler.map((t) => `<button type="button" data-suzgec="${esc(t)}" aria-pressed="${U.suzgec === t}">${t === "hepsi" ? "Hepsi" : esc(t)}</button>`).join("")}</div>
    <input class="arama" type="search" id="arama" placeholder="Delillerde ara (ör. svc-sync, 08:42, şema)" value="${esc(U.arama)}" aria-label="Delillerde ara">
    ${liste.length ? liste.map((e) => {
      const acik = U.acik.has(e.id);
      return `<article class="delil ${U.yeni.has(e.id) ? "yeni" : ""} ${U.slotA === e.id ? "secili-a" : ""} ${U.slotB === e.id ? "secili-b" : ""}" draggable="true" data-delil="${esc(e.id)}">
        <button class="delil-baslik" type="button" data-ac="${esc(e.id)}" aria-expanded="${acik}">
          <span><span class="kimlik">${esc(e.id)}</span>${esc(e.title)}<br><span class="tur">${esc(e.type)} · ${esc(e.timestamp)}</span></span><span aria-hidden="true">${acik ? "▾" : "▸"}</span></button>
        ${acik ? `<div class="delil-govde"><div class="kaynak-satiri">Kaynak: ${esc(e.source || "—")}</div><pre>${esc(e.content)}</pre>
          <div>${(e.tags || []).map((t) => `<span class="etiket">#${esc(t)}</span>`).join("")}</div>
          <div class="satir" style="margin-top:8px"><button class="dugme ikincil kucuk" type="button" data-yuvaya="A:${esc(e.id)}">A yuvasına</button><button class="dugme ikincil kucuk" type="button" data-yuvaya="B:${esc(e.id)}">B yuvasına</button></div></div>` : ""}
      </article>`;
    }).join("") : `<div class="bos">Bu süzgece uyan delil yok. Süzgeci “Hepsi” yapmayı dene.</div>`}
    ${kilitli > 0 ? `<div class="kilitli-not">🔒 ${kilitli} delil daha var. Şüphelilere doğru soruları sorarak ortaya çıkar.</div>` : `<div class="kilitli-not">✅ Bütün delillere ulaştın.</div>`}`;
}

function cizZaman() {
  const g = U.game; const t = g.timeline();
  const yuzde = Math.round((g.state.discovered.length / g.c.evidence.length) * 100);
  $("#p-zaman").innerHTML = `
    <h2 id="h-zaman">⏱️ Olay zaman çizelgesi</h2>
    <p class="ipucu">Kırmızı noktalar ilan edilmiş olaylardır, mavi noktalar bulduğun delillerdir. Yeni delil bulundukça çizelge dolar.</p>
    <div class="bar" role="progressbar" aria-valuenow="${yuzde}" aria-valuemin="0" aria-valuemax="100" aria-label="Delillere ulaşma oranı"><span style="width:${yuzde}%"></span></div>
    <ol class="zaman">${t.map((x) => `<li class="${x.kind}"><time>${esc(x.t)}</time>${esc(x.text)}${x.kind === "delil" ? `<br><span class="tur">${esc(x.id)} · ${esc(x.type)}</span>` : ""}</li>`).join("")}</ol>
    <button class="dugme" id="b-rapor2" type="button" style="width:100%">Raporu sun ⚖️</button>`;
}

function cizSekmeNoktalari() { /* mobilde yeni delil gelince Arşiv sekmesine yeşil nokta */
  $$(".sekmeler button").forEach((b) => { const n = b.querySelector(".nokta"); if (n) n.remove(); });
  if (U.yeni.size && U.sekme !== "arsiv") { const b = $('.sekmeler [data-sekme="arsiv"]'); if (b) b.insertAdjacentHTML("beforeend", '<span class="nokta" aria-label="yeni delil"></span>'); }
}

/* ---- Sekmeler (mobil) ---- */
function sekmeGit(ad) {
  U.sekme = ad;
  $$(".panel").forEach((p) => p.classList.toggle("etkin", p.dataset.panel === ad));
  $$(".sekmeler button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.sekme === ad)));
  if (ad === "arsiv") { U.yeni.clear(); cizSekmeNoktalari(); }
}

/* ---- Bildirim ---- */
let tostZamani;
function tost(m) { const t = $("#tost"); t.textContent = m; t.classList.add("acik"); clearTimeout(tostZamani); tostZamani = setTimeout(() => t.classList.remove("acik"), 3800); }

/* ---- Olaylar ---- */
async function soruSor(id) {
  const g = U.game; const d = g.c.dialogues.find((x) => x.id === id);
  const s = g.c.suspects.find((x) => x.id === d.suspectId);
  if (U.yaziyor) return;
  U.yaziyor = s.id; U.bekleyen = id; U.aiNotu = null;
  // Soru ekranda hemen görünsün; cevap, bekleme bitince gelir.
  g.state.asked.includes(id) || g.state.asked.push(id);
  cizSorgu();
  const bekle = Math.max(0, Number(ayar.delay) || 0) * 1000;
  const [cevap] = await Promise.all([
    yenidenSoyle({ suspect: s, soru: d.question, kayitliCevap: d.answer, vaka: g.c, ayar }),
    new Promise((r) => setTimeout(r, bekle)),
  ]);
  const sonuc = g.ask(id, cevap.metin);
  U.yaziyor = null; U.bekleyen = null; U.aiNotu = cevap.neden || null;
  for (const e of sonuc.unlocked) U.yeni.add(e.id);
  kaydet(); hepsiniCiz();
  if (sonuc.unlocked.length) tost(`🔓 Yeni delil: ${sonuc.unlocked.map((e) => e.id + " · " + e.title).join(", ")}`);
}

function yuvayaKoy(harf, id) {
  if (!U.game.state.discovered.includes(id)) return;
  if (harf === "A") U.slotA = id; else U.slotB = id;
  U.sonMesaj = null; cizPano(); cizArsiv();
}

function bagla() {
  const r = U.game.link(U.slotA, U.slotB);
  U.sonMesaj = r;
  if (r.status === "bulundu") { tost("🧵 Yeni çıkarım kuruldu."); U.slotA = U.slotB = null; }
  kaydet(); hepsiniCiz();
}

function raporAc() {
  const g = U.game, c = g.c; const d = $("#d-sonuc");
  const r = g.state.report;
  if (r) { sonucGoster(r); return; }
  d.innerHTML = `<form class="d-ic" method="dialog" id="f-rapor">
    <div class="d-ust"><h2 id="h-sonuc">⚖️ Final raporu</h2><button class="dugme ikincil kucuk" value="kapat" type="submit" aria-label="Kapat">Kapat</button></div>
    ${g.deductions().length < 3 ? `<p class="uyari">⚠️ Yalnızca ${g.deductions().length} çıkarım kurdun. Delil sunmadan yapılan tahmin tam puan kazandırmaz.</p>` : ""}
    <fieldset><legend>1) Kim sorumlu?</legend>${c.suspects.map((s) => `<label class="secenek"><input type="radio" name="kisi" value="${esc(s.id)}" required><span><b>${esc(s.name)}</b> · ${esc(s.role)}</span></label>`).join("")}</fieldset>
    <fieldset><legend>2) Olayın nedeni nedir?</legend>${c.causes.map((x) => `<label class="secenek"><input type="radio" name="neden" value="${esc(x.id)}" required><span><b>${esc(x.label)}</b><br><small class="ipucu">${esc(x.hint || "")}</small></span></label>`).join("")}</fieldset>
    <fieldset><legend>3) Dayandığın kanıtlar (bulduğun delillerden seç)</legend>${g.visibleEvidence().map((e) => `<label class="secenek"><input type="checkbox" name="kanit" value="${esc(e.id)}"><span><b>${esc(e.id)}</b> · ${esc(e.title)} <small class="ipucu">(${esc(e.type)} · ${esc(e.timestamp)})</small></span></label>`).join("")}</fieldset>
    <fieldset><legend>4) Güven düzeyin</legend>${["düşük", "orta", "yüksek"].map((k) => `<label class="secenek"><input type="radio" name="guven" value="${k}" ${k === "orta" ? "checked" : ""}><span>${k[0].toUpperCase() + k.slice(1)}</span></label>`).join("")}</fieldset>
    <button class="dugme" type="submit" value="sun">Raporu sun</button></form>`;
  d.showModal();
  $("#f-rapor").addEventListener("submit", (ev) => {
    if (ev.submitter && ev.submitter.value === "kapat") return;
    ev.preventDefault();
    const f = new FormData(ev.target);
    const rr = g.submit({ suspectId: f.get("kisi"), causeId: f.get("neden"), evidenceIds: f.getAll("kanit"), confidence: f.get("guven") });
    kaydet(); sonucGoster(rr);
  });
}

function sonucGoster(r) {
  const g = U.game; const d = $("#d-sonuc"); const c = g.c;
  const adlar = Object.fromEntries(c.suspects.map((s) => [s.id, s.name]));
  d.innerHTML = `<div class="d-ic">
    <div class="d-ust"><h2 id="h-sonuc">📋 Sonuç raporu</h2><form method="dialog"><button class="dugme ikincil kucuk" aria-label="Kapat">Kapat</button></form></div>
    <div><div class="puan">${r.puan}<small style="font-size:18px;color:var(--soluk)"> / 100</small></div><b>${esc(r.karar)}</b></div>
    <div class="dagilim">
      <div>Sorumlu<b>${r.kisi ? "✓ doğru" : "✗ yanlış"}</b></div><div>Neden<b>${r.neden ? "✓ doğru" : "✗ yanlış"}</b></div>
      <div>Zorunlu kanıt<b>${r.kapsam}/${r.gerekliSayisi}</b></div><div>Destek delili<b>${r.destekSayisi}</b></div>
      <div>İlgisiz delil<b>${r.tuzakSayisi}</b></div><div>Çıkarım<b>${r.cikarim}</b></div></div>
    ${r.mesajlar.map((m) => `<div class="sonuc-kutu kotu">${esc(m)}</div>`).join("")}
    <div class="sonuc-kutu">🎚️ ${esc(r.guvenNotu)}</div>
    <h3>Gerçekte ne oldu?</h3><p class="ozet">${esc(r.aciklama)}</p>
    <h3>Olayın zaman çizelgesi</h3>
    <ol class="zaman">${r.zaman.map((x) => `<li><time>${esc(x.t)}</time>${esc(x.text)} <span class="tur">${esc((x.evidence || []).join(", "))}</span></li>`).join("")}</ol>
    <p class="ipucu">Senin seçimin: ${esc(adlar[r.secim.suspectId] || "—")} · ${esc((c.causes.find((x) => x.id === r.secim.causeId) || {}).label || "—")} · kanıt: ${esc(r.secim.evidenceIds.join(", ") || "yok")}</p>
    <div class="satir"><button class="dugme" id="b-tekrar" type="button">Yeniden dene</button></div></div>`;
  if (!d.open) d.showModal();
  $("#b-tekrar").addEventListener("click", () => { g.state.report = null; kaydet(); d.close(); raporAc(); });
}

function ayarAc() {
  const d = $("#d-ayar");
  const secenekler = U.vakaListesi.map((c) => `<option value="${esc(c.id)}" ${U.game.c.id === c.id ? "selected" : ""}>${esc(c.title)}</option>`).join("");
  d.innerHTML = `<form class="d-ic" method="dialog">
    <div class="d-ust"><h2 id="h-ayar">⚙️ Ayarlar</h2><button class="dugme ikincil kucuk" aria-label="Kapat">Kapat</button></div>
    <div class="alan"><label for="a-vaka"><b>Vaka</b></label><select id="a-vaka">${secenekler}</select></div>
    <fieldset><legend>Yapay zekâ</legend>
      <label class="secenek"><input type="checkbox" id="a-ai" ${ayar.ai ? "checked" : ""}><span><b>Yapay zekâ ile ifade üslûbu</b><br><small class="ipucu">Kapalıyken oyun bütünüyle kayıtlı ifadelerle çalışır (varsayılan). Açıkken yapay zekâ yalnız cevabın üslûbunu değiştirir; yeni delil ya da yeni saat ekleyemez, eklerse reddedilir.</small></span></label>
      <div class="alan"><label for="a-key">Gemini API anahtarı (yalnız bu tarayıcıda saklanır)</label><input type="password" id="a-key" autocomplete="off" value="${esc(ayar.key)}" placeholder="AIza…"></div>
      <div class="alan"><label for="a-model">Model</label><input type="text" id="a-model" value="${esc(ayar.model)}"></div>
      <div class="alan"><label for="a-sure">Yapay zekâ bekleme sınırı (saniye)</label><input type="number" id="a-sure" min="1" max="60" step="1" value="${esc(ayar.timeout)}"></div>
    </fieldset>
    <div class="alan"><label for="a-gecikme"><b>Cevap gecikmesi (saniye)</b> — şüphelinin “düşünme” süresi; 0 yaparsan anında cevap verir</label><input type="number" id="a-gecikme" min="0" max="10" step="0.1" value="${esc(ayar.delay)}"></div>
    <fieldset><legend>Kendi vakanı yükle (JSON)</legend>
      <input type="file" id="a-dosya" accept="application/json,.json" aria-label="Vaka JSON dosyası seç">
      <div id="a-dosya-sonuc" role="status"></div>
      <p class="ipucu">Şema <code>data/case1.json</code> dosyasındadır. Dosya yüklenmeden önce denetlenir; hata varsa satır satır söylenir.</p>
      <button class="dugme ikincil kucuk" type="button" id="a-ozel-sil">Yüklenen vakayı sil</button></fieldset>
    <div class="satir"><button class="dugme" type="submit" id="a-kaydet" value="kaydet">Kaydet</button></div></form>`;
  d.showModal();
  $("#a-dosya").addEventListener("change", async (ev) => {
    const f = ev.target.files[0]; const s = $("#a-dosya-sonuc"); if (!f) return;
    try {
      const j = JSON.parse(await f.text()); const v = validateCase(j);
      if (!v.ok) { s.innerHTML = `<p class="hata">Vaka geçersiz:</p><ul>${v.errors.map((e) => `<li class="hata">${esc(e)}</li>`).join("")}</ul>`; return; }
      depo.yaz("ak.ozelVaka", j);
      U.vakaListesi = U.vakaListesi.filter((c) => c.id !== j.id).concat([j]);
      s.innerHTML = `<p style="color:var(--iyi)">✓ “${esc(j.title)}” yüklendi.</p>${v.warnings.map((w) => `<p class="uyari">⚠️ ${esc(w)}</p>`).join("")}`;
      $("#a-vaka").innerHTML = U.vakaListesi.map((c) => `<option value="${esc(c.id)}" ${j.id === c.id ? "selected" : ""}>${esc(c.title)}</option>`).join("");
    } catch (e) { s.innerHTML = `<p class="hata">Dosya okunamadı: geçerli bir JSON değil (${esc(e.message)}).</p>`; }
  });
  $("#a-ozel-sil").addEventListener("click", () => { depo.sil("ak.ozelVaka"); location.reload(); });
  $("#a-kaydet").addEventListener("click", () => {
    ayar = { ...ayar, ai: $("#a-ai").checked, key: $("#a-key").value.trim(), model: $("#a-model").value.trim() || VARSAYILAN_AYAR.model,
      timeout: Number($("#a-sure").value) || 8, delay: Math.max(0, Number($("#a-gecikme").value) || 0) };
    depo.yaz("ak.ayar", ayar);
    const secili = $("#a-vaka").value;
    if (secili !== U.game.c.id) oyunuBaslat(U.vakaListesi.find((c) => c.id === secili));
    tost("Ayarlar kaydedildi.");
  });
}

function rehberAc() {
  const d = $("#d-rehber");
  d.innerHTML = `<div class="d-ic"><div class="d-ust"><h2 id="h-rehber">🔎 Nasıl oynanır?</h2><form method="dialog"><button class="dugme ikincil kucuk">Kapat</button></form></div>
    <p><b>Sen bir dedektifsin.</b> Bir şirketin öneri algoritması lansman sabahı çöktü. Dört kişi ofiste ve ilk bakışta suçlu görünen kişi, gerçek sorumlu olmayabilir.</p>
    <ol><li><b>Arşivi oku.</b> E-posta, sistem logu, toplantı notu ve ekran görüntüleri… Saatlere dikkat et.</li>
      <li><b>Sorgula.</b> Her şüpheliye sorular sor. Doğru soru gizli bir delili açar (🔓).</li>
      <li><b>Bağla.</b> İki delili panodaki A ve B yuvalarına koy. Gerçek bir ilişki ya da çelişki varsa çıkarım olarak kaydedilir.</li>
      <li><b>Raporu sun.</b> Sorumluyu, nedeni, dayandığın kanıtları ve ne kadar emin olduğunu seç. Kanıtsız doğru tahmin tam puan getirmez.</li></ol>
    <p class="ipucu">İpucu: Bir kişinin ifadesi ile kayıtlar çelişiyorsa, çelişen iki delili bağlamayı dene. Çelişki ağırlıklı bir ipucudur.</p>
    <button class="dugme" id="b-basla" type="button">Anladım, başlayalım</button></div>`;
  d.showModal();
  $("#b-basla").addEventListener("click", () => { depo.yaz("ak.rehberGorulduu", true); d.close(); });
}

function olaylariBagla() {
  document.addEventListener("click", (ev) => {
    const t = ev.target.closest("button, [data-yuva]"); if (!t) return;
    if (t.dataset.suphe) { U.seciliSuphe = t.dataset.suphe; U.aiNotu = null; cizSorgu(); }
    else if (t.dataset.soru) soruSor(t.dataset.soru);
    else if (t.dataset.ac) { const i = t.dataset.ac; U.acik.has(i) ? U.acik.delete(i) : U.acik.add(i); U.yeni.delete(i); cizArsiv(); }
    else if (t.dataset.suzgec) { U.suzgec = t.dataset.suzgec; cizArsiv(); }
    else if (t.dataset.yuvaya) { const [h, id] = t.dataset.yuvaya.split(":"); yuvayaKoy(h, id); tost(`${id}, ${h} yuvasına konuldu.`); }
    else if (t.dataset.bosalt) { if (t.dataset.bosalt === "A") U.slotA = null; else U.slotB = null; cizPano(); cizArsiv(); }
    else if (t.id === "b-bagla") bagla();
    else if (t.id === "b-rapor" || t.id === "b-rapor2") raporAc();
    else if (t.id === "b-sifirla") { if (confirm("Bütün ilerlemen silinecek. Emin misin?")) { U.game.reset(); depo.sil("ak.kayit." + U.game.c.id); U.slotA = U.slotB = null; U.sonMesaj = null; hepsiniCiz(); tost("Vaka sıfırlandı."); } }
    else if (t.id === "b-ayar") ayarAc();
    else if (t.id === "b-rehber") rehberAc();
    else if (t.dataset.sekme) sekmeGit(t.dataset.sekme);
  });
  document.addEventListener("input", (ev) => { if (ev.target.id === "arama") { U.arama = ev.target.value; const pos = ev.target.selectionStart; cizArsiv(); const a = $("#arama"); a.focus(); a.setSelectionRange(pos, pos); } });
  // Sürükle-bırak
  document.addEventListener("dragstart", (ev) => { const d = ev.target.closest("[data-delil]"); if (d) { ev.dataTransfer.setData("text/plain", d.dataset.delil); ev.dataTransfer.effectAllowed = "copy"; } });
  document.addEventListener("dragover", (ev) => { const y = ev.target.closest("[data-yuva]"); if (y) { ev.preventDefault(); y.classList.add("tutuyor"); } });
  document.addEventListener("dragleave", (ev) => { const y = ev.target.closest("[data-yuva]"); if (y) y.classList.remove("tutuyor"); });
  document.addEventListener("drop", (ev) => { const y = ev.target.closest("[data-yuva]"); if (!y) return; ev.preventDefault(); y.classList.remove("tutuyor"); yuvayaKoy(y.dataset.yuva, ev.dataTransfer.getData("text/plain")); });
  // Klavye: yuvaya odaklıyken Delete ile boşalt
  document.addEventListener("keydown", (ev) => { const y = ev.target.closest && ev.target.closest("[data-yuva]"); if (y && (ev.key === "Delete" || ev.key === "Backspace")) { if (y.dataset.yuva === "A") U.slotA = null; else U.slotB = null; cizPano(); cizArsiv(); } });
}

async function basla() {
  olaylariBagla();
  U.vakaListesi = await vakalariYukle();
  if (!U.vakaListesi.length) {
    $("#ana").innerHTML = `<div class="panel" style="grid-column:1/-1"><h2>Vaka yüklenemedi</h2><p class="ipucu">Vaka dosyası okunamadı. Sayfayı yenile; sorun sürerse sayfayı bir web sunucusu üzerinden aç (dosyadan açma, tarayıcı kısıtı yüzünden çalışmaz).</p><button class="dugme" onclick="location.reload()">Yeniden dene</button></div>`;
    return;
  }
  const son = depo.oku("ak.sonVaka", null);
  oyunuBaslat(U.vakaListesi.find((c) => c.id === son) || U.vakaListesi[0]);
  sekmeGit("vaka");
  if (!depo.oku("ak.rehberGorulduu", false)) rehberAc();
}
window.addEventListener("beforeunload", () => depo.yaz("ak.sonVaka", U.game && U.game.c.id));
basla();
