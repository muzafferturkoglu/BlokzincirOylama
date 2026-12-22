# 1. GİRİŞ

Bu bölümde çalışmanın konusu ve arka planı tanıtılmakta, ele alınan problem tanımlanmakta, çalışmanın amacı, önemi, kapsamı ve sınırlılıkları açıklanmaktadır. Bölümün sonunda izlenen yöntem özetlenmekte ve raporun yapısı verilmektedir.

## 1.1 Konunun Arka Planı

Bir seçimin kabul görmesi, sonucun doğru hesaplanması kadar bu doğruluğun gösterilebilmesine de bağlıdır. Kâğıt oyla yapılan seçimlerde bu işlev, oyların gözlemciler önünde sayılması ve sonucun tutanağa geçirilmesiyle yerine getirilir. Oylama elektronik ortama taşındığında ise sayım, dışarıdan doğrudan gözlenemeyen bir yazılımın içinde gerçekleşir. Bu nedenle elektronik oylama araştırmalarında, yazılımdaki fark edilmeyen bir hatanın sonuçta fark edilemeyen bir değişikliğe yol açmaması temel bir ölçüt olarak önerilmiştir (Rivest, 2008).

İnternet üzerinden oylama ulusal ölçekte uygulanmıştır. Estonya’da 2019 parlamento seçimlerinde oyların yaklaşık %44’ünün çevrim içi kullanıldığı aktarılmaktadır (Benabdallah vd., 2022, s. 70754). Bununla birlikte, uygulamadaki sistemler üzerinde yapılan bağımsız incelemeler önemli açıklar ortaya koymuştur. Estonya sisteminde sunucuları ya da seçmen cihazlarını hedefleyen saldırıların sonucu değiştirebileceği (Springall vd., 2014), İsviçre için geliştirilen sistemde oylar değiştirilmişken doğrulamadan geçen kanıtların üretilebildiği (Haines vd., 2020) gösterilmiştir. Blokzincir kullanan sistemler de bu tablonun dışında kalmamıştır. Moskova’daki internet oylamasında kullanılan şifrelemenin gizli anahtarları kısa sürede elde edilmiş (Gaudry ve Golovnev, 2020), Voatz uygulamasında ise oyun değiştirilmesine ya da açığa çıkarılmasına izin veren açıklar bulunmuştur (Specter vd., 2020).

Blokzincir, kayıtların birbirine kriptografik özetlerle bağlandığı ve birden çok katılımcı tarafından ortak tutulduğu bir defter yapısıdır. Yapı ilk olarak merkezî bir aracıya gerek duymayan elektronik ödeme için önerilmiş (Nakamoto, 2008), Ethereum ile birlikte önceden belirlenmiş kuralların program olarak zincir üzerinde çalıştırılması, yani akıllı sözleşmeler, yaygın bir uygulama alanı bulmuştur (Buterin, 2014). Blokzincir çoğu kez “değiştirilemez” olarak nitelense de Yaga vd. (2018) bu yapıyı, kurcalamayı belli eden ve kurcalamaya dirençli bir defter olarak tanımlamaktadır. Bu çalışmada da söz konusu daha temkinli tanım esas alınmıştır.

Blokzincirin oylamada kullanılması konusunda literatürde görüş birliği yoktur. Bir yaklaşım, yayımlanmış kaydın sonradan değiştirilmesinin baştan önlenmesini bu teknolojinin oylamaya sağladığı başlıca üstünlük olarak görmektedir (McCorry vd., 2021). Karşıt yaklaşım ise blokzincirin seçimlerin temel sorunlarını çözmediğini (Bernhard vd., 2017), cihaz güvenliği, oy gizliliği ve anahtar yönetimi sorunlarının sürdüğünü ve bu teknolojinin siyasi seçimler için uygun olmadığını savunmaktadır (Park vd., 2021). Derleme çalışmaları da blokzincirin oylama sorunlarını tek başına çözmediğini (Taş ve Tanrıöver, 2020), önerilen sistemlerin küçük ölçekte kullanılabilir olduğunu ancak ulusal ölçek için verimli olmadığını (Jafar vd., 2021) belirtmektedir. Bu nedenle bir blokzincir tabanlı oylama sisteminin değerlendirilmesinde, sağladığı özelliklerin yanında sağlamadığı özelliklerin de açıkça ortaya konulması gerekir.

## 1.2 Problemin Tanımı

Bu çalışmanın ele aldığı temel problem, bir seçimin kurallarının ve kayıtlarının, seçimi düzenleyen tarafa bütünüyle güvenmek zorunda kalınmadan denetlenebilmesidir. Merkezî bir sunucu ve veri tabanı üzerinde çalışan bir oylama uygulamasında seçmen listesini, oylama saatlerini, adayları ve oy sayılarını tutan sistem ile bunları değiştirme yetkisine sahip olan taraf aynıdır. Kayıtlarda sonradan yapılan bir değişikliğin dışarıdan fark edilmesi, işletmecinin sunduğu bilgiye bağlı kalır. Problem bu çalışmada birbiriyle ilişkili üç boyutta ele alınmıştır.

Birinci boyut, kuralların ve seçmen listesinin denetlenebilirliğidir. Oylama başladıktan sonra seçmen eklenmesi, sürenin uzatılması ya da aday listesinin değiştirilmesi sonucu doğrudan etkileyebilir. Bu tür değişikliklerin yalnızca yönetmelikle yasaklanması yeterli değildir; sistemin bunları teknik olarak reddetmesi ve reddettiğinin sınanabilmesi gerekir. Oy hakkının hangi kayda dayandığı da aynı ölçüde önemlidir. Seçmen listesinin zincirde yalnızca bir Merkle kökü ile temsil edildiği tasarımlarda, kökü zincir dışında hesaplayan otoriteye güvenmek gerekmektedir (Onur ve Yurdakul, 2023).

İkinci boyut, ara sonucun oylama sürerken öğrenilebilmesidir. Zincirdeki veriler herkesçe okunabildiğinden, açık biçimde kaydedilen oylardan ara sonuç her an hesaplanabilir. Oylama bitmeden bilinen sonuçların diğer seçmenlerin kararını etkileyebileceği belirtilmektedir (Taş ve Tanrıöver, 2021). Ara sonucun gizli kalması, elektronik oylama literatüründe adillik özelliği kapsamında ele alınmakta ve bunun için oyun önce taahhüt edilip oylama bitince açılmasına dayanan yöntemler kullanılmaktadır (Fujioka vd., 1993).

Üçüncü boyut, kâğıtla oy verilen seçimlerde sandık sonuçlarının aktarılmasıdır. Oyların sandıkta doğru sayılması, birleştirilen sonucun da doğru olmasını kendiliğinden sağlamaz. Afganistan’daki 2010 seçimlerinde gözlenen yerlerin %78’inde, birleştirme öncesi ve sonrası tutanaklar arasında fark bulunduğu bildirilmiştir (Callen ve Long, 2015, s. 354–356). Bu oran incelenen seçime özgüdür ve başka ülkelere genellenemez; ancak sayımdan sonraki aşamanın da denetlenmesi gerektiğini göstermektedir. Türkiye’de seçim yönetiminde elektronik araçlardan yararlanılmakta, seçmen ise tercihini kâğıt üzerinde yapmaktadır; tutanakların birleştirilmesi, klasik yöntemin zayıf noktaları arasında sayılmaktadır (Aydın, 2022). Literatürde sandık sonuçlarının zincire yazılmasına yönelik öneriler bulunmaktadır. Lie vd. (2024) tarafından geliştirilen sistemde her sandığın sonucu tek bir yetkili cüzdan tarafından bir kez girilmekte ve sonradan düzeltilememektedir. Böyle bir tasarımda girilen sayının doğruluğu tek bir görevlinin girişine dayanmaktadır.

## 1.3 Çalışmanın Amacı ve Önemi

Çalışmanın amacı; seçim, bölge ve pusula kavramlarını genel biçimde tanımlayan, farklı güven gereksinimlerine karşılık gelen üç oylama yöntemini akıllı sözleşmelerle gerçekleştiren, kayıtları herkesçe denetlenebilen bir elektronik oylama platformu geliştirmek ve bu platformu test, tehdit çözümlemesi ve işlem maliyeti ölçümü yoluyla değerlendirmektir. Bu amaç doğrultusunda aşağıdaki alt amaçlar belirlenmiştir:

1. Oylama başladıktan sonra seçim saatlerinin, bölgelerin, pusulaların ve seçmen listelerinin değiştirilmesini akıllı sözleşme düzeyinde engellemek
2. Oy hakkını sözleşmede saklanan seçmen kaydına bağlamak ve her seçmenin bir pusulada yalnızca bir kez oy kullanmasını sağlamak
3. Oylama sürerken ara sonucun hesaplanmasını engelleyen, isteğe bağlı bir kapalı zarf yöntemi gerçekleştirmek
4. Kâğıt oyun korunduğu seçimlerde, sandık sonucunun birden çok kurul üyesinin aynı sayıları girmesiyle kesinleştiği bir tutanak yöntemi gerçekleştirmek
5. Kuralların ihlal edilmesine yönelik işlemlerin reddedildiğini otomatik testlerle sınamak
6. Oy verme ve seçmen listesi yükleme işlemlerinin maliyetini ve bu maliyetin seçmen sayısına göre değişimini ölçmek
7. Sistemin sağlamadığı güvenlik özelliklerini ve kullanım sınırlarını belirlemek

Çalışmanın teknik önemi, farklı güven varsayımlarına dayanan üç yöntemi aynı uygulama içinde bir araya getirmesinden kaynaklanmaktadır. Açık oy yönteminde her oyun kaydı izlenebilir, ancak oy ile seçmenin cüzdan adresi arasındaki bağ görünürdür. Kapalı zarf yöntemi ara sonucu gizler, buna karşılık seçmenin ikinci bir işlem yapmasını gerektirir. Sandık tutanağı yönteminde ise oy kâğıtta kalır ve zincire yalnızca sandık toplamı yazılır. Yöntemlerin birlikte ele alınması, gizlilik, doğrulanabilirlik ve kullanım yükü arasındaki ödünleşimlerin aynı kavramsal çerçevede tartışılmasına olanak vermektedir.

Çalışma uygulama bakımından öncelikle apartman yönetimi, okul, öğrenci topluluğu ve dernek gibi küçük ve orta ölçekli seçimlere yöneliktir. Bu tercih literatürle uyumludur: Adida (2008), baskı riskinin düşük olduğu kulüp ve öğrenci temsilciliği gibi seçimleri uygun kullanım alanı olarak göstermektedir. Kâğıt oyların yerel düzeyde blokzincir yardımıyla sayılması da mevcut sistemlerin tamamlayıcısı olabilecek bir kullanım olarak önerilmiştir (Benabdallah vd., 2022, s. 70755–70756). Tu vd. (2023), çalışmaların çoğunun uzaktan oylamaya odaklandığını ve sandık başı senaryosunun daha az incelendiğini belirtmektedir.

Toplumsal açıdan çalışma, Birleşmiş Milletler Sürdürülebilir Kalkınma Amaçları’ndan hesap verebilir ve saydam kurumların geliştirilmesini öngören 16.6 ile katılımcı ve temsil edici karar almayı öngören 16.7 numaralı hedeflerle ilişkilidir (United Nations, 2026). Bu ilişki yedinci bölümde ele alınmaktadır.

## 1.4 Kapsam ve Sınırlılıklar

Çalışma, denetlenebilir bir oylama platformunun kavram ispatı düzeyinde geliştirilmesini ve değerlendirilmesini kapsamaktadır. Platformun resmî ya da ulusal ölçekli siyasi seçimlerde kullanılması amaçlanmamıştır. Kapsam ve sınırlılıklar aşağıda ayrı ayrı açıklanmaktadır.

### 1.4.1 Kapsam

Çalışma kapsamında iki akıllı sözleşme, bu sözleşmelerle çalışan bir web arayüzü, otomatik testler, ölçüm betikleri ve yerel bir gösterim ortamı geliştirilmiştir. OylamaPlatformu sözleşmesi açık oy ve kapalı zarf yöntemlerini, SandikPlatformu sözleşmesi sandık tutanağı yöntemini gerçekleştirmektedir. Web arayüzü ayrı bir uygulama sunucusu ya da veri tabanı kullanmamakta; verileri doğrudan blokzincir düğümünden okumakta, işlemleri ise kullanıcının cüzdanı aracılığıyla göndermektedir. Kapsama alınan ve kapsam dışında bırakılan konular Tablo 1.1’de özetlenmiştir.

[[TABLO]]

### 1.4.2 Sınırlılıklar

Çalışmanın sınırlılıkları teknik koşullar, güvenlik ve gizlilik, değerlendirme ile hukuki ve etik konular bakımından aşağıda açıklanmaktadır.

Teknik koşullar bakımından geliştirme ve denemeler tek bir bilgisayarda, tek düğümlü yerel bir Hardhat ağında yürütülmüştür. Bu ortam sözleşme kurallarının ve işlem başına harcanan gas miktarının incelenmesi için uygundur; ancak birden çok bağımsız katılımcının yer aldığı bir ağdaki uzlaşmayı, gecikmeyi ve eşzamanlı kullanıcı yükünü temsil etmez. Dolayısıyla çalışma, merkeziyetsiz bir ağda işletim konusunda deneysel bir sonuç sunmamaktadır. Ethereum’da bir işlemin harcayabileceği gas miktarının 16.777.216 ile sınırlandırılması (Rebuffo ve Wahrstätter, 2024) nedeniyle büyük seçmen listeleri parçalar hâlinde yüklenmektedir. Kullanıcıların işlem gönderebilmesi için bir kripto cüzdana ve gerçek ağda işlem ücretine gereksinimi vardır.

Güvenlik ve gizlilik bakımından platform tam oy gizliliği sağlamamaktadır. Açık oy yönteminde cüzdan adresi ile verilen oy arasındaki bağ zincirde görünür; kapalı zarf yönteminde bu bağ yalnızca oylama süresince gizlidir ve zarf açıldıktan sonra görünür hâle gelir. Gizliliğin oylama sonrasında da korunması için sıfır bilgi ispatına dayanan protokoller önerilmiştir; ancak bu protokoller yüksek işlem maliyeti ya da ek güven varsayımları getirmektedir (McCorry vd., 2017; Onur ve Yurdakul, 2023). Seçmen oyunu üçüncü bir kişiye kanıtlayabildiğinden platform, Juels vd. (2005) tarafından tanımlanan anlamda baskıya dayanıklı değildir. Bir cüzdan adresinin gerçekte kime ait olduğu da sistem tarafından belirlenemez. Seçmen listesini ya da sandık kurulunu tanımlayan yönetici bu nedenle bir güven noktası olmayı sürdürmektedir. Benzer biçimde, zincir dış dünyadan gelen verinin doğruluğunu bilemez (Yaga vd., 2018); yeterli sayıda kurul üyesinin aynı yanlış sayıyı girmesi hâlinde yanlış tutanak kesinleşir.

Değerlendirme bakımından işlem maliyeti ölçümleri ve ayrıntılı tehdit modeli OylamaPlatformu sözleşmesiyle sınırlıdır. SandikPlatformu sözleşmesi işlevsel olarak test edilmiş, ancak işlem maliyeti ölçülmemiş ve bu sözleşme için ayrı bir tehdit modeli çıkarılmamıştır. Her iki sözleşme için bağımsız bir güvenlik denetimi, statik çözümleme ya da biçimsel doğrulama yapılmamıştır. Gerçek kullanıcılarla kullanılabilirlik çalışması da yürütülmemiştir.

Hukuki bakımdan platform, 298 sayılı Kanun’un öngördüğü yapıyı karşılamamaktadır. Kanun’a göre yurt içindeki sandık kurulu bir başkan ile altı asıl ve altı yedek üyeden kurulmakta ve asıl üyeleriyle toplanmaktadır (298 sayılı Kanun, 1961, m. 21). SandikPlatformu sözleşmesinde ise bir sandık için en fazla beş kurul adresi tanımlanabilmekte, başkan ve yedek üye rolleri ayrıca yer almamaktadır. Ayrıca cüzdan adresleri kişisel veri niteliği taşıyabilir ve kişisel verilerin silinmesi ile düzeltilmesine ilişkin haklar, zincirdeki kalıcı kayıtla çelişebilir (Diri ve Yalçınkaya, 2022). Bu nedenle platformun kişisel verilerin korunması mevzuatına uygun olduğu yönünde bir iddiada bulunulmamaktadır.

Etik bakımdan çalışmada anket, görüşme ya da insan katılımcılı deney yapılmamış, gerçek seçmen verisi kullanılmamıştır. Bütün denemeler geliştirme aracının sağladığı test hesapları ve örnek verilerle yürütülmüştür. Geliştirmede ücretli bir hizmetten yararlanılmamıştır. Yazılımın geliştirilmesinde ve raporun hazırlanmasında üretken yapay zekâ araçlarından yararlanılmış olup bu kullanımın kapsamı üçüncü bölümde açıklanmaktadır.

## 1.5 Yöntemin Genel Çerçevesi

Çalışmada yinelemeli bir geliştirme süreci izlenmiştir. İlk aşamada seçim, bölge, pusula ve oy verme kuralları tanımlanmış; sonraki sürümlerde kapalı zarf yöntemi eklenmiş, seçmen yetkilendirmesi Merkle kökünden sözleşmede saklanan adres kayıtlarına geçirilmiş ve girdi sınırları belirlenmiştir. Sandık tutanağı yöntemi, mevcut sözleşmeyi değiştirmemek amacıyla ayrı bir sözleşme olarak geliştirilmiştir.

Akıllı sözleşmeler Solidity diliyle yazılmış, derleme, test ve yerel ağ için Hardhat kullanılmıştır. Web arayüzü React ile geliştirilmiş, arayüzün blokzincirle iletişimi ethers kitaplığı ve MetaMask cüzdanı üzerinden sağlanmıştır.

Değerlendirme üç yolla yapılmıştır. Birincisi, kuralların doğru çalıştığını ve kural ihlallerinin reddedildiğini sınayan otomatik testlerdir. İkincisi, yönetici, bölge görevlisi, seçmen ve dışarıdan bir kişinin kötü niyetli olabileceği varsayımına dayanan tehdit modelidir. Üçüncüsü, işlemlerin harcadığı gas miktarının ve bu miktarın seçmen listesinin büyüklüğüne göre değişiminin yerel ağda ölçülmesidir. Yöntemin ayrıntıları üçüncü bölümde, elde edilen bulgular beşinci bölümde verilmektedir.

## 1.6 Raporun Yapısı

Rapor yedi bölümden oluşmaktadır. İkinci bölümde elektronik oylamanın güvenlik özellikleri, blokzincir tabanlı oylama çalışmaları, sandık sonuçlarının aktarımı ve Türkiye’deki çalışmalar incelenmektedir. Üçüncü bölümde kuramsal temeller, kullanılan yazılımlar, sistem mimarisi, oylama yöntemleri ile test ve ölçüm yöntemi açıklanmaktadır. Dördüncü bölümde akıllı sözleşmelerin ve web arayüzünün gerçekleştirimi anlatılmaktadır. Beşinci bölümde test, ölçüm ve tehdit çözümlemesi bulguları sunulmakta ve literatürle karşılaştırılarak tartışılmaktadır. Altıncı bölümde sonuçlar, eksiklikler ve gelecek çalışma önerileri yer almaktadır. Yedinci bölümde çalışma, Birleşmiş Milletler Sürdürülebilir Kalkınma Amaçları kapsamında değerlendirilmektedir. Raporun sonunda kaynaklar ve ekler bulunmaktadır.
