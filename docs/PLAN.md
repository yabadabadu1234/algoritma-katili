# Plân (24 saatlik yarış)

Bu dosya canlıdır; iş ilerledikçe güncellenir. Saatler İstanbul saatidir.

## Yarışmanın kuralları (belgelerden)
- 29 Kasım 10:00 → 30 Kasım 10:00. Joker alınırsa teslim 10:30 (yalnız krizden sonraki ilk 30 dakikada bildirilirse).
- Teslim: (1) Drive klasörü + README (içinde zorunlu **Kriz Çözümü**), (2) canlı URL, (3) en çok 3 dakikalık demo videosu (Drive'a da).
- Puan: Teknik %30 · Kabul kriterleri %25 · UX/UI %25 · Demo + etki %20. Kriz 2 ve 3 üste +20 puan ekler.
- Kriz 1 (≈17:00) ana puandaki %20 "Kriz Görevine Uyum" kaleminden sayılır.
- Kriz içeriği önceden bilinmez; canlı sitede hata çıkarsa o kriz **geçersiz** sayılır (K8).

## Mimari ilkeler (neden böyle?)
1. **Veri koddan ayrı:** vaka `data/*.json` dosyasındadır. Yeni vaka, yeni delil, yeni kriz kuralı koda dokunmadan eklenir.
2. **Motor arayüzden ayrı:** `js/engine.js` saf mantıktır; Node'da sınanır (`node tests/engine.test.mjs`).
3. **Yapay zekâ kapalıyken de tam çalışır:** AI yalnız üslûp katmanıdır, kanıt açmaz, yeni saat/sayı uydurursa reddedilir. (Şartname: model yeni kanıt uydurmamalı.)
4. **Kriz için hazır anahtarlar:** "AI kapalı" modu, ayarlanabilir bekleme süresi ve JSON yükleme baştan vardır (K8'in örnek anahtarları).
5. **Sunucusuz:** statik site, GitHub Pages. Sır depoya yazılmaz; API anahtarı yalnız kullanıcının tarayıcısında.

## Saat planı
| Saat | İş | Durum |
| :-- | :-- | :-- |
| 10:00–13:00 | Vaka verisi, motor, arayüz, sınamalar, ilk yayın | yapıldı (yerelde) |
| 13:00–15:00 | Kullanıcı gözüyle deneme turları, can sıkıcılıkların giderilmesi, erişilebilirlik | sürüyor |
| 15:00–17:00 | İkinci vaka, ipucu/yardım sistemi, README, kriz hazırlığı (özellik bayrakları) | |
| 17:00 | **Kriz 1** (20p): DM'den gelir, çözülür, README "Kriz Çözümü"ne yazılır | |
| 17:00–20:00 | Kriz 1 + küçük kriz seçimi (≤2, bildirim formu 20:00'de kapanır) | |
| 20:00 | **Kriz 2** (10p) | |
| 23:00 | **Kriz 3** (10p) | |
| 23:00–08:00 | Yeni kriz yok: sağlamlaştırma, mobil/erişilebilirlik, canlı doğrulama | |
| 08:00–09:30 | Demo videosu, Drive klasörü, bağlantı izni "bağlantıya sahip herkes", son canlı doğrulama | |
| 10:00 | **Teslim** | |

## Şartname denetim listesi
- [x] Vaka ekranı: özet, hedef, 4 şüpheli profili
- [x] Delil arşivi: 13 delil (8 açık + 5 kilitli), kategori/etiket süzgeci, arama
- [x] Sorgulama: her şüpheliye 4 soru, cevaplar yeni delil açar
- [x] İlişki panosu: 10 çıkarım (ilişki/çelişki), sürükle-bırak + dokunmatik yedek
- [x] Zaman çizelgesi: sabit olaylar + bulunan deliller
- [x] Sonuç ekranı: sorumlu, neden, kanıt, güven düzeyi, gerekçeli geri bildirim
- [x] Delilsiz doğru tahmin tam puan almaz (tavan 40)
- [x] Responsive: masaüstü 3 sütun, telefonda sekmeler
- [ ] Canlı URL (GitHub Pages)
- [ ] Demo videosu (≤3 dk) + Drive klasörü
- [ ] README "Kriz Çözümü" (üç kriz geldikçe)
