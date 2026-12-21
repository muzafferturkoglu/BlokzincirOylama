# Bölüm 3. MATERYAL VE YÖNTEM – Ayrıntılı Taslak

> 22.12.2026 · **Bu bir taslak plandır, tez metni değildir.** Paragrafları siz yazacaksınız. Her alt başlıkta neyin, hangi dayanakla anlatılacağı ve sizin hangi kararları vermeniz gerektiği yazılıdır.
> İşaretler: `[Kxx]` incelenmiş kaynak · `[Pxx]` proje verisi ([03-proje-verileri.md](03-proje-verileri.md)) · `[E-x]` yapılmamış iş, sonuç olarak yazılmaz.
> Yapay zekâ desteğiyle (Claude Opus 5.5) hazırlandı; kayıt: [04-yapay-zeka-kullanim-kaydi.md](04-yapay-zeka-kullanim-kaydi.md).

## Kılavuzun bu bölümden istedikleri

- "Araştırmanın ne ile ve nasıl gerçekleştirildiği": materyal, veriler, verilerin nasıl toplandığı ve hangi yöntemlerle değerlendirildiği (kılavuz s. 5).
- Kullanılan yöntemler, algoritmalar ve sistem mimarisi; blok diyagramlar, veri akışları, modül tanımları; varsa yazılım mimarisi (s. 5).
- İki zorunlu başlık: **Sistem Tasarımındaki Sınırlamalar** ve **Uygulama Sürecinde Karşılaşılan Kısıtlamalar** (s. 5).
- Eşitlikler bölüm numarası olmadan (1), (2) diye numaralanır ve metinde atıf alır (s. 33–34). Şekil ve tablo numaraları bölüm numarasıyla verilir (Şekil 3.1:) (s. 30).
- YÖK rehberi: yapay zekâ kullanılan bölümler **yöntem kısmında** açıklanır [K62] s. 3–4. Bu yüzden 3.10 zorunludur.
- Önerilen uzunluk: 13–15 sayfa (plan).

## Bu bölümde neyin yazılmayacağı

- **Sonuçlar burada verilmez.** Test sayıları, kapsama oranı ve gas değerleri 5. bölümün konusudur. 3. bölümde yalnızca *nasıl* ölçüldükleri anlatılır.
- **Yapılmamış ölçüm yöntem gibi anlatılmaz.** SandikPlatformu'nun maliyeti ölçülmedi [E-1]. 3.8'de ya "ölçülmedi" denir ya da ölçüm 5. bölümden önce yapılırsa yöntemi eklenir.
- Kodun satır satır anlatımı 4. bölümdedir. 3. bölüm tasarım düzeyinde kalır.

---

## 3.1 Geliştirme Yaklaşımı (≈ 1 sayfa)

**Söylenecekler:**

| # | Nokta | Dayanak |
|---|---|---|
| 3.1-a | Proje önce yazılı bir planla başladı; plan donduruldu ve bir değişiklik kuralı konuldu (sistemin ne yaptığını değiştiren her şey önce kararlaştırılır) | `docs/PLAN.md` §13 [P] |
| 3.1-b | Yinelemeli geliştirme: OylamaPlatformu 0.1.0 → 0.2.0 (isteğe bağlı kapalı zarf) → 0.3.0 (seçmen adreslerinin sözleşmede saklanması, Merkle yetkilendirmesinin kaldırılması) → 0.3.1 (metin, sayı ve tarih sınırları); ardından ayrı bir sözleşme olarak SandikPlatformu 0.1.0 | [P02] (işleme kimlikleriyle) |
| 3.1-c | Her sürümde kural ve testler birlikte eklendi; testler her değişiklikten sonra çalıştırıldı | Git geçmişi; işleme iletileri (ör. `04df77e`: "+ 17 test") [P01], [P02] |
| 3.1-d | Sürüm denetimi Git ile; uzak depo GitHub (özel) | [P01] |
| 3.1-e | Yazılımın yazımında yapay zekâ desteği kullanıldı; ayrıntısı 3.10'da | `docs/PLAN.md` §2; kayıt dosyası |

**Önerilen şekil:** **Şekil 3.1:** Sürüm zaman çizelgesi (0.1.0 → 0.4.0, her sürümde eklenen kural). Tarihler yalnızca 21.11–16.12.2026 arasındaki tutarlı işlemelerden alınmalı (bkz. [03-proje-verileri.md](03-proje-verileri.md) tarih uyarısı).

**Sizin yazmanız gereken:** 0.3.0'da Merkle yönteminden neden vazgeçildiğini kendi sözlerinizle açıklayın. İpucu: kök, yayınlanan adreslerden bağımsız yazılabiliyordu; yani görevli listede görünmeyen bir adrese oy hakkı verebiliyordu (tehdit modeli T-13). Onur ve Yurdakul [K21] aynı güven sorununu önceden tartışmış; bunu belirtmek zorunludur. **Not:** eski sürümde saldırının başarılı olduğunu gösteren bir test yok [E-7]; "tasarım incelemesinde belirlendi" denmeli.

---

## 3.2 Kuramsal Temeller (≈ 2,5 sayfa)

Her alt başlık kısa tutulur ve yalnızca projede kullanılan kavramı anlatır. En az iki alt başlık kuralı karşılanıyor.

### 3.2.1 Blokzincir, Blok ve İşlem

- Blokzincir, her bloğun bir öncekinin özetini içerdiği, ortak tutulan bir kayıt defteridir [K45] s. 1–2; [K48].
- "Kurcalamayı belli eden ve kurcalamaya dirençli"; tümüyle değiştirilemez sayılmaz [K48].
- [K48]'de incelenen sayfalar PDF s. 4, 6, 12, 26, 43, 45, 47'dir; hangi bilginin hangi sayfada olduğunu okurken işaretleyin ve atıfa sayfa numarasını ekleyin.
- Zincir, dışarıdan gelen verinin doğruluğunu bilemez (oracle sorunu) [K48]. **Bu nokta sandık yöntemi için önemlidir:** tutanağa yanlış sayı girilirse zincir bunu bilemez.
- Projede kullanılan ağ: tek düğümlü yerel Hardhat ağı [P13]. Gerçek ağdaki uzlaşma mekanizması projede denenmedi.

### 3.2.2 Kriptografik Özet ve Keccak-256

- Özet fonksiyonunun özellikleri: sabit uzunluk, tek yönlülük, çakışmaya dayanıklılık. **Kaynak:** [K48] (ilgili sayfa okunarak belirlenecek).
- Ethereum'un kullandığı Keccak-256, SHA-3 yarışmasını kazanan sürümdür; sonradan standartlaşan SHA-3 ile aynı değildir [K47] (PDF s. 3–4 aralığında; sayfayı okurken teyit edin).
- Projede kullanıldığı yerler: kapalı zarf (Eşitlik 1), tutanak özeti (Eşitlik 2), aynı seçeneğin iki kez yazılmasının denetimi (`_kucukHarfOzeti`) [P09], [P10].

### 3.2.3 Açık Anahtarlı İmza ve Adres

- Her işlem gönderenin özel anahtarıyla imzalanır; sözleşme işlemi gönderen adresi (`msg.sender`) güvenilir biçimde bilir. Oy hakkı bu adrese bağlanır [P08].
- **Eksik:** İmza şemasının ve adres türetmesinin kaynağı henüz okunmadı [E-9]. [K47]'nin imza ve adres ekine bakılmadan bu alt başlıkta teknik ayrıntı (eğri adı, bayt uzunlukları) yazılmayacak.

### 3.2.4 Akıllı Sözleşme, Gas ve Olay

- Akıllı sözleşme: önceden belirlenmiş kurallara göre çalışan zincir üstü program [K46] PDF s. 1–2.
- Gas: her işlemin hesaplama ve depolama ölçüsü; her işlem en az 21.000 gas öder [K47] Ek G (PDF s. 28). Ücret = gas × gas fiyatı; projede ücret değil gas ölçüldü (3.8).
- İşlem başına gas sınırı 16.777.216 (2²⁴) [K57]; projede seçmen listesinin parçalara bölünmesinin nedeni [P14].
- `private` değişkenler dahil zincirdeki her şey okunabilir [K61] (Private Information). **Kapalı zarfın neden şifre yerine özet kullandığını açıklarken önemli.**
- Olay (event): sözleşmenin zincire bıraktığı, herkesin okuyabildiği kayıt notları; projede 12 + 7 olay [P03]. **Eksik kaynak:** olay kavramı için Solidity belgelerinin ilgili bölümü havuzda yok. Ya eklenmeli ya da tanım projeye dayanarak verilmeli [E-12].

### 3.2.5 Taahhüt-Açıklama Yöntemi

- Taahhüt eden taraf seçimini gizler, sonra açar; karşı taraf açılmadan önce değeri öğrenemez [K49] s. 151.
- Seçimlerde kullanımı: seçmen oyunu taahhütle gizler, oylama bitince açar; ara sonuç bilinemez [K02] s. 244–248.
- Projedeki biçim:

  **Eşitlik (1):** zarf = Keccak-256( abi.encode( pusulaNo, seçmenAdresi, seçenekNo, gizliŞifre ) )

  Gizli şifre 32 baytlık rastgele bir değerdir; seçmen adresinin içeride olması başkasının zarfının kopyalanmasını engeller [P09]; testi: "HİLE: başkasının zarfını kopyalayan seçmen onu kendi oyu olarak açamaz".

  **Eşitlik (2):** tutanakÖzeti = Keccak-256( abi.encode( oylar[], geçersizOySayısı, belgeÖzeti ) )  [P10]

- **Fark (literatürle):** [K02] anonim kanal ve kör imza da kullanır; projede bunlar yok. Bu yüzden zarf açılınca oy adresle birlikte görünür. Tezde "gizli oy" yerine "oylama süresince gizli" denmeli.

**Sizin yazmanız gereken:** Eşitlik 1'deki dört girdinin her birinin neden gerekli olduğunu bir cümleyle açıklayın. Bu, savunmada en sık sorulacak sorulardan biri.

---

## 3.3 Kullanılan Yazılım ve Teknolojiler (≈ 1 sayfa)

**Tablo 3.1:** Kullanılan yazılımlar, sürümleri ve projedeki görevleri. Sürümler [P16]'dan alınır.

| Yazılım | Sürüm | Projedeki görevi | Seçilme gerekçesi |
|---|---|---|---|
| Solidity | 0.8.28 (iyileştirme açık, 200) | Sözleşme dili; 0.8'den beri taşma işlemi geri çevirir [K61] | *Sizin yazacağınız* |
| Hardhat | 3.22.0 | Derleme, test, yerel ağ, kapsama | *Sizin* |
| ethers | 6.17.0 | Site ve betiklerde zincirle bağlantı; Keccak-256 ve rastgele şifre üretimi | *Sizin* |
| Mocha, Chai | 12.0.3, 6.3.0 | Sözleşme testleri | *Sizin* |
| React, React Router | 19.3.1, 8.5.2 | Arayüz ve sayfalar | *Sizin* |
| Vite | 8.3.8 | Geliştirme sunucusu ve derleme | *Sizin* |
| Vitest, ESLint | 5.1.0, 10.15.0 | Arayüz testleri ve kod denetimi | *Sizin* |
| Chart.js, PapaParse, qrcode | 4.6.1, 5.7.1, 1.5.4 | Grafik, CSV okuma, makbuz QR kodu | *Sizin* |
| MetaMask | – (tarayıcı eklentisi) | İşlemleri imzalayan cüzdan | *Sizin* |
| Node.js, npm | 24.19.0, 11.17.0 | Çalıştırma ortamı | *Sizin* |

**Önemli düzeltme:** OpenZeppelin sözleşmelerde **kullanılmıyor**; yalnızca bir güvenlik testinde yardımcı kitaplık olarak var [P17]. Eski belgelerdeki "Solidity + OpenZeppelin" ifadesi teze taşınmayacak.

**Sizin yazmanız gereken:** Seçilme gerekçesi sütunu. "En yaygın araç" gibi bir ifade kullanacaksanız kaynak gerekir; havuzda böyle bir kaynak yok. Gerekçeyi kendi deneyiminize ve proje ihtiyacına dayandırmanız daha güvenli (ör. "yerel ağda saatin ileri alınabilmesi testleri mümkün kıldı").

---

## 3.4 Gereksinimler ve Roller (≈ 1,5 sayfa)

**3.4.1 Roller** – **Tablo 3.2:** Roller ve yetkileri (koddan çıkarılmıştır):

| Rol | OylamaPlatformu | SandikPlatformu | Dayanak |
|---|---|---|---|
| Yönetici | Seçimi kuran adres; seçimi, bölgeyi, görevliyi, pusulayı başlamadan önce düzenler; seçmen listesini yükleyebilir; başlamadan önce iptal edebilir | Seçimi, sandıkları (kurul adresleriyle) ve pusulaları kurar; başlamadan önce iptal edebilir | [P04], [P05], [P07] |
| Bölge görevlisi | İsteğe bağlı; yalnızca kendi bölgesinin seçmen listesini yükler | – | [P07] |
| Seçmen | Kayıtlı olduğu bölgede geçerli her pusulaya bir oy ya da bir zarf | Zincirde rolü yok; kâğıtla oy verir | [P08] |
| Kurul üyesi | – | Sayım döneminde kendi sandığının tutanağını girer ve kesinleşmeden düzeltebilir | [P10] |
| Gözlemci | Herkes, cüzdansız okur | Herkes, cüzdansız okur | [P12] |

Platformun bir sahibi ya da "süper yöneticisi" yoktur; sözleşmede sahiplik kaydı bulunmaz [P03], [P07].

**3.4.2 İşlevsel gereksinimler** (kural listesi `docs/PLAN.md` §5'ten; her biri koddaki bir denetime karşılık gelir):

1. Oylama başlayınca saatler, bölgeler, pusulalar ve listeler kilitlenir [P07].
2. Bir adres bir pusulaya yalnızca bir kez oy verir [P08].
3. Yalnızca listedeki seçmen, yalnızca kendi bölgesinde geçerli pusulaya oy verir [P08].
4. Seçimin bütün bölgelerinin listesi tamamlanmadan kimse oy veremez [P08].
5. Görevli yalnızca kendi bölgesinde işlem yapar; kimse başkasının seçimine karışamaz [P07].
6. Silme yoktur; iptal yalnızca başlamadan önce [P07].
7. Kapalı zarf yalnızca oylama bitince, açma süresi içinde açılır [P09].
8. Sandık tutanağı yalnızca sayım döneminde, yalnızca o sandığın kurulunca girilir; onay eşiğine ulaşınca kesinleşir [P10].

**3.4.3 İşlevsel olmayan gereksinimler:** sunucu ve veri tabanı olmaması, zincirdeki her kaydın cüzdansız okunabilmesi, ücretli hizmet kullanılmaması, Türkçe hata iletileri (sözleşmedeki her hatanın Türkçe karşılığı testle denetleniyor) [P12], [P22].

**Sizin karar vermeniz gereken:** Gereksinimleri "kullanıcı hikâyesi" biçiminde mi, numaralı kural listesi biçiminde mi vereceksiniz? Kılavuz tek bir maddeleme sistemine bağlı kalmayı ister (s. 20).

---

## 3.5 Sistem Mimarisi (≈ 1,5 sayfa)

**Söylenecekler:**

- Sunucusuz mimari: tarayıcıda çalışan arayüz, kullanıcının cüzdanı, Ethereum düğümü ve iki sözleşme [P12].
- **Okuma yolu:** Site, `/dagitim.json` dosyasından sözleşme adresini ve ABI'yi alır; okumaları doğrudan düğüme JSON-RPC ile yapar [P12].
- **Yazma yolu:** İşlem cüzdanda (MetaMask) imzalanır, düğüme gönderilir, düğüm bloğa ekler; site makbuzu bekler [P12].
- İki sözleşme birbirinden bağımsızdır; SandikPlatformu ana sözleşmeye bağlı değildir [P03].
- Modüller: `blockchain/contracts`, `blockchain/test`, `blockchain/scripts` (demo kurulum ve ölçüm betikleri); `frontend/src/veri` (zincir bağlantısı, işlem gönderme, zarf), `sayfalar`, `bilesenler`, `yardimcilar` [P15].
- Demo ortamı: tek düğümlü yerel ağ ve tek tıkla başlatma [P13].

**Önerilen şekiller:**
- **Şekil 3.2:** Bileşen diyagramı (tarayıcı/arayüz – MetaMask – Hardhat düğümü – OylamaPlatformu, SandikPlatformu).
- **Şekil 3.3:** Okuma ve yazma veri akışı.

**Kaçınılacak:** "Merkeziyetsiz sistem" ifadesi sonuç gibi kullanılmamalı: demo tek düğümlüdür; merkeziyetsizlik sözleşme tasarımının özelliği olarak anlatılabilir, gösterilmiş bir sonuç olarak anlatılamaz (literatür değerlendirmesi §3.1). Ayrıca seçmen listesini ve kurulu belirleyen yönetici merkezî bir güven noktasıdır; Benabdallah vd. de blokzincirin seçmen listesini hazırlayan merkezî otoriteye ihtiyacı ortadan kaldırmadığını belirtir [K36] s. 70755–70756.

---

## 3.6 Oylama Yöntemleri (≈ 2,5 sayfa)

Üç alt başlık; her biri aynı düzenle: akış, sözleşme işlevleri, kurallar, güven varsayımı.

### 3.6.1 Açık Oy

- Akış: seçmen pusula ve seçenek seçer → `oyVer` → oy hakkı denetimi [P08] → "oy kullandı" işareti, toplam ve bölge sayaçları artar → `OyVerildi` olayı (pusula, seçim, seçmen adresi, bölge, seçenek).
- Makbuz: işlemin kimliği; "Oyumu doğrula" sayfası [P15].
- Güven varsayımı: oy adresle birlikte herkese açıktır; ara sonuç zincirden hesaplanabilir (site sonuçları seçim bitince gösterir, ama veri zincirdedir).
- **Şekil 3.4:** Açık oy dizi diyagramı.

### 3.6.2 Kapalı Zarf ile Oylama Süresince Gizli Oy

- Kurulum: `gizliSecimOlustur`, zarf açma süresi 1 saat–30 gün [P06].
- Oylama sırasında: site 32 baytlık şifre üretir, Eşitlik 1 ile zarfı hesaplar; `zarfAt` aynı oy hakkı denetiminden geçer; sonuçlarda değişiklik olmaz, yalnızca atılan zarf sayısı artar [P09].
- Oylama bitince: `zarfAc` seçenek ve şifreyi alır, Eşitlik 1'i yeniden hesaplar, tutarsa oyu sayar; başka seçenekle açılamaz, iki kez açılamaz [P09].
- Bedeller: seçmen iki işlem yapar; açma kodu kaybolursa oy sayılmaz; zarf açılınca oy adresle görünür; açmayı bekleyen seçmen seçici davranabilir (tehdit modeli G-06, G-07) [P26].
- **Şekil 3.5:** Kapalı zarf dizi diyagramı.

### 3.6.3 Sandık Tutanağı

- Kurulum: `sandikliSecimOlustur` (sayım süresi 1 saat–30 gün, onay eşiği 1–5), `sandikEkle` (kayıtlı seçmen sayısı, en çok 5 kurul adresi), `pusulaEkle` [P05], [P06].
- Oylama kâğıtla yapılır; zincirde oy yoktur.
- Sayım döneminde: kurul üyesi `tutanakGir` ile seçenek oylarını ve geçersiz oy sayısını girer; toplam kayıtlı seçmeni aşamaz; Eşitlik 2 ile özetlenir; aynı özeti giren üye sayısı eşiğe ulaşınca tutanak kesinleşir ve sonuca eklenir; farklı özet varsa uyuşmazlık olayı yayınlanır; üye kesinleşmeden düzeltebilir; kesin tutanak değişmez [P10].
- Güven varsayımı: zincir sayının doğru olduğunu bilemez [K48]; eşik sayıda üye anlaşırsa yanlış sayı kesinleşir; kâğıt oylar bağımsız kanıt olarak kalır [K05].
- Kanunla fark: başkan rolü ve yedek yok, kurul en çok 5 adres [P11], [K56]; ayrıntısı literatür değerlendirmesi §6.1. Karşılaştırma ölçütü yurt içi sandık kuruludur (m. 21); yurt dışı temsilcilik sandık kurulları (m. 94/C) ve mühürlü torbaları yurt içinde sayan özel kurullar (m. 20/A, bent 11) ayrı yapılardır.
- **Şekil 3.6:** Tutanak durum diyagramı (girilmedi → bekliyor → uyuşmazlık → kesinleşti / sayım süresi doldu).

**Tablo 3.3:** Üç yöntemin **tasarım** özellikleri (ölçüm değil):

| Özellik | Açık oy | Kapalı zarf | Sandık tutanağı |
|---|---|---|---|
| Zincirde ne durur | Her oy (adres + seçenek) | Önce zarf, açılınca oy | Yalnızca sandık toplamları |
| Oylama sürerken ara sonuç | Zincirden hesaplanabilir | Hesaplanamaz | Uygulanmaz (oy kâğıtta) |
| Sonunda oy–adres bağı | Görünür | Açılınca görünür | Yok (kâğıtta) |
| Seçmenin cüzdanı gerekir mi | Evet | Evet | Hayır |
| Seçmen başına işlem | 1 | 2 | 0 (kurul üyesi başına 1+) |
| Kime güvenilir | Listeyi yükleyen yönetici/görevli | Aynı | Kurulu seçen yönetici ve eşik sayıda üye |

**Sizin yazmanız gereken:** Üç yöntemden hangisinin hangi seçim türüne uygun olduğu bir **değerlendirmedir**; 3. bölümde değil 5.6 Tartışma'da ve sizin yorumunuzla yazılmalı.

---

## 3.7 Tehdit Modeli Yöntemi (≈ 1 sayfa)

- Yöntem: her rol (yönetici, görevli, seçmen, dışarıdan biri) kötü niyetli olabilir varsayılır; her rol için olası hileler listelenir; her tehdit için sonuç sınıfı belirlenir (engellenir / tespit edilir / kapsam dışı) ve engelleneni kanıtlayan test adı yazılır [P26].
- Güven varsayımı tablosu (rapor/04 "Roller"): blokzincir ağının kurallara uyduğu "kısmen" güvenilir kabul edilir.
- Sözleşme açığı türleri için kontrol listesi: yeniden giriş, erişim denetimi, sınırsız döngü, taşma, zaman bağımlılığı, işlem sırası [K50] PDF s. 1–5; [K51]; [K61].
- Testlerdeki etiketler (KİLİT, TEK OY, LİSTE, SALDIRI, ÇİFT KAYIT, KİMLİK, BÖLGE, HİLE, ZAMAN) tehditleri testlere bağlar [P20].
- **Kapsam:** Tehdit modeli yalnızca OylamaPlatformu 0.3.1 için var. SandikPlatformu için yok [E-2]; 5. bölümden önce çıkarılmazsa "yapılmadı" denmeli.
- **Kaynak eksiği:** Tehdit modellemenin kendisine ilişkin (yöntem olarak) bir kaynak havuzda yok [E-13]. Ya yöntem "projede tanımlanan rol temelli tehdit listesi" olarak betimlenir ya da danışmanın önerdiği bir kaynak eklenir.
- **Düzeltilecek:** Tehdit modelindeki T-29 ifadesi (blok üreticisinin saati birkaç saniye oynatabilmesi) güncel Ethereum'da geçerli değil: blok zamanı dilim zamanına eşit olmak zorunda, dilim 12 saniye [K60]. Tezde düzeltilmiş hâli kullanılacak.

---

## 3.8 Test ve Ölçüm Yöntemi (≈ 2 sayfa)

**3.8.1 Sözleşme testleri**
- Hardhat 3 içinde Mocha ve Chai; yerel ağda zaman ileri sarılarak (`time.increase` / `time.increaseTo`) oylama öncesi, sırası ve sonrası denendi [P16]; dört test dosyasında bu yardımcıların geçtiği 73 satır var (`grep -c` ile sayıldı).
- Test türleri: işlev testleri ve kural ihlali testleri (işlemin belirli bir hatayla reddedildiğinin sınanması) [P20].
- Ayrı güvenlik dosyası (`SecmenKaydiGuvenlik.test.js`) ve sınır dosyası (`SinirlarVeGirdiler.test.js`) [P20].

**3.8.2 Kapsama**
- Hardhat'in yerleşik kapsama aracı; satır ve ifade kapsaması ölçülür. **Dal kapsaması ölçülmez** [P21].
- Kapsamanın sınırı: kapsama ile hata bulma gücü arasındaki ilişki düşük–orta düzeydedir [K54] PDF s. 1, 10; yüksek kapsamalı sözleşme testleri yüksek mutasyon puanı alamayabilir [K55]. Bu iki uyarı 5. bölümde sonuçla birlikte tekrar edilmeli.

**3.8.3 Arayüz testleri ve kod denetimi**
- Vitest ile yardımcı mantık; ESLint ile kod denetimi. Sayfa ve cüzdan akışı otomatik test edilmiyor [P22], [P23].

**3.8.4 İşlem maliyeti ölçümü**
- Betik: `blockchain/scripts/maliyet-olcumu.js`. Her işlemin harcadığı gas, işlem makbuzundaki `gasUsed` değerinden okunur [P24].
- Senaryo: 1 seçim, 2 bölge, 4 pusula; Ankara 1 bölgesine 1.000 kişilik liste (10 gerçek test hesabı + 990 sahte adres), 1 + 10 + 100 + 389 + 500 adreslik parçalar [P24].
- Ortam: Hardhat yerel ağı, Solidity 0.8.28, iyileştirme açık (200). Gas miktarı ağdan bağımsızdır; ücret (gas fiyatı) ağa göre değişir, bu yüzden ücret hesaplanmadı.
- **Durum:** Ölçüm 28.11.2026'da sözleşme 0.3.1 üzerinde yapıldı; 5. bölümden önce yeniden çalıştırılıp kanıt klasörüne eklenecek [E-3].

**3.8.5 Ölçeklenebilirlik ölçümü**
- Betik: `blockchain/scripts/olceklenebilirlik.js`. 10, 100, 500 ve 1.000 seçmen için listeyi tek işlemde, 250'lik ve 500'lük parçalarla yükleme; işlem başına sınıra (16.777.216 gas [K57]) yakın parça büyüklüğünün denenmesi; liste büyüklüğüne göre oy maliyeti [P25].
- **Durum:** Aynı biçimde yeniden üretilecek [E-3].

**3.8.6 Ölçülmeyenler** (yöntemde açıkça yazılmalı)
- SandikPlatformu işlem maliyeti [E-1]; statik çözümleme (Slither) [E-5]; mutasyon ve bulanık test; gerçek ağ, eşzamanlı kullanıcı, işlem gecikmesi [E-6]. Literatürde gecikme ve hız ölçen çalışmalar var [K18]; bu projede yalnızca gas ölçüldü.

**3.8.7 Tekrarlanabilirlik**
- Komutlar, ham çıktılar, işleme kimliği ve kapsam raporu [kanit/](kanit/README.md) klasöründe; testler işlemenin temiz kopyasında çalıştırıldı [P20].

**Önerilen tablo:** **Tablo 3.4:** Test ve ölçüm türleri, araçları ve durumları (yapıldı / yeniden üretilecek / yapılmadı).

---

## 3.9 Sistem Tasarımındaki Sınırlamalar ve Uygulama Sürecinde Karşılaşılan Kısıtlamalar (≈ 1,5 sayfa)

Kılavuzun istediği iki başlık; iki alt başlık olarak:

### 3.9.1 Sistem Tasarımındaki Sınırlamalar

| Sınırlama | Neden | Dayanak |
|---|---|---|
| Seçenek 2–50, seçim başına 100 bölge ve 100 pusula, metin 200 bayt | Döngülerin ve okuma yükünün sınırlı kalması; sınırsız döngü sözleşmeyi kilitleyebilir | [P06]; [K61] |
| Kurul en çok 5 adres, başkan ve yedek yok | Tutanak girişindeki kurul döngüsünü kısa tutmak (sözleşme açıklaması) | [P11]; [K56]; [E-8] |
| Sözleşmeler güncellenemez | Kuralların sonradan değiştirilememesi için bilinçli tercih; hata bulunursa yeni sürüm yüklenir | Tehdit modeli T-28 [P26] |
| Seçmen listesi işlem başına en çok 500 adres | İşlem başına gas sınırı | [P14]; [K57] |
| Zincirdeki her şey herkese açık | Kapalı zarfın şifre yerine özet kullanması bu yüzden | [K61] |
| Zaman blokzincirin saatine göre | Kilit, oylama ve sayım pencereleri `block.timestamp` ile denetlenir; güncel Ethereum'da blok zamanı dilim zamanına bağlı | [P07]; [K60] |
| Tek düğümlü demo ağı | Kaynak ve süre | [P13] |
| Cüzdan adresi kişisel veri sayılabilir | Silme ve düzeltme hakları değiştirilemez kayıtla çelişir | [K44] |

### 3.9.2 Uygulama Sürecinde Karşılaşılan Kısıtlamalar

| Kısıt | Ne oldu | Dayanak |
|---|---|---|
| Merkle yaklaşımının güven sorunu | 0.3.0'da bırakıldı; adres başına kayıt maliyeti arttı | [P02]; [K21]; maliyet karşılaştırması 5. bölümde [E-3] |
| İşlem başına gas sınırı | 1.000 adreslik liste tek işlemde yüklenemedi; parçalı yükleme getirildi | [P25] (yeniden üretilecek) |
| Demo ağının yeniden başlatılması | Cüzdanın hatırladığı işlem sayacı (nonce) ile yeni ağ uyuşmayınca işlemler reddediliyordu; demo betiği sayacı eşitleyen bir adım içeriyor | `docs/DEMO.md` (`demo:sayac`) |
| Literatüre erişim | 5 kaynağın tam metnine ulaşılamadı | Literatür değerlendirmesi §7.2 |

**Sizin yazmanız gereken:** 3.9.2 sizin deneyiminizdir. Yukarıdaki satırlar koddan ve belgelerden çıkarılmış örneklerdir; yaşadığınız başka kısıtlar varsa (zaman, öğrenme süreci, araç sorunları) siz ekleyin.

---

## 3.10 Üretken Yapay Zekâ Kullanımı (≈ 0,5–1 sayfa)

**Neden burada:** YÖK rehberi, yapay zekâ kullanılan bölümlerin yöntem kısmında açıklanmasını ister [K62] s. 3–4; hangi aracın, ne zaman, hangi aşamada ve hangi sürümüyle kullanıldığı belirtilmelidir [K62] s. 7.

**İçerik iskeleti** (metni siz yazacaksınız; kayıt dosyasındaki tablo dayanak):
1. Kullanılan araç ve sürüm: Claude Opus 5.5 (`claude-opus-5-5`), Claude masaüstü uygulamasının Claude Code bölümü, 2.1.326–2.1.354 sürümleri; tarih aralığı.
2. Kullanılan aşamalar ve her aşamada yapay zekânın ne yaptığı.
3. Sizin denetiminiz: neyi nasıl kontrol ettiniz (testler, kaynakların okunması, kodun incelenmesi).
4. Yapay zekânın kullanılmadığı ya da kullanılmayacağı aşamalar: yorum, tartışma, sonuç.
5. Sorumluluk cümlesi: içeriğin doğruluğu ve sonuçların sorumluluğu yazara aittir [K62] s. 8.

**Önemli – danışmanla görüşülecek [E-11]:** Rehbere göre yapay zekânın kullanım kapsamı "hipotez geliştirme, tartışma, yorumlama ve uygulama gibi" üst düzey aşamaları içermemelidir [K62] s. 1. Projede kod yapay zekâ desteğiyle yazıldı (`docs/PLAN.md` §2). Bunun bir bitirme projesinde nasıl değerlendirileceğine danışmanınız karar vermelidir. Beyan bu görüşmeden sonra yazılmalı. Ayrıntı: [04-yapay-zeka-kullanim-kaydi.md](04-yapay-zeka-kullanim-kaydi.md) §3.

---

## Bu bölümde kullanılacak kaynaklar

| Kaynak | İnceleme | Nerede |
|---|---|---|
| [K02] Fujioka vd. 1993 | Tam metin | 3.2.5 |
| [K05] Rivest 2008 | Tam metin | 3.6.3 |
| [K18] Khan vd. 2020 | Tam metin | 3.8.6 |
| [K21] Onur ve Yurdakul 2023 | Tam metin | 3.1, 3.9.2 |
| [K36] Benabdallah vd. 2022 | Tam metin | 3.5 |
| [K44] Diri ve Yalçınkaya 2022 | Tam metin | 3.9.1 |
| [K45] Nakamoto 2008 · [K46] Buterin 2014 · [K47] Wood 2025 · [K48] Yaga vd. 2018 | Tam metin | 3.2 |
| [K49] Naor 1991 | Tam metin | 3.2.5 |
| [K50] Luu vd. 2016 · [K51] Chen vd. 2021 | Tam metin | 3.7 |
| [K54] Inozemtseva ve Holmes 2014 · [K55] Barboni vd. 2021 | Tam metin | 3.8.2 |
| [K56] 298 sayılı Kanun | Resmî belge | 3.6.3, 3.9.1 |
| [K57] EIP-7825 · [K60] Ethereum consensus-specs · [K61] Solidity belgeleri | Resmî belge | 3.2.4, 3.7, 3.8, 3.9 |
| [K62] YÖK rehberi | Resmî belge | 3.10 |

**Eksik kaynaklar:** imza ve adres [E-9], olay kavramı [E-12], tehdit modelleme yöntemi [E-13].

## Şekil, tablo ve eşitlik listesi

| No | Başlık (öneri) | Kaynak | Durum |
|---|---|---|---|
| Şekil 3.1 | Sürüm zaman çizelgesi | [P02] | Çizilecek |
| Şekil 3.2 | Bileşen diyagramı | [P12], [P13] | Çizilecek |
| Şekil 3.3 | Okuma ve yazma veri akışı | [P12] | Çizilecek |
| Şekil 3.4–3.5 | Açık oy ve kapalı zarf dizi diyagramları | [P08], [P09] | Çizilecek |
| Şekil 3.6 | Tutanak durum diyagramı | [P10] | Çizilecek |
| Tablo 3.1 | Yazılımlar ve sürümler | [P16] | Gerekçe sütunu sizde |
| Tablo 3.2 | Roller ve yetkiler | [P04]–[P08], [P10] | Hazır |
| Tablo 3.3 | Üç yöntemin tasarım özellikleri | [P08]–[P10] | Hazır |
| Tablo 3.4 | Test ve ölçüm türleri ve durumları | [P20]–[P25] | Hazır, E durumları işaretli |
| Eşitlik (1) | Zarf | [P09] | Hazır |
| Eşitlik (2) | Tutanak özeti | [P10] | Hazır |

Kılavuz: şekil yazısı altta, tablo yazısı üstte, sonunda nokta yok, yalnızca ilk sözcüğün ilk harfi büyük (s. 30–31). Çizimleri sizin onayınızla hazırlayabilirim; içerikleri bu taslaktaki koddan doğrulanmış bilgilerle sınırlı kalır.

## Bu bölüm yazılmadan önce sizden beklenenler

1. 3.1'de Merkle'den vazgeçme gerekçesini kendi cümlenizle yazmanız.
2. Tablo 3.1'in "seçilme gerekçesi" sütunu.
3. 3.9.2'ye kendi deneyimlerinizi eklemeniz.
4. Danışmanınızla 3.10'daki konuyu [E-11] görüşmeniz.
5. [E-9], [E-12], [E-13] için: eksik kaynakları ekleyelim mi, yoksa ilgili kısımları sade mi tutalım?
6. [E-1] ve [E-2]: SandikPlatformu'nun maliyet ölçümü ve tehdit modeli 5. bölümden önce yapılsın mı?
