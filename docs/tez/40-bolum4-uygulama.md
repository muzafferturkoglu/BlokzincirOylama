# 4. UYGULAMA VE GERÇEKLEŞTİRİM

Bu bölümde platformun kodunun nasıl düzenlendiği ve üçüncü bölümde açıklanan yöntemlerin nasıl gerçekleştirildiği anlatılmaktadır. Önce geliştirme süreci ve proje yapısı, ardından iki akıllı sözleşme, web arayüzü ve gösterim ortamı ele alınmıştır. Son başlıkta geliştirme sırasında karşılaşılan sorunlar ve çözümleri verilmiştir.

## 4.1 Geliştirme Süreci

Sözleşmeler Şekil 4.1’de gösterilen sürümlerle geliştirilmiştir. OylamaPlatformu’nun 0.1.0 sürümü seçim, bölge, pusula, seçmen listesi ve açık oy kurallarını içerir. Bu sürümde oy hakkı Merkle kanıtıyla denetlenmiştir. 0.2.0 sürümünde isteğe bağlı kapalı zarf eklenmiştir. 0.3.0 sürümünde Merkle kanıtı kaldırılmış, oy hakkı sözleşmede saklanan seçmen kaydından okunmaya başlanmıştır. 0.3.1 sürümünde metin uzunluğuna, bölge ve pusula sayısına ve bitiş tarihine sınır getirilmiştir. Pusuladaki seçenek tekrarı denetimi de A–Z harflerinde büyük ve küçük harf farkını gözetmeyecek biçimde değiştirilmiştir.

![Şekil 4.1: Sözleşme sürümleri ve her sürümde eklenen kurallar](sekiller/sekil-4-1.png)

Her sürümde testler de genişletilmiştir. Sözleşme testlerinin sayısı 0.1.0 sürümünde 78, 0.2.0 sürümünde 95, 0.3.0 sürümünde 111 ve 0.3.1 sürümünde 122’dir. SandikPlatformu’nun testleriyle bu sayı 155’e, belirlenen iki sınırlılığı belgeleyen testlerle 167’ye çıkmıştır.

Arayüz tamamlandıktan sonra proje gözden geçirilmiş, bulunan sorunlar önem sırasına göre giderilmiştir. OylamaPlatformu’nun 0.3.0 ve 0.3.1 sürümleri bu çalışmanın sonucudur. Başlıca sorunlar 4.7 başlığında açıklanmıştır.

## 4.2 Proje Yapısı

Proje, sözleşmeleri içeren *blockchain* ve web arayüzünü içeren *frontend* klasörlerinden oluşur. İki klasör, bağımlılıkları ayrı tanımlanan Node.js projeleridir. Kod klasörlerinin içeriği Tablo 4.1’de verilmiştir.

Tablo 4.1: Kod klasörleri ve içerikleri

<!-- genislik: 5.2 10.3 -->
| Klasör | İçerik |
|---|---|
| blockchain/contracts | OylamaPlatformu (889 satır), SandikPlatformu (544 satır) ve yalnızca maliyet karşılaştırması için yazılan KlasikListe |
| blockchain/test | Beş sözleşme testi dosyası |
| blockchain/scripts | Gas ve ölçek ölçümleri, gösterim ortamının kurulması ve yönetilmesi |
| frontend/src/sayfalar | 15 sayfa |
| frontend/src/bilesenler | Sayfaların kullandığı 33 bileşen dosyası |
| frontend/src/veri | Zincirden okuma, işlem gönderme, cüzdan, kapalı zarf ve sandık işlevleri |
| frontend/src/yardimcilar | Form denetimleri, hata iletileri, biçimlendirme ve seçmen listesinin okunması |

İki klasör arasındaki bağ, sözleşme adresini ve arayüz tanımını (ABI) içeren iki JSON dosyasıdır. Bu dosyaları kurulum betikleri üretir. Sözleşme değişip yeniden yüklendiğinde yeni tanım dosyaya kendiliğinden yazılır.

Projede veri tabanı yoktur. Kalıcı veriler sözleşmelerin depolama alanında tutulur. Bu verilerin yapısı Şekil 3.3’te gösterilmiştir.

## 4.3 OylamaPlatformu Sözleşmesi

Bu sözleşme açık oy ve kapalı zarf yöntemlerini uygular. Aşağıda önce yapısı, ardından bir seçimin kurulmasından oyların sayılmasına kadar olan işlevleri açıklanmıştır.

### 4.3.1 İşlevler ve Veri Yapıları

Sözleşmenin 13 yazma işlevi vardır. İşlevlerin görevleri, kimin çağırabildiği ve hangi aşamada çalıştığı Tablo 4.2’de verilmiştir. Bunların dışında kalan herkese açık işlevler yalnızca okuma ve hesaplama yapar.

Tablo 4.2: OylamaPlatformu’nun yazma işlevleri

<!-- genislik: 5.1 4.6 3.2 2.6 -->
| İşlev | Görev | Çağırabilen | Aşama |
|---|---|---|---|
| secimOlustur<br>gizliSecimOlustur | Açık oylu ya da kapalı zarflı seçim kurma | Herkes | – |
| secimSaatleriniGuncelle<br>secimiIptalEt | Saatleri değiştirme, seçimi iptal etme | Yönetici | Hazırlık |
| bolgeEkle<br>bolgeGorevlisiAta | Bölge ekleme, görevli atama | Yönetici | Hazırlık |
| pusulaEkle<br>pusulayiGuncelle | Pusula ekleme ve değiştirme | Yönetici | Hazırlık |
| secmenListesiBaslat<br>secmenleriYayinla | Listeyi başlatma, adresleri kaydetme | Yönetici ya da bölge görevlisi | Hazırlık |
| oyVer<br>zarfAt | Oy verme, zarf atma | Kayıtlı seçmen | Oylama |
| zarfAc | Zarfı açma ve oyu sayma | Açma kodunu bilen herkes | Zarf açma |

Seçimler, bölgeler ve pusulalar 1’den başlayan numaralarla *mapping* yapılarında saklanır. Seçmen kaydı, bölge numarası ile liste sürümünden oluşur. İki alan da 128 bittir ve derleyici bunları 32 baytlık tek bir depolama alanına yerleştirir. Böylece her seçmen için tek bir depolama alanı yazılır.

Pusula eklenirken ve değiştirilirken seçeneklerin boş ya da çok uzun olmadığı ve tekrarlanmadığı denetlenir. Tekrar denetiminde her seçeneğin A–Z harfleri küçültülür, özeti alınır ve önceki seçeneklerin özetleriyle karşılaştırılır. Türkçe harflerdeki büyük ve küçük harf farkı sözleşmede gözetilmez, bu karşılaştırmayı arayüz yapar.

### 4.3.2 Aşamalar ve Kilit Kuralı

Seçimin bulunduğu aşama ayrı bir alan olarak saklanmaz. Her işlemde blok zamanı, seçimin başlangıç ve bitiş zamanlarıyla karşılaştırılarak belirlenir (Şekil 4.2). Bu nedenle bir aşamadan diğerine geçmek için işlem gönderilmesi gerekmez. Başlangıç anı oylamaya dahildir, bitiş anı dahil değildir.

![Şekil 4.2: Seçimlerin aşamaları ve her aşamada kabul edilen yazma işlemleri](sekiller/sekil-4-2.png)

Seçimi düzenleyen işlevler *_duzenlenebilirSecim* iç işlevini çağırır. Bu işlev seçimin var olduğunu, işlemi yöneticinin gönderdiğini, seçimin iptal edilmediğini ve başlangıç zamanının gelmediğini denetler. Kural tek yerde bulunduğu için bütün düzenleme işlevleri aynı denetimi kullanır. Seçmen listesi işlevleri aynı görevi gören *_listesiDuzenlenebilirBolge* işlevinden yararlanır. Bu işlev yöneticinin yanında bölge görevlisini de kabul eder.

### 4.3.3 Seçmen Kaydı

Liste yüklemesi *secmenListesiBaslat* ile başlar. Bu işlev bölgenin liste sürümünü bir artırır, bildirilen seçmen sayısını yazar ve kaydedilen adres sayısını sıfırlar. *secmenleriYayinla* gelen her adres için üç denetim yapar. Adres sıfır adresi olamaz, aynı bölgeye daha önce yazılmış olamaz ve seçimin başka bir bölgesinde kayıtlı olamaz. Denetimleri geçen adres, bölge ve sürüm numarasıyla kaydedilir. İşlemin sonunda aynı adresler olay kaydı olarak yayımlanır. Bir adres denetimi geçemezse parçanın tamamı geri çevrilir.

Liste yeniden başlatıldığında eski kayıtlar tek tek silinmez. *_gecerliBolge* işlevi, kayıttaki sürümü bölgenin güncel liste sürümüyle karşılaştırır ve eşleşmeyen kaydı geçersiz sayar. Böylece yeniden başlatma işlemi eski listenin büyüklüğünden etkilenmez.

Oy verilebilmesi için seçimin bütün listeleri tamamlanmış olmalıdır. Sözleşme bunu denetlemek için bölgeleri tek tek dolaşmaz. Listesi tamamlanan bölgelerin sayısını bir sayaçta tutar ve oy verilirken bu sayıyı seçimdeki bölge sayısıyla karşılaştırır.

### 4.3.4 Oy Verme ve Sayım

*oyVer* işlevi Şekil 4.3’te verilmiştir. İşlev önce Şekil 3.4’teki denetimleri yapan *_oyHakkiniKontrolEt* iç işlevini çağırır ve seçmenin bölgesini buradan alır. Ardından seçimin açık oylu olduğunu ve seçenek numarasının geçerli olduğunu denetler. Adres oy kullanmış olarak işaretlendikten sonra dört sayaç artırılır. Bunlar seçeneğin toplam oyu, seçeneğin bölgedeki oyu, pusulanın toplam oyu ve pusulanın bölgedeki toplam oyudur. Son olarak *OyVerildi* olayı yayımlanır.

![Şekil 4.3: OylamaPlatformu sözleşmesinin oyVer işlevi](sekiller/sekil-4-3.png)

Bölge sayaçları, aynı pusulanın sonucunun bölgelere göre gösterilmesini sağlar. Toplamlar her oyda güncellendiği için sonucu okuyan işlevlerin tek tek oyları dolaşması gerekmez.

### 4.3.5 Zarf Atma ve Açma

*zarfAt*, *oyVer* ile aynı oy hakkı denetimini kullanır, ancak seçenek sayaçlarını değiştirmez. Zarfı, zarfın atıldığı bölgeyi ve zarf sayılarını kaydeder. Bölgenin saklanmasının nedeni, zarf açıldığında oyun doğru bölgeye yazılmasıdır.

*zarfAc* önce seçimin kapalı zarflı olduğunu, açma süresinde bulunulduğunu, zarfın var olduğunu ve daha önce açılmadığını denetler. Ardından gönderilen seçenek ve gizli şifreyle zarfı Eşitlik 1’e göre yeniden hesaplar. Sonuç kayıtlı zarfla aynıysa açık oydaki dört sayacı artırır ve aynı *OyVerildi* olayını yayımlar. İki yöntem aynı olayı ürettiğinden arayüz, sonuç gösterme ve oy doğrulama kodunu ortak kullanır.

Zarf açma süresi, seçimin bitiş zamanına eklenerek hesaplanır. Bitiş zamanı çok büyük bir sayı olarak girilirse bu toplama *uint64* türünün sınırını aşar, işlem geri çevrilir ve zarflar hiç açılamaz. 0.3.1 sürümünde seçim kurulurken bitiş zamanı denetlenerek bu durum önlenmiştir.

## 4.4 SandikPlatformu Sözleşmesi

Bu sözleşme sandık tutanağı yöntemini uygular ve OylamaPlatformu’ndan bağımsız çalışır.

### 4.4.1 İşlevler ve Veri Yapıları

SandikPlatformu’nun beş yazma işlevi vardır. *sandikliSecimOlustur*, *sandikEkle* ve *pusulaEkle* seçimi kurar, *secimiIptalEt* oylama başlamadan seçimi iptal eder, *tutanakGir* sayım sonucunu kaydeder. Seçimi düzenleyen işlevler, OylamaPlatformu’ndaki gibi yönetici ve başlangıç zamanı denetiminden geçer. İki sözleşmenin seçim ve pusula yapıları benzer olsa da ortak kodları yoktur.

Tutanaklar pusula ve sandık numarasıyla erişilen iç içe *mapping* yapılarında tutulur. Her üye için yalnızca girdiği tutanağın özeti saklanır. Oy sayıları, geçersiz oy sayısı ve belge özeti ise her farklı özet için bir kez yazılır. Aynı sonucu giren ikinci üyenin işlemi bu sayıları yeniden saklamaz, özetin onay sayısını artırır.

### 4.4.2 Tutanak Girişi ve Kesinleşme

*tutanakGir* işlevi dört adımda çalışır:

1. *_tutanakGirilebilirMi* pusulanın sandıkta geçerli olduğunu, işlemi kurul üyesinin gönderdiğini, sayım süresinde bulunulduğunu, tutanağın kesinleşmediğini ve oy toplamının kayıtlı seçmen sayısını aşmadığını denetler.
2. *_uyeTutanaginiKaydet* üyenin önceki girişi varsa o özetin onay sayısını bir azaltır, ardından yeni özeti kaydeder ve onay sayısını artırır.
3. *_uyusmazligiBildir* kuruldan başka bir üyenin farklı bir özeti varsa uyuşmazlık olayını yayımlar.
4. Onay sayısı eşiğe ulaşmışsa *_kesinlestir* tutanağı kilitler ve sayıları pusulanın toplamlarına ekler.

Sonuç yalnızca kesinleşen tutanaklardan oluştuğu için sayım sürerken okunan toplamlar ara sonucu gösterir. *tutanakDurumu* işlevi bir sandıkta kaç üyenin giriş yaptığını, en çok kaç üyenin aynı sonuçta birleştiğini ve uyuşmazlık olup olmadığını tek okumada döndürür. Arayüzdeki sandık tablosunun durum bilgisi bu işlevden alınır.

Bu sözleşmenin seçenek tekrarı ve onay eşiğiyle ilgili iki sınırlılığı 3.9 başlığında açıklanmıştır.

## 4.5 Web Arayüzü

Web arayüzü iki sözleşmeyi de kullanır. Bu başlıkta arayüzün yapısı, zincirle iletişimi ve sayfaları anlatılmaktadır.

### 4.5.1 Katmanlar

Arayüz React ile yazılmış tek sayfalı bir uygulamadır. Kod sayfalar, bileşenler, veri katmanı ve yardımcılar olarak ayrılmıştır (Şekil 4.4). Sayfalar ekranı oluşturur ve kullanıcının işlemlerini yönetir. Bileşenler, sayfaları oluşturan parçalardır. Veri katmanı zincirden okuma ve işlem gönderme kodunu içerir. Yardımcılar form denetimi ve biçimlendirme gibi zincirle bağlantı kurmayan işlevlerdir. Sayfaların kodu ayrı dosyalara bölünmüştür ve gerektikçe yüklenir.

![Şekil 4.4: Web arayüzünün katmanları](sekiller/sekil-4-4.png)

### 4.5.2 Zincirden Okuma

Okuma işlevleri OylamaPlatformu için *kaynak.js*, SandikPlatformu için *sandik.js* dosyasındadır. Seçim ayarları, sayaçlar ve sonuçlar sözleşmelerin okuma işlevlerinden alınır. İşlem geçmişi, oyların zamana göre dağılımı ve seçmen listesi ise olay kayıtlarından oluşturulur.

Kaydedilmiş olaylar değişmediğinden OylamaPlatformu için okunan olay kayıtları bellekte tutulur. Sonraki okumalarda yalnızca yeni bloklar ve son üç blok sorgulanır, yinelenen kayıtlar ayıklanır. Son blok numarasının küçülmesi ağın yeniden başlatıldığını gösterir. Bu durumda kayıtlar baştan okunur. SandikPlatformu’nun tutanak girişleri için böyle bir bellek yoktur, bu kayıtlar her yenilemede baştan okunur.

Arayüz seçimin aşamasını bilgisayarın saatine göre değil, son okunan bloğun zamanını temel alarak hesaplar. Sözleşme de kararını blok zamanına göre verdiğinden ekrandaki aşama ile sözleşmenin uyguladığı kural birbirini tutar. Seçim sayfaları sekiz saniyede bir yenilenir. Düğüme ulaşılamazsa ekrandaki bilgi silinmez, güncel olmayabileceği belirtilir.

### 4.5.3 Cüzdan ve İşlem Gönderme

Yazma işlemleri cüzdana iletilmeden önce arayüz MetaMask’i gösterim ağına geçirir. Ağ cüzdanda tanımlı değilse önce eklenir. İşlem gönderildikten sonra bloğa eklenmesi beklenir ve sonuç makbuzdan okunur.

OylamaPlatformu işlemlerinde bekleme en çok 60 saniyedir. Süre dolduğunda arayüz işlemi başarısız saymaz, zincirdeki durumunu sorgular. İşlem hâlâ bekliyorsa bunu bildirir ve aynı işlemin yeniden gönderilmemesini ister. Oy verme sayfasında kullanıcı durumu yeniden sorgulayabilir. SandikPlatformu işlemlerinde süre sınırı yoktur. Bu işlemlerde arayüz ayrıca, cüzdanın bağlı olduğu ağdaki sözleşme kodunu kendi okuduğu düğümdekiyle karşılaştırır. Kodlar farklıysa işlem gönderilmez.

Kapalı zarfta açma kodu, işlem cüzdana iletilmeden önce tarayıcıya kaydedilir. Böylece işlem gönderildikten sonra sayfa kapansa bile kod aynı tarayıcıda bulunur.

### 4.5.4 Sayfalar

Arayüzün sayfaları Tablo 4.3’te verilmiştir. Bu başlıktaki ekran görüntüleri gösterim ortamının örnek verileriyle alınmıştır. Görüntüler alınırken MetaMask yerine, işlemi yerel ağın test hesabıyla gönderen geçici bir sağlayıcı kullanılmıştır. Bu başlıkta yer almayan başlıca ekranlar EK 3’te sunulmuştur.

Oy verirken seçmen seçeneğini işaretler ve ayrı bir onay adımına geçer (Şekil 4.5). Açık oyda bu adımda seçimin cüzdan adresiyle birlikte herkese açık yazılacağı belirtilir. İşlem tamamlanınca sayfa, işlem kodunu ve karekodu içeren oy makbuzunu gösterir.

Kapalı zarfta makbuz, zarfı açmak için gereken açma kodunu içerir (Şekil 4.6). Oylama bitince aynı sayfa zarf açma ekranına dönüşür. Tarayıcıda kayıtlı kod varsa zarf tek adımda açılır, yoksa seçmen kodu yapıştırır ya da makbuzdaki karekodu okutarak sayfayı açar.

Tablo 4.3: Web arayüzünün sayfaları

<!-- genislik: 4.6 10.9 -->
| Sayfa | Görev |
|---|---|
| Ana sayfa | Seçimlerin listelenmesi ve aranması |
| Seçim oluştur | OylamaPlatformu’nda seçimin, bölgelerin, pusulaların ve seçmen listelerinin kurulması |
| Seçim ayrıntısı | Seçimin zamanı, katılımı, bölgeleri ve pusulaları |
| Oy ver | Açık oy verme, zarf atma ve oylama bitince zarf açma |
| Sonuçlar | Oylama sürerken katılım, bitince oy dağılımı ve CSV olarak indirme |
| Şeffaflık paneli | İşlem geçmişi, seçmen listesinin denetlenmesi ve oyların zamana göre dağılımı |
| Görevli paneli | Seçmen listesinin yüklenmesi, yöneticinin seçimi düzenlemesi |
| Oyumu doğrula | İşlem koduyla oyun zincirdeki kaydının bulunması |
| Cüzdanım | Bağlı cüzdanın oyları, bekleyen pusulaları ve kurul görevleri |
| Sandık sayfaları | Sandıklı seçimlerin listelenmesi, kurulması, izlenmesi ve tutanak girilmesi |
| Nasıl çalışır | Platformun tanıtımı |

Şeffaflık paneli cüzdan gerektirmez. Arayüz seçmen listesini olay kayıtlarından kurar, her adresin sözleşmede aynı bölgeye kayıtlı olduğunu sorgular ve aynı adresin iki bölgede bulunup bulunmadığını tarar (Şekil 4.7). Sözleşme çift kaydı zaten reddeder. Bu tarama, kuralın uygulandığını kayıtlardan görmeyi sağlar.

Sandıklı seçimin sayfasında her pusula için sandıkların durumu ve kesinleşen tutanaklardan oluşan sonuç gösterilir (Şekil 4.8). Örnekte üç sandıktan ikisinin tutanağı kesinleşmiştir. Üçüncü sandıkta iki üye farklı sayı girdiği için uyuşmazlık vardır ve bu sandık ara sonuca katılmamıştır.

![Şekil 4.5: Açık oyda seçeneğin onaylanması](sekiller/sekil-4-5.png){10.5}

![Şekil 4.6: Kapalı zarf atıldıktan sonra verilen makbuz](sekiller/sekil-4-6.png){10}

![Şekil 4.7: Şeffaflık panelinde seçmen listesinin denetlenmesi](sekiller/sekil-4-7.png){12.5}

![Şekil 4.8: Sandıklı seçimde tutanakların durumu ve ara sonuç](sekiller/sekil-4-8.png){11.5}

Tutanak formu yalnızca bağlı cüzdanın kurul üyesi olduğu sandıklar için açılır. Form, girilen oyların toplamını kayıtlı seçmen sayısıyla karşılaştırır ve toplam aşılırsa işlemi göndermez. Kurulun önceki girişleri formun altında listelenir, birbirinden farklı sayılar renkle işaretlenir (Şekil 4.9).

![Şekil 4.9: Uyuşmazlık bulunan bir sandıkta tutanak girişi](sekiller/sekil-4-9.png){10.5}

### 4.5.5 Yarım Kalan Kurulum ve Hata İletileri

Bir seçimin kurulması birden çok işlem gerektirir. Tek bölgeli, tek pusulalı ve seçmen listesi formda girilen bir seçim için beş işlem gönderilir. Kullanıcı bir adımı cüzdanında reddederse önceki adımlar zincirde kalır. Arayüz bu nedenle OylamaPlatformu’ndaki kurulumun taslağını tarayıcıda saklar. Kurulum sürdürülürken zincirdeki durumu okur ve tamamlanan adımları atlar (Şekil 4.10). Böylece aynı seçim ikinci kez oluşturulmaz.

Her adımdan önce başlangıç zamanına kalan süre de denetlenir. Kalan her adım için en az bir dakika yoksa kurulum durdurulur, çünkü oylama başladığında sözleşme kalan adımları reddeder. Sandıklı seçim formunda da kurulum kaldığı yerden sürdürülebilir. Ancak bu formda taslak tarayıcıya kaydedilmez, sayfa kapatılırsa kurulum formdan tamamlanamaz.

![Şekil 4.10: Bir adımı cüzdanda reddedilen seçim kurulumu](sekiller/sekil-4-10.png){11}

Sözleşme bir işlemi reddettiğinde arayüz hatanın adını çözer ve Türkçe açıklamasını gösterir. İki sözleşmedeki bütün hata türlerinin bir açıklaması olduğu arayüz testleriyle denetlenir. Bir sayfada beklenmeyen bir hata oluşursa üst menü yerinde kalır ve kullanıcıya sayfayı yenileme seçeneği sunulur.

## 4.6 Gösterim Ortamı ve Betikler

*Demoyu-Baslat.cmd* dosyası gösterim ortamını tek adımda kurar. Önce Hardhat’in yerel ağını başlatır. Ardından iki sözleşmeyi yükleyen, örnek seçimleri kuran, oylamayı başlatan ve örnek oyları veren betikleri çalıştırır. Son olarak web arayüzünü başlatır ve tarayıcıda açar. Ağ kapatıldığında bütün kayıtlar silinir.

Yerel ağ, işlem geldiğinde hemen, ayrıca üç saniyede bir blok üretir. Boş blokların üretilmesinin nedeni zincir saatinin ilerlemesidir. Bu sayede arayüz, işlem gönderilmese de oylamanın başladığını ve bittiğini gösterebilir.

Yardımcı betikler zincir saatini oylamanın başlangıcına, bitişine ya da bir sonraki aşamaya ilerletir. Örnek zarfları açan ve aynı seçmeni iki bölgeye kaydetmeye çalışan betikler de vardır. Sandık örneklerini kuran betik ise saati ilerletmez, 15 saniye süren örnek oylamaların bitmesini bekler. Böylece ağdaki diğer seçimlerin aşaması değişmez.

*Zinciri-Goster.cmd* dosyası son oyları ve tutanakları web arayüzünü kullanmadan doğrudan düğümden okuyup ekrana yazar. Bu betik, kayıtların arayüzden bağımsız olarak da okunabildiğini gösterir.

## 4.7 Karşılaşılan Sorunlar ve Çözümleri

Geliştirme sırasında karşılaşılan başlıca sorunlar, nedenleri ve uygulanan çözümler Tablo 4.4’te verilmiştir.

Tablo 4.4: Karşılaşılan başlıca sorunlar ve çözümleri

<!-- genislik: 5.0 4.9 5.6 -->
| Sorun | Neden | Çözüm |
|---|---|---|
| Yayımlanan listede bulunmayan bir adrese oy hakkı verilebilmesi | Merkle kökünün adreslerden ayrı yazılması | Adreslerin sözleşmede saklanması (0.3.0) |
| Zarfların açılamaması olasılığı | Bitiş zamanında üst sınır bulunmaması | Bitiş zamanının denetlenmesi (0.3.1) |
| Kurulumun yarıda kalması ve seçimin yeniden oluşturulması | Her adımın ayrı bir işlem olması | Taslağın saklanması, tamamlanan adımların atlanması |
| Kurulum bitmeden oylamanın başlaması | Başlangıçtan sonra düzenlemeye izin verilmemesi | Her adımdan önce kalan sürenin denetlenmesi |
| Onaylanmayan işlemin süresiz beklenmesi | Beklemede süre sınırı bulunmaması | 60 saniyelik sınır ve zincirden durum sorgusu |
| Olay geçmişinin her yenilemede baştan okunması | Okunan kayıtların saklanmaması | Kayıtların bellekte tutulması, yalnızca yeni blokların sorgulanması |
| Bağlı cüzdanın işlemlerinin yetki hatasıyla reddedilmesi | MetaMask izninin ağa göre verilebilmesi | Önce ağın değiştirilmesi, sonra izin istenmesi |
| Yerel ağ yeniden başlatılınca işlemlerin reddedilmesi | Cüzdanın önceki işlem sayacını hatırlaması | Test hesaplarının sayaçlarını yükselten betik |

Sözleşmenin yapısını en çok değiştiren sorun birincisidir. 0.2.0 sürümünde *oyVer* ve *zarfAt* işlevleri seçmenin bölgesini ve Merkle kanıtını parametre olarak alıyordu. Kanıt, OpenZeppelin kitaplığıyla sözleşmedeki köke göre denetleniyordu. 0.3.0 sürümünde bu iki parametre kaldırılmış, bölge sözleşmedeki kayıttan okunmaya başlanmıştır. Dış kitaplık da sözleşmeden çıkarılmıştır. Değişiklikle birlikte seçmen kaydına yönelik 15 test yazılmıştır. Bunlardan biri, köke eklenmiş ancak sözleşmeye kaydedilmemiş bir adresin yeni sürümde oy kullanamadığını doğrular. Liste yükleme maliyeti beşinci bölümde verilmiştir.

Yarım kalan kurulum, erken başlayan oylama ve süresiz bekleme, birden çok işlemin kullanıcı onayına bağlı olmasından kaynaklanmıştır. Bloğa eklenen bir adım arayüz tarafından geri alınamaz. Bu nedenle çözümlerde adımları geri almak yerine zincirdeki durum okunmuş ve eksik adımlar tamamlanmıştır.

SandikPlatformu’nda belirlenen iki sınırlılık bu sürümde giderilmemiştir. Davranışları testlerle belgelenmiş ve koşulları 3.9 başlığında açıklanmıştır.
