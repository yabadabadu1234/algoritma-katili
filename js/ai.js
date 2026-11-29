/* İsteğe bağlı yapay zekâ katmanı.
   Kural (şartname): model yeni "kanıt" UYDURMAMALIDIR. Bu yüzden:
   1) AI, ai_talimat/<vakaId>-<suspectId>.md rol talimatına ve şüphelinin kayıtlı cevabına göre sorulana uygun üslûpta cevap verir;
   2) çıktıda, izinli metinlerde (kayıtlı cevap, rol talimatı, vaka özeti) bulunmayan bir saat/sayı ya da dosya adı varsa çıktı REDDEDİLİR;
   3) delil açma (unlocks) yalnız vaka dosyasından gelir, AI'dan asla gelmez;
   4) anahtar yalnız kullanıcının tarayıcısında durur, depoya yazılmaz. */

const SAAT_SAYI = /\d+[:.,]?\d*/g;
const DOSYA_ADI = /\b[a-zA-Z0-9_-]+\.(?:yaml|yml|json|csv|py|js|ts|sql|log|env|conf|sh|timer|parquet)\b/gi;
const talimatOnbellek = new Map();

export function sayilariCikar(metin) {
  return new Set((String(metin).match(SAAT_SAYI) || []).map((s) => s.replace(/[.,:]$/, "")));
}

export function dosyalariCikar(metin) {
  return new Set((String(metin).match(DOSYA_ADI) || []).map((s) => s.toLowerCase()));
}

/* Çıktıdaki her sayı/saat ve dosya adı, izinli kaynak metinlerde geçiyor mu? */
export function uydurmaVarMi(cikti, izinliMetinler) {
  const izinliSayi = new Set();
  const izinliDosya = new Set();
  for (const m of izinliMetinler) {
    for (const s of sayilariCikar(m)) izinliSayi.add(s);
    for (const f of dosyalariCikar(m)) izinliDosya.add(f);
  }
  for (const s of sayilariCikar(cikti)) if (!izinliSayi.has(s)) return s;
  for (const f of dosyalariCikar(cikti)) if (!izinliDosya.has(f)) return f;
  return null;
}

export async function rolTalimatiYukle(vakaId, suspectId) {
  if (!vakaId || !suspectId || typeof fetch !== "function") return null;
  const key = `${vakaId}-${suspectId}`;
  if (talimatOnbellek.has(key)) return talimatOnbellek.get(key);
  try {
    const r = await fetch(`ai_talimat/${encodeURIComponent(key)}.md`);
    if (!r.ok) { talimatOnbellek.set(key, null); return null; }
    const txt = (await r.text()).trim();
    talimatOnbellek.set(key, txt || null);
    return txt || null;
  } catch {
    return null;
  }
}

export function istem(suspect, soru, kayitliCevap, rolTalimati = null) {
  const temel = rolTalimati
    ? [rolTalimati, "", "---", `DEDEKTİFİN SORUSU: "${soru}"`, `TUTANAKTAKİ DAYANAK CEVAP: "${kayitliCevap}"`,
       "GÖREV: Rol talimatındaki kimliğinle, sorulana doğrudan ve kendi üslûbunla (en çok 3-4 cümle) Türkçe cevap ver; sabit metni kelimesi kelimesine kopyalama ama dayanak cevaptaki gerçeği de koru."]
    : [
        `Bir şirkette yaşanan teknik kriz için dışarıdan çağrılan bağımsız dedektifle görüşüyorsun. Sen "${suspect.name}" (${suspect.role}) adlı çalışansın.`,
        `Üslûbun: ${suspect.voice}. Özelliklerin: ${(suspect.traits || []).join(", ")}.`,
        `Dedektif sana şunu sordu: "${soru}"`,
        `Tutanaktaki gerçek cevabın şudur: "${kayitliCevap}"`,
        `GÖREV: Aynı cevabı kendi üslûbunla, sorulana uygun biçimde en çok 3 cümleyle söyle.`,
        `KESİN KURALLAR: Yeni olgu, saat, sayı, kişi, dosya adı ya da delil ekleme. Tutanakta olmayan hiçbir şeyi söyleme. Hiçbir şeyi inkâr etme ya da değiştirme. Yalnız Türkçe cevap ver, açıklama yazma.`,
      ];
  return temel.join("\n");
}

export async function yenidenSoyle({ suspect, soru, kayitliCevap, vaka, ayar }) {
  if (!ayar.ai || !ayar.key) return { metin: kayitliCevap, kaynak: "kayıt" };
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { metin: kayitliCevap, kaynak: "kayıt", neden: "Tarayıcı çevrimdışı; kayıtlı ifade gösterildi." };
  }
  const rolTalimati = await rolTalimatiYukle(vaka?.id, suspect?.id);
  const sure = Math.max(1, Number(ayar.timeout) || 8) * 1000;
  const modeller = [...new Set([ayar.model, "gemini-flash-latest", "gemini-flash-lite-latest"].filter(Boolean))];
  const govde = JSON.stringify({ contents: [{ role: "user", parts: [{ text: istem(suspect, soru, kayitliCevap, rolTalimati) }] }], generationConfig: { temperature: 0.7 } });
  try {
    let r = null; let sonDurum = 0;
    for (const model of modeller) { // yoğunluk (503/429), yok (404) ya da sunucu hatasında sıradaki modele geç
      const ctl = new AbortController(); const zamanAsimi = setTimeout(() => ctl.abort(), sure);
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        r = await fetch(url, { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", "x-goog-api-key": ayar.key }, body: govde });
      } catch (e) { r = null; sonDurum = e.name === "AbortError" ? -1 : -2; } finally { clearTimeout(zamanAsimi); }
      if (r && r.ok) break;
      if (r) { sonDurum = r.status; if (![404, 429, 500, 502, 503, 504].includes(r.status)) break; }
      r = null;
    }
    if (!r || !r.ok) {
      if (sonDurum === -1) return { metin: kayitliCevap, kaynak: "kayıt", neden: "Yapay zekâ süresi aşıldı; kayıtlı ifade gösterildi." };
      if (sonDurum < 0) return { metin: kayitliCevap, kaynak: "kayıt", neden: "Yapay zekâya ulaşılamadı; kayıtlı ifade gösterildi." };
      return { metin: kayitliCevap, kaynak: "kayıt", neden: `Yapay zekâ hizmeti ${sonDurum} döndürdü; kayıtlı ifade gösterildi.` };
    }
    const j = await r.json();
    const metin = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    if (!metin) return { metin: kayitliCevap, kaynak: "kayıt", neden: "Yapay zekâ boş cevap verdi; kayıtlı ifade gösterildi." };
    const izinli = [kayitliCevap, soru, suspect.name, JSON.stringify(vaka.brief), rolTalimati || ""];
    const sahte = uydurmaVarMi(metin, izinli);
    if (sahte) return { metin: kayitliCevap, kaynak: "kayıt", neden: `Yapay zekâ vakada olmayan bir değer ("${sahte}") ekledi; güvenlik için kayıtlı ifade gösterildi.` };
    return { metin, kaynak: "yapay zekâ" };
  } catch (e) {
    const neden = e.name === "AbortError" ? "Yapay zekâ süresi aşıldı; kayıtlı ifade gösterildi." : "Yapay zekâya ulaşılamadı; kayıtlı ifade gösterildi.";
    return { metin: kayitliCevap, kaynak: "kayıt", neden };
  }
}
