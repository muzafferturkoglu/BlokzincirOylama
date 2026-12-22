# 1. GİRİŞ

Bu bölümde çalışmanın arka planı, ele alınan problem, amaç, önem, kapsam ve sınırlılıklar açıklanmakta; izlenen yöntem ve raporun yapısı özetlenmektedir.

## 1.1 Konunun Arka Planı

Bir seçimde sonucun doğru hesaplanması yeterli değildir; doğruluğunun gösterilebilmesi de gerekir. Kâğıt oyla yapılan seçimlerde oylar gözlemcilerin önünde sayılır ve sonuç tutanağa geçirilir. Elektronik oylamada ise sayım, dışarıdan doğrudan izlenemeyen bir yazılım tarafından yapılır. Rivest (2008, s. 3759) bu nedenle yazılımdan bağımsızlık ölçütünü önermiştir: Yazılımdaki fark edilmemiş bir değişiklik ya da hata, seçim sonucunda fark edilemeyecek bir değişikliğe yol açmamalıdır.

İnternet üzerinden oylama ulusal seçimlerde de kullanılmaktadır. Estonya’da 2019 parlamento seçimlerinde oy kullananların %43,8’i oyunu internet üzerinden vermiştir (State Electoral Office of Estonia, 2026). Uygulanan ya da uygulanmak üzere geliştirilen sistemlerin bağımsız incelemelerinde ise önemli açıklar bulunmuştur. Springall vd. (2014, s. 703), Estonya sisteminin bir kopyası üzerinde, sunucuları ya da seçmen cihazlarını hedef alan saldırıların sonucu değiştirebileceğini göstermiştir. Haines vd. (2020, s. 644), İsviçre için geliştirilen sistemde oylar değiştirilmiş olsa bile doğrulamadan geçen kanıtlar üretilebildiğini ortaya koymuştur. Blokzincir kullanan sistemlerde de benzer sorunlar görülmüştür. Moskova’daki oylama için açık denemeye sunulan sürümde gizli anahtarların dakikalar içinde hesaplanabildiği gösterilmiş, bu açık bildirim üzerine giderilmiştir (Gaudry ve Golovnev, 2020). Voatz uygulamasında oyun değiştirilmesine, engellenmesine ya da açığa çıkarılmasına olanak veren açıklar bulunmuştur (Specter vd., 2020, s. 1535).

Blokzincir, kayıtların kriptografik özetlerle birbirine bağlandığı ve dağıtık biçimde tutulduğu bir defterdir. Bu yapı önce, güvenilir bir aracıya gerek duymayan elektronik ödeme için önerilmiştir (Nakamoto, 2008, s. 1). Ethereum, blokzincire genel amaçlı bir programlama dili ekleyerek kuralların akıllı sözleşme adı verilen programlarla zincir üzerinde uygulanmasını mümkün kılmıştır (Buterin, 2014, s. 13). Blokzincir çoğu kez “değiştirilemez” olarak nitelense de Yaga vd. (2018, s. 1) onu kurcalamayı belli eden ve kurcalamaya dirençli bir defter olarak tanımlar. Bu çalışmada da bu tanım esas alınmıştır.

Blokzincirin oylamaya uygunluğu tartışmalıdır. McCorry vd. (2021, s. 1), blokzincirin yayımlanmış kayıtların geriye dönük değiştirilmesini baştan önleyebildiğini, ancak temel doğrulanabilirlik sorunlarının blokzincir olmadan da çözülebildiğini belirtmektedir. Bernhard vd. (2017, bölüm 3.3.6), seçimlerde zaten kuralları belirleyen bir otorite bulunduğunu ve açık bir kaydın daha basit yollarla da yayımlanabileceğini savunmaktadır. Park vd. (2021, s. 4, 12) blokzincirin elektronik oylamanın temel güvenlik sorunlarını çözmediği, yeni sorunlar da getirebileceği görüşündedir ve internet, mobil ve blokzincir tabanlı oylamayı siyasi seçimler için uygun bulmamaktadır. Derleme çalışmalarında gizlilik ve işlem hızı en sık vurgulanan sorunlar arasında yer almakta (Taş ve Tanrıöver, 2020, s. 1), mevcut sistemlerin küçük ölçekte kullanılabildiği, ancak milyonlarca işlem gerektiren ulusal ölçekte verimli olmadığı belirtilmektedir (Jafar vd., 2021, s. 12).

## 1.2 Problemin Tanımı

Bu çalışmanın ele aldığı problem, bir seçimin kurallarının ve kayıtlarının, seçimi düzenleyen tarafa bütünüyle güvenmek zorunda kalınmadan nasıl denetlenebileceğidir. Merkezî bir sunucuya dayanan bir oylama uygulamasında seçmen listesi, oylama saatleri, adaylar ve oy sayıları aynı veri tabanında tutulur. Bu veri tabanını yöneten taraf kayıtları değiştirebilir; dışarıdaki bir kişi ise değişikliği ancak yöneticinin sunduğu bilgiler ölçüsünde fark edebilir. Problem üç boyutta incelenmiştir.

Birinci boyut, seçim kurallarının ve oy hakkının denetlenmesidir. Oylama başladıktan sonra seçmen eklenmesi, sürenin uzatılması ya da adayların değiştirilmesi sonucu etkileyebilir. Bu işlemlerin yalnızca yasaklanması yetmez; sistemin bunları reddetmesi ve reddettiğinin sınanabilmesi gerekir. Oy hakkının hangi kayda dayandığı da önemlidir. Seçmen listesini temsil eden Merkle kökünü seçim otoritesinin hesapladığı tasarımlarda, otoritenin ağacı doğru kurduğuna güvenmek gerekir (Onur ve Yurdakul, 2023, bölüm 5.2).

İkinci boyut, ara sonucun oylama sürerken öğrenilmesidir. Oylar zincire açık olarak yazılırsa ara sonucu isteyen herkes hesaplayabilir. Önceden öğrenilen sonuçlar diğer seçmenlerin kararını etkileyebilir (Taş ve Tanrıöver, 2021, s. 2). Fujioka vd. (1993, s. 245), ara sonucun hiç kimse tarafından bilinmemesini adillik özelliğiyle ilişkilendirmekte ve seçmenin oyunu önce taahhüt edip oylama bitince açtığı bir yöntem önermektedir.

Üçüncü boyut, kâğıt oyla yapılan seçimlerde sandık sonuçlarının aktarılmasıdır. Oyların sandıkta doğru sayılması, birleştirilen sonucun da doğru olacağı anlamına gelmez. Callen ve Long (2015, s. 355), Afganistan’daki 2010 seçimlerinde inceledikleri oy verme yerlerinin %78’inde birleştirme öncesi ve sonrası sayıların farklı olduğunu bulmuştur. Bu oran o seçime özgüdür ve genellenemez; ancak sayımdan sonraki aşamanın da denetlenmesi gerektiğine işaret eder. Türkiye’de seçim yönetiminde SEÇSİS adlı elektronik sistem kullanılmakta, oylar ise kâğıt pusulayla verilmektedir (Aydın, 2022, s. 716). Aydın (2022, s. 740), klasik yöntemin özellikle tutanakların birleştirilmesi sırasında manipülasyona açık olduğunu belirtmektedir. Sandık sonuçlarını blokzincire yazan çalışmalar da vardır. Lie vd. (2024, s. 319) tarafından önerilen sistemde sandığın sonucu yetkili cüzdan tarafından yalnızca bir kez kaydedilebilmekte ve sonradan değiştirilememektedir. Bu durumda kaydın doğruluğu tek bir girişe bağlı kalır.

## 1.3 Çalışmanın Amacı ve Önemi

Çalışmanın amacı, farklı tür ve büyüklükteki seçimleri aynı yapı içinde tanımlayabilen, kuralları akıllı sözleşmelerle uygulanan ve kayıtları herkesçe denetlenebilen genel amaçlı bir elektronik oylama platformu geliştirmek ve bu platformu değerlendirmektir. Yukarıdaki üç boyuta karşılık gelen alt amaçlar ile değerlendirmeye ilişkin alt amaçlar şunlardır:

1. Oylama başladıktan sonra seçim saatlerinin, bölgelerin, pusulaların ve seçmen listelerinin değiştirilmesini sözleşme düzeyinde engellemek; oy hakkını sözleşmede saklanan seçmen kaydına bağlamak ve her adresin bir pusulada yalnızca bir kez oy kullanmasını sağlamak
2. Ara sonucun oylama sürerken hesaplanmasını önleyen, isteğe bağlı bir kapalı zarf yöntemi gerçekleştirmek
3. Oyun kâğıtta kaldığı seçimlerde, sandık sonucunun belirlenen sayıda kurul üyesinin aynı sayıları girmesiyle kesinleştiği bir tutanak yöntemi gerçekleştirmek
4. Kuralların uygulandığını ve kural ihlallerinin reddedildiğini otomatik testlerle sınamak
5. Oy verme ve seçmen listesi yükleme işlemlerinin maliyetini ölçmek
6. Platformun sağlamadığı güvenlik özelliklerini ve kullanım sınırlarını belirlemek

Çalışmanın teknik önemi, farklı güven varsayımlarına dayanan üç yöntemi bir arada ele almasıdır. Açık oyda her oyun kaydı izlenebilir; buna karşılık oy ile cüzdan adresi arasındaki bağ herkese görünür. Kapalı zarf ara sonucu gizler, ancak seçmenin ikinci bir işlem yapmasını gerektirir. Sandık tutanağında oy kâğıtta kalır ve zincire yalnızca sandık toplamı yazılır; güven, sonucu giren kurul üyelerine kayar. Yöntemlerin birlikte incelenmesi, gizlilik ile denetlenebilirlik arasındaki ödünleşimi somut örnekler üzerinden tartışmayı sağlar.

Sandık tutanağı yöntemi, literatürde görece az incelenen bir kullanım alanına yöneliktir. Tu vd. (2023, s. 808), blokzincir tabanlı oylama çalışmalarının çoğunun uzaktan oylamayı ele aldığını, sandık başında yapılan oylamaya daha az yer verildiğini belirtmektedir. Benabdallah vd. (2022, s. 70756) da kâğıt oyların belediye ya da bölge düzeyinde blokzincirle sayılmasını, mevcut sistemleri tamamlayabilecek bir kullanım olarak önermektedir.

Çalışma toplumsal açıdan, Birleşmiş Milletler Sürdürülebilir Kalkınma Amaçları’nın hesap verebilir ve saydam kurumlara ilişkin 16.6 ile katılımcı karar almaya ilişkin 16.7 numaralı hedefleriyle ilgilidir (United Nations, 2026). Bu ilişki yedinci bölümde ele alınmaktadır.

## 1.4 Kapsam ve Sınırlılıklar

Bu başlıkta platformun hedeflediği kullanım alanı ile çalışmada doğrulanan kapasite birbirinden ayrılmıştır. Platformun bir seçim türünü tanımlayabilmesi, o seçimde kullanıma hazır olduğu anlamına gelmez.

### 1.4.1 Kapsam

Platform, apartman toplantısından ülke ölçeğine kadar farklı seçimleri aynı yapıyla tanımlayabilecek biçimde tasarlanmıştır. Bir seçim, bir ya da daha çok bölgeden ve pusuladan oluşur; bir pusula seçimin bütün bölgelerinde ya da yalnızca seçilen bölgelerde geçerli olabilir. Böylece tek bölgeli bir yönetici seçimi de her seçim çevresinin kendi adaylarını oyladığı çok bölgeli bir seçim de aynı sözleşmede kurulabilir.

Çalışma kapsamında iki akıllı sözleşme, bir web arayüzü, otomatik testler, ölçüm betikleri ve yerel bir gösterim ortamı geliştirilmiştir. OylamaPlatformu sözleşmesi açık oy ve kapalı zarf yöntemlerini, bundan bağımsız olan SandikPlatformu sözleşmesi sandık tutanağı yöntemini uygular. Web arayüzünün ayrı bir uygulama sunucusu ya da veri tabanı yoktur; veriler blokzincir düğümünden okunur, işlemler kullanıcının cüzdanıyla imzalanır. Hedeflenen kullanım alanı ile doğrulanan kapasite Tablo 1.1’de karşılaştırılmıştır.

[[TABLO]]

Kimlik doğrulama, oylama bittikten sonra da süren oy gizliliği, baskıya ve oy satın almaya karşı koruma, seçmen adına işlem ücreti ödenmesi ve gerçek ağda işletim çalışma kapsamının dışındadır.

### 1.4.2 Sınırlılıklar

Çalışmanın sınırlılıkları ölçek ve ortam, güvenlik ve gizlilik, değerlendirme ile hukuk ve etik başlıklarında toplanabilir.

Geliştirme ve denemeler tek bir bilgisayarda, tek düğümlü yerel bir Hardhat ağında yapılmıştır. Bu ortamda sözleşme kuralları ve işlemlerin harcadığı gas incelenebilir; ağdaki uzlaşma, gecikme ve eşzamanlı kullanıcı yükü incelenemez. Seçmen listesi ölçümleri en çok 1.000 adresle yapılmıştır. Ülke ölçeğinde bir seçimin gerektirdiği seçmen sayısı denenmemiştir. Bir işlemin harcayabileceği gas 16.777.216 ile sınırlı olduğundan (Rebuffo ve Wahrstätter, 2024) büyük listeler parçalar hâlinde yüklenir ve yükleme maliyeti seçmen sayısıyla birlikte artar. Açık oy ve kapalı zarf yöntemlerinde seçmenin, sandık yönteminde kurul üyesinin bir cüzdanı olmalıdır; gerçek ağda bu kullanıcılar işlem ücreti de öder.

Platform tam oy gizliliği sağlamaz. Açık oyda cüzdan adresi ile verilen oy arasındaki bağ zincirde görünür. Kapalı zarfta bu bağ yalnızca zarf açılana kadar gizlidir; zarfını açmayan seçmenin oyu sayılmaz. Oy gizliliğini oylama sonrasında da koruyan sıfır bilgi ispatı tabanlı protokoller vardır, ancak bunların da sınırları bulunmaktadır: McCorry vd. (2017, bölüm 6) kendi uygulamaları için yaklaşık 50 seçmenlik bir üst sınır önermiştir. Seçmen oyunu başkasına kanıtlayabildiği için platform, Juels vd. (2005, bölüm 1) tarafından tanımlanan baskıya dayanıklılık özelliğini de taşımaz.

Yönetici, seçmen listesini ya da sandık kurulunu belirlediği için bir güven noktası olmayı sürdürür. Sözleşme bir cüzdanın gerçekte kime ait olduğunu bilemez. Zincire girilen bir verinin gerçek dünyadaki olayla uyuşup uyuşmadığı da zincirin kendisi tarafından belirlenemeyebilir (Yaga vd., 2018, s. 36). Bu nedenle, onay için gereken sayıda kurul üyesi aynı yanlış sonucu girerse yanlış tutanak kesinleşir. Blokzincir bu tür hataları önlemez; kimin hangi sayıyı girdiğini görünür kılar.

İşlem maliyeti ölçümü ve ayrıntılı tehdit modeli yalnızca OylamaPlatformu için yapılmıştır. SandikPlatformu’nun işlevleri test edilmiş, işlem maliyeti ise ölçülmemiştir. İki sözleşme için de bağımsız güvenlik denetimi, statik çözümleme ve biçimsel doğrulama yapılmamıştır. Kullanılabilirlik çalışması da yoktur.

Platform, resmî seçimlere ilişkin mevzuatı karşılayacak biçimde geliştirilmemiştir. Örneğin yurt içindeki sandık kurulu bir başkan ile altı asıl ve altı yedek üyeden oluşur (298 sayılı Kanun, 1961, m. 21); SandikPlatformu’nda ise bir sandığa en çok beş kurul adresi yazılabilir, başkan ve yedek üye rolleri bulunmaz. Kişisel verilerin korunması bakımından da kullanıcıların değiştirme ve silme istekleri, zincirdeki kalıcı kayıtla çelişebilir (Diri ve Yalçınkaya, 2022, s. 49). Seçmenlerin adı ya da kimlik numarası zincire yazılmamaktadır; ancak cüzdan adreslerinin hukuki niteliği bu çalışmada incelenmemiştir.

Çalışmada insan katılımcıyla deney, anket ya da görüşme yapılmamış, gerçek seçmen verisi kullanılmamıştır. Denemelerde test hesapları ve örnek veriler kullanılmış, ücretli bir hizmetten yararlanılmamıştır.

## 1.5 Yöntemin Genel Çerçevesi

Platform yinelemeli olarak geliştirilmiştir. Önce seçim, bölge, pusula ve açık oy kuralları gerçekleştirilmiş, ardından kapalı zarf eklenmiştir. Sonraki sürümde oy hakkının Merkle köküyle doğrulanması bırakılmış ve seçmen adresleri doğrudan sözleşmede saklanmıştır. Sandık tutanağı, çalışan sözleşmeyi değiştirmemek için ayrı bir sözleşme olarak geliştirilmiştir.

Sözleşmeler Solidity ile yazılmış; derleme, test ve yerel ağ için Hardhat kullanılmıştır. Web arayüzü React ile geliştirilmiştir. Arayüz blokzincirle ethers kitaplığı üzerinden iletişim kurar, işlemler MetaMask cüzdanında onaylanır.

Değerlendirmede üç yol izlenmiştir. Otomatik testlerle kuralların uygulandığı ve kural ihlallerinin reddedildiği sınanmıştır. Tehdit modelinde yönetici, bölge görevlisi, seçmen ve dışarıdan bir kişinin kötü niyetli olabileceği varsayılmıştır. Maliyet ölçümünde işlemlerin harcadığı gas ve seçmen listesinin büyüklüğüyle değişimi incelenmiştir. Yöntemin ayrıntıları üçüncü bölümde, bulgular beşinci bölümde verilmektedir.

## 1.6 Raporun Yapısı

İkinci bölümde elektronik oylamanın güvenlik özellikleri, blokzincir tabanlı oylama, sandık sonuçlarının aktarımı ve Türkiye’deki çalışmalar incelenmektedir. Üçüncü bölümde kuramsal temeller, sistem mimarisi, oylama yöntemleri ile test ve ölçüm yöntemi; dördüncü bölümde sözleşmelerin ve web arayüzünün gerçekleştirimi anlatılmaktadır. Beşinci bölümde bulgular sunulmakta ve literatürle karşılaştırılmaktadır. Altıncı bölümde sonuçlar ve öneriler, yedinci bölümde Sürdürülebilir Kalkınma Amaçları ile ilişki yer almaktadır.
