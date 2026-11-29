/* İsteğe bağlı yapay zekâ katmanı.
   Kural (şartname): model yeni "kanıt" UYDURMAMALIDIR. Bu yüzden:
   1) AI yalnız şüphelinin kayıtlı cevabını üslûbuna göre yeniden söyler;
   2) çıktıda, kayıtlı cevapta ve vakada bulunmayan bir saat/sayı ya da dosya adı varsa çıktı REDDEDİLİR;
   3) delil açma (unlocks) yalnız vaka dosyasından gelir, AI'dan asla gelmez;
   4) anahtar yalnız kullanıcının tarayıcısında durur, depoya yazılmaz. */

const SAAT_SAYI = /\d+[:.,]?\d*/g;
const DOSYA_ADI = /\b[a-zA-Z0-9_-]+\.(?:yaml|yml|json|csv|py|js|ts|sql|log|env|conf|sh|timer)\b/gi;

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

export function istem(suspect, soru, kayitliCevap) {
  return [
    `Bir şirkette yaşanan teknik kriz için dışarıdan çağrılan bağımsız dedektifle görüşüyorsun. Sen "${suspect.name}" (${suspect.role}) adlı çalışansın.`,
    `Üslûbun: ${suspect.voice}. Özelliklerin: ${(suspect.traits || []).join(", ")}.`,
    `Dedektif sana şunu sordu: "${soru}"`,
    `Tutanaktaki gerçek cevabın şudur: "${kayitliCevap}"`,
    `GÖREV: Aynı cevabı kendi üslûbunla, en çok 3 cümleyle yeniden söyle.`,
    `KESİN KURALLAR: Yeni olgu, saat, sayı, kişi, dosya adı ya da delil ekleme. Tutanakta olmayan hiçbir şeyi söyleme. Hiçbir şeyi inkâr etme ya da değiştirme. Yalnız Türkçe cevap ver, açıklama yazma.`,
  ].join("\n");
}

export async function yenidenSoyle({ suspect, soru, kayitliCevap, vaka, ayar }) {
  if (!ayar.ai || !ayar.key) return { metin: kayitliCevap, kaynak: "kayıt" };
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { metin: kayitliCevap, kaynak: "kayıt", neden: "Tarayıcı çevrimdışı; kayıtlı ifade gösterildi." };
  }
  const ctl = new AbortController();
  const zamanAsimi = setTimeout(() => ctl.abort(), Math.max(1, Number(ayar.timeout) || 8) * 1000);
  try {
    const model = ayar.model || "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const r = await fetch(url, {
      method: "POST", signal: ctl.signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": ayar.key },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: istem(suspect, soru, kayitliCevap) }] }], generationConfig: { temperature: 0.7 } }),
    });
    if (!r.ok) return { metin: kayitliCevap, kaynak: "kayıt", neden: `Yapay zekâ hizmeti ${r.status} döndürdü; kayıtlı ifade gösterildi.` };
    const j = await r.json();
    const metin = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    if (!metin) return { metin: kayitliCevap, kaynak: "kayıt", neden: "Yapay zekâ boş cevap verdi; kayıtlı ifade gösterildi." };
    const izinli = [kayitliCevap, soru, suspect.name, JSON.stringify(vaka.brief)];
    const sahte = uydurmaVarMi(metin, izinli);
    if (sahte) return { metin: kayitliCevap, kaynak: "kayıt", neden: `Yapay zekâ vakada olmayan bir değer ("${sahte}") ekledi; güvenlik için kayıtlı ifade gösterildi.` };
    return { metin, kaynak: "yapay zekâ" };
  } catch (e) {
    const neden = e.name === "AbortError" ? "Yapay zekâ süresi aşıldı; kayıtlı ifade gösterildi." : "Yapay zekâya ulaşılamadı; kayıtlı ifade gösterildi.";
    return { metin: kayitliCevap, kaynak: "kayıt", neden };
  } finally { clearTimeout(zamanAsimi); }
}
