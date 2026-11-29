# 🔎 Algoritmayı Kim Öldürdü? (Who Killed the Algorithm?)

GDG on Campus TOBB ETÜ — *Build with AI: Product & Crisis Hackathon*, **Senaryo 2**.

Bir şirketin öneri algoritması lansman sabahı çöker. Ofiste dört kişi var. Oyuncu bir dedektif olarak logları, e-postaları ve ifadeleri inceler; delilleri bağlar, çelişkiyi yakalar ve **kanıta dayalı** bir sonuç sunar. Rastgele doğru tahmin tam puan kazandırmaz.

**Canlı demo:** https://yabadabadu1234.github.io/algoritma-katili/

## Nasıl çalıştırılır?
Sunucu gerekmez; statik sitedir. Yerelde:
```bash
python3 -m http.server 8000   # sonra http://localhost:8000
node tests/engine.test.mjs    # motor sınamaları (veya bun tests/engine.test.mjs)
```
(Dosyadan doğrudan açmak tarayıcı kısıtı yüzünden çalışmaz; bir web sunucusu üzerinden açın.)

## Ekranlar ve şartname eşlemesi
| Şartname | Nerede |
| :-- | :-- |
| Vaka ekranı (özet, hedef, 4 şüpheli) | Sol sütun: *Vaka özeti* (3 yerleşik vaka seçimi, zorluk, 3 kademeli ipucu) + *Sorgu odası* |
| Delil arşivi (≥8 delil, kategori/etiket süzgeci) | Orta sütun: *Delil arşivi* (çoklu süzgeç, arama vurgulama, log renklendirme, not defteri) |
| Sorgulama (≥3 soru, ipucu açma) | *Sorgu odası*: her şüpheliye 3–4 soru, önkoşullu sorular (`requires`), çelişki yüzleştirme notu |
| İlişki panosu (≥3 bağlantı/çelişki) | *Delil panosu*: sürükle-bırak, hızlı yuva düğmeleri, geri alma (`undo`) |
| Zaman çizelgesi | Sağ sütun: sabit olaylar + bulunan deliller, saate göre |
| Sonuç ekranı | *Raporu sun*: ayrıntılı puan dağılımı, kanıt rolleri, Markdown/JSON/pano/yazdır dışa aktarma |
| Vaka Editörü | `editor.html`: görsel vaka formu, canlı `validateCase`, ilişki özeti, JSON indirme ve oyunda test |

## Mimari
```
index.html            ana dedektif masası (5 panel + 5 diyalog + mobil alt sekmeler)
editor.html           vaka yazarı ve canlı doğrulayıcı aracı
manifest.webmanifest  PWA tanımı
sw.js                 çevrimdışı önbellek (Service Worker)
css/style.css         açık/koyu/yüksek kontrast tema, yazı ölçeği, tablet/mobil, yazdırma (@media print)
js/engine.js          saf vaka motoru: normalleştirme, doğrulama, sorgu, bağlama, ipucu, geri alma, puanlama
js/ai.js              isteğe bağlı yapay zekâ katmanı (üslûp), sayı/saat/dosya adı uydurma koruması
js/features.js        kriz özellik bayrakları, zorluk düzeyleri, URL parametresi geçersiz kılmaları
js/storage.js         bozuk JSON kurtarma, kota koruması, anahtarsız yedekleme
js/stats.js           analizsiz yerel istatistikler ve başarım rozetleri
js/export.js          Markdown, JSON ve pano rapor dışa aktarıcıları
js/i18n.js            merkezi Türkçe metin sözlüğü ve biçimlendirme yardımcıları
js/main.js            ana arayüz ve olay delegasyonu
js/editor.js          vaka editörü arayüzü
data/case1.json       Vaka 1: Lansman Sabahı
data/case2.json       Vaka 2: Gece Yarısı Veri Sızıntısı
data/case3.json       Vaka 3: Eğitim Verisi Zehirlenmesi
data/cases.json       vaka listesi
tests/engine.test.mjs kapsamlı motor ve modül sınamaları
docs/ZIYADELER.md     100 maddelik iyileştirme ve doğrulama kaydı
```
Veri modeli şartnamedeki gibidir: `Case(id, truth, timeline)`, `Suspect(id, profile)`, `Evidence(id, timestamp, content, tags)`, `Dialogue(suspectId, question, answer, unlocks)`, `Deduction(evidenceIds, finding)`.

### Yapay zekâ kuralı (model yeni kanıt uydurmaz)
- Gerçekler, zaman çizelgesi ve çözüm **sabit vaka dosyasındadır**; yapay zekâ bunlara dokunamaz.
- Yapay zekâ *kapalı* gelir (`AI Kapalı (Çevrimdışı Hazır)`) ve oyun onsuz bütünüyle çalışır. Açılırsa yalnız şüphelinin kayıtlı cevabını **üslûbuna göre yeniden söyler**.
- Çıktıda, kayıtlı cevapta ve vakada olmayan bir saat, sayı ya da dosya adı varsa çıktı **reddedilir**, kayıtlı ifade gösterilir (`js/ai.js: uydurmaVarMi`).
- Delil açma (`unlocks`) yalnız vaka dosyasından gelir.
- API anahtarı yalnız kullanıcının tarayıcısında saklanır; depoya ve yedek JSON dosyalarına yazılmaz.

### Kendi vakanı yükle ve düzenle
- *Ayarlar → Vaka JSON & Yedekleme* üzerinden kendi JSON dosyanı yükleyebilirsin.
- `editor.html` üzerinden sıfırdan şablon oluşturabilir, canlı doğrulayıcı ile hataları görüp tek tıkla oyunda test edebilirsin.

## Kriz Çözümü

| Kriz | Zaman | Çözüm | Korunan işlevler |
| :-- | :-- | :-- | :-- |
| **Kriz 1 (W-B1): Sahte Delil / Yanlış Zaman Damgası** | saat bildirimde yok | **Nasıl tetiklenir:** Varsayılan açık gelir; Ayarlar → *Kriz 1 (W-B1)* anahtarıyla veya `?kriz1=0` / `?kriz1=1` URL parametresiyle açılıp kapatılabilir. **Ne değişti:** Vaka 1'de `E4` (Bastion SSH oturumu) NTP saat kayması nedeniyle `geçersiz` işaretlendi; tüm delillere `doğrulandı` / `şüpheli` / `geçersiz` durum rozeti eklendi. Geçersiz delil doğru kanıt sayılmaz, `D4` (`E4↔E10`) bağlantısı panoda kırmızı uyarı alır, oyuncu rapor ekranında *Raporu Revize Et* ile final tahminini güncelleyebilir ve sonuçta gerekçeli kriz açıklaması gösterilir. **Nerede görülür:** Delil arşivi kartları, İlişki panosu, Rapor formu, Ayarlar ve Rapor sonuç ekranı (`js/engine.js`, `js/main.js`, `data/case1.json`). | Kriz kapatıldığında (`?kriz1=0`) eski akış ve tüm vakalar (Vaka 1, 2, 3) bozulmadan çalışır; AI kapalı modu ve tüm testler korunur. |
| Kriz 2 | ≈20:00 | _bekleniyor_ | |
| Kriz 3 | ≈23:00 | _bekleniyor_ | |

## Risk Yönetimi
- Kriz kodu `js/features.js` üzerinden ayrı özellik bayraklarıyla ve URL parametreleriyle (`?ai=off&delay=0&timer=30`) yönetilir; ana akışı bozarsa bayrak kapatılır.
- Her değişiklikten sonra motor sınamaları (`tests/engine.test.mjs`) çalıştırılır.
- Tüm iyileştirmeler `docs/ZIYADELER.md` içinde izlenir.

## Lisans ve beyan
Vaka, kişiler ve şirket tamamen kurgusaldır. Kod, yarışma başlangıcından sonra sıfırdan yazılmıştır.

## Önbellek kuralı
Site her açılışta ve her yenilenişte kendi önbelleğini (service worker ve Cache Storage dahil) tamamen siler; sayfa, betikler, stil ve vaka verisini depodan taze çeker. Bu yüzden her güncelleme anında görünür. Çevrimdışı çalışma bilinçli olarak yoktur.
