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
sw.js                 kendini silen yer tutucu: eski service worker kaydını ve önbelleği temizler (çevrimdışı çalışma bilinçli olarak yoktur, bkz. "Önbellek kuralı")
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
tests/engine.test.mjs kapsamlı motor ve modül sınamaları (kriz sınamaları dâhil)
tests/zaman.test.mjs  zaman çizelgesi sıralama sınaması (gece yarısını aşan vaka dâhil)
ai_talimat/           Gemini'ya verilen 12 şüpheli rol talimatı (<vaka>-<şüpheli>.md)
docs/PLAN.md                 ürün planı
docs/ZIYADELER.md            100 maddelik iyileştirme ve doğrulama kaydı
docs/SENARYO_ZIYADELERI.md   200 maddelik senaryo iyileştirme kaydı
docs/FIKIH_DELIL_ESASLARI.md delil kabulü ve tartımı esasları
.github/workflows/    GitHub Pages yayın akışı
```
Veri modeli şartnamedeki gibidir: `Case(id, truth, timeline)`, `Suspect(id, profile)`, `Evidence(id, timestamp, content, tags)`, `Dialogue(suspectId, question, answer, unlocks)`, `Deduction(evidenceIds, finding)`.

### Vaka JSON şeması (kısa örnek)
Her vaka `data/caseN.json` dosyasıdır; kriz alanları isteğe bağlıdır, yoksa eski akış aynen çalışır:
```jsonc
{
  "id": "lansman-sabahi",
  "suspects": [{ "id": "selin", "name": "Selin Aydın", "role": "Ürün Yöneticisi", "profile": "…", "traits": ["…"], "voice": "…" }],
  "evidence": [
    { "id": "E3", "type": "sistem logu", "title": "CI: hotfix staging'e birleştirildi", "timestamp": "08:05",
      "source": "CI/CD otomasyon kaydı", "content": "…", "tags": ["ci", "staging"],
      "sourceId": "kaynak-kaan-repo",   // W-K4: aynı değeri taşıyan deliller birbirini bağımsız doğrulamaz
      "expirable": true },              // Kriz 2: geçerlilik süresi olan delil (süre dolunca arşivlenir, silinmez)
    { "id": "E4", "type": "sistem logu", "title": "Bastion oturumu", "timestamp": "08:41",
      "crisisStatus": "geçersiz",       // Kriz 1: doğrulandı | şüpheli | geçersiz
      "crisisReason": "Sunucu saati 1 saat geri kaldığı için kayıt gerçekte 09:41'de oluştu.", "content": "…" }
  ],
  "dialogues": [
    { "id": "selin-1", "suspectId": "selin", "question": "…", "answer": "…",
      "unlocks": ["E7"] },              // delil açma yalnız vaka dosyasından gelir
    { "id": "selin-5", "suspectId": "selin", "question": "Önceki ifadeni neden geri çektin?",
      "requiresRetraction": true,       // Kriz 3: tanık geri çekilince açılan yeni diyalog dalı
      "answer": "…", "unlocks": [] }
  ],
  "deductions": [{ "id": "D1", "evidenceIds": ["E3", "E5"], "kind": "ilişki", "finding": "…" }]
}
```
Önkoşullu sorular `requires` alanıyla tanımlanır: soru, listedeki delil kimlikleri dosyaya girince açılır (örnek: Vaka 2'de `tarik-4` için `"requires": ["F8"]`). Doğrulama kuralları için `editor.html` canlı doğrulayıcısına bakın.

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
| **W-K4 (Küçük Kriz Menüsü, Bonus): Aynı Kaynaktan İki Delil** | küçük kriz menüsü, bonus | **Nasıl tetiklenir:** Varsayılan açık gelir; Ayarlar → *W-K4* anahtarıyla veya `?wk4=0` / `?wk4=1` ile yönetilir. **Ne değişti:** Delillerdeki `sourceId` alanına göre aynı kaynaktan gelen deliller (`E2` ve `E3`) otomatik tespit edilir; arşiv kartında, pano bağlantısında (`D3`) ve raporda uyarı gösterilir, çıkarımlar için bağımsız doğrulama sayısı sunulur. **Nerede görülür:** Delil arşivi, İlişki panosu ve Rapor sonuç ekranı (`js/engine.js`, `js/main.js`, `data/case1.json`). | Bayrak kapatıldığında eski sayım ve tüm vakalar bozulmadan çalışır. |
| **W-K8 (Küçük Kriz Menüsü, Bonus): Oyun Ortasında Veri Güncellemesi** | küçük kriz menüsü, bonus | **Nasıl tetiklenir:** Varsayılan açık gelir; Ayarlar → *W-K8* anahtarıyla veya `?wk8=0` / `?wk8=1` ile yönetilir. **Ne değişti:** Ayarlar → *Oyun ortasında güncel vaka JSON yükle* üzerinden yeni JSON yüklenince (`updateCaseData`) sorulmuş sorular, açılmış deliller, bağlantılar, notlar ve tartımlar karşılığı varsa korunur; karşılığı kalmayanlar açıkça bildirilir, bozuk JSON mevcut oyunu bozmaz. **Nerede görülür:** Ayarlar penceresi ve motor (`js/engine.js`, `js/main.js`). | Bayrak kapatıldığında oyun ortasında güncelleme alanı gizlenir, normal vaka yükleme ve tüm işlevler korunur. |
| **Kriz 2: Delil Geçerlilik Süresi ve Kanıt Kasası** | saat bildirimde ≈20:00 | **Nasıl tetiklenir:** Varsayılan açık gelir; Ayarlar → *Kriz 2* anahtarıyla veya `?kriz2=0` / `?kriz2=1` ile açılıp kapatılabilir. **Demo ayarı:** Süre Ayarlar'dan (10–3600 sn, varsayılan 120 sn = 2 dk) veya `?kriz2_ttl=60` URL parametresiyle ayarlanabilir; kasa kapasitesi de Ayarlar'dan (`?kriz2_cap=3`) değiştirilebilir. **Ne değişti:** Süreli delillerin (`expirable: true`) geçerlilik süresi yalnız aktif oturumda işler (sayfa kapalıyken silinmez). Süresi dolan delil silinmez, `📦 Arşivlendi / Geçersiz` olur ve tek tıkla **Arşivden Geri Getir** ile geri alınabilir; kasaya alınan deliller süresiz korunur. **Nerede görülür:** Delil arşivi (Kanıt Kasası sayacı, kalan süre rozeti, kasaya al / arşivden geri getir düğmeleri) ve Ayarlar (`js/engine.js`, `js/main.js`, `data/case*.json`). | Kriz kapatıldığında (`?kriz2=0`) süre sayımı durur; Kriz 1, W-K4, W-K8 ve üç vaka bozulmadan çalışır. |
| **Kriz 3: Tanık Geri Çekilme** | saat bildirimde 23:00 | **Nasıl tetiklenir:** Varsayılan açık gelir; Ayarlar → *Kriz 3* anahtarıyla veya `?kriz3=0` / `?kriz3=1` ile açılıp kapatılabilir. Demo testi için Ayarlar'da **⚡ Tanık Geri Çekilmeyi Şimdi Tetikle** düğmesi veya `?kriz3_now=1` URL parametresi vardır; ayrıca 3 soru sorulduğunda otomatik tetiklenir. **Ne değişti:** İlgili şüpheli (Vaka 1: Selin, Vaka 2: Tarık, Vaka 3: Kerem) önceki ifadesini geri çeker, yeni diyalog dalı (`selin-5/6`, `tarik-5`, `kerem-4`) açılır; eski ifadeye bağlı deliller ve pano çıkarımları otomatik olarak `🔄 Etkilenmiş / Şüpheli` uyarısı alır. **Nerede görülür:** Görüşme odası, Delil arşivi, İlişki panosu, Ayarlar ve Rapor sonuç ekranı (`js/engine.js`, `js/main.js`, `data/case*.json`). | Kriz kapatıldığında (`?kriz3=0`) yeni dal gizli kalır; Kriz 1, Kriz 2, W-K4, W-K8 ve üç vaka bozulmadan çalışır. |

## Risk Yönetimi
- Kriz kodu `js/features.js` üzerinden ayrı özellik bayraklarıyla ve URL parametreleriyle (`?ai=off&delay=0&timer=30`) yönetilir; ana akışı bozarsa bayrak kapatılır.
- Her değişiklikten sonra motor sınamaları (`tests/engine.test.mjs`) çalıştırılır.
- Tüm iyileştirmeler `docs/ZIYADELER.md` içinde izlenir.

## Belgeler ve rol talimatları (doğrudan bağlantılar)
GitHub'ın dosya önizlemesi yavaş ya da hatalı kalırsa aşağıdaki bağlantılar canlı sitenin kendisinden düz metin olarak açılır:
- Belgeler: [PLAN](docs/PLAN.md) · [ZIYADELER](docs/ZIYADELER.md) · [SENARYO_ZIYADELERI](docs/SENARYO_ZIYADELERI.md) · [FIKIH_DELIL_ESASLARI](docs/FIKIH_DELIL_ESASLARI.md)
- Gemini rol talimatları (vaka başına 4 şüpheli): Vaka 1 `lansman-sabahi-{selin,kaan,deniz,mert}.md` · Vaka 2 `gece-sizintisi-{tarik,aylin,can,elif}.md` · Vaka 3 `model-zehirlenmesi-{kerem,burak,defne,zeynep}.md` — hepsi [`ai_talimat/`](ai_talimat/) klasöründedir.
- Canlı sitedeki düz metin karşılıkları: https://yabadabadu1234.github.io/algoritma-katili/docs/PLAN.md ve https://yabadabadu1234.github.io/algoritma-katili/ai_talimat/lansman-sabahi-kaan.md gibi.

## Lisans ve beyan
Vaka, kişiler ve şirket tamamen kurgusaldır. Kod, yarışma başlangıcından sonra sıfırdan yazılmıştır.

## Önbellek kuralı
Site her açılışta ve her yenilenişte kendi önbelleğini (service worker ve Cache Storage dahil) tamamen siler; sayfa, betikler, stil ve vaka verisini depodan taze çeker. Bu yüzden her güncelleme anında görünür. Çevrimdışı çalışma bilinçli olarak yoktur.
