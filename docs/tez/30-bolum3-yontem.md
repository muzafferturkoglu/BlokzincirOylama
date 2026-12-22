# 3. MATERYAL VE YÖNTEM

Bu bölümde platformun geliştirilme biçimi, dayandığı kuramsal kavramlar, kullanılan yazılımlar ve veriler, sistem mimarisi ve üç oylama yöntemi açıklanmaktadır. Ardından güvenlik değerlendirmesinin, testlerin ve ölçümlerin nasıl yapıldığı anlatılmaktadır. Kod yapısı, işlev düzeyindeki ayrıntılar ve ekranlar dördüncü bölümde, test ve ölçüm sonuçları beşinci bölümde verilmiştir.

## 3.1 Geliştirme Yaklaşımı

Geliştirme yazılı bir planla başlamıştır. Planda roller, sözleşmenin uygulayacağı kurallar, arayüz sayfaları, bilinen sınırlar ve çalışma aşamaları belirlenmiştir. Önce sözleşme kuralları ve bunların testleri yazılmış, ardından kapsama ve maliyet ölçümleri ile tehdit modeli hazırlanmıştır. Yerel gösterim ortamı ve web arayüzü bu adımlardan sonra geliştirilmiştir. Bütün değişiklikler Git ile sürümlenmiş, her sözleşme sürümü ilgili testlerle birlikte kaydedilmiştir.

Bu çalışmada OylamaPlatformu’nun 0.3.1, SandikPlatformu’nun 0.1.0 sürümü ele alınmaktadır. OylamaPlatformu dört sürümde geliştirilmiştir. Sandık tutanağı yöntemi, OylamaPlatformu değiştirilmeden ayrı bir sözleşme olarak eklenmiştir. Sürümler arasındaki farklar dördüncü bölümde açıklanmıştır.

Seçmen adreslerinin sözleşmede saklanması, geliştirme sırasında belirlenen bir güven sorununa dayanır. 0.3.0’dan önceki sürümlerde bölge yetkilisi, seçmen listesinin Merkle kökünü ve seçmen sayısını sözleşmeye yazıyor, adresleri ise ayrı bir işlemle olay kaydı olarak yayımlıyordu. Sözleşme, kökün yayımlanan adreslerden hesaplanıp hesaplanmadığını denetlemiyordu. Bu nedenle yetkili, yayımlanan listede görünmeyen bir adrese oy hakkı verebilirdi. Kökü zincir dışında hesaplayan otoriteye güvenme gereği Onur ve Yurdakul (2023, bölüm 5.2) tarafından da belirtilmiştir. Yazarlar bu güveni azaltmak için kökün doğru hesaplandığını sıfır bilgi ispatıyla zincirde doğrulamayı önermektedir. Bu çalışmada ise adresler doğrudan sözleşmede saklanmıştır. Sorun tasarımın incelenmesiyle belirlenmiş, eski sürüme karşı bir saldırı denemesi yapılmamıştır.

## 3.2 Kuramsal Temeller

Bu başlıkta yalnızca platformda doğrudan kullanılan kavramlar açıklanmaktadır.

### 3.2.1 Blokzincir ve Blok Yapısı

Blokzincir, kurcalamayı belli eden ve kurcalamaya dirençli, dağıtık bir defterdir (Yaga vd., 2018, s. 1). İşlemler bloklar hâlinde kaydedilir ve her blok, önceki bloğun başlığının özetini taşır. Yayımlanmış bir blok değiştirilirse kendisinin ve ardından gelen bütün blokların özeti değişir, böylece değişiklik fark edilir (Yaga vd., 2018, s. 17).

Blok başlığında çoğunlukla bir zaman damgası da bulunur (Yaga vd., 2018, s. 15). Platformda oylamanın başlangıcı, bitişi ve diğer süreler bu blok zamanıyla denetlenir. Güncel Ethereum belirtiminde bir bloğun zamanı, ait olduğu zaman dilimi için hesaplanan zamana eşit olmak zorundadır (Ethereum Foundation, 2026). Yerel geliştirme ağında ise blok zamanı ileri alınabilir. Testlerde ve gösterimde bu özellikten yararlanılmıştır.

Blokzincir, kaydedilen bir verinin gerçek dünyadaki olayla uyuşup uyuşmadığını belirleyemeyebilir (Yaga vd., 2018, s. 36). Bu sınır, sandık tutanağı yönteminin güven varsayımını doğrudan etkiler.

### 3.2.2 Kriptografik Özet Fonksiyonu

Kriptografik özet fonksiyonu, herhangi bir uzunluktaki veriyi sabit uzunlukta bir çıktıya dönüştürür (Yaga vd., 2018, s. 51). Çıktıdan girdinin bulunması, belirli bir girdiyle aynı çıktıyı veren ikinci bir girdinin bulunması ve aynı çıktıyı veren iki farklı girdinin bulunması hesaplama açısından uygulanabilir değildir (Yaga vd., 2018, s. 7). Ethereum’un kullandığı Keccak-256, Güvenli Özet Algoritması 3 (SHA-3) yarışmasını kazanan tasarımdır ve sonradan standartlaştırılan SHA-3 ile aynı değildir (Wood, 2025, s. 3).

Platformda Keccak-256, kapalı zarfın (Eşitlik 1) ve tutanak özetinin (Eşitlik 2) hesaplanmasında kullanılır.

### 3.2.3 Dijital İmza ve Adres

Ethereum’da kullanıcı hesapları özel anahtarla yönetilir (Buterin, 2014, s. 13). İşlemler secp256k1 eğrisi üzerinde eliptik eğri dijital imza algoritması (ECDSA) ile imzalanır ve gönderen bu imzadan belirlenir (Wood, 2025, s. 5). Hesabın adresi, açık anahtarın Keccak-256 özetinin sağdaki 160 bitidir (Wood, 2025, s. 26).

Sözleşme, işlemi gönderen adrese *msg.sender* değeriyle ulaşır. Platformdaki bütün yetki ve oy hakkı denetimleri bu değere dayanır. Bu mekanizma işlemin ilgili özel anahtarla imzalandığını gösterir, anahtarı kimin kullandığını göstermez.

### 3.2.4 Akıllı Sözleşme, Gas ve Olay Kaydı

Akıllı sözleşme, blokzincire imzalı işlemlerle yüklenen kod ve veri bütünüdür. Ağdaki düğümler sözleşmeyi çalıştırır, aynı sonuca ulaşır ve sonuç zincire kaydedilir (Yaga vd., 2018, s. 32). Platformdaki sözleşmelerde bir kural sağlanmazsa işlem o kurala özgü bir hatayla geri çevrilir ve hiçbir kayıt değişmez.

Her işlem, yürütülürken belirli kurallara göre gas harcar (Solidity Authors, 2024b). Gas, işlemin hesaplama ve depolama yükünün ölçüsüdür. Her işlem için 21.000 gas, değeri sıfır olan bir depolama alanına sıfırdan farklı bir değer yazmak için 20.000 gas ödenir (Wood, 2025, s. 28). Platform her seçmen için ayrı bir kayıt yazdığından, liste yüklemenin maliyeti seçmen sayısıyla artar. Bir işlem en çok 16.777.216 gas harcayabilir (Rebuffo ve Wahrstätter, 2024).

Olay kaydı (*event*), sözleşmenin işlem günlüğüne yazdığı ve dışarıdan okunabilen bilgidir. Sözleşmeler bu kayıtlara erişemez (Solidity Authors, 2024a). Platformda her değişiklik bir olay kaydı bırakır.

Sözleşmedeki bütün veriler, *private* olarak işaretlenen değişkenler dahil, herkese açıktır (Solidity Authors, 2024c). Bir oyu bu tür bir değişkende saklamak onu gizlemez. Kapalı zarf yönteminde zincire seçimin kendisi yerine özetinin yazılmasının nedeni budur.

### 3.2.5 Taahhüt ve Açma

Taahhüt yönteminde taraflardan biri bir değeri, karşı tarafın öğrenemeyeceği biçimde taahhüt eder ve daha sonra açar. Karşı taraf, açılan değerin baştan taahhüt edilen değer olduğunu doğrulayabilir. Naor (1991, s. 151) bunu, kilitli bir kutuya konan ve anahtarı kutuyu verende kalan bir nota benzetmektedir.

Fujioka vd. (1993, s. 245–246), oylama bitene kadar ara sonucun bilinmemesini sağlayan, taahhüdün yanında kör imza ve anonim iletişim kanalı da kullanan bir yöntem önermiştir. Platformdaki kapalı zarf yalnızca taahhüt ve açma adımlarını içerir.

## 3.3 Kullanılan Yazılımlar ve Veriler

Bu başlıkta kullanılan yazılımlar ve deneme verileri verilmiştir.

### 3.3.1 Yazılımlar

Kullanılan başlıca yazılımlar, sürümleri ve görevleri Tablo 3.1’de verilmiştir. Kitaplık sürümleri paket dosyalarında sabitlenmiştir. MetaMask’in sürümü kaydedilmemiştir.

Tablo 3.1: Kullanılan başlıca yazılımlar ve projedeki görevleri

<!-- genislik: 4.2 3.4 7.9 -->
| Yazılım | Sürüm | Görev |
|---|---|---|
| Solidity | 0.8.28 | Sözleşme dili (iyileştirme: 200 çalıştırma) |
| Hardhat | 3.22.0 | Derleme, yerel ağ, test ve kapsama ölçümü |
| ethers | 6.17.0 | Zincirle iletişim, özet hesabı, rastgele şifre |
| Mocha, Chai | 12.0.3, 6.3.0 | Sözleşme testleri |
| React, React Router | 19.3.1, 8.5.2 | Web arayüzü ve sayfa yönlendirme |
| Vite | 8.3.8 | Arayüzün sunulması ve derlenmesi |
| Vitest, ESLint | 5.1.0, 10.15.0 | Arayüz testleri ve kod denetimi |
| Chart.js, PapaParse, qrcode | 4.6.1, 5.7.1, 1.5.4 | Grafik, virgülle ayrılmış değer (CSV) dosyalarını okuma, karekod |
| MetaMask | – | İşlemlerin onaylanması ve imzalanması |
| Node.js, npm | 24.19.0, 11.17.0 | Çalıştırma ortamı ve paket yönetimi |

Sözleşmelerde dış kitaplık kullanılmamıştır. Paket dosyasındaki OpenZeppelin kitaplığı önceki sürümlerden kalmıştır, güncel sözleşmeler onu içe aktarmaz. Solidity’nin 0.8 ve sonraki sürümlerinde aritmetik taşma, aksi belirtilmedikçe işlemin geri çevrilmesine yol açar (Solidity Authors, 2024c). Platformun sözleşmelerinde bu denetim kapatılmamıştır.

### 3.3.2 Veriler

Çalışmada gerçek seçmen verisi kullanılmamış, insan katılımcılardan veri toplanmamıştır. Üç tür deneme verisinden yararlanılmıştır.

Birincisi, Hardhat’in ürettiği 20 test hesabıdır. Bu hesaplar yönetici, bölge görevlisi, seçmen ve kurul üyesi rollerinde kullanılmıştır. İkincisi, ölçümlerde kalabalık bir seçmen listesi oluşturmak için türetilen adreslerdir. Bu adresler, sabit bir metin ile sıra numarasının Keccak-256 özetinin ilk 20 baytından elde edilmiştir. Böylece her çalıştırmada aynı liste oluşur. Üçüncüsü, gösterim için kurulan örnek seçimlerdir. Bunlar arasında tek bölgeli bir apartman seçimi, üç bölgeli bir genel seçim, kapalı zarflı bir kulüp seçimi ve altı sandıklı bir öğrenci konseyi seçimi bulunur. Örneklerdeki kişi adları temsilîdir.

Platform, zincire seçmen adı ya da kimlik numarası yazmaz. Seçmen yalnızca cüzdan adresiyle temsil edilir.

## 3.4 Roller ve Kurallar

Platformu kullananların yetkileri roller ile, bu yetkilerin sınırları ise sözleşmelerdeki kurallar ile belirlenir.

### 3.4.1 Roller

Roller ve yetkileri Tablo 3.2’de verilmiştir. Seçimi oluşturan adres kendiliğinden o seçimin yöneticisi olur. Sözleşmelerde platformun tamamını yöneten bir sahip hesabı yoktur ve bir yönetici başka bir yöneticinin seçimini değiştiremez.

Tablo 3.2: Roller ve sözleşmelerdeki yetkileri

<!-- genislik: 2.7 6.6 6.2 -->
| Rol | OylamaPlatformu | SandikPlatformu |
|---|---|---|
| Yönetici | Seçimi, bölgeleri ve pusulaları kurar, görevli atar, seçmen listesi yükler; başlamadan önce düzenler ya da iptal eder | Seçimi, sandıkları, kurulları ve pusulaları kurar; başlamadan önce iptal eder |
| Bölge görevlisi | İsteğe bağlıdır; yalnızca kendi bölgesinin seçmen listesini yükler | Yok |
| Seçmen | Kayıtlı olduğu bölgede geçerli her pusulada bir kez oy kullanır ya da zarf atar | Zincirde işlem yapmaz, kâğıtla oy verir |
| Kurul üyesi | Yok | Kendi sandığının tutanağını girer, kesinleşmeden önce düzeltebilir |
| Gözlemci | Bütün kayıtları cüzdan olmadan okur | Bütün kayıtları cüzdan olmadan okur |

### 3.4.2 Sözleşmelerin Uyguladığı Kurallar

Sözleşmelerin uyguladığı temel kurallar şunlardır:

1. Oylama başladıktan sonra seçim saatleri, bölgeler, görevliler, sandıklar, kurullar, pusulalar ve seçmen listeleri değiştirilemez; seçim iptal edilemez.
2. Açık oyda ve kapalı zarfta yalnızca seçmen listesine kayıtlı bir adres, yalnızca kendi bölgesinde geçerli bir pusulada oy kullanabilir.
3. Bir adres bir pusulada yalnızca bir kez oy kullanabilir ya da zarf atabilir.
4. Seçimin bütün bölgelerinin seçmen listesi tamamlanmadan o seçimde kimse oy kullanamaz.
5. Bir adres aynı listeye iki kez ya da aynı seçimin iki bölgesine kaydedilemez.
6. Kapalı zarf yalnızca oylama bittikten sonra, açma süresi içinde ve taahhüt edilen seçenekle açılabilir.
7. Sandık tutanağını yalnızca o sandığın kurul üyeleri, yalnızca sayım süresinde girebilir. Tutanaktaki oyların toplamı sandığın kayıtlı seçmen sayısını aşamaz.
8. Kesinleşen tutanak değiştirilemez.

Bu kuralların tamamı sözleşmede denetlenir. Arayüz kullanılmadan gönderilen bir işlem de aynı denetimlerden geçer. Arayüzdeki form denetimleri, kullanıcıyı işlem göndermeden uyarmak içindir. SandikPlatformu’nda yalnızca arayüzde bulunan seçenek tekrarı denetimi 3.9 başlığında ele alınmıştır.

## 3.5 Sistem Mimarisi

Mimari; bileşenler, veri akışı ve veri modeli bakımından açıklanmaktadır.

### 3.5.1 Bileşenler

Platform web arayüzü, cüzdan, Ethereum düğümü ve iki akıllı sözleşmeden oluşur (Şekil 3.1). Ayrı bir uygulama sunucusu ya da veri tabanı yoktur. Arayüz dosyaları yerel bir web sunucusundan yüklenir ve kullanıcının tarayıcısında çalışır. Sözleşmelerin adresi ve arayüz tanımı (ABI), kurulum betiklerinin ürettiği iki bağlantı dosyasından okunur.

OylamaPlatformu ve SandikPlatformu birbirini çağırmaz ve ortak veri kullanmaz. Gösterim ortamında iki sözleşme de tek düğümlü yerel bir Hardhat ağına yüklenir. Bu ortam sözleşme kurallarını denemeye elverişlidir, ancak birden çok düğüm arasındaki uzlaşmayı göstermez.

![Şekil 3.1: Sistemin bileşenleri](sekiller/sekil-3-1.png)

### 3.5.2 Okuma ve Yazma Yolları

Arayüz okuma ve yazma için iki ayrı yol kullanır (Şekil 3.2). Okumada düğüme, uzaktan yordam çağrısı protokolü olan JSON-RPC ile doğrudan bağlanır. Bu işlem cüzdan ve ücret gerektirmez. Sonuçlar, seçmen listeleri ve olay kayıtları bu nedenle cüzdanı olmayan bir gözlemci tarafından da incelenebilir.

Yazmada işlem, kullanıcının cüzdanında onaylanıp imzalanır ve düğüme gönderilir. Kuralları sözleşme denetler. Kurallar sağlanıyorsa kayıt değişir, sağlanmıyorsa işlem geri çevrilir. Arayüz sonucu işlem makbuzundan okur.

![Şekil 3.2: Okuma ve yazma yolları](sekiller/sekil-3-2.png)

### 3.5.3 Veri Modeli

İki sözleşmenin veri modeli Şekil 3.3’te gösterilmiştir. OylamaPlatformu’nda bir seçimin altında bölgeler ve pusulalar bulunur. Pusula, seçilen bölgelerde geçerlidir. Bölge seçilmemişse seçimin bütün bölgelerinde geçerli olur. Seçmen kaydı, seçim ve adres ikilisini bir bölgeye ve liste sürümüne bağlar.

SandikPlatformu’nda bölgenin yerini sandık alır. Her sandığın adı, kayıtlı seçmen sayısı ve kurul adresleri vardır. Sözleşme tek tek oyları değil, her pusula ve sandık için girilen tutanakları saklar. İki sözleşmedeki veri yapılarının alanları EK 1’de sunulmuştur.

![Şekil 3.3: Sözleşmelerin veri modeli](sekiller/sekil-3-3.png)

## 3.6 Oylama Yöntemleri

Açık oy ve kapalı zarf OylamaPlatformu’nda, sandık tutanağı SandikPlatformu’nda uygulanmıştır. İlk iki yöntem aynı seçmen listesini ve aynı oy hakkı denetimini kullanır. Üç yöntemin kurulumdan sonuca kadar izlediği adımlar EK 2’de bir arada gösterilmiştir.

### 3.6.1 Seçmen Listesi ve Oy Hakkının Denetlenmesi

Seçmen listesi iki adımda yüklenir. Yetkili önce listedeki seçmen sayısını bildirir, sonra adresleri kaydeder. Arayüz, büyük listeleri işlem başına en çok 500 adreslik parçalara böler. Sözleşme her adresi bölgesi ve liste sürümüyle saklar, aynı işlemde olay kaydı olarak da yayımlar. Kaydedilen adres sayısı bildirilen sayıya ulaştığında liste tamamlanır.

Liste oylama başlamadan önce yeniden yüklenebilir. Bu durumda listenin sürüm numarası artar ve eski sürüme ait kayıtlar geçersiz olur. Arayüz, listeyi olay kayıtlarından yeniden oluşturup sözleşmedeki seçmen kayıtlarıyla karşılaştırabilir.

Oy kullanma ve zarf atma işlemleri Şekil 3.4’teki denetimlerden aynı sırayla geçer. Koşullardan biri sağlanmazsa işlem ilgili hatayla reddedilir. Seçmen bölgesini bildirmez, sözleşme bölgeyi seçmen kaydından okur.

![Şekil 3.4: Oy hakkı denetiminin adımları](sekiller/sekil-3-4.png)

### 3.6.2 Açık Oy

Seçmen pusulayı ve seçeneği belirler, işlemi cüzdanında onaylar. Denetimler geçilirse sözleşme, adresin bu pusulada oy kullandığını işaretler, ilgili sayaçları artırır ve oyu olay kaydı olarak yayımlar. Sayaçlar her oyda güncellendiği için ayrı bir sayım işlemi yoktur.

Seçmene oy makbuzu olarak işlem kodu verilir. Seçmen bu kodla oyunun zincirdeki kaydını “Oyumu doğrula” sayfasında görebilir. Arayüzün sonuç sayfası oy dağılımını oylama bitince gösterir. Ancak oylar zincire açık yazıldığından ara sonuç, arayüz dışında zincir okunarak hesaplanabilir.

### 3.6.3 Kapalı Zarf

Kapalı zarf, Şekil 3.5’te gösterildiği gibi iki aşamalıdır. Seçim kurulurken zarfların oylamadan sonra açılabileceği süre 1 saat ile 30 gün arasında belirlenir. Zarf Eşitlik 1 ile hesaplanır.

$$Z = Keccak256(abi.encode(p, a, s, r)) \tag{1}$$

Eşitlikte *Z* zarfı, *p* pusula numarasını, *a* seçmenin adresini, *s* seçenek numarasını, *r* 32 baytlık rastgele gizli şifreyi gösterir. *abi.encode*, değerlerin Solidity’nin standart kodlamasıyla birleştirilmesidir. Pusula numarası, zarfın başka bir pusulaya taşınmasını önler. Adres, kopyalanan bir zarfın başka bir seçmen adına açılmasını engeller. Seçenek numarası, seçmenin sonradan başka bir seçenek bildirmesini önler. Bir pusulada en çok 50 seçenek bulunduğundan, gizli şifre olmasaydı zarfın içeriği seçenekler tek tek denenerek bulunabilirdi.

Oylama sırasında gizli şifre seçmenin tarayıcısında üretilir ve zincire yalnızca *Z* yazılır. Oy hakkı denetimi açık oydakiyle aynıdır. Atılan zarf sayısı artar, seçenek sayaçları değişmez. Açmak için gereken bilgiler seçmene tek satırlık bir açma kodu olarak verilir. Kod makbuzda metin ve karekod olarak yer alır, ayrıca tarayıcıda saklanır.

Oylama bitince seçenek ve gizli şifre sözleşmeye gönderilir. Sözleşme *Z* değerini yeniden hesaplar, kayıtlı zarfla aynıysa oyu sayar. Bir zarf yalnızca bir kez açılabilir. Açma işlemini, açma kodunu bilen herkes gönderebilir. Böylece seçmen bu adımı başkasına yaptırabilir. Süresi içinde açılmayan zarf sayılmaz.

Oylama sürerken zarfı kimin attığı ve kaç zarf atıldığı görünür, hangi seçeneğin seçildiği görünmez. Zarf açıldıktan sonra oy, adresle birlikte görünür. Bu nedenle yöntem kalıcı oy gizliliği değil, oylama süresince gizlilik sağlar.

![Şekil 3.5: Kapalı zarf yönteminin akışı](sekiller/sekil-3-5.png)

### 3.6.4 Sandık Tutanağı

Bu yöntemde oylar kâğıt pusulayla verilir, zincire yalnızca sandık sonuçları yazılır. Yönetici oylama başlamadan önce sayım süresini, onay eşiğini, sandıkları ve her sandığın kurul adreslerini belirler. Oylama bitince kurul üyeleri her seçeneğin oy sayısını ve geçersiz oy sayısını girer. Sözleşme her giriş için Eşitlik 2’deki özeti hesaplar.

$$T = Keccak256(abi.encode(o, g, b)) \tag{2}$$

Eşitlikte *T* tutanak özetini, *o* seçeneklerin oy sayılarını pusuladaki sırayla içeren diziyi, *g* geçersiz oy sayısını, *b* belge özetini gösterir. Belge özeti, kâğıt tutanağın görüntüsüne ait bir özet için sözleşmede ayrılmış isteğe bağlı bir alandır. Mevcut arayüz bu alanı kullanmaz ve sıfır değerini gönderir. Bu durumda aynı sayıları giren üyelerin özetleri aynı olur.

Tutanağın geçebileceği durumlar Şekil 3.6’da verilmiştir. Aynı özeti giren üye sayısı onay eşiğine ulaşınca tutanak kesinleşir ve sayılar seçim sonucuna eklenir. Eşiğe ilk ulaşan özet kesinleşir, sonraki girişler reddedilir. Üyelerin özetleri farklıysa sözleşme bir uyuşmazlık kaydı oluşturur. Uyuşmazlık tek başına kesinleşmeyi engellemez. Örneğin üç üyeli ve onay eşiği iki olan bir kurulda iki üye aynı sayıları girerse tutanak, üçüncü üye farklı sayı girmiş olsa bile kesinleşir. Üye, tutanak kesinleşmeden önce kendi girişini düzeltebilir. Bu durumda eski girişi onay sayısından düşülür. Sayım süresi dolduğunda kesinleşmemiş tutanaklar sonuca eklenmez.

Sözleşme, girilen sayının sandıktaki pusulalarla uyuşup uyuşmadığını bilemez. Eşik sayısı kadar üye aynı yanlış sonucu girerse yanlış tutanak kesinleşir. Kâğıt pusulalar bu durumda bağımsız bir kayıt oluşturur. Rivest (2008, s. 3763) de seçmenin işaretlediği kâğıt pusulanın, elektronik sonuçların seçim sonrası denetiminde kullanılabileceğini belirtmektedir. Platform, pusulaların yeniden sayılmasına ilişkin bir süreç içermez.

![Şekil 3.6: Sandık tutanağının durumları](sekiller/sekil-3-6.png)

### 3.6.5 Yöntemlerin Tasarım Özellikleri

Üç yöntemin tasarımdan kaynaklanan farkları Tablo 3.3’te özetlenmiştir. Tablodaki bilgiler ölçüm sonucu değildir. Yöntemlerin karşılaştırmalı değerlendirmesi beşinci bölümde yapılmıştır.

Tablo 3.3: Oylama yöntemlerinin tasarım özellikleri

<!-- genislik: 3.8 3.9 3.9 3.9 -->
| Özellik | Açık oy | Kapalı zarf | Sandık tutanağı |
|---|---|---|---|
| Zincirdeki kayıt | Adres ve seçenek | Önce zarf, açılınca adres ve seçenek | Sandık toplamları ve girişi yapan kurul üyeleri |
| Oylama sürerken ara sonuç | Hesaplanabilir | Hesaplanamaz | Zincirde bulunmaz |
| Oy ile adres arasındaki bağ | Görünür | Zarf açılınca görünür | Zincirde bulunmaz |
| Seçmenin cüzdanı | Gerekli | Gerekli | Gerekli değil |
| Oyun sayılması için gereken işlem | Pusula başına bir | Pusula başına iki | Tutanak başına en az onay eşiği kadar |
| Başlıca güven noktası | Seçmen listesini yükleyen yetkili | Seçmen listesini yükleyen yetkili | Kurulu belirleyen yönetici ve kurul üyeleri |

## 3.7 Güvenlik Değerlendirmesinin Yöntemi

OylamaPlatformu 0.3.1 için rol temelli bir tehdit listesi hazırlanmıştır. Hazır bir tehdit modelleme çerçevesi uygulanmamıştır. Yöneticinin, bölge görevlisinin, seçmenin ve hiçbir rolü olmayan bir kişinin kötü niyetli olabileceği, Ethereum ağının ise protokol kurallarına uyduğu varsayılmıştır. Her rolün deneyebileceği hileler belirlenmiş, kapalı zarfa özgü tehditler ayrıca listelenmiştir.

Her tehdit üç sonuçtan biriyle sınıflandırılmıştır. Sözleşme ilgili işlemi reddediyorsa ya da tasarım saldırıya olanak vermiyorsa tehdit *engellenir* sayılmıştır. Sözleşme engelleyemiyor ancak zincirdeki kayıtlar durumu görünür kılıyorsa tehdit *tespit edilir* olarak değerlendirilmiştir. Çalışmanın dışında bırakılan tehditler *kapsam dışı* olarak belirtilmiştir. Engellendiği belirtilen tehditler için bunu sınayan test ya da ilgili tasarım özelliği gösterilmiştir. Listede gösterilen testler sonradan tek tek okunmuş ve bu tehditler dayanağına göre üçe ayrılmıştır: saldırıyı doğrudan deneyen testi bulunanlar, testi saldırının yalnızca bir bölümünü deneyenler ve yalnızca kod incelemesine dayananlar.

Akıllı sözleşmelere özgü bilinen açıklar da dikkate alınmıştır. Luu vd. (2016, bölüm 3) işlem sırasına ve blok zamanına bağımlılığı, işlenmeyen hataları ve yeniden girişi incelemektedir. Chen vd. (2021, bölüm III) erişim denetimi hataları, tamsayı taşması ve sınırsız işlemlerle hizmet engelleme gibi açıkları sınıflandırmaktadır. Platformun sözleşmelerinde Ether kabul eden ya da gönderen bir işlev yoktur ve başka bir sözleşme çağrılmaz. Yeniden giriş saldırısının dayandığı dış çağrı bu nedenle bulunmaz. Sözleşmelerdeki döngüler, sabit üst sınırlarla ya da işlemi gönderenin belirlediği liste uzunluğuyla sınırlıdır.

Bu değerlendirmenin iki sınırı vardır. SandikPlatformu için ayrı bir tehdit modeli hazırlanmamış, yalnızca belirlenen iki sınırlılık ayrı testlerle incelenmiştir (3.8.1). İşlem sırasına bağımlılık da OylamaPlatformu’nun tehdit listesinde ayrı bir başlık olarak yer almamaktadır.

## 3.8 Test ve Ölçüm Yöntemi

Platform sözleşme testleri, arayüz testleri ve gas ölçümleriyle değerlendirilmiştir.

### 3.8.1 Sözleşme Testleri ve Kapsama

Sözleşme testleri Mocha ve Chai ile yazılmış, Hardhat’in yerel ağında çalıştırılmıştır. Testler, sözleşmeyi yeni bir örnek olarak yükleyen hazırlık işlevleriyle başlar. Böylece bir testin kaydı diğerini etkilemez. Blok zamanı ileri alınarak aynı işlemler oylama öncesinde, sırasında ve sonrasında denenmiştir.

Testler iki soruya yanıt arar. Birincisi, izin verilen bir işlemin doğru kaydı ve olay kaydını oluşturup oluşturmadığıdır. İkincisi, bir kuralı ihlal eden işlemin beklenen hatayla reddedilip reddedilmediğidir. Bu amaçla yazılan dört test dosyası OylamaPlatformu’nun temel kurallarını, seçmen kaydına yönelik saldırıları, sınır değerlerini ve SandikPlatformu’nu kapsar. Seçmen kaydı testlerinden biri, 3.1 başlığında açıklanan Merkle kökü sorununun yeni sürümde oy hakkı vermediğini sınar.

Beşinci test dosyası, SandikPlatformu’nda belirlenen iki sınırlılığı belgelemek için yazılmıştır. Birincisi, bir pusulada aynı seçeneğin iki kez yazılabilmesidir. İkincisi, kesinleşen sonucun onay eşiğine göre işlem sırasına bağlı olabilmesidir. İşlemler, arayüz kullanılmadan doğrudan sözleşmenin adresine gönderilmiştir. Böylece arayüzdeki form denetimleri devreye girmemiştir. İkinci durumda, dört üyeli ve eşiği iki olan bir kurulun dört girişi aynı başlangıç durumundan 24 farklı sırayla gönderilmiştir. Ayrıca izin verilen 15 kurul büyüklüğü ve eşik ikilisi, her üyenin bir giriş yaptığı durumda denenmiştir. Bu testler istenen bir kuralı değil, sözleşmenin mevcut davranışını doğrular. Geçmeleri davranışın uygun olduğu anlamına gelmez.

Bir üyenin girişini düzeltebilmesi ayrıca sınanmış, ancak düzeltmenin işlem sırasıyla birlikte etkisi bu testlerde denenmemiştir. Bu nedenle aynı 15 ikili, test takımından ayrı bir araştırma betiğiyle üç durumda incelenmiştir: her üyenin bir giriş yapması, bir üyenin ayrıca girişini düzeltmesi ve iki üyenin girişlerini ters yönde düzeltmesi. Her durumda olası sıralamaların tamamı yerel ağdaki sözleşmede çalıştırılmıştır. Bir üyenin kendi işlemlerinin sırası korunmuş, aynı sonucu giren üyelerin yer değiştirmesi ayrı bir sıralama sayılmamıştır.

Kapsama, Hardhat’in yerleşik aracıyla satır ve ifade düzeyinde ölçülmüştür. Dal kapsaması ölçülmemiştir. Kapsama, var olan kodun hangi bölümlerinin çalıştırıldığını gösterir, kodda bulunmayan bir kuralı gösteremez. Inozemtseva ve Holmes (2014, bölüm 8), yüksek kapsamanın test takımının hataları bulmakta etkili olduğu anlamına gelmediğini belirtmektedir. Barboni vd. (2021, bölüm IV) de inceledikleri iki uygulamada, kapsaması iyi olan test takımlarının yüksek mutasyon puanına ulaşamadığını göstermiştir. Bu nedenle kapsama, testlerin yeterliliğinin kanıtı olarak kullanılmamıştır. Kapsama raporunda yer alan KlasikListe sözleşmesi önceki bir maliyet karşılaştırması için yazılmıştır ve platformun parçası değildir.

### 3.8.2 Arayüz Testleri ve Kod Denetimi

Arayüzün yardımcı işlevleri Vitest ile sınanmıştır. Testler zarf ve tutanak özetinin hesaplanmasını, işlem onayının beklenmesini, OylamaPlatformu seçim formunun denetimlerini, tarih biçimlerini ve hata iletilerini kapsar. Sandıklı seçim formunun denetimleri bu testlerin dışındadır. Zarf ve tutanak özeti hem arayüz hem sözleşme testlerinde, aynı formülle ayrıca hesaplanan değerle karşılaştırılmıştır. Böylece iki tarafın aynı kodlamayı kullandığı denetlenmiştir. Testlerden biri sözleşmelerin derleme çıktısını okur, sözleşmeler derlenmemişse atlanır. Arayüz testleri bu nedenle derlemeden sonra çalıştırılmıştır. Kod, ESLint ile kurallara göre taranmıştır. Sayfaların görünümü ve MetaMask onay akışı otomatik testlerin kapsamında değildir.

### 3.8.3 İşlem Maliyetinin Ölçülmesi

Maliyet ölçüsü olarak ücret değil gas kullanılmıştır. Ücret, gas fiyatına bağlı olarak ağa ve zamana göre değişir. Harcanan gas ise aynı sözleşme kodu, başlangıç durumu, işlem verisi ve ağ kuralları için değişmez ve bilgisayarın hızından etkilenmez. Her işlemin harcadığı gas, işlem makbuzundaki *gasUsed* değerinden okunmuştur.

Ölçüm betiği iki bölgeli ve dört pusulalı bir seçim kurar. Pusulalar 2, 5, 5 ve 50 seçeneklidir. Bölgelerden birine 10 test hesabı ile 990 türetilmiş adresten oluşan 1.000 adreslik bir liste yüklenir. Liste 1, 10, 100, 389 ve 500 adreslik beş parçada kaydedilir. Böylece parça büyüklüğünün etkisi de görülür. Ardından bir pusuladaki ilk oy, aynı seçeneğe verilen sonraki oy ve daha önce oy almamış bir seçeneğe verilen oy ayrı ayrı ölçülür. İlk kez yazılan depolama alanları daha çok gas harcadığından bu durumlar ayrılmıştır. Son olarak aynı büyüklükte bir listeyle kapalı zarflı bir seçim kurulur, üç zarf atılır ve açılır.

SandikPlatformu için ayrı bir betik kullanılmıştır. Betik üç üyeli ve onay eşiği iki olan kurullarda 2, 5 ve 50 seçenekli pusulaların tutanaklarını, beş üyeli ve eşiği üç olan bir kurulun tutanağını ve bir uyuşmazlığın çözülmesini ölçer. Sıfır yazmak daha az gas harcadığından oy sayıları sıfırdan farklı seçilmiştir. OylamaPlatformu’nun Merkle kökü kullanan 0.2.0 sürümü de aynı araçlarla yeniden ölçülmüştür. Ayrıca 10, 100 ve 1.000 seçmenlik, üç pusulalı aynı seçim iki sürümde de kurulmuş, liste yükleme ile oyların gas’ı toplanmıştır.

Yöntemler karşılaştırılırken tekil ölçümler toplanmamış, seçimler baştan sona yürütülmüştür. Üç yöntemle 100, 500 ve 1.000 seçmenli seçimler kurulmuş, seçimin oluşturulmasından sonucun kesinleşmesine kadar gönderilen her işlemin gas’ı kaydedilmiştir. Seçimlerde beş seçenekli bir pusula vardır, kayıtlı seçmenlerin tamamı oy kullanır ve oylar eşit dağılır. Açık oyda ve kapalı zarfta tek bölge, sandık tutanağında tek, iki ve beş sandık kullanılmıştır. Kurul üç üyeli, onay eşiği ikidir. Geçersiz oy ve uyuşmazlık yoktur. Sözleşmenin yüklenmesi birden çok seçim için bir kez yapıldığından ayrı kaydedilmiştir.

### 3.8.4 Ölçeklenebilirliğin Ölçülmesi

Ölçeklenebilirlik ölçümünde seçmen listesinin büyüklüğü değiştirilmiştir. 10, 100, 500 ve 1.000 adreslik listelerin önce tek işlemle, sonra listeden küçük olduğu durumlarda 500 ve 250 adreslik parçalarla yüklenmesi denenmiştir. Her liste büyüklüğü için bir pusuladaki ilk ve ikinci oyun harcadığı gas da ölçülmüştür. Amaç, oy verme maliyetinin liste büyüklüğüne bağlı olup olmadığını görmektir.

Bir işleme sığabilecek adres sayısı iki adımda belirlenmiştir. Önce listeye eklenen her adresin ek maliyeti Eşitlik 3 ile hesaplanmıştır.

$$m = \frac{G_{500} - G_{250}}{250} \tag{3}$$

Eşitlikte *m* adres başına ek gas miktarını, *G*₅₀₀ ve *G*₂₅₀ sırasıyla 500 ve 250 adreslik parçaların harcadığı gas miktarını gösterir. Parça başına sabit maliyet *c* = *G*₅₀₀ − 500*m* olarak bulunur. Bir işleme sığabilecek en çok adres sayısı Eşitlik 4 ile hesaplanır.

$$N = \left\lfloor \frac{L - c}{m} \right\rfloor \tag{4}$$

Eşitlikte *N* adres sayısını, *L* işlem başına gas sınırı olan 16.777.216’yı gösterir. Hesap, maliyetin adres sayısıyla doğrusal arttığı varsayımına dayanır. Sonuç iki denemeyle sınanmıştır: *N* − 5 adreslik bir parça ve *N* + 100 adreslik bir işlem gönderilmiştir. Bu denemeler yalnızca sınırın hangi aralıkta olduğunu gösterir.

### 3.8.5 Tekrarlanabilirlik ve Yapılmayan Ölçümler

Testler ve ölçümler, 22.12.2026 tarihinde kaynak kodun 7f96374 kimlikli sürümünün temiz bir kopyasında çalıştırılmıştır. SandikPlatformu ölçümünde aynı sözleşme kodu, 0.2.0 ölçümünde 370ea37 kimlikli sürüm kullanılmıştır. Ölçümlerde Hardhat 3.22.0’ın varsayılan ağ kuralları (Osaka) geçerlidir. Sözleşmeler iki sürümde de Solidity 0.8.28 ile, aynı iyileştirme ayarıyla ve Cancun hedefi için derlenmiştir. Komutlar, ham çıktılar ve yazılım sürümleri kaynak kodla birlikte saklanmıştır. Bunların kapsamı Tablo 3.4’te verilmiştir.

Tablo 3.4: Değerlendirme çalışmalarının kapsamı

<!-- genislik: 5.7 4.6 5.2 -->
| Değerlendirme | Araç | Durum |
|---|---|---|
| Sözleşme testleri | Hardhat, Mocha, Chai | İki sözleşme için yapıldı |
| Satır ve ifade kapsaması | Hardhat | İki sözleşme için ölçüldü |
| Arayüz testleri | Vitest | Yardımcı işlevler sınandı |
| Kod denetimi | ESLint | Arayüz için yapıldı |
| İşlem maliyeti | Ölçüm betikleri | İki sözleşme için ölçüldü |
| Seçimin toplam gas’ı | Ölçüm betiği | Üç yöntem için ölçüldü |
| Ölçeklenebilirlik | Ölçüm betiği | Yalnızca OylamaPlatformu için ölçüldü |
| Tehdit modeli | Rol temelli inceleme | Yalnızca OylamaPlatformu için hazırlandı |
| Statik çözümleme, mutasyon testi, bulanık test ve biçimsel doğrulama | – | Yapılmadı |
| Gerçek ağ, gecikme ve eşzamanlı kullanıcı yükü | – | Ölçülmedi |
| Kullanılabilirlik çalışması | – | Yapılmadı |

## 3.9 Sistem Tasarımındaki Sınırlamalar

Sözleşmeler, tek bir işlemin ya da okumanın çok büyümesini önlemek için Tablo 3.5’teki sınırları uygular. Solidity belgeleri, yineleme sayısı sınırlanmayan döngülerin blok gas sınırını aşarak sözleşmeyi kullanılamaz duruma getirebileceği konusunda uyarmaktadır (Solidity Authors, 2024c).

Sözleşmeler güncellenemez biçimde tasarlanmıştır. Bu seçim, kuralların yüklemeden sonra değiştirilmesini önler. Buna karşılık bir hata bulunursa düzeltilmiş sözleşmenin yeni bir adrese yüklenmesi gerekir ve önceki seçimler eski sözleşmede kalır.

Tablo 3.5: Sözleşmelerde tanımlı sınırlar

<!-- genislik: 6.5 4.5 4.5 -->
| Sınır | OylamaPlatformu | SandikPlatformu |
|---|---|---|
| Pusuladaki seçenek sayısı | 2–50 | 2–50 |
| Seçim başına bölge ya da sandık | En çok 100 bölge | En çok 100 sandık |
| Seçim başına pusula | En çok 100 | En çok 100 |
| Ad, başlık ve seçenek uzunluğu | En çok 200 bayt | En çok 200 bayt |
| Sandık kurulundaki adres sayısı | – | Onay eşiği kadar ile 5 arası |
| Onay eşiği | – | 1–5 |
| Zarf açma ya da sayım süresi | 1 saat–30 gün | 1 saat–30 gün |

SandikPlatformu’nda kurul, sandık eklenirken belirlenir ve sonradan değiştirilemez. Sandıkları, pusulaları ve saatleri düzenleyen bir işlev de yoktur. Oylama başlamadan fark edilen bir hata, seçim iptal edilip yeniden kurularak giderilir. Kurulda başkan ve yedek üye rolleri bulunmaz. Bu yapı, yurt içindeki sandık kurulları için öngörülen bir başkan, altı asıl ve altı yedek üyeden farklıdır (298 sayılı Kanun, 1961, m. 21).

Onay eşiğinin kurulun yarısından fazla olması sözleşmede ve arayüzde zorunlu tutulmamıştır. Eşiğin seçimi yöneticiye bırakılmıştır. Eşik kurulun yarısı ya da daha azı olarak seçilirse iki farklı tutanak da eşiğe ulaşabilecek sayıda üye bulabilir. Eşiğe ilk ulaşan tutanak kesinleştiği için sonuç, girişlerin hangi sırayla işlendiğine bağlı olabilir. Bu davranış, dört üyeli ve eşiği iki olan bir kurulda testle gösterilmiştir. Kesinleşmeden sonra diğer üyeler farklı bir tutanak giremez, yalnızca önceki girişlerden doğan uyuşmazlık kaydı kalır. İşlem sırasına bağımlılık, akıllı sözleşmelerde bilinen bir sorun türüdür (Luu vd., 2016, bölüm 3.1). Eşik kurulun yarısından fazla olduğunda iki farklı tutanak aynı anda eşiğe ulaşamaz. Ancak bu, işlem sırasının etkisini her durumda ortadan kaldırmaz. Üyeler tutanak kesinleşmeden önce girişlerini düzeltebildiği için, düzeltmenin eşiğe ulaşılmadan önce işlenip işlenmemesi sonucu değiştirebilir. Bu durum, arayüzdeki formun varsayılan eşiği olan iki onayla çalışan üç üyeli bir kurulla yapılan denemelerde de görülmüştür. Eşik yükseldikçe üyelerin anlaşamaması hâlinde tutanağın hiç kesinleşmemesi olasılığı da artar.

SandikPlatformu, bir pusulada aynı seçeneğin iki kez yazılmasını denetlemez. OylamaPlatformu bu durumu sözleşmede reddeder. Sandıklı seçimlerde ise denetim yalnızca arayüzdeki formdadır ve arayüz dışından gönderilen bir işlemi kapsamaz. Böyle bir işlemin kabul edildiği testle doğrulanmıştır. Aynı adlı iki seçeneğin oyları ayrı ayrı toplandığından, sonuç yanlış yorumlanabilir ya da kurul üyeleri aynı sayımı farklı satırlara yazabilir.

Yöneticinin seçmen listesini ya da kurulu belirlemesi, sistemde merkezî bir güven noktası bırakır. Benabdallah vd. (2022, s. 70756) de blokzincirin, özellikle seçmen listesinin hazırlanması bakımından merkezî bir otoriteye duyulan gereksinimi ortadan kaldırmadığını belirtmektedir. Platform, adreslerin gerçek kişilere ait olup olmadığını denetleyemez. Kurula aynı kişinin birden çok adresi yazılırsa sözleşme bunu bilemez ve bu kişi onay eşiğini tek başına doldurabilir.

Zincirdeki kayıtların herkese açık ve kalıcı olması denetimi kolaylaştırır, ancak iki sakınca doğurur. Birincisi, seçmen oyunu makbuzuyla ya da açma koduyla başkasına kanıtlayabilir. Platform bu nedenle baskıya ve oy satın almaya karşı koruma sağlamaz. İkincisi, kişisel verilere ilişkin silme ve düzeltme istekleri zincirdeki kalıcı kayıtla çelişebilir (Diri ve Yalçınkaya, 2022, s. 49, 51).

## 3.10 Uygulama Sürecinde Karşılaşılan Kısıtlamalar

Seçmen adreslerinin sözleşmede saklanması, oy hakkını doğrulanabilir bir kayda bağlamış, ancak liste yükleme maliyetini artırmıştır. İşlem başına gas sınırı nedeniyle büyük bir liste tek işlemle yüklenemez, parçalara bölünür. Bütün listeler tamamlanmadan oy verilemediği için yarım kalan bir yükleme, eksik listeyle oylama yapılmasına yol açmaz.

Cüzdanın yerel ağla kullanılması iki uyumsuzluk doğurmuştur. Birincisi, yerel ağ yeniden başlatıldığında hesapların işlem sayaçları sıfırlanır. MetaMask önceki sayacı hatırladığı için yeni işlemler reddedilebilmiştir. Bu uyumsuzluk, test hesaplarının sayaçlarını yükselten bir betikle giderilmiştir. İkincisi, MetaMask’in siteye verdiği izin ağa göre değişebildiğinden, gösterim ağı için izin verilmemişse işlemler reddedilebilmiştir. Arayüz bu durumda izni yeniden ister ve işlemi bir kez daha dener.

Geliştirme ve denemeler tek düğümlü yerel ağda yapılmıştır. Bu nedenle gerçek ağdaki gecikme, uzlaşma ve ücret koşulları incelenememiştir. Bunun sonuçlara etkisi beşinci bölümde tartışılmıştır.
