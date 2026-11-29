# Plân (24 saatlik yarış)

Bu dosya canlıdır; iş ilerledikçe güncellenir. Saatler İstanbul saatidir.

## Yarışmanın kuralları (belgelerden)
- 29 Kasım 10:00 → 30 Kasım 10:00. Joker alınırsa teslim 10:30 (yalnız krizden sonraki ilk 30 dakikada bildirilirse).
- Teslim: (1) Drive klasörü + README (içinde zorunlu **Kriz Çözümü**), (2) canlı URL, (3) en çok 3 dakikalık demo videosu (Drive'a da).
- Puan: Teknik %30 · Kabul kriterleri %25 · UX/UI %25 · Demo + etki %20. Kriz 2 ve 3 üste +20 puan ekler.
- Kriz 1 (≈17:00) ana puandaki %20 "Kriz Görevine Uyum" kaleminden sayılır.
- Kriz içeriği önceden bilinmez; canlı sitede hata çıkarsa o kriz **geçersiz** sayılır (K8).

## Mimari ilkeler
1. **Veri koddan ayrı:** vakalar `data/*.json` dosyasındadır. Yeni vaka, yeni delil, yeni kriz kuralı koda dokunmadan eklenir.
2. **Motor arayüzden ayrı:** `js/engine.js` saf mantıktır; Node/Bun'da sınanır (`tests/engine.test.mjs`).
3. **Yapay zekâ kapalıyken de tam çalışır:** AI yalnız üslûp katmanıdır, kanıt açmaz, yeni saat/sayı/dosya adı uydurursa reddedilir.
4. **Kriz için hazır anahtarlar:** "AI kapalı" modu, ayarlanabilir zamanlayıcı, özellik bayrakları, URL parametreleri ve JSON yükleme/editör hazırdır.
5. **Sunucusuz:** statik site, GitHub Pages, çevrimdışı PWA (`sw.js`). Sır depoya yazılmaz; API anahtarı yalnız kullanıcının tarayıcısında.

## Şartname denetim listesi
- [x] Vaka ekranı: özet, hedef, 4+ şüpheli profili (3 tam vaka: `case1`, `case2`, `case3`)
- [x] Delil arşivi: çoklu süzgeç, arama vurgulama, log renklendirme, not defteri
- [x] Sorgulama: her şüpheliye 3–4 soru, cevaplar yeni delil açar, `requires` önkoşullu sorular
- [x] İlişki panosu: sürükle-bırak + hızlı yuva düğmeleri + geri alma (`undo`)
- [x] Zaman çizelgesi: sabit olaylar + bulunan deliller
- [x] Sonuç ekranı: ayrıntılı puan dağılımı, kanıt rolleri, Markdown/JSON/pano/yazdır dışa aktarma
- [x] Delilsiz doğru tahmin tam puan almaz (tavan 40)
- [x] Responsive: masaüstü 3 sütun, tablet 2 sütun, telefonda alt sekmeler + mini pano
- [x] Vaka Editörü ve Doğrulayıcı (`editor.html`)
- [x] 100 maddelik iyileştirme listesi (`docs/ZIYADELER.md`)
- [ ] Canlı URL (GitHub Pages)
- [ ] Demo videosu (≤3 dk) + Drive klasörü
- [ ] README "Kriz Çözümü" (üç kriz geldikçe)
