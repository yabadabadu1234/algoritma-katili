# İyileştirme Planı ve Doğrulama Kaydı (100 Madde)

Bu belge, *"Algoritmayı Kim Öldürdü?"* projesi için planlanan, uygulanan ve doğrulanan **100 farklı iyileştirmeyi** içerir. Her madde yalnızca gerçek kodla uygulanıp test edildikten sonra `[x]` olarak işaretlenir.

---

## 1. Oyun Tasarımı ve İçerik (#1–#10)
1. [x] **İkinci tam vaka (`data/case2.json`)** — *Neden:* Tek vakaya bağımlılığı kırar, jüriye ve oyuncuya yeni bir gizem sunar. *Yer:* `data/case2.json`, `data/cases.json`. *Doğrulama:* `validateCase` ve uçtan uca oynanış.
2. [x] **Üçüncü tam vaka (`data/case3.json`)** — *Neden:* Üç farklı teknik senaryoyla tekrar oynanabilirliği ve veri-motor ayrımını kanıtlar. *Yer:* `data/case3.json`, `data/cases.json`. *Doğrulama:* `validateCase` ve uçtan uca oynanış.
3. [x] **Vaka seçim ekranı ve durum kartları** — *Neden:* Oyuncu zorluk, süre ve önceki skorunu görerek vaka seçebilir. *Yer:* `js/main.js`, `css/style.css`. *Doğrulama:* Tarayıcıda vaka değiştirme testi.
4. [x] **Zorluk düzeyleri (Çaylak / Dedektif / Başmüfettiş)** — *Neden:* Farklı deneyim düzeyindeki oyunculara uygun meydan okuma sunar. *Yer:* `js/features.js`, `js/engine.js`, `js/main.js`. *Doğrulama:* Motor testi ve arayüz seçimi.
5. [x] **3 kademeli İpucu Sistemi** — *Neden:* Takılan oyuncuyu cevabı doğrudan vermeden yönlendirir. *Yer:* `js/engine.js`, `js/main.js`. *Doğrulama:* Motor testi ve tarayıcıda ipucu alma.
6. [x] **Dedektif Not Defteri** — *Neden:* Oyuncu delil ve şüpheliler hakkında kendi notlarını ve şüphe işaretini tutabilir. *Yer:* `js/main.js`, `js/storage.js`. *Doğrulama:* Not yazıp sayfa yenileme testi.
7. [x] **Şüpheli Çelişki İşaretçisi** — *Neden:* Bulunan çelişki çıkarımları ilgili şüpheli kartında rozet olarak görünür. *Yer:* `js/main.js`, `css/style.css`. *Doğrulama:* Çelişki kurulduktan sonra şüpheli kartı kontrolü.
8. [x] **Çapraz Sorgu / Yüzleştirme Tepkisi** — *Neden:* Şüpheliyle ilgili çelişki bulunduğunda ek yüzleştirme notu açılır. *Yer:* `js/engine.js`, `js/main.js`. *Doğrulama:* Motor ve arayüz testi.
9. [x] **Delil Rolü Geri Bildirimi (Zorunlu / Destek / İlgisiz)** — *Neden:* Final raporunda oyuncunun seçtiği her delilin neden puan getirip düşürdüğünü açıklar. *Yer:* `js/engine.js`, `js/main.js`. *Doğrulama:* Rapor ekranı kontrolü.
10. [x] **Kör Mod ve En Yüksek Skor Takibi** — *Neden:* Oyuncu aynı vakayı daha yüksek puan veya daha yüksek zorlukla tekrar oynayabilir. *Yer:* `js/stats.js`, `js/main.js`. *Doğrulama:* Tekrar deneme ve skor güncelleme.

## 2. Motor ve Veri Bütünlüğü (#11–#20)
11. [x] **Gelişmiş `validateCase` denetimleri** — *Neden:* Zaman damgası (`HH:MM`), boş alanlar, ulaşılabilirlik ve `truth.timeline` tutarlılığını yakalar. *Yer:* `js/engine.js`. *Doğrulama:* `tests/engine.test.mjs`.
12. [x] **Genel çıkarım türleri ve özelleştirilebilir puan ağırlıkları** — *Neden:* Her vaka JSON'u kendi `scoring` ağırlıklarını tanımlayabilir. *Yer:* `js/engine.js`. *Doğrulama:* `tests/engine.test.mjs`.
13. [x] **Geri Alma (Undo) mekanizması** — *Neden:* Yanlışlıkla yapılan yuva veya çıkarım işlemlerini geri almayı sağlar. *Yer:* `js/engine.js`, `js/main.js`. *Doğrulama:* `tests/engine.test.mjs` ve arayüz.
14. [x] **Zaman çizelgesi gruplama ve eşleşme göstergesi** — *Neden:* Aynı dakikadaki sabit olay ve delillerin bağlantısını net gösterir. *Yer:* `js/engine.js`, `js/main.js`. *Doğrulama:* Zaman çizelgesi testi.
15. [x] **Koşullu soru açma (`requires` alanı)** — *Neden:* Belirli bir delil bulununca açılan ileri seviye sorgu sorularını destekler. *Yer:* `js/engine.js`, `js/main.js`. *Doğrulama:* `tests/engine.test.mjs`.
16. [x] **Dinamik durum-tabanlı ipucu üretici (`getHint`)** — *Neden:* Herhangi bir vaka dosyası için mevcut ilerlemeye göre otomatik ipucu üretir. *Yer:* `js/engine.js`. *Doğrulama:* `tests/engine.test.mjs`.
17. [x] **İlerleme ve eksik halka analizi (`analyzeProgress`)** — *Neden:* Oyuncuya ve üst çubuğa net tamamlanma durumu verir. *Yer:* `js/engine.js`. *Doğrulama:* `tests/engine.test.mjs`.
18. [x] **Güvenli vaka normalleştirme (`normalizeCase`)** — *Neden:* Eksik opsiyonel alanlı dış JSON vakalarının sorunsuz çalışmasını sağlar. *Yer:* `js/engine.js`. *Doğrulama:* `tests/engine.test.mjs`.
19. [x] **Ayrıntılı puan dağılımı (`breakdown`)** — *Neden:* Puanlamanın adil ve şeffaf olmasını sağlar. *Yer:* `js/engine.js`. *Doğrulama:* `tests/engine.test.mjs`.
20. [x] **Genişletilmiş motor test paketi** — *Neden:* Tüm yeni kuralların ve 3 vakanın geriye dönük bozulmadan çalıştığını kanıtlar. *Yer:* `tests/engine.test.mjs`. *Doğrulama:* `bun tests/engine.test.mjs`.

## 3. Kullanıcı Deneyimi (#21–#30)
21. [x] **Klavye kısayolları ve kısayol yardım penceresi (`?`)** — *Neden:* Hızlı gezinme ve erişilebilirlik sağlar. *Yer:* `js/main.js`, `index.html`. *Doğrulama:* Tarayıcıda klavye testi.
22. [x] **Tek tıkla "Boş Yuvaya Koy" düğmesi** — *Neden:* A veya B seçimiyle uğraşmadan hızlı delil bağlama sağlar. *Yer:* `js/main.js`. *Doğrulama:* Tarayıcı testi.
23. [x] **Gelişmiş sürükle-bırak görsel geri bildirimi** — *Neden:* Sürüklenen kartı ve geçerli bırakma alanını netleştirir. *Yer:* `css/style.css`, `js/main.js`. *Doğrulama:* Tarayıcı testi.
24. [x] **Çıkarım kuruluşunda açıklayıcı vurgu animasyonu** — *Neden:* Yeni kurulan bağlantıyı görsel olarak öne çıkarır. *Yer:* `css/style.css`. *Doğrulama:* Görsel kontrol.
25. [x] **Çoklu arşiv süzgeci (Yeni / Kullanılmamış / Tür / Etiket)** — *Neden:* Büyük vakalarda delil aramayı kolaylaştırır. *Yer:* `js/main.js`. *Doğrulama:* Tarayıcı filtre testi.
26. [x] **Arama sonucu metin vurgulama (`<mark>`)** — *Neden:* Aranan kelimenin delil içinde nerede geçtiğini hemen gösterir. *Yer:* `js/main.js`, `css/style.css`. *Doğrulama:* Arama testi.
27. [x] **Log ve delil sözdizimi renklendirmesi** — *Neden:* `UYARI`, `HATA`, `SONUÇ` ve saatleri okunaklı kılar. *Yer:* `js/main.js`, `css/style.css`. *Doğrulama:* Görsel kontrol.
28. [x] **Soru kartlarında ipucu rozeti ve düzenli sohbet akışı** — *Neden:* Sorulmuş ve yeni soru ayrımını netleştirir. *Yer:* `js/main.js`, `css/style.css`. *Doğrulama:* Sorgu testi.
29. [x] **Adım adım İlk Tur Rehberi (Onboarding)** — *Neden:* İlk kez oynayan kullanıcı oyunu 30 saniyede kavrar. *Yer:* `js/main.js`. *Doğrulama:* İlk açılış testi.
30. [x] **Bağlamsal "Sıradaki Adım" öneri çubuğu** — *Neden:* Oyuncuya her aşamada mantıklı sonraki adımı hatırlatır. *Yer:* `js/main.js`. *Doğrulama:* Oynanış testi.

## 4. Kriz Hazırlığı ve Demo Anahtarları (#31–#40)
31. [x] **Özellik Bayrakları (Feature Flags) sistemi** — *Neden:* Kriz görevleri ana akışı bozmadan açılıp kapatılabilir. *Yer:* `js/features.js`. *Doğrulama:* `tests/engine.test.mjs` ve Ayarlar.
32. [x] **URL parametreleriyle anlık demo yapılandırması** — *Neden:* Jüri veya test scripti `?ai=off&delay=0&case=...` ile doğrudan durum açabilir. *Yer:* `js/features.js`, `js/main.js`. *Doğrulama:* URL parametresi testi.
33. [x] **"AI Kapalı" modu ve üst çubuk durum rozeti** — *Neden:* Kriz kuralı K8 gereği AI kapalıyken tam çalışmayı açıkça gösterir. *Yer:* `js/main.js`, `index.html`. *Doğrulama:* Tarayıcı testi.
34. [x] **Ayarlanabilir Vaka Zamanlayıcısı (Demo testi için kısaltılabilir)** — *Neden:* Süreye bağlı krizlerde bekleme süresi saniyelere indirilebilir. *Yer:* `js/main.js`, `js/features.js`. *Doğrulama:* Zamanlayıcı testi.
35. [x] **Canlı Kriz Kuralı / Özellik Anahtarı Paneli** — *Neden:* Ayarlar penceresinden tüm demo anahtarları tek ekranda yönetilir. *Yer:* `js/main.js`. *Doğrulama:* Ayarlar penceresi testi.
36. [x] **Jüri / Demo Hızlı Durum Yükleme** — *Neden:* Jüri tek tıkla "çözüme hazır" örnek ilerlemeyi görebilir. *Yer:* `js/main.js`, `js/features.js`. *Doğrulama:* Demo modu testi.
37. [x] **Tam Durum Yedekleme ve Geri Yükleme (JSON)** — *Neden:* Oyun kaydı, notlar ve ayarlar (anahtar hariç) dışa/içe aktarılabilir. *Yer:* `js/storage.js`, `js/main.js`. *Doğrulama:* Export/Import testi.
38. [x] **Kriz Uyumluluk Özeti** — *Neden:* Aktif bayraklar ve kriz hazırlık durumu Ayarlar'da özetlenir. *Yer:* `js/main.js`. *Doğrulama:* Ayarlar kontrolü.
39. [x] **API Anahtarı Güvenlik Koruması** — *Neden:* Anahtar yalnızca tarayıcıda kalır, yedeklere girmez ve tek tıkla silinebilir. *Yer:* `js/main.js`, `js/storage.js`. *Doğrulama:* Yedek JSON kontrolü.
40. [x] **Güçlendirilmiş AI Uydurma Koruması** — *Neden:* Sayı/saat dışında vakada olmayan dosya adlarını da denetler ve şeffaf neden sunar. *Yer:* `js/ai.js`. *Doğrulama:* `tests/engine.test.mjs`.

## 5. Erişilebilirlik (#41–#50)
41. [x] **Yüksek Kontrast Tema desteği** — *Neden:* Görme güçlüğü yaşayan kullanıcılar için yüksek kontrastlı renk paleti sunar. *Yer:* `css/style.css`, `js/main.js`. *Doğrulama:* Tema değiştirme testi.
42. [x] **Koyu / Açık / Sistem / Yüksek Kontrast tema seçici** — *Neden:* Kullanıcının ortam ışığına göre seçim yapmasını sağlar. *Yer:* `css/style.css`, `js/main.js`. *Doğrulama:* Tema seçimi ve kalıcılık.
43. [x] **Yazı boyutu ölçekleme (Normal / Büyük / Çok Büyük)** — *Neden:* Okunabilirliği artırır. *Yer:* `css/style.css`, `js/main.js`. *Doğrulama:* Arayüz testi.
44. [x] **Kapsamlı `aria-live` duyuruları** — *Neden:* Ekran okuyucular yeni delil ve çıkarımları anında bildirir. *Yer:* `index.html`, `js/main.js`. *Doğrulama:* DOM `aria-live` kontrolü.
45. [x] **Diyalog odak yönetimi ve iadesi** — *Neden:* `<dialog>` kapandığında odak önceki düğmeye döner. *Yer:* `js/main.js`. *Doğrulama:* Klavye/odak testi.
46. [x] **44x44px minimum dokunma alanı ve net `:focus-visible`** — *Neden:* Motor erişilebilirliği ve klavye takibini garanti eder. *Yer:* `css/style.css`. *Doğrulama:* CSS ve tarayıcı kontrolü.
47. [x] **Manuel "Hareketi Azalt" seçeneği** — *Neden:* Sistem ayarı dışında da animasyonları kapatmayı sağlar. *Yer:* `css/style.css`, `js/main.js`. *Doğrulama:* Ayar testi.
48. [x] **Anlamsal landmark ve `.sr-only` yardımcıları** — *Neden:* Ekran okuyucu gezintisini kolaylaştırır. *Yer:* `index.html`, `css/style.css`. *Doğrulama:* HTML yapı kontrolü.
49. [x] **Tam klavye oynanabilirliği** — *Neden:* Fare kullanmadan baştan sona vaka çözülebilir. *Yer:* `js/main.js`. *Doğrulama:* Klavye ile uçtan uca oynanış.
50. [x] **Renk körlüğü dostu ikon + metin durumları** — *Neden:* Bilgi yalnızca renge bağlı kalmaz. *Yer:* `js/main.js`, `css/style.css`. *Doğrulama:* Görsel inceleme.

## 6. Mobil ve Duyarlı Tasarım (#51–#60)
51. [x] **Alt sekme çubuğunda dinamik sayaç/nokta rozetleri** — *Neden:* Mobilde yeni delil ve çıkarım sayısı sekmede görünür. *Yer:* `js/main.js`, `css/style.css`. *Doğrulama:* Mobil görünüm testi.
52. [x] **Mobilde yapışkan mini Pano şeridi** — *Neden:* A/B yuvası doluyken Arşiv'den Panoya tek dokunuşla geçiş sağlar. *Yer:* `js/main.js`, `css/style.css`. *Doğrulama:* Mobil görünüm testi.
53. [x] **Dokunmatik hızlı bağlama akışı** — *Neden:* Sürükle-bırak gerektirmeyen akıcı dokunmatik deneyim. *Yer:* `js/main.js`. *Doğrulama:* Mobil dokunmatik akış testi.
54. [x] **320px–390px dar ekran taşma koruması** — *Neden:* Uzun log ve etiketlerin yatay taşmasını önler. *Yer:* `css/style.css`. *Doğrulama:* 375px mobil viewport testi.
55. [x] **Sekme kaydırma konumu hafızası** — *Neden:* Sekmeler arasında gidip gelince kullanıcı yerini kaybetmez. *Yer:* `js/main.js`. *Doğrulama:* Mobil sekme testi.
56. [x] **`100dvh` ve `safe-area-inset` uyumu** — *Neden:* Modern telefon tarayıcılarında alt çubuğun kesilmesini önler. *Yer:* `css/style.css`. *Doğrulama:* CSS kontrolü.
57. [x] **Tablet ara kırılımı (768px–1100px)** — *Neden:* Tablet ekranlarında 2 sütunlu dengeli yerleşim sunar. *Yer:* `css/style.css`. *Doğrulama:* Tablet viewport testi.
58. [x] **Mobilde diyalog uyumu** — *Neden:* Rapor ve ayar pencereleri küçük ekranda rahat kaydırılır. *Yer:* `css/style.css`. *Doğrulama:* Mobil diyalog testi.
59. [x] **Tek dokunuşla tüm işlemler** — *Neden:* Hover'a bağlı hiçbir gizli işlev kalmaz. *Yer:* `css/style.css`, `js/main.js`. *Doğrulama:* Mobil test.
60. [x] **Mobil üst çubuk sadeleştirmesi** — *Neden:* Küçük ekranda başlık ve düğmelerin sıkışmasını önler. *Yer:* `css/style.css`. *Doğrulama:* 375px viewport kontrolü.

## 7. Sağlamlık, Çevrimdışı ve Performans (#61–#70)
61. [x] **Bozuk `localStorage` kurtarma (`js/storage.js`)** — *Neden:* Bozuk kayıt oyunu kilitlemez, güvenle onarılır. *Yer:* `js/storage.js`. *Doğrulama:* `tests/engine.test.mjs`.
62. [x] **Depolama kota aşımı koruması** — *Neden:* Tarayıcı depolama doluysa kullanıcıya nazik uyarı verir, oyun sürer. *Yer:* `js/storage.js`. *Doğrulama:* Birim testi.
63. [x] **Çevrimdışı PWA desteği (`sw.js`, `manifest.webmanifest`)** — *Neden:* Ağ kesilse bile statik oyun ve vakalar çalışmaya devam eder. *Yer:* `sw.js`, `manifest.webmanifest`, `index.html`. *Doğrulama:* SW kayıt ve önbellek listesi kontrolü.
64. [x] **Açıklayıcı yükleme hatası ve yerel JSON yedek kurtarma** — *Neden:* Vaka yüklenemezse kullanıcı doğrudan JSON dosyası yükleyebilir. *Yer:* `js/main.js`. *Doğrulama:* Hata yolu kontrolü.
65. [x] **Arama debounce ve hedefli DOM güncellemesi** — *Neden:* Arama yaparken imleç ve performans bozulmaz. *Yer:* `js/main.js`. *Doğrulama:* Arama testi.
66. [x] **Tutarlı XSS kaçışı (`esc`)** — *Neden:* Özel vaka JSON'ları güvenli biçimde işlenir. *Yer:* `js/main.js`, `js/editor.js`. *Doğrulama:* Kaçış kontrolü.
67. [x] **Çevrimdışı / ağ hatası algılama** — *Neden:* AI açıkken internet yoksa anında kayıtlı ifadeye geçer. *Yer:* `js/ai.js`. *Doğrulama:* AI fallback testi.
68. [x] **Şema sürüm denetimi (`schema: 1`)** — *Neden:* Gelecek şema değişikliklerinde uyumluluk uyarısı verir. *Yer:* `js/engine.js`. *Doğrulama:* `tests/engine.test.mjs`.
69. [x] **Olay delegasyonu ile bellek verimliliği** — *Neden:* Yeniden çizimlerde eski dinleyiciler birikmez. *Yer:* `js/main.js`. *Doğrulama:* Kod ve tarayıcı testi.
70. [x] **Sıfır harici CDN bağımlılığı** — *Neden:* Kurumsal ağlarda veya çevrimdışı ortamda anında açılır. *Yer:* Tüm proje. *Doğrulama:* Ağ istekleri kontrolü.

## 8. Uluslararasılaştırma Hazırlığı (#71–#80)
71. [x] **Merkezi `i18n` sözlüğü (`js/i18n.js`)** — *Neden:* Tüm arayüz metinleri tek yerden yönetilir. *Yer:* `js/i18n.js`. *Doğrulama:* Modül testi.
72. [x] **İngilizce (`en`) dil paketi ve canlı dil seçici** — *Neden:* Çok dilli hazırlığı kanıtlar, varsayılan Türkçe kalır. *Yer:* `js/i18n.js`, `js/main.js`. *Doğrulama:* Dil değiştirme testi.
73. [x] **`Intl` tarih/saat/sayı biçimlendirme yardımcıları** — *Neden:* Seçili dile göre sayı ve tarih formatlar. *Yer:* `js/i18n.js`. *Doğrulama:* Birim testi.
74. [x] **Yer tutucu ve çoğullaştırma desteği (`t()`)** — *Neden:* Dinamik metinlerin düzgün çevrilmesini sağlar. *Yer:* `js/i18n.js`. *Doğrulama:* Birim testi.
75. [x] **Vaka `lang` özniteliği desteği** — *Neden:* Vaka dosyasının dilini tanır ve gösterir. *Yer:* `data/case*.json`, `js/main.js`. *Doğrulama:* Vaka yükleme kontrolü.
76. [x] **Dinamik `<html lang>` ve `dir` güncellemesi** — *Neden:* Ekran okuyucuların doğru telaffuz kullanmasını sağlar. *Yer:* `js/main.js`, `js/i18n.js`. *Doğrulama:* DOM kontrolü.
77. [x] **Güvenli çeviri geri dönüşü (fallback)** — *Neden:* Eksik anahtar olsa bile arayüz boş kalmaz. *Yer:* `js/i18n.js`. *Doğrulama:* Birim testi.
78. [x] **Mantıksal CSS özellikleri (`margin-inline`, `padding-inline`)** — *Neden:* Farklı yazı yönlerine uyumu kolaylaştırır. *Yer:* `css/style.css`. *Doğrulama:* CSS kontrolü.
79. [x] **Durum kaybı olmadan anlık dil değişimi** — *Neden:* Oyun ortasında dil değiştirilse bile ilerleme korunur. *Yer:* `js/main.js`. *Doğrulama:* Tarayıcı testi.
80. [x] **Dil anahtarı tutarlılık testi** — *Neden:* `tr` ve `en` sözlüklerinin eksiksiz eşleştiğini doğrular. *Yer:* `tests/engine.test.mjs`. *Doğrulama:* Test çalıştırma.

## 9. Vaka Yazarlığı Araçları (#81–#90)
81. [x] **Vaka Editörü ve Doğrulayıcı sayfası (`editor.html`)** — *Neden:* Kod yazmadan yeni vakalar oluşturulabilmesini sağlar. *Yer:* `editor.html`, `js/editor.js`. *Doğrulama:* Tarayıcıda editör açma.
82. [x] **Form tabanlı vaka düzenleme (şüpheli, delil, soru, çıkarım)** — *Neden:* Teknik olmayan yazarlar da vaka hazırlayabilir. *Yer:* `js/editor.js`. *Doğrulama:* Editör etkileşim testi.
83. [x] **Canlı `validateCase` hata/uyarı paneli** — *Neden:* Eksik bağlantı veya açılamayan delili anında gösterir. *Yer:* `js/editor.js`. *Doğrulama:* Editör doğrulama testi.
84. [x] **Tek tıkla "Yeni Vaka Şablonu" üretici** — *Neden:* Şartnameye uygun başlangıç iskeleti oluşturur. *Yer:* `js/editor.js`. *Doğrulama:* Şablon doğrulama testi.
85. [x] **Mevcut yerleşik vakaları editöre yükleme** — *Neden:* Örnek vakayı inceleyip türetmeyi kolaylaştırır. *Yer:* `js/editor.js`. *Doğrulama:* Editörde `case1.json` yükleme.
86. [x] **Delil–Soru–Çıkarım İlişki Özeti Tablosu** — *Neden:* Vaka tasarımcısına mantık zincirini tek bakışta gösterir. *Yer:* `js/editor.js`. *Doğrulama:* Editör tablo kontrolü.
87. [x] **Tek tıkla JSON indirme** — *Neden:* Hazırlanan vakayı `data/` klasörüne eklemek üzere indirir. *Yer:* `js/editor.js`. *Doğrulama:* İndirme işlevi kontrolü.
88. [x] **Tek tıkla "Oyunda Test Et" bağlantısı** — *Neden:* Hazırlanan vakayı tarayıcı belleğine yazıp oyunu açar. *Yer:* `js/editor.js`. *Doğrulama:* Editörden oyuna geçiş testi.
89. [x] **Ham JSON düzenleme ve biçimlendirme sekmesi** — *Neden:* Gelişmiş kullanıcılar için doğrudan JSON düzenleme imkânı verir. *Yer:* `js/editor.js`. *Doğrulama:* JSON biçimlendirme testi.
90. [x] **Ana oyundan Editöre doğrudan erişim bağlantısı** — *Neden:* Ayarlar ve üst menüden kolayca ulaşılır. *Yer:* `js/main.js`. *Doğrulama:* Bağlantı testi.

## 10. Analizsiz İstatistikler ve Rapor Dışa Aktarımı (#91–#100)
91. [x] **Yerel Dedektif İstatistikleri (`js/stats.js`)** — *Neden:* Sunucu veya izleme olmadan oyuncuya kendi gelişimini gösterir. *Yer:* `js/stats.js`, `js/main.js`. *Doğrulama:* Birim ve arayüz testi.
92. [x] **Başarım / Rozet sistemi** — *Neden:* Farklı oyun tarzlarını (çelişki avı, ipuçsuz çözüm, 3 vaka) ödüllendirir. *Yer:* `js/stats.js`. *Doğrulama:* Rozet kazanma testi.
93. [x] **Son çözüm geçmişi tablosu** — *Neden:* Oyuncunun önceki denemelerini ve puan artışını görmesini sağlar. *Yer:* `js/stats.js`, `js/main.js`. *Doğrulama:* Geçmiş kaydı kontrolü.
94. [x] **İstatistik sıfırlama ve kapatma bayrağı** — *Neden:* Gizlilik ve demo sıfırlama kontrolü verir. *Yer:* `js/stats.js`, `js/features.js`. *Doğrulama:* Sıfırlama testi.
95. [x] **Final Raporunu Markdown (`.md`) indirme (`js/export.js`)** — *Neden:* Raporu belge veya GitHub yorumuna eklemeyi sağlar. *Yer:* `js/export.js`. *Doğrulama:* Birim ve indirme testi.
96. [x] **Final Raporunu JSON indirme** — *Neden:* Jüri ve otomatik test doğrulaması için yapılandırılmış çıktı üretir. *Yer:* `js/export.js`. *Doğrulama:* Birim testi.
97. [x] **Final Raporunu Panoya Kopyalama** — *Neden:* Tek tıkla paylaşılabilir özet sağlar. *Yer:* `js/export.js`, `js/main.js`. *Doğrulama:* Rapor penceresi testi.
98. [x] **Yazdırılabilir Rapor / `@media print` stilleri** — *Neden:* Tarayıcıdan temiz PDF çıktısı alınmasını sağlar. *Yer:* `css/style.css`, `js/main.js`. *Doğrulama:* Print CSS kontrolü.
99. [x] **Rapor içinde Kanıt Zinciri ve Puan Dağılımı görseli** — *Neden:* Hangi kanıtın seçilip hangisinin kaçırıldığını görsel özetler. *Yer:* `js/main.js`, `css/style.css`. *Doğrulama:* Rapor ekranı kontrolü.
100. [x] **Kapsamlı README ve Plan güncellemesi** — *Neden:* Jüri için yeni vakalar, editör, kriz bayrakları ve mimariyi belgeler. *Yer:* `README.md`, `docs/PLAN.md`. *Doğrulama:* Dokümantasyon kontrolü.
