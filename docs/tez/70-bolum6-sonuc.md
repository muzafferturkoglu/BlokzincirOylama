# 6. SONUÇ VE ÖNERİLER

Bu bölümde çalışmanın sonuçları başlangıçtaki amaçlarla karşılaştırılmakta, üç oylama yönteminin sağladıkları ve sınırları özetlenmekte, geliştirme önerileri sunulmaktadır. Değerlendirme, önceki bölümlerde verilen test, ölçüm ve incelemelere dayanır. Burada yeni bir ölçüm sonucu verilmemiştir.

## 6.1 Genel Değerlendirme ve Ulaşılan Amaçlar

Çalışmada, farklı seçimleri aynı yapı içinde tanımlayabilen ve kuralları akıllı sözleşmelerle uygulanan bir elektronik oylama platformu geliştirilmiştir. Platform iki bağımsız sözleşme ile bir web arayüzünden oluşmaktadır. OylamaPlatformu açık oy ve kapalı zarf yöntemlerini, SandikPlatformu sandık tutanağı yöntemini uygulamaktadır. Geliştirme ve denemeler tek düğümlü yerel bir ağda yapılmıştır. Platform gerçek bir seçimde kullanılmamıştır.

Platformun genel amaçlı olması, bölge ve pusula yapısının farklı seçimleri tanımlayabilmesi anlamına gelmektedir. Tek bölgeli ve üç bölgeli örnek seçimler kurulmuştur. Ülke ölçeğindeki bir seçim ise tasarım hedefi olarak kalmış, denenmemiştir.

Sözleşme testlerinin tamamı geçmiş, iki sözleşmede de satır ve ifade kapsaması %100 bulunmuştur. Bu oran güvenliğin kanıtı değildir. SandikPlatformu’ndaki iki sınırlılık, kapsama tam olduğu hâlde kod incelemesi ve ek denemelerle ortaya çıkmıştır.

1.3 başlığında verilen altı alt amacın gerçekleşme durumu Tablo 6.1’de özetlenmiştir. Bir amaca ulaşıldığı yargısı, yalnızca denenen senaryolar ve ölçülen koşullar için geçerlidir.

Tablo 6.1: Alt amaçların gerçekleşme durumu

<!-- genislik: 4.6 2.6 4.2 4.1 -->
| Alt amaç | Durum | Dayanak | Sınır |
|---|---|---|---|
| 1. Kuralların kilitlenmesi, seçmen kaydı ve tek oy | Ulaşıldı | Kural ihlallerinin reddedildiği testler (5.1) | Adresin kime ait olduğu denetlenemez |
| 2. Ara sonucu gizleyen kapalı zarf | Ulaşıldı | Zarfın oylama sürerken açılamadığı testler (5.1) | Gizlilik oylama süresiyle sınırlıdır |
| 3. Sandık sonucunun kurul girişleriyle kesinleşmesi | Kısmen ulaşıldı | Tutanak testleri ve sıralama denemeleri (5.1.3) | Denenen bazı senaryolarda sonuç giriş sırasına bağlıdır |
| 4. Kuralların testlerle sınanması | Ulaşıldı | 167 sözleşme testi, 44 arayüz testi (5.1) | Dal kapsaması ölçülmemiştir |
| 5. Oy verme ve liste yükleme maliyetinin ölçülmesi | Ulaşıldı | Gas ölçümleri (5.3–5.5) | En çok 1.000 seçmen, ücret hesaplanmamıştır |
| 6. Sağlanmayan özelliklerin ve sınırların belirlenmesi | Kısmen ulaşıldı | 48 tehditlik değerlendirme (5.2) | SandikPlatformu için tehdit listesi yoktur |

<!-- yorum: ÖĞRENCİNİN DEĞERLENDİRMESİ: 3. ve 6. amaç için “kısmen ulaşıldı” yargısını bulgulara bakarak yazdım. Katılıyor musunuz? Değiştirmek isterseniz gerekçesini ekleyin. -->
Birinci ve ikinci amaçta belirlenen kurallar sözleşmede uygulanmış, bu kuralları ihlal eden işlemler testlerde reddedilmiştir. Üçüncü amaçta tutanak, belirlenen sayıda üye aynı sayıları girdiğinde kesinleşmektedir. Ancak denenen bazı senaryolarda kesinleşen sonucun işlem sırasına bağlı olduğu görülmüştür. Altıncı amaç OylamaPlatformu için yerine getirilmiş, SandikPlatformu için iki sınırlılığın incelenmesiyle sınırlı kalmıştır.

## 6.2 Yöntemlerin ve Ölçümlerin Değerlendirilmesi

Üç yöntemin sonuçları Tablo 6.2’de bir araya getirilmiştir. Gas değerleri, 500 seçmenin beş seçenekli tek bir pusulada oy kullandığı seçimin toplamıdır. Sözleşmenin yüklenmesi bu değerlere katılmamıştır. Sandık tutanağında tek sandık vardır.

Tablo 6.2: Üç oylama yönteminin sonuçlarının özeti

<!-- genislik: 3.5 4.0 4.0 4.0 -->
| Özellik | Açık oy | Kapalı zarf | Sandık tutanağı |
|---|---|---|---|
| Oylama sürerken ara sonuç | Hesaplanabilir | Hesaplanamaz | Zincirde bulunmaz |
| Zincirden izlenebilen kayıt | Seçmenin oyu | Önce zarf, açılınca oy | Sandığın toplamı ve üyelerin girişleri |
| Başlıca güven noktası | Seçmen listesini yükleyen yetkili | Seçmen listesini yükleyen yetkili | Yönetici ve sandık kurulu |
| Seçimin toplam gas’ı | 57.953.673 | 116.439.721 | 1.329.387 |
| Toplam gas’ı artıran etken | Seçmen sayısı | Seçmen sayısı | Sandık sayısı |
| Başlıca sınır | Oy ile adres arasındaki bağ görünür | Açılmayan zarf sayılmaz | Oyun sayıldığı zincirden doğrulanamaz |

<!-- yorum: ÖĞRENCİNİN DEĞERLENDİRMESİ: Hangi yöntemi hangi seçim için önerirsiniz (apartman, okul, dernek)? Metinde yalnızca bulguların gösterdiği farklar var, öneri sizin görüşünüz olmalı. -->
Yöntemlerden hiçbiri bütün ölçütlerde öne çıkmamaktadır. Açık oy, her oyun kaydının izlenmesini sağlamakta, buna karşılık oyu veren adresi herkese göstermektedir. Kapalı zarf ara sonucun hesaplanmasını önlemektedir. Bunun karşılığında seçmen ikinci bir işlem yapmakta ve ölçülen seçimde açık oyun yaklaşık 2,01 katı gas harcanmaktadır. Sandık tutanağı ölçülen seçimlerde en az gas harcayan yöntemdir. Ancak bu yöntemde oy verme ve sayım zincir dışında yapılır, seçmen zincire işlem göndermez ve sonuç kurula duyulan güvene dayanır. Bu nedenle gas farkı tek başına bir yöntemin daha uygun olduğunu göstermez.

<!-- yorum: ÖĞRENCİNİN DEĞERLENDİRMESİ: Elde edilen görünürlük, artan liste gas’ına değdi mi? Bu, 5. bölümdeki yedi konudan birincisidir. -->
Seçmen kaydının Merkle köküyle temsil edilmesinden vazgeçilmesi iki sonuç doğurmuştur. Birincisi güvenle ilgilidir. Yetkili, yayımlanan listede bulunmayan bir adrese oy hakkı veremez duruma gelmiştir. Listeye kimin yazılacağına ise yine yetkili karar vermektedir. İkincisi maliyetle ilgilidir. 1.000 adreslik listenin yüklenmesinde harcanan gas 22,5 katına çıkmış, aynı listede bir oyun harcadığı gas 8.478 azalmıştır. 1.000 seçmenin üç pusulada oy kullandığı seçimde bu azalma, liste artışını karşılamış ve toplam %0,9 daha düşük çıkmıştır. Bir ya da iki pusulada ve daha küçük listelerle yapılan ölçümlerde toplam artmıştır.

Liste yükleme ölçümlerinde seçmen başına gas, liste büyüdükçe yaklaşık 24.000 düzeyine inmiştir. İşlem başına gas sınırı nedeniyle 1.000 adreslik liste tek işlemle yüklenememiş, parçalara bölünmüştür. Oy verme maliyeti liste büyüklüğünden etkilenmemiştir. Bu sonuçlar 1.000 seçmenle ve yerel ağla sınırlıdır.

## 6.3 Sınırlılıklar

Çalışmanın sınırlılıkları güvenlik, SandikPlatformu ve yapılmayan değerlendirmeler olarak üç grupta toplanabilir.

OylamaPlatformu için 48 tehdit değerlendirilmiş, 34’ü engellenir olarak sınıflandırılmıştır. Bunların 26’sı testlerle doğrudan, üçü kısmen sınanmıştır. Kalan beşi yalnızca kod incelemesine dayanmaktadır. Sekiz tehdit çalışmanın kapsamı dışındadır. Platform bir adresin gerçek bir seçmene ait olup olmadığını denetleyemez, oylama sonrası gizlilik sağlamaz, baskıya ve oy satın almaya karşı koruma sunmaz. Ayrıca bir bölgenin listesi eksik kalırsa seçimde kimse oy veremez ve bu durum oylama başladıktan sonra düzeltilemez. Tehdit değerlendirmesi projeyi geliştiren tarafça yapılmıştır, bağımsız bir inceleme yoktur.

<!-- yorum: ÖĞRENCİNİN DEĞERLENDİRMESİ: Bu iki durumu tasarım tercihi mi, eksiklik mi sayıyorsunuz ve bu sürümde neden düzeltmediniz? Metinde yalnızca davranış anlatıldı. -->
SandikPlatformu’nda belirlenen ilk eksiklik, bir pusulada aynı seçeneğin iki kez yazılabilmesidir. Bu denetim yalnızca arayüzdeki formda vardır. İkinci eksiklik, onay eşiğinin kurulun yarısını aşmasının zorunlu olmamasıdır. Yapılan denemelerde, eşik kurulun yarısını aşmadığında aynı girişler sıraya göre farklı sonuçlar verebilmiştir. Eşiğin yarıyı aşması da denenen senaryolarda tek başına yeterli olmamıştır. Üyeler girişlerini düzelttiğinde, üç üyeli ve eşiği iki olan kurulda da iki farklı sonuç kesinleşebilmiştir. Eşik sayısı kadar üyenin anlaşarak yanlış sonuç girmesi ise sözleşmeyle önlenemez. Kurul adreslerinin farklı kişilere ait olup olmadığı da denetlenemez. Bunlara ek olarak kurulda en çok beş adres bulunabilir, başkan ve yedek üye rolleri yoktur ve kurul sonradan değiştirilemez. Tutanak görüntüsünün özeti için sözleşmede bir alan bulunmakta, ancak arayüz bu alanı kullanmamaktadır. Bu sözleşme için ayrı bir tehdit listesi de hazırlanmamıştır.

Çalışmada yapılmayan değerlendirmeler şunlardır:

1. Gerçek bir ağda işlem süresi, ücret ve eşzamanlı kullanıcı yükü ölçülmemiştir.
2. 1.000 seçmenden büyük bir seçim denenmemiştir.
3. Dal kapsaması ölçülmemiş; statik çözümleme, mutasyon testi, bulanık test ve biçimsel doğrulama yapılmamıştır.
4. Sayfaların görünümü, cüzdan akışı ve sandıklı seçim formu otomatik testlerle sınanmamıştır.
5. Kullanıcılarla kullanılabilirlik çalışması yapılmamıştır.
6. Kâğıt pusulaların yeniden sayılıp zincirdeki sonuçla karşılaştırıldığı bir süreç tasarlanmamıştır.

## 6.4 Öneriler ve Gelecek Çalışmalar

Aşağıdaki öneriler, belirlenen sınırlılıklara karşılık gelmektedir. Hiçbiri bu çalışmada uygulanmamıştır, etkileri de ölçülmemiştir.

Sözleşmelere yönelik öneriler SandikPlatformu’ndan başlamaktadır. Aynı seçeneğin iki kez yazılması, OylamaPlatformu’nda olduğu gibi sözleşmede reddedilebilir. Onay eşiğinin kurulun yarısını aşması zorunlu tutulabilir. Bu kural, denenen düzeltme senaryolarında sıraya bağımlılığı tek başına gidermediği için girişlerin düzeltilmesi ayrıca ele alınmalıdır. Örneğin eşik dolduktan sonra kısa bir itiraz süresi tanınması ya da düzeltme sayısının sınırlandırılması incelenebilir. Seçilecek kural, 5.1.3 başlığındaki sıralama denemeleri yinelenerek sınanmalıdır. OylamaPlatformu’nda ise listesi eksik kalan bir seçimin başlangıçtan sonra ertelenebilmesi ya da iptal edilebilmesi için sınırlı bir kural tasarlanabilir. Kurula yedek üye eklenmesi ve tutanak görüntüsünün özetinin arayüzden girilmesi de sandık yöntemini geliştirebilir.

Değerlendirmenin genişletilmesine yönelik ilk adım, SandikPlatformu için bir tehdit listesi hazırlanmasıdır. Ardından iki sözleşme statik çözümleme araçlarıyla taranabilir, testlerin hata bulma gücü mutasyon testiyle ölçülebilir ve bağımsız bir güvenlik incelemesi yaptırılabilir. Platform herkese açık bir test ağına yüklenerek işlem süresi ve eşzamanlı kullanım ölçülebilir. 1.000 seçmenden büyük listelerle yapılacak ölçümler, maliyetin aynı oranda artıp artmadığını gösterecektir. Seçmenlerle ve kurul üyeleriyle yapılacak bir kullanılabilirlik çalışması da gereklidir.

Gizlilik ve kimlik konusundaki öneriler daha kapsamlı bir araştırma gerektirmektedir. Seçmen kimliğinin sıfır bilgi ispatıyla gizlendiği yöntemler (Onur ve Yurdakul, 2023) ile açılmayan oyların kurtarılabildiği protokoller (Li vd., 2022) kapalı zarfın sınırlarını azaltmak için incelenebilir. Cüzdan adresinin gerçek seçmenle ilişkilendirilmesi, zincir dışında bir kimlik doğrulama sistemi gerektirir. İşlem ücretinin seçmen adına ödenmesi de katılımı kolaylaştırabilir. Sandık yönteminde kâğıt pusulalar korunduğundan, sonucun riski sınırlayan bir denetimle (Lindeman ve Stark, 2012) karşılaştırılması üzerinde çalışılabilir.

<!-- yorum: ÖĞRENCİNİN DEĞERLENDİRMESİ: Kapanış paragrafı yalnızca bulguları özetler. Çalışmanın sizce en değerli sonucunu ve önerilerden hangisine öncelik vereceğinizi bir iki cümleyle ekleyebilirsiniz. -->
Sonuç olarak çalışma, seçim kurallarının ve kayıtlarının, seçimi düzenleyen tarafa bütünüyle güvenilmeden nasıl denetlenebileceği sorusuna sınırlı bir yanıt vermektedir. Kuralların sözleşmede uygulanması, belirli değişikliklerin oylama başladıktan sonra reddedilmesini sağlamıştır. Kayıtların zincirde tutulması, yapılan işlemlerin izlenebilmesine olanak vermiştir. Buna karşılık listenin doğruluğu, seçmenin kimliği, seçmene baskı yapılıp yapılmadığı ve kâğıt oyların doğru sayılması sözleşmeyle güvence altına alınamamaktadır. Platform bu hâliyle, resmî bir seçimde kullanılmaya hazır bir sistem değil, yöntemlerin incelendiği bir uygulama ve değerlendirme ortamıdır.
