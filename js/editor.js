import { validateCase } from "./engine.js";
import { createStorage } from "./storage.js";

const $ = (s, k = document) => k.querySelector(s);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const storage = createStorage();

let tostTimer;
function tost(m) {
  const el = $("#tost");
  el.textContent = m;
  el.classList.add("acik");
  clearTimeout(tostTimer);
  tostTimer = setTimeout(() => el.classList.remove("acik"), 3200);
}

export function createTemplateCase() {
  return {
    schema: 1,
    lang: "tr",
    id: "yeni-vaka-" + Math.floor(100 + Math.random() * 900),
    title: "Yeni Vaka: Örnek Olay",
    client: {
      name: "Ayşe Demir",
      role: "Şirket Yöneticisi",
      emoji: "😰",
      stakes: "Sistem durduğu için müşteri hizmeti aksıyor.",
      deadlineLabel: "Yönetim toplantısı",
      blindSpot: "Teknik logları okuyamıyorum.",
      initialHunch: "Sanırım altyapı tarafında bir sorun var.",
      openingMessage: "Lütfen kimin ve neyin sistemi durdurduğunu kanıtıyla bul.",
      clientTips: ["Sabah toplantısında bir dağıtım konuşulmuştu."],
    },
    brief: {
      company: "Örnek Teknoloji",
      date: "Olay günü",
      summary: "Saat 09:00'da sistem beklenmedik biçimde durdu. Ofiste dört kişi vardı.",
      goal: "Delilleri incele, çelişkiyi bul ve kanıtla çöz.",
      fixed: [
        { t: "08:45", text: "Yapılandırma güncellendi." },
        { t: "09:00", text: "Hizmet hata verdi." },
      ],
    },
    causes: [
      { id: "hatali-surum", label: "Hatalı sürüm", hint: "Bozuk bir değişiklik canlıya çıktı." },
      { id: "kotu-niyet", label: "Kötü niyetli müdahale", hint: "Kasıtlı sabotaj." },
    ],
    truth: {
      culpritId: "s1",
      causeId: "hatali-surum",
      requiredEvidence: ["E1", "E2", "E5"],
      supportingEvidence: ["E3"],
      decoyEvidence: ["E4"],
      explanation: "Şüpheli 1 saat 08:45'te hatalı dosyayı gönderdi.",
      timeline: [{ t: "08:45", text: "Hatalı sürüm yüklendi.", evidence: ["E1", "E2"] }],
      wrongSuspectFeedback: {},
    },
    suspects: [
      { id: "s1", name: "Ada Yılmaz", role: "Geliştirici", emoji: "👩‍💻", profile: "Servisin geliştiricisi.", traits: ["Hızlı"], voice: "Net" },
      { id: "s2", name: "Bora Kaya", role: "Sistem Yöneticisi", emoji: "🛠️", profile: "Altyapı sorumlusu.", traits: ["Titiz"], voice: "Kısa" },
      { id: "s3", name: "Cem Demir", role: "Ürün Yöneticisi", emoji: "👩‍💼", profile: "Lansman sorumlusu.", traits: ["Sabırsız"], voice: "Telaşlı" },
      { id: "s4", name: "Derya Ak", role: "Veri Analisti", emoji: "📊", profile: "İzleme sorumlusu.", traits: ["Sakin"], voice: "Ölçülü" },
    ],
    evidence: [
      { id: "E1", type: "sistem logu", title: "Derleme kaydı", timestamp: "08:40", source: "CI", content: "build #12 ok", tags: ["ci"] },
      { id: "E2", type: "sistem logu", title: "Dağıtım kaydı", timestamp: "08:45", source: "CD", content: "deploy prod", tags: ["prod"] },
      { id: "E3", type: "e-posta", title: "Sabah duyurusu", timestamp: "08:00", source: "Cem", content: "Bugün yayın var.", tags: ["e-posta"] },
      { id: "E4", type: "mesaj", title: "Kahve sohbeti", timestamp: "08:10", source: "Sohbet", content: "Kahve makinesi bozuk.", tags: ["tuzak"] },
      { id: "E5", type: "ekran görüntüsü", title: "Hata paneli", timestamp: "09:00", locked: true, source: "Grafana", content: "HTTP 500", tags: ["hata"] },
      { id: "E6", type: "toplantı notu", title: "Toplantı özeti", timestamp: "07:50", source: "Not", content: "Herkes hazır.", tags: ["not"] },
      { id: "E7", type: "git kaydı", title: "Son commit", timestamp: "08:35", source: "git", content: "fix config", tags: ["git"] },
      { id: "E8", type: "sistem logu", title: "Sağlık kontrolü", timestamp: "09:01", source: "K8s", content: "readiness fail", tags: ["k8s"] },
    ],
    dialogues: [
      { id: "s1-1", suspectId: "s1", question: "08:40'ta ne yaptın?", answer: "Sadece derleme aldım.", unlocks: [] },
      { id: "s1-2", suspectId: "s1", question: "Paneli gördün mü?", answer: "Evet, ekran görüntüsü burada.", unlocks: ["E5"] },
      { id: "s1-3", suspectId: "s1", question: "Kimseyle konuştun mu?", answer: "Hayır.", unlocks: [] },
      { id: "s2-1", suspectId: "s2", question: "Sunucuda ne vardı?", answer: "Her şey normaldi.", unlocks: [] },
      { id: "s2-2", suspectId: "s2", question: "Yetki değişti mi?", answer: "Hayır.", unlocks: [] },
      { id: "s2-3", suspectId: "s2", question: "Logları gördün mü?", answer: "Evet, 08:45 dağıtımı var.", unlocks: [] },
      { id: "s3-1", suspectId: "s3", question: "Yayın planı neydi?", answer: "09:00 açılışıydı.", unlocks: [] },
      { id: "s3-2", suspectId: "s3", question: "Onay verdin mi?", answer: "Evet.", unlocks: [] },
      { id: "s3-3", suspectId: "s3", question: "Kime ulaştın?", answer: "Tüm ekibe.", unlocks: [] },
      { id: "s4-1", suspectId: "s4", question: "Metrikler nasıldı?", answer: "09:00'da düştü.", unlocks: [] },
      { id: "s4-2", suspectId: "s4", question: "Veri değişti mi?", answer: "Hayır.", unlocks: [] },
      { id: "s4-3", suspectId: "s4", question: "Bir uyarı gördün mü?", answer: "09:00 sonrası 500 arttı.", unlocks: [] },
    ],
    deductions: [
      { id: "D1", evidenceIds: ["E1", "E2"], kind: "ilişki", finding: "08:40 derlemesi 08:45'te prod'a çıktı." },
      { id: "D2", evidenceIds: ["E2", "E5"], kind: "ilişki", finding: "08:45 dağıtımı 09:00 hatasına yol açtı." },
      { id: "D3", evidenceIds: ["E5", "E8"], kind: "ilişki", finding: "HTTP 500 ve readiness fail aynı çöküşe ait." },
    ],
  };
}

let currentCase = createTemplateCase();

function renderValidation() {
  const res = validateCase(currentCase);
  const el = $("#ed-dogrulama");
  const errHtml = res.errors.length
    ? `<ul style="margin:6px 0">${res.errors.map((e) => `<li class="hata">✗ ${esc(e)}</li>`).join("")}</ul>`
    : "";
  const warnHtml = res.warnings.length
    ? `<ul style="margin:6px 0">${res.warnings.map((w) => `<li class="uyari">⚠️ ${esc(w)}</li>`).join("")}</ul>`
    : "";
  el.innerHTML = `
    <div class="sonuc-kutu ${res.ok ? "iyi" : "kotu"}">
      <b>${res.ok ? "✅ Vaka geçerli ve oynanabilir" : "❌ Vaka geçersiz (" + res.errors.length + " hata)"}</b>
    </div>
    ${errHtml}${warnHtml}
    ${res.ok && !res.warnings.length ? `<p class="ipucu">Hiç hata veya uyarı yok. Şartnamenin tüm yapısal kurallarını karşılıyor.</p>` : ""}`;
}

function renderMap() {
  const el = $("#ed-harita");
  const unlocksByEv = new Map();
  for (const d of currentCase.dialogues || []) {
    for (const u of d.unlocks || []) unlocksByEv.set(u, `${d.suspectId} (${d.id})`);
  }
  const evRows = (currentCase.evidence || []).map((e) => {
    const req = (currentCase.truth?.requiredEvidence || []).includes(e.id) ? "Zorunlu"
      : (currentCase.truth?.decoyEvidence || []).includes(e.id) ? "Tuzak" : "Normal";
    const src = e.locked ? `🔒 ${unlocksByEv.get(e.id) || "AÇILAMIYOR!"}` : "🔓 Açık";
    return `<tr><td><b>${esc(e.id)}</b></td><td>${esc(e.timestamp)}</td><td>${esc(src)}</td><td>${esc(req)}</td></tr>`;
  }).join("");
  el.innerHTML = `
    <div style="overflow:auto">
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="text-align:left;border-bottom:1px solid var(--cizgi)"><th>Delil</th><th>Saat</th><th>Erişim</th><th>Rol</th></tr></thead>
        <tbody>${evRows}</tbody>
      </table>
    </div>
    <p class="ipucu" style="margin-top:8px">Şüpheliler: ${(currentCase.suspects || []).length} · Deliller: ${(currentCase.evidence || []).length} · Sorular: ${(currentCase.dialogues || []).length} · Çıkarımlar: ${(currentCase.deductions || []).length}</p>`;
}

function renderForm() {
  const c = currentCase;
  $("#ed-form-alan").innerHTML = `
    <div class="d-ic" style="padding:10px 0">
      <div class="alan"><label for="f-id">Vaka Kimliği (id)</label><input type="text" id="f-id" value="${esc(c.id)}"></div>
      <div class="alan"><label for="f-title">Başlık</label><input type="text" id="f-title" value="${esc(c.title)}"></div>
      <div class="alan"><label for="f-comp">Şirket / Kurum</label><input type="text" id="f-comp" value="${esc(c.brief?.company)}"></div>
      <div class="alan"><label for="f-sum">Olay Özeti</label><textarea id="f-sum" rows="3" style="width:100%;background:var(--yuzey2);color:var(--metin);border:1px solid var(--cizgi);border-radius:8px;padding:8px">${esc(c.brief?.summary)}</textarea></div>
      <div class="alan"><label for="f-culprit">Gerçek Sorumlu</label>
        <select id="f-culprit">${(c.suspects || []).map((s) => `<option value="${esc(s.id)}" ${c.truth?.culpritId === s.id ? "selected" : ""}>${esc(s.name)} (${esc(s.id)})</option>`).join("")}</select>
      </div>
      <div class="alan"><label for="f-cause">Gerçek Neden</label>
        <select id="f-cause">${(c.causes || []).map((x) => `<option value="${esc(x.id)}" ${c.truth?.causeId === x.id ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select>
      </div>
      <fieldset><legend>Delil Ekle</legend>
        <div class="satir">
          <input type="text" id="n-ev-id" placeholder="ID (ör. E9)" style="width:90px">
          <input type="text" id="n-ev-time" placeholder="Saat (09:05)" style="width:110px">
          <input type="text" id="n-ev-title" placeholder="Başlık" style="flex:1">
          <button class="dugme ikincil kucuk" id="b-add-ev" type="button">+ Ekle</button>
        </div>
      </fieldset>
      <fieldset><legend>Çıkarım Ekle</legend>
        <div class="satir">
          <input type="text" id="n-ded-a" placeholder="Delil A (E1)" style="width:100px">
          <input type="text" id="n-ded-b" placeholder="Delil B (E2)" style="width:100px">
          <input type="text" id="n-ded-find" placeholder="Bulgu açıklaması" style="flex:1">
          <button class="dugme ikincil kucuk" id="b-add-ded" type="button">+ Ekle</button>
        </div>
      </fieldset>
    </div>`;
  $("#ed-raw").value = JSON.stringify(currentCase, null, 2);
  renderValidation();
  renderMap();
}

async function init() {
  try {
    const manifest = await (await fetch("data/cases.json")).json();
    $("#ed-yukle").innerHTML = `<option value="">Yerleşik vaka yükle…</option>` +
      manifest.cases.map((f) => `<option value="${esc(f)}">${esc(f)}</option>`).join("");
  } catch { /* yoksay */ }

  renderForm();

  document.addEventListener("input", (ev) => {
    const id = ev.target.id;
    if (id === "f-id") currentCase.id = ev.target.value.trim();
    else if (id === "f-title") currentCase.title = ev.target.value;
    else if (id === "f-comp") { currentCase.brief = currentCase.brief || {}; currentCase.brief.company = ev.target.value; }
    else if (id === "f-sum") { currentCase.brief = currentCase.brief || {}; currentCase.brief.summary = ev.target.value; }
    else if (id === "f-culprit") { currentCase.truth = currentCase.truth || {}; currentCase.truth.culpritId = ev.target.value; }
    else if (id === "f-cause") { currentCase.truth = currentCase.truth || {}; currentCase.truth.causeId = ev.target.value; }
    else return;
    $("#ed-raw").value = JSON.stringify(currentCase, null, 2);
    renderValidation();
    renderMap();
  });

  $("#ed-sablon").addEventListener("click", () => { currentCase = createTemplateCase(); renderForm(); tost("Yeni şablon oluşturuldu."); });
  $("#ed-yukle").addEventListener("change", async (ev) => {
    const file = ev.target.value;
    if (!file) return;
    const data = await (await fetch("data/" + file)).json();
    currentCase = data;
    renderForm();
    tost(`${file} editöre yüklendi.`);
  });
  $("#ed-tab-form").addEventListener("click", () => {
    $("#ed-form-alan").hidden = false;
    $("#ed-json-alan").hidden = true;
    $("#ed-tab-form").setAttribute("aria-pressed", "true");
    $("#ed-tab-json").setAttribute("aria-pressed", "false");
  });
  $("#ed-tab-json").addEventListener("click", () => {
    $("#ed-raw").value = JSON.stringify(currentCase, null, 2);
    $("#ed-form-alan").hidden = true;
    $("#ed-json-alan").hidden = false;
    $("#ed-tab-form").setAttribute("aria-pressed", "false");
    $("#ed-tab-json").setAttribute("aria-pressed", "true");
  });
  $("#ed-format").addEventListener("click", () => {
    try {
      const parsed = JSON.parse($("#ed-raw").value);
      $("#ed-raw").value = JSON.stringify(parsed, null, 2);
      tost("JSON biçimlendirildi.");
    } catch (e) { tost("Geçersiz JSON: " + e.message); }
  });
  $("#ed-uygula").addEventListener("click", () => {
    try {
      currentCase = JSON.parse($("#ed-raw").value);
      renderForm();
      tost("JSON uygulandı ve doğrulandı.");
    } catch (e) { tost("Geçersiz JSON: " + e.message); }
  });
  $("#ed-indir").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(currentCase, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${currentCase.id || "vaka"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $("#ed-test").addEventListener("click", () => {
    const res = validateCase(currentCase);
    if (!res.ok) { tost("Önce doğrulama hatalarını düzeltin."); return; }
    storage.write("ak.ozelVaka", currentCase);
    storage.write("ak.sonVaka", currentCase.id);
    window.location.href = "index.html?case=" + encodeURIComponent(currentCase.id);
  });

  document.addEventListener("click", (ev) => {
    if (ev.target.id === "b-add-ev") {
      const id = $("#n-ev-id").value.trim();
      const timestamp = $("#n-ev-time").value.trim() || "09:00";
      const title = $("#n-ev-title").value.trim();
      if (!id || !title) { tost("Delil ID ve başlık girin."); return; }
      currentCase.evidence.push({ id, type: "sistem logu", title, timestamp, source: "Editör", content: title, tags: ["özel"] });
      renderForm();
      tost(`${id} eklendi.`);
    } else if (ev.target.id === "b-add-ded") {
      const a = $("#n-ded-a").value.trim();
      const b = $("#n-ded-b").value.trim();
      const finding = $("#n-ded-find").value.trim();
      if (!a || !b || !finding) { tost("İki delil ID ve bulgu girin."); return; }
      const id = "D" + (currentCase.deductions.length + 1);
      currentCase.deductions.push({ id, evidenceIds: [a, b], kind: "ilişki", finding });
      renderForm();
      tost(`${id} çıkarımı eklendi.`);
    }
  });
}

init();
