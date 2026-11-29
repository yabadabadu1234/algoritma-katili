# Senaryo ve Anlatı İyileştirmeleri (200 Madde)

Bu belge, *"Algoritmayı Kim Öldürdü?"* oyununu "sınav yapan öğretmen / tanrısal anlatıcı" havasından çıkarıp **mağdur bir müvekkilin çaresizce tuttuğu bağımsız dedektif** deneyimine dönüştüren **200 yaratıcı iyileştirmeyi** kaydeder.

---

## Bölüm 1: Müvekkil Kimliği ve Mağdur Perspektifi (#1–#25)
1. [x] **Her vaka için tanımlı `client` (Müvekkil) veri modeli** — *Neden:* Oyuncu kimin için çalıştığını ve kimin zarar gördüğünü bilir. *Yer:* `data/case*.json`, `js/engine.js`.
2. [x] **Vaka 1 müvekkili: Emre Karahan (Pusula Teknoloji Kurucu Ortağı)** — *Neden:* Teknik bilgisi sınırlı, yatırımcı baskısı altında panikleyen gerçek bir mağdur yaratır. *Yer:* `data/case1.json`.
3. [x] **Vaka 2 müvekkili: Nihal Öztürk (Marmara Finans Operasyon Direktörü)** — *Neden:* Müşteri telefonları ve KVKK süresi altında ezilen bir yönetici sesi verir. *Yer:* `data/case2.json`.
4. [x] **Vaka 3 müvekkili: Murat Vural (Anadolu E-Ticaret Kampanya Direktörü)** — *Neden:* Her dakika ciro ve satıcı kaybeden bir mağdurun aciliyetini hissettirir. *Yer:* `data/case3.json`.
5. [x] **Müvekkilin somut kaybı (`stakes`) alanı** — *Neden:* Olayın sadece teknik bir bulmaca değil, gerçek bir kriz olduğunu gösterir. *Yer:* `data/case*.json`, `js/main.js`.
6. [x] **Müvekkilin son teslim saati (`deadlineLabel`) alanı** — *Neden:* Zamanlayıcıyı soyut bir sayaçtan hikâyedeki gerçek krize bağlar. *Yer:* `data/case*.json`, `js/main.js`.
7. [x] **Müvekkilin kör noktası (`blindSpot`) açıklaması** — *Neden:* Müvekkilin neden kendi çözemediğini inandırıcı kılar ("Ben log okuyamam"). *Yer:* `data/case*.json`, `js/main.js`.
8. [x] **Müvekkilin yanlış önsezisi (`initialHunch`)** — *Neden:* Müvekkil de ilk bakışta yanlış kişiden şüphelenir; oyuncu onu gerçeğe ikna etmelidir. *Yer:* `data/case*.json`, `js/main.js`.
9. [x] **Canlı Müvekkil Mesaj Çubuğu (Client Dispatch)** — *Neden:* "Sıradaki adım önerisi" adlı öğretmen çubuğunun yerini müvekkilin canlı tepkileri alır. *Yer:* `js/main.js`, `css/style.css`.
10. [x] **Aşama 1 müvekkil tepkisi (soruşturma başı)** — *Neden:* İlk dakikalarda müvekkilin telaşını ve beklentisini yansıtır. *Yer:* `data/case*.json`, `js/main.js`.
11. [x] **Aşama 2 müvekkil tepkisi (yeni delil açıldığında)** — *Neden:* Gizli belge bulunduğunda müvekkil şaşırır ve yeni bağlam sorar. *Yer:* `data/case*.json`, `js/main.js`.
12. [x] **Aşama 3 müvekkil tepkisi (çelişki yakalandığında)** — *Neden:* Bir şüphelinin yalanı/çelişkisi çıktığında müvekkil duygusal tepki verir. *Yer:* `data/case*.json`, `js/main.js`.
13. [x] **Aşama 4 müvekkil tepkisi (dosya olgunlaştığında)** — *Neden:* Müvekkil artık yönetim/kurul önüne çıkıp çıkamayacağını sorar. *Yer:* `data/case*.json`, `js/main.js`.
14. [x] **Müvekkilin şüphelilerle kişisel ilişkisi** — *Neden:* Müvekkil şüphelileri sadece rol olarak değil, çalışma arkadaşı olarak tanır ve haksızlık etmekten korkar. *Yer:* `data/case*.json`.
15. [x] **Müvekkilin çözüm sonrası tepkisi (`verdictReactions`)** — *Neden:* Rapor sunulduğunda sınav notu değil, müvekkilin kararı ve duygusal tepkisi görünür. *Yer:* `data/case*.json`, `js/engine.js`.
16. [x] **Tam kanıtlı çözümde müvekkil rahatlaması** — *Neden:* Müvekkil elindeki sağlam dosyayla harekete geçebileceğini söyler. *Yer:* `data/case*.json`, `js/engine.js`.
17. [x] **Kanıtsız tahminde müvekkil itirazı** — *Neden:* "Rastgele tahmin tam puan almaz" kuralı, müvekkilin "Bunu belgesiz kimseye söyleyemem!" tepkisine dönüşür. *Yer:* `js/engine.js`, `data/case*.json`.
18. [x] **Yanlış şüpheli suçlandığında müvekkil tereddüdü** — *Neden:* Müvekkil masum birini işten çıkarma riskini sorgular. *Yer:* `data/case*.json`, `js/engine.js`.
19. [x] **Yanlış neden seçildiğinde müvekkilin pratik itirazı** — *Neden:* Yanlış kök nedenin şirket/kriz açısından neden mantıksız kaldığını müvekkil diliyle açıklar. *Yer:* `js/engine.js`, `data/case*.json`.
20. [x] **Tuzak delil sunulduğunda müvekkil kafa karışıklığı** — *Neden:* İlgisiz belgenin toplantıda müvekkili zor durumda bırakacağını açıklar. *Yer:* `js/engine.js`.
21. [x] **Eksik çıkarımda müvekkilin "parçalar birleşmiyor" uyarısı** — *Neden:* 3 çıkarımdan az kurulduğunda müvekkil neden-sonuç zincirinin kopuk olduğunu söyler. *Yer:* `js/engine.js`, `js/main.js`.
22. [x] **Müvekkil kartı görsel tasarımı (Vaka panelinde)** — *Neden:* Müvekkilin sözleri alıntı kutusu ve avatarıyla öne çıkar. *Yer:* `js/main.js`, `css/style.css`.
23. [x] **Müvekkilin asla çözümün ipucunu vermemesi kuralı** — *Neden:* Müvekkil yalnızca kendi bildiği ofis dedikodusu ve bağlamı paylaşır, gerçeği bilmez. *Yer:* `data/case*.json`, `tests/engine.test.mjs`.
24. [x] **Müvekkilin telefon/toplantı baskısı notu** — *Neden:* Her vaka özetinde müvekkilin kapısında bekleyen kriz belirtilir. *Yer:* `data/case*.json`.
25. [x] **Vaka seçim kartlarında müvekkil adı ve kriz aciliyeti** — *Neden:* Oyuncu "Vaka 1" değil, "Emre Karahan'ın Çağrısı" hissini alır. *Yer:* `js/main.js`.

## Bölüm 2: Açılış, Görev Brifingi ve Arayüz Dili (#26–#50)
26. [x] **"Nasıl oynanır?" rehberinin "Müvekkil Görüşmesi ve Görev Brifingi"ne dönüşmesi** — *Neden:* Oyun kuralları yerine gerçek bir dedektiflik brifingi sunar. *Yer:* `js/main.js`, `js/i18n.js`.
27. [x] **Üst başlığın "Dedektif Masası — Dış Soruşturma Dosyası" tonuna çekilmesi** — *Neden:* İlk saniyeden itibaren rolü kurar. *Yer:* `index.html`, `js/i18n.js`.
28. [x] **"Raporu sun" düğmesinin "Müvekkile Rapor Ver ⚖️" olması** — *Neden:* Sınav teslimi yerine müvekkile bulgu sunumu hissi verir. *Yer:* `js/i18n.js`, `js/main.js`.
29. [x] **"Baştan başla" düğmesinin "Soruşturmayı Sıfırla" olması** — *Neden:* Dil bütünlüğü sağlar. *Yer:* `js/i18n.js`.
30. [x] **"İpucu al" düğmesinin "Müvekkile Danış" olması** — *Neden:* İpucu mekaniğini oyunun evrenine dahil eder. *Yer:* `js/i18n.js`, `js/main.js`.
31. [x] **İlerleme rozetinin "Dosya: X/Y Belge · Z Bulgu" olarak değişmesi** — *Neden:* Puan/test sayacı yerine dosya olgunluğu hissi verir. *Yer:* `js/i18n.js`.
32. [x] **Zorluk adlarının soruşturma üslûbuna uyarlanması** — *Neden:* Müvekkilin beklenti sıkılığını yansıtır (Serbest / Standart / Sıkı Denetim). *Yer:* `js/i18n.js`.
33. [x] **Vaka özeti alt başlığının "Müvekkilin Aktardığı Durum" olması** — *Neden:* Özetin tanrısal değil, mağdurun ağzından geldiğini belli eder. *Yer:* `js/main.js`, `js/i18n.js`.
34. [x] **"Hedefin" kutusunun "Müvekkilin Senden Beklediği" olması** — *Neden:* Görev tanımını insanileştirir. *Yer:* `js/i18n.js`, `js/main.js`.
35. [x] **Arşiv başlığının "Teslim Edilen Belgeler ve Kayıtlar" hissi vermesi** — *Neden:* Müvekkilin ve BT ekibinin masana bıraktığı kutu hissini verir. *Yer:* `js/i18n.js`, `js/main.js`.
36. [x] **Arşiv boş/kilitli mesajının "Dosyada henüz görünmeyen X kayıt var" olması** — *Neden:* İnsanların sakladığı belgeleri sorguyla ortaya çıkarma hissini güçlendirir. *Yer:* `js/i18n.js`.
37. [x] **Sorgu odası alt başlığının dış soruşturma tonu** — *Neden:* Şüphelilerin dışarıdan gelen araştırmacıya karşı konumunu açıklar. *Yer:* `js/main.js`.
38. [x] **Pano başlığının "İlişki Panosu (Bulgularım)" olması** — *Neden:* Dedektifin kendi mantık duvarı olduğunu vurgular. *Yer:* `js/i18n.js`, `js/main.js`.
39. [x] **Pano boş mesajının araştırmacı tonuna çekilmesi** — *Neden:* Öğretici değil, saha pratiği dili kullanır. *Yer:* `js/i18n.js`.
40. [x] **"Delilleri bağla" düğmesinin "Bağlantıyı Kaydet" olması** — *Neden:* Dedektifin teori doğrulaması hissini verir. *Yer:* `js/i18n.js`.
41. [x] **Zaman çizelgesi açıklamasının "Olay Kronolojisi" diline geçmesi** — *Neden:* Kırmızı/mavi noktalar yerine "Müvekkilin bildiği anlar" ve "Doğrulanan kayıtlar" der. *Yer:* `js/main.js`.
42. [x] **Düşünme gecikmesi metninin "{name} yanıtını toparlıyor…" olması** — *Neden:* Doğal insan tepkisi verir. *Yer:* `js/i18n.js`.
43. [x] **Yeni delil açılış tostunun "🔓 Yeni belge elde edildi" olması** — *Neden:* Oyun mekaniği yerine belge ele geçirme hissi verir. *Yer:* `js/main.js`.
44. [x] **Jüri demo düğmesinin "Örnek Dosya Durumu Yükle" olarak açıklanması** — *Neden:* Normal oyuncuyu şaşırtmadan demo aracını korur. *Yer:* `js/main.js`.
45. [x] **Ayarlar içindeki AI açıklamasının "İfade Üslûbu (Gerçekleri Değiştirmez)" olması** — *Neden:* Kuralları hikâyeye uyumlu açıklar. *Yer:* `js/main.js`.
46. [x] **Soruşturma sıfırlama onayının hikâyeye uygun sorulması** — *Neden:* "Mevcut bulguların temizlenecek" der. *Yer:* `js/main.js`.
47. [x] **Klavye kısayolları yardımının dedektif masası diliyle yazılması** — *Neden:* Tutarlı ses tonu korur. *Yer:* `js/main.js`.
48. [x] **Dedektif notu yer tutucusunun "Saha notu ekle…" olması** — *Neden:* Kişisel defter hissini artırır. *Yer:* `js/main.js`.
49. [x] **Şüpheli işaret düğmelerinin ("Şüpheli / Temiz / Belirsiz") etiketlenmesi** — *Neden:* Oyuncunun kendi şüphesini görselleştirir. *Yer:* `js/main.js`.
50. [x] **İngilizce (`en`) sözlüğün de aynı müşteri-dedektif tonuna güncellenmesi** — *Neden:* Çift dilli tutarlılığı korur. *Yer:* `js/i18n.js`.

## Bölüm 3: Vaka 1 (Pusula Teknoloji) — Derinleştirilmiş Hikâye ve Deliller (#51–#75)
51. [x] **Vaka 1 özetinin Emre Karahan'ın birinci tekil çağrısına dönüştürülmesi** — *Neden:* İlk vakada doğrudan mağdurun sesiyle başlar. *Yer:* `data/case1.json`.
52. [x] **Vaka 1 hedefinin Emre'nin acil ihtiyacına göre yazılması** — *Neden:* "Yatırımcı toplantısından önce kimin ve neyin bozduğunu söyle" der. *Yer:* `data/case1.json`.
53. [x] **Emre'nin Mert'ten şüphelenmesi (`initialHunch`)** — *Neden:* İlk bakışta Mert'in 08:41 girişinin neden panik yarattığını gösterir. *Yer:* `data/case1.json`.
54. [x] **Selin Aydın'ın dış dedektife karşı gergin profili** — *Neden:* Ürün yöneticisi olarak lansman baskısını dışarıdan gelene yansıtır. *Yer:* `data/case1.json`.
55. [x] **Selin-1 cevabının savunmacı ve insani hale getirilmesi** — *Neden:* Robotik itiraf yerine gerçekçi telaş verir. *Yer:* `data/case1.json`.
56. [x] **Selin-2 cevabında toplantı tutanağını isteksiz paylaşması** — *Neden:* "Emre Bey istediyse alın bakın" tonu ekler. *Yer:* `data/case1.json`.
57. [x] **Selin-4 cevabında Mert'e yönelik ofis şüphesini anlatması** — *Neden:* Dedektifi ilk yanlış ize çekme gerilimini artırır. *Yer:* `data/case1.json`.
58. [x] **Kaan Demir'in uykusuz ve sabırsız dış araştırmacı tepkisi** — *Neden:* "Bütün gece çalıştım, şimdi bir de ifade mi veriyorum?" tavrı verir. *Yer:* `data/case1.json`.
59. [x] **Kaan-1 cevabında eski şablon detayını küçümsemesi** — *Neden:* Suçluluk psikolojisiyle ayrıntıyı önemsiz gösterir. *Yer:* `data/case1.json`.
60. [x] **Kaan-3 cevabında kendi mesajını kanıt diye öne sürmesi** — *Neden:* E11'i açarken kendini aklamaya çalışması ironi yaratır. *Yer:* `data/case1.json`.
61. [x] **Deniz Koç'un veri analisti olarak tarafsız/mesafeli üslûbu** — *Neden:* Ekibin içindeki soğukkanlı tanık rolünü güçlendirir. *Yer:* `data/case1.json`.
62. [x] **Deniz-3 cevabında "uyarıyı neden ciddiye almadığı" insani açıklaması** — *Neden:* Bilgi seviyesi uyarısının gözden kaçışını inandırıcı kılar. *Yer:* `data/case1.json`.
63. [x] **Mert Yıldız'ın haksız suçlanma korkusuyla gergin açılışı** — *Neden:* "Emre Bey beni kapının önüne koymadan şu loglara bakın" hissini verir. *Yer:* `data/case1.json`.
64. [x] **Mert-2 ve Mert-3 cevaplarının kendini aklama çabası** — *Neden:* E10 ve E8'i açma motivasyonunu hikâyeye oturtur. *Yer:* `data/case1.json`.
65. [x] **E1–E6 delillerine "Emre'nin ilettiği / BT'den alınan" kaynak bağlamı** — *Neden:* Belgelerin masaya nasıl geldiğini açıklar. *Yer:* `data/case1.json`.
66. [x] **E7 (Toplantı notu) içeriğinin gerçekçi diyalog notuna çevrilmesi** — *Neden:* Özlü ama insanî toplantı atmosferi verir. *Yer:* `data/case1.json`.
67. [x] **E8 (Mert'in acil e-postası) üslûbunun aciliyetini artırma** — *Neden:* 08:20'deki çaresizliği hissettirir. *Yer:* `data/case1.json`.
68. [x] **E11 (Kaan'ın sohbet mesajı) üslûbunun doğallaştırılması** — *Neden:* Gerçek bir Slack/Teams mesajı gibi okunur. *Yer:* `data/case1.json`.
69. [x] **E12 (Selin'in mesajı) ile lansman telaşını yansıtma** — *Neden:* Tuzak delilin neden masada olduğunu açıklar. *Yer:* `data/case1.json`.
70. [x] **D1–D5 çıkarımlarının "Dedektif Bulgusu" diline çevrilmesi** — *Neden:* Sınav cevabı yerine vaka notu gibi okunur. *Yer:* `data/case1.json`.
71. [x] **D6–D10 çıkarımlarının kurumsal ihmal ve otomasyon kazasını vurgulaması** — *Neden:* Hikâyenin derinliğini artırır. *Yer:* `data/case1.json`.
72. [x] **Vaka 1 `wrongSuspectFeedback` metinlerinin Emre'nin ağzından yazılması** — *Neden:* Yanlış kişiyi suçladığında Emre'nin tepkisini görürsün. *Yer:* `data/case1.json`.
73. [x] **Vaka 1 `explanation` metninin "Dosya Kapanış Özeti" olarak yazılması** — *Neden:* Kuru çözüm paragrafı yerine hikâye kapanışı sunar. *Yer:* `data/case1.json`.
74. [x] **Vaka 1 sabit zaman çizelgesi maddelerinin Emre'nin bildiği anlar olması** — *Neden:* Müvekkilin bilmediği 07:52 gibi anları içermez. *Yer:* `data/case1.json`.
75. [x] **Vaka 1 müvekkil ipucu havuzunun (`clientTips`) eklenmesi** — *Neden:* Emre'nin bildiği ama teknik olarak yorumlayamadığı ipuçları sunar. *Yer:* `data/case1.json`.

## Bölüm 4: Vaka 2 (Marmara Finans) — Derinleştirilmiş Hikâye ve Deliller (#76–#100)
76. [x] **Vaka 2 özetinin Nihal Öztürk'ün sabah çağrısına dönüştürülmesi** — *Neden:* KVKK ve müşteri baskısını ilk cümleden hissettirir. *Yer:* `data/case2.json`.
77. [x] **Nihal'in dış saldırı veya stajyer şüphesi (`initialHunch`)** — *Neden:* Müvekkilin ilk yanlış tahminini kurar. *Yer:* `data/case2.json`.
78. [x] **Nihal'in teknik kör noktası (`blindSpot`)** — *Neden:* IAM ve CIDR kavramlarını neden çözemediğini açıklar. *Yer:* `data/case2.json`.
79. [x] **Tarık Yılmaz'ın "ben kıdemliyim, benden çıkmaz" kibirli üslûbu** — *Neden:* Dış dedektife karşı küçümseyici tavır verir. *Yer:* `data/case2.json`.
80. [x] **Tarık-2 ve Tarık-3 cevaplarının kaçamak tonu** — *Neden:* F6 ve F8'in açılışını psikolojik gerilime bağlar. *Yer:* `data/case2.json`.
81. [x] **Tarık-4 önkoşullu (`requires: ["F8"]`) yüzleştirme sorusu ve cevabı** — *Neden:* F8 bulununca Tarık'ın köşeye sıkışmasını hissettirir. *Yer:* `data/case2.json`.
82. [x] **Elif Kaya'nın "alarmı ben yakaladım ama kimseye ulaşamadım" çaresizliği** — *Neden:* Gece nöbetinin stresini yansıtır. *Yer:* `data/case2.json`.
83. [x] **Can Arslan'ın stajyer olarak işten atılma korkusu** — *Neden:* İlk bakışta günah keçisi olma endişesini verir. *Yer:* `data/case2.json`.
84. [x] **Aylin Demir'in denetim baskısı altındaki resmî savunması** — *Neden:* Uyum ekibinin sorumluluğu teknik ekibe atışını gösterir. *Yer:* `data/case2.json`.
85. [x] **F1–F5 delillerinin gerçekçi kurumsal log/yazışma diline çekilmesi** — *Neden:* Sınav metni değil gerçek belge gibi okunur. *Yer:* `data/case2.json`.
86. [x] **F6 (Paylaşımlı pano) belgesinin utanç verici sızıntı bağlamı** — *Neden:* İhmalin boyutunu somutlaştırır. *Yer:* `data/case2.json`.
87. [x] **F7 ve F12 tuzak delillerinin daha inandırıcı dikkat dağıtıcı olması** — *Neden:* Oyuncuyu gerçekten düşündürür. *Yer:* `data/case2.json`.
88. [x] **F8 ve F9 delillerinin Tarık'ın ifadesiyle keskin çelişmesi** — *Neden:* Çelişkiyi yakalamayı tatmin edici kılar. *Yer:* `data/case2.json`.
89. [x] **F10 (Sabah özeti) ve F11 (Elif mesajı) bağlamlarının zenginleştirilmesi** — *Neden:* Zaman çizelgesini canlı tutar. *Yer:* `data/case2.json`.
90. [x] **FD1–FD8 çıkarımlarının soruşturma bulgusu üslûbuyla yazılması** — *Neden:* Dedektif defteri tonunu korur. *Yer:* `data/case2.json`.
91. [x] **Vaka 2 `wrongSuspectFeedback` metinlerinin Nihal'in ağzından yazılması** — *Neden:* Yanlış suçlamada Nihal'in gerçekçi itirazını gösterir. *Yer:* `data/case2.json`.
92. [x] **Vaka 2 `explanation` metninin KVKK öncesi kapanış özeti olması** — *Neden:* Hikâye bütünlüğü sağlar. *Yer:* `data/case2.json`.
93. [x] **Vaka 2 müvekkil tepkilerinin (`reactions`) eklenmesi** — *Neden:* Nihal'in soruşturma boyunca heyecanını yansıtır. *Yer:* `data/case2.json`.
94. [x] **Vaka 2 müvekkil ipucu havuzunun (`clientTips`) eklenmesi** — *Neden:* Nihal'in yalnızca kendi bildiği ipuçlarını vermesini sağlar. *Yer:* `data/case2.json`.
95. [x] **Vaka 2 `verdictReactions` eklenmesi** — *Neden:* Nihal'in sonuca göre kararını gösterir. *Yer:* `data/case2.json`.
96. [x] **Vaka 2 sabit olaylarının Nihal'in bildiği gece/sabah anları olması** — *Neden:* Bilgi tutarlılığı sağlar. *Yer:* `data/case2.json`.
97. [x] **Vaka 2 neden seçeneklerinin (`causes`) yönetici diline uyarlanması** — *Neden:* Nihal'in kurula sunacağı seçenekler gibi durur. *Yer:* `data/case2.json`.
98. [x] **Vaka 2 kaynak (`source`) alanlarının "Teslim eden" bilgisi içermesi** — *Neden:* Belgelerin nereden geldiği bellidir. *Yer:* `data/case2.json`.
99. [x] **Vaka 2 tüm saat ve sayıların kendi içinde %100 tutarlı olması** — *Neden:* Mantık açığı bırakmaz. *Yer:* `data/case2.json`.
100. [x] **Vaka 2'nin uçtan uca testle doğrulanması** — *Neden:* Çözülebilirliği garanti eder. *Yer:* `tests/engine.test.mjs`.

## Bölüm 5: Vaka 3 (Anadolu E-Ticaret) — Derinleştirilmiş Hikâye ve Deliller (#101–#125)
101. [x] **Vaka 3 özetinin Murat Vural'ın kampanya krizi çağrısına dönüşmesi** — *Neden:* Her dakika satıcı kaybı yaşayan mağdur hissini verir. *Yer:* `data/case3.json`.
102. [x] **Murat'ın "sabotaj / rüşvet" korkusu (`initialHunch`)** — *Neden:* Tek bir markanın öne çıkmasının neden kötü niyet gibi göründüğünü açıklar. *Yer:* `data/case3.json`.
103. [x] **Murat'ın teknik kör noktası (`blindSpot`)** — *Neden:* Parquet, eval gate ve hiperparametre farkını bilmediğini açıklar. *Yer:* `data/case3.json`.
104. [x] **Kerem Şahin'in aceleci ve suçu sisteme atan tavrı** — *Neden:* Dış dedektife karşı kendini savunma psikolojisi verir. *Yer:* `data/case3.json`.
105. [x] **Kerem-1, Kerem-2, Kerem-3 diyaloglarının gerilimli hale getirilmesi** — *Neden:* M9'daki çelişkinin etkisini artırır. *Yer:* `data/case3.json`.
106. [x] **Defne Aksoy'un "ben uyardım ama dinlemediler" bıkkınlığı** — *Neden:* Ekip içi çatışmayı hissettirir. *Yer:* `data/case3.json`.
107. [x] **Burak Öztürk'ün masum ama şüphe altında kalma tedirginliği** — *Neden:* M7'deki git kaydının neden tuzak olduğunu güçlendirir. *Yer:* `data/case3.json`.
108. [x] **Zeynep Tunç'un süreç odaklı ama gate'i kapatma baskısı yaşamış tavrı** — *Neden:* MLOps gerçeğini yansıtır. *Yer:* `data/case3.json`.
109. [x] **Zeynep-3 önkoşullu (`requires: ["M6"]`) sorusunun hikâye akışı** — *Neden:* Eval paneli bulununca Zeynep'in detay vermesini sağlar. *Yer:* `data/case3.json`.
110. [x] **M1–M5 delillerinin gerçekçi ekip yazışması ve log diline çekilmesi** — *Neden:* İnandırıcılığı artırır. *Yer:* `data/case3.json`.
111. [x] **M6 ve M8 delillerinin yöneticiye sunulamamış teknik gerçekler olması** — *Neden:* Murat'ın neden dış dedektif tuttuğunu açıklar. *Yer:* `data/case3.json`.
112. [x] **M9 CLI geçmişinin vurucu kanıt olarak düzenlenmesi** — *Neden:* Kerem'in yalanını net yakalatır. *Yer:* `data/case3.json`.
113. [x] **M7 ve M12 tuzak delillerinin kampanya baskısıyla ilişkilendirilmesi** — *Neden:* Yanlış izlerin cazibesini artırır. *Yer:* `data/case3.json`.
114. [x] **MD1–MD8 çıkarımlarının araştırmacı bulgusu üslûbu** — *Neden:* Tutarlı ses tonu sağlar. *Yer:* `data/case3.json`.
115. [x] **Vaka 3 `wrongSuspectFeedback` metinlerinin Murat'ın ağzından yazılması** — *Neden:* Yanlış suçlamaya canlı tepki verir. *Yer:* `data/case3.json`.
116. [x] **Vaka 3 `explanation` metninin kampanya kurtarma kapanışı olması** — *Neden:* Hikâyeyi tatmin edici biçimde bağlar. *Yer:* `data/case3.json`.
117. [x] **Vaka 3 müvekkil tepkilerinin (`reactions`) eklenmesi** — *Neden:* Murat'ın her bulguda nasıl tepki verdiğini gösterir. *Yer:* `data/case3.json`.
118. [x] **Vaka 3 müvekkil ipucu havuzunun (`clientTips`) eklenmesi** — *Neden:* Murat'ın bildiği ofis bağlamını paylaşır. *Yer:* `data/case3.json`.
119. [x] **Vaka 3 `verdictReactions` eklenmesi** — *Neden:* Murat'ın final kararını gösterir. *Yer:* `data/case3.json`.
120. [x] **Vaka 3 sabit olaylarının Murat'ın bildiği anlar olması** — *Neden:* Bilgi tutarlılığını korur. *Yer:* `data/case3.json`.
121. [x] **Vaka 3 neden seçeneklerinin satıcı/kampanya diliyle uyumu** — *Neden:* Anlatımı güçlendirir. *Yer:* `data/case3.json`.
122. [x] **Vaka 3 kaynak (`source`) alanlarının teslim bağlamı içermesi** — *Neden:* Belgelerin hikâyedeki yerini netleştirir. *Yer:* `data/case3.json`.
123. [x] **Vaka 3 BrandX oranı ve saatlerinin tüm dosyalarda tutarlılığı** — *Neden:* Mantık hatası bırakmaz. *Yer:* `data/case3.json`.
124. [x] **Vaka 3 zorluk etiketinin ("Yüksek Baskı") eklenmesi** — *Neden:* Oyuncuya atmosfer verir. *Yer:* `data/case3.json`.
125. [x] **Vaka 3'ün uçtan uca testle doğrulanması** — *Neden:* Çözülebilirliği garanti eder. *Yer:* `tests/engine.test.mjs`.

## Bölüm 6: Sorgu Odası ve İpucu Sistemi — İnsanî ve Kısıtlı Bilgi (#126–#150)
126. [x] **Müvekkil tabanlı `getHint` motoru (`clientTips` önceliği)** — *Neden:* İpuçları artık sistemin "git şuna tıkla" emri değil, müvekkilin kendi bildiği bir gözlemdir. *Yer:* `js/engine.js`.
127. [x] **Müvekkil ipucunun asla kilitli cevabı veya çözümü açık etmemesi** — *Neden:* Müvekkil gerçeği bilmediği için sadece hatırladığı bir konuşma/olayı söyler. *Yer:* `js/engine.js`, `data/case*.json`.
128. [x] **İpucu kutusunun müvekkil alıntısı olarak gösterilmesi** — *Neden:* "💬 [Müvekkil Adı]: ..." biçiminde görünür. *Yer:* `js/main.js`, `css/style.css`.
129. [x] **Şüpheli kartında dış dedektife karşı tutum etiketi** — *Neden:* Şüphelinin ilk izlenimini verir. *Yer:* `js/main.js`.
130. [x] **Sorgu başında "Görüşme kaydı başlatıldı" atmosfer satırı** — *Neden:* Sohbet penceresini gerçek bir ifade tutanağına benzetir. *Yer:* `js/main.js`.
131. [x] **Soru balonunda "Dedektif (Sen)" etiketi** — *Neden:* Rolü pekiştirir. *Yer:* `js/main.js`.
132. [x] **Cevap balonunda "kayıtlı ifade" yerine doğal konuşma akışı** — *Neden:* Sınav sorusu değil görüşme hissi verir. *Yer:* `js/main.js`.
133. [x] **Yüzleştirme kutusunun "⚡ İfade Çelişkisi Yakalandı" olması** — *Neden:* Oyuncunun yakaladığı açığı kutlar. *Yer:* `js/main.js`.
134. [x] **Önkoşullu (`requires`) sorularda "Bu soruyu sormak için önce [X] belgesini görmelisin" açıklaması** — *Neden:* Kilitli soruyu mantıklı kılar. *Yer:* `js/main.js`.
135. [x] **Şüpheli profilinde müvekkilin o kişi hakkındaki kısa notu** — *Neden:* Müvekkilin şüphelileri nasıl gördüğünü yansıtır. *Yer:* `data/case*.json`, `js/main.js`.
136. [x] **AI açıkken sistem isteminin (prompt) "dışarıdan gelen dedektife ifade verme" bağlamını içermesi** — *Neden:* AI üslûbu da aynı hikâye ilişkisini korur. *Yer:* `js/ai.js`.
137. [x] **AI devre dışı kaldığında gösterilen notun hikâyeye uyumu** — *Neden:* Teknik hata yerine "doğrudan tutanak metni gösterildi" der. *Yer:* `js/ai.js`.
138. [x] **Sorgu tamamlandığında tüm sorular bitince "İfade tamamlandı" notu** — *Neden:* Oyuncuya net kapanış verir. *Yer:* `js/main.js`.
139. [x] **Şüpheli işaretlerinin ("Baş Şüpheli / Temiz / İzle") olarak adlandırılması** — *Neden:* Gerçek soruşturma dili kullanır. *Yer:* `js/main.js`.
140. [x] **Sorgu odası boş/ilk açılışta yönlendirici kısa sahne notu** — *Neden:* Oyuncuyu odaya sokar. *Yer:* `js/main.js`.
141. [x] **İpucu hakkı bittiğinde müvekkilin "Bildiğim her şeyi anlattım, gerisi sende" demesi** — *Neden:* Sınırı hikâyeyle açıklar. *Yer:* `js/engine.js`.
142. [x] **Zorluk açıklamalarının müvekkil beklentisi olarak yazılması** — *Neden:* Çaylak = "Müvekkil bol vakit tanır", Başmüfettiş = "Müvekkil az ipucu ve kesin kanıt ister". *Yer:* `js/main.js`.
143. [x] **Sorgu kartlarında çelişki sayısının "tutarsızlık" olarak gösterilmesi** — *Neden:* Dedektif terminolojisi kullanır. *Yer:* `js/main.js`.
144. [x] **Şüpheli bazlı yüzleştirme tepkilerinin yalnızca bulunan çelişkilerde çıkması** — *Neden:* Erken spoiler vermez. *Yer:* `js/engine.js`.
145. [x] **Yeni delil açıldığında müvekkil tepki çubuğunun anında güncellenmesi** — *Neden:* Canlı ortak çalışma hissi verir. *Yer:* `js/main.js`.
146. [x] **Soru sorarken "Görüşülüyor…" göstergesi** — *Neden:* Beklemeyi hikâyeye bağlar. *Yer:* `js/main.js`.
147. [x] **Şüpheli değiştirince önceki konuşmaların korunması ve temiz geçiş** — *Neden:* Tutanak devamlılığı sağlar. *Yer:* `js/main.js`.
148. [x] **Çaylak modunda "Yeni belge açabilir" ipucunun "Bu konuda belge saklıyor olabilir" olması** — *Neden:* Mekanik ipucunu psikolojik seziye çevirir. *Yer:* `js/main.js`.
149. [x] **Şüpheli profillerinde şirketteki geçmiş/görev bağlamı** — *Neden:* Karakterleri derinleştirir. *Yer:* `data/case*.json`.
150. [x] **Tüm sorgu metinlerinin Türkçe doğallık ve tutarlılık kontrolü** — *Neden:* Yapay/sınav dili bırakmaz. *Yer:* `data/case*.json`, `js/main.js`.

## Bölüm 7: Delil Arşivi, Pano ve Zaman Çizelgesi Atmosferi (#151–#175)
151. [x] **Arşivde her belgenin "Teslim eden / Kaynak" satırının vurgulanması** — *Neden:* Belgenin kimden çıktığını hatırlatır. *Yer:* `js/main.js`.
152. [x] **Kilitli deliller için "Görüşmelerde saklanan X belge daha var" ifadesi** — *Neden:* Oyun kilidi değil, saklanan bilgi hissi verir. *Yer:* `js/i18n.js`.
153. [x] **Pano bağlama başarısız olduğunda dedektif iç sesi ("Bu iki belge doğrudan örtüşmüyor...")** — *Neden:* Sistem reddi yerine araştırmacı muhakemesi verir. *Yer:* `js/engine.js`.
154. [x] **Pano boş yuva metninin "Teori Yuvası A / B" tonunda yazılması** — *Neden:* Mantık kurma hissini güçlendirir. *Yer:* `js/main.js`.
155. [x] **Aynı delil iki kez seçildiğinde doğal uyarı** — *Neden:* Kuru hata mesajını yumuşatır. *Yer:* `js/engine.js`.
156. [x] **Zaten kurulmuş çıkarım tekrarlandığında "Bu bağlantıyı dosyaya zaten işledin" denmesi** — *Neden:* Dosya tutma hissini verir. *Yer:* `js/engine.js`.
157. [x] **Çıkarım kartlarında "İLİŞKİ" ve "ÇELİŞKİ" başlıklarının "BULGU / ÇELİŞKİ" olması** — *Neden:* Soruşturma raporu estetiği verir. *Yer:* `js/main.js`.
158. [x] **Zaman çizelgesi açıklamasının "Müvekkilin bildikleri (kırmızı) ve doğrulanan belgeler (mavi)" olması** — *Neden:* Bilgi asimetrisini görselleştirir. *Yer:* `js/main.js`.
159. [x] **Zamanlayıcı rozetinin vakanın `deadlineLabel` metnini göstermesi** — *Neden:* Örn. "Yatırımcı toplantısı: 14:32". *Yer:* `js/main.js`.
160. [x] **Süre dolduğunda müvekkilin "Toplantı başladı, elindekilerle gel!" demesi** — *Neden:* Mekanik süre bitimini hikâye anına çevirir. *Yer:* `js/main.js`.
161. [x] **Mini pano çubuğunun mobilde "Masa Teorisi" olarak görünmesi** — *Neden:* Mobil akışı hikâyeye bağlar. *Yer:* `js/main.js`.
162. [x] **Arşivde "Kullanılmamış" filtresinin "Henüz incelenmemiş/bağlanmamış" hissini vermesi** — *Neden:* Araştırma düzeni sağlar. *Yer:* `js/i18n.js`.
163. [x] **Log renklendirmesinde tarih/saat ve hata kodlarının dosya izi gibi görünmesi** — *Neden:* Adli bilişim havası verir. *Yer:* `css/style.css`.
164. [x] **Geri al (`undo`) tostunun "Son çıkarım dosyadan çıkarıldı" olması** — *Neden:* Tutarlı dil kullanır. *Yer:* `js/main.js`.
165. [x] **Delile not eklenince başlıkta 📝 ve "Saha notu kaydedildi" hissi** — *Neden:* Kişisel çalışma masası hissi verir. *Yer:* `js/main.js`.
166. [x] **Vaka özeti panelinde müvekkil alıntı kutusunun görsel ayrımı** — *Neden:* Okuma hiyerarşisi kurar. *Yer:* `css/style.css`.
167. [x] **Editör (`editor.html`) şablonunun da `client` alanlarını içermesi** — *Neden:* Yeni yazılan vakalar da aynı müvekkil yapısına sahip olur. *Yer:* `js/editor.js`.
168. [x] **Editörde müvekkil adı ve krizi düzenleme alanları** — *Neden:* Yazarların müvekkil sesi yazmasını kolaylaştırır. *Yer:* `js/editor.js`.
169. [x] **`normalizeCase` içinde eksik `client` alanı için güvenli varsayılan** — *Neden:* Eski veya harici JSON'ların çökmemesini sağlar. *Yer:* `js/engine.js`.
170. [x] **Vaka kartlarında "Çözüldü / Müvekkil Memnuniyeti" rozeti** — *Neden:* Puan yerine itibar/sonuç gösterir. *Yer:* `js/main.js`.
171. [x] **Arama çubuğu yer tutucusunun vakaya özgü değil genel soruşturma örneği vermesi** — *Neden:* Her vakada doğal durur. *Yer:* `js/i18n.js`.
172. [x] **Canlı müvekkil mesaj çubuğunun mobilde de net görünmesi** — *Neden:* Hikâye akışı mobilde kaybolmaz. *Yer:* `css/style.css`.
173. [x] **Kör mod / yeniden denemede müvekkilin "Dosyayı tekrar açtık" demesi** — *Neden:* Tekrar oynanışı hikâyeye bağlar. *Yer:* `js/main.js`.
174. [x] **Vaka yüklenemezse gösterilen hatanın bile saha diliyle yazılması** — *Neden:* Bütünlüğü bozmaz. *Yer:* `js/main.js`.
175. [x] **Dosya dışa aktarma adlarının vaka ve müvekkil bağlamını taşıması** — *Neden:* Profesyonel rapor çıktısı verir. *Yer:* `js/main.js`.

## Bölüm 8: Nihai Rapor, Müvekkil Tepkisi, Kariyer İtibarı ve Dışa Aktarım (#176–#200)
176. [x] **Final rapor formunun "Müvekkile Nihai İnceleme Raporu" olarak açılması** — *Neden:* Sınav formu yerine resmî bulgu teslimi hissi verir. *Yer:* `js/main.js`.
177. [x] **Form başlığında müvekkile hitap ("Sayın [Müvekkil], incelemem tamamlandı...")** — *Neden:* Doğrudan bir insana rapor verilir. *Yer:* `js/main.js`.
178. [x] **Soru 1'in "Olaydan sorumlu gördüğüm kişi" olması** — *Neden:* Suçlama sorumluluğunu hissettirir. *Yer:* `js/main.js`.
179. [x] **Soru 2'nin "Olayın gerçek nedeni" olması** — *Neden:* Kök neden analizi tonu verir. *Yer:* `js/main.js`.
180. [x] **Soru 3'ün "Müvekkilin masasına koyduğun kanıt belgeleri" olması** — *Neden:* Belge sunma bilinci verir. *Yer:* `js/main.js`.
181. [x] **Güven düzeyinin "Müvekkile Vereceğin Güvence" olarak yeniden yazılması** — *Neden:* Ön bulgu / Güçlü kanaat / Kesin kanıt ayrımı gerçekçidir. *Yer:* `js/main.js`.
182. [x] **Sonuç ekranında "Puan" yerine "Dosya Sağlamlığı: %X"** — *Neden:* Sınav notu hissini tamamen kaldırırken adil puanlamayı korur. *Yer:* `js/main.js`, `js/engine.js`.
183. [x] **Sonuç ekranında büyük Müvekkil Tepkisi kutusu** — *Neden:* İlk görülen şey müvekkilin senin raporuna verdiği insani tepkidir. *Yer:* `js/main.js`, `css/style.css`.
184. [x] **Güven düzeyi geri bildiriminin ("Aşırı güven" yerine) müvekkil riski olarak yazılması** — *Neden:* "Kesin dedin ama belge yetmiyor; yönetim bizi geri çevirebilir" der. *Yer:* `js/engine.js`.
185. [x] **Düşük güvenle yüksek kanıt sunulduğunda müvekkil cesaretlendirmesi** — *Neden:* "Elindeki belgeler taş gibi, kendine daha çok güvenebilirsin!" der. *Yer:* `js/engine.js`.
186. [x] **Kanıtsız doğru tahminde karar başlığının "Dayanaksız İddia" olması** — *Neden:* Öğrenci notu değil hukuki/pratik engel hissi verir. *Yer:* `js/engine.js`.
187. [x] **Tam kanıtlı çözümde karar başlığının "Dosya Kanıtla Kapandı" olması** — *Neden:* Başarı hissini mesleki zafere çevirir. *Yer:* `js/engine.js`.
188. [x] **Kapanış açıklamasının "Perde Arkası: Gerçekte Ne Oldu?" başlığını alması** — *Neden:* Tüm parçaların yerine oturduğu anı vurgular. *Yer:* `js/main.js`.
189. [x] **Dağılım kutularının ("Sorumlu / Kök Neden / Ana Kanıtlar / Destek / İlgisiz İz") olarak adlandırılması** — *Neden:* Rapor kalemlerini mesleki terimlere çevirir. *Yer:* `js/main.js`.
190. [x] **Markdown dışa aktarımının (`reportToMarkdown`) Müvekkile Resmî Rapor formatında olması** — *Neden:* Gerçek bir danışmanlık raporu çıktısı üretir. *Yer:* `js/export.js`.
191. [x] **Pano metninin (`reportToClipboardText`) özet brifing formatında olması** — *Neden:* Paylaşıma hazır net özet verir. *Yer:* `js/export.js`.
192. [x] **JSON dışa aktarımının `clientName` ve `dossierStrength` alanlarını içermesi** — *Neden:* Yapısal uyumu korur. *Yer:* `js/export.js`.
193. [x] **İstatistik penceresinin "Dedektiflik Kariyer Defteri" olması** — *Neden:* Oyun istatistiği yerine mesleki sicil hissi verir. *Yer:* `js/main.js`, `js/i18n.js`.
194. [x] **Rozet adlarının ve açıklamalarının müvekkil güvenine bağlanması** — *Neden:* "Müvekkil Güveni", "Yalan Yakalayıcı" gibi atmosferik rozetler sunar. *Yer:* `js/i18n.js`.
195. [x] **3 çıkarım altı uyarı metninin "Müvekkil bağlantısız iddiayı kabul etmez" olması** — *Neden:* Rapor göndermeden önce doğal uyarı verir. *Yer:* `js/main.js`.
196. [x] **Yeniden dene düğmesinin "Raporu Revize Et" olması** — *Neden:* Müvekkilin "git belgeleri tamamla gel" demesiyle örtüşür. *Yer:* `js/i18n.js`.
197. [x] **Sonuç ekranında "Başka Vakaya Geç" hızlı geçişi** — *Neden:* Bir müvekkili kurtarınca diğer çağrıya geçmeyi kolaylaştırır. *Yer:* `js/main.js`.
198. [x] **Eski kayıtlarda (`sanitizeSaveState`) yeni rapor alanlarının geriye dönük uyumu** — *Neden:* Eski kayıtlar bozulmaz. *Yer:* `js/storage.js`.
199. [x] **Tüm 3 vakanın client-narrative testlerinin `tests/engine.test.mjs` içine eklenmesi** — *Neden:* Müvekkil verilerinin ve tepkilerinin doğruluğunu otomatik sınar. *Yer:* `tests/engine.test.mjs`.
200. [x] **Tarayıcıda (masaüstü ve mobil) 3 vakanın uçtan uca oynanıp dil/atmosfer pürüzlerinin temizlenmesi** — *Neden:* Gerçek oyuncu gözüyle sınav havası kalmadığını doğrular. *Yer:* Tüm uygulama.
