# 🔎 Algoritmayı Kim Öldürdü? (Who Killed the Algorithm?)

GDG on Campus TOBB ETÜ — *Build with AI: Product & Crisis Hackathon*, **Senaryo 2**.

Bir şirketin öneri algoritması lansman sabahı çöker. Ofiste dört kişi var. Oyuncu bir dedektif olarak logları, e-postaları ve ifadeleri inceler; delilleri bağlar, çelişkiyi yakalar ve **kanıta dayalı** bir sonuç sunar. Rastgele doğru tahmin tam puan kazandırmaz.

**Canlı demo:** _(GitHub Pages bağlantısı buraya yazılacak)_

## Nasıl çalıştırılır?
Sunucu gerekmez; statik sitedir. Yerelde:
```bash
python3 -m http.server 8000   # sonra http://localhost:8000
node tests/engine.test.mjs    # motor sınamaları
```
(Dosyadan doğrudan açmak tarayıcı kısıtı yüzünden çalışmaz; bir web sunucusu üzerinden açın.)

## Ekranlar ve şartname eşlemesi
| Şartname | Nerede |
| :-- | :-- |
| Vaka ekranı (özet, hedef, 4 şüpheli) | Sol sütun: *Vaka özeti* + *Sorgu odası* |
| Delil arşivi (≥8 delil, kategori/etiket süzgeci) | Orta sütun: *Delil arşivi* (13 delil, 5'i kilitli) |
| Sorgulama (≥3 soru, ipucu açma) | *Sorgu odası*: her şüpheliye 4 soru; bazı cevaplar gizli delil açar |
| İlişki panosu (≥3 bağlantı/çelişki) | *Delil panosu*: 10 çıkarım; sürükle-bırak veya “A/B yuvasına” düğmesi |
| Zaman çizelgesi | Sağ sütun: sabit olaylar + bulunan deliller, saate göre |
| Sonuç ekranı | *Raporu sun*: sorumlu, neden, kanıt, güven düzeyi → puan ve gerekçeli geri bildirim |

## Mimari
```
index.html            sayfa iskeleti (5 panel + 3 pencere)
css/style.css         görünüm (açık/koyu tema, mobilde alt sekmeler)
js/engine.js          vaka motoru: yükleme denetimi, sorgu, bağlama, puanlama (saf mantık)
js/ai.js              isteğe bağlı yapay zekâ katmanı (üslûp), uydurma koruması
js/main.js            arayüz ve olaylar
data/case1.json       vaka: gerçek, şüpheliler, deliller, diyaloglar, çıkarımlar
data/cases.json       vaka listesi (yeni vaka eklemek için buraya dosya adı yazılır)
tests/engine.test.mjs motor sınamaları
```
Veri modeli şartnamedeki gibidir: `Case(id, truth, timeline)`, `Suspect(id, profile)`, `Evidence(id, timestamp, content, tags)`, `Dialogue(suspectId, question, answer, unlocks)`, `Deduction(evidenceIds, finding)`.

### Yapay zekâ kuralı (model yeni kanıt uydurmaz)
- Gerçekler, zaman çizelgesi ve çözüm **sabit vaka dosyasındadır**; yapay zekâ bunlara dokunamaz.
- Yapay zekâ *kapalı* gelir ve oyun onsuz bütünüyle çalışır. Açılırsa yalnız şüphelinin kayıtlı cevabını **üslûbuna göre yeniden söyler**.
- Çıktıda, kayıtlı cevapta ve vakada olmayan bir saat/sayı varsa çıktı **reddedilir**, kayıtlı ifade gösterilir (`js/ai.js: uydurmaVarMi`).
- Delil açma (`unlocks`) yalnız vaka dosyasından gelir.
- API anahtarı yalnız kullanıcının tarayıcısında saklanır; depoda sır yoktur.

### Kendi vakanı yükle
*Ayarlar → Kendi vakanı yükle (JSON)*. Dosya yüklenmeden denetlenir (eksik alan, bilinmeyen kimlik, açılamayan kilitli delil…) ve hatalar satır satır gösterilir.

## Kriz Çözümü
_(Her zorunlu kriz geldikçe burada: kriz nedir → nasıl çözüldü → ne korundu.)_

| Kriz | Zaman | Çözüm | Korunan işlevler |
| :-- | :-- | :-- | :-- |
| Kriz 1 | ≈17:00 | _bekleniyor_ | |
| Kriz 2 | ≈20:00 | _bekleniyor_ | |
| Kriz 3 | ≈23:00 | _bekleniyor_ | |

## Risk Yönetimi
- Kriz kodu ayrı özellik bayraklarıyla eklenir; ana akışı bozarsa bayrak kapatılır.
- Her değişiklikten sonra motor sınamaları ve tarayıcıda baştan sona oynanış denenir.
- Canlı sayfa her yayından sonra gerçek tarayıcıda doğrulanır.

## Lisans ve beyan
Vaka, kişiler ve şirket tamamen kurgusaldır. Kod, yarışma başlangıcından sonra sıfırdan yazılmıştır.
