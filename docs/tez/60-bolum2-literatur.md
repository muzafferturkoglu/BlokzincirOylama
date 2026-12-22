# 2. LİTERATÜR ÖZETİ

Bu bölümde elektronik oylama, blokzincir tabanlı oylama ve sandık sonuçlarının aktarımı üzerine yapılan çalışmalar incelenmektedir. Önce elektronik oylamadan beklenen güvenlik özellikleri ve bunları sağlamak için geliştirilen protokoller, ardından uygulama deneyimleri ve blokzincir tabanlı öneriler ele alınmıştır. Son başlıklarda sandık sonuçlarının aktarımı ile Türkiye’deki çalışmalar özetlenmiş, bu çalışmanın literatürdeki yeri belirtilmiştir. Her konuda çalışmalar eskiden yeniye doğru aktarılmıştır.

Kaynaklar, akademik arama motorları ile Crossref, OpenAlex, arXiv ve DergiPark üzerinden Türkçe ve İngilizce anahtar sözcüklerle taranmıştır. Bu tarama, kuralları önceden belirlenmiş bir sistematik derleme değildir. Bölümde yalnızca tam metnine erişilebilen ve ilgili bölümleri okunan çalışmalara yer verilmiştir.

## 2.1 Elektronik Oylamadan Beklenen Güvenlik Özellikleri

Elektronik oylamadan beklenen özellikler, çalışmalarda farklı adlarla ve farklı kapsamlarla tanımlanmıştır. Fujioka vd. (1993, s. 245), güvenli bir gizli oylama için yedi özellik sıralamaktadır. Buna göre geçerli oyların tamamı doğru sayılmalı, kötü niyetli bir seçmen oylamayı bozamamalı ve oylar gizli kalmalıdır. Ayrıca kimse iki kez oy kullanamamalı, yalnızca hakkı olanlar oy verebilmeli, hiçbir şey oylamayı etkilememeli ve sonuç çarpıtılamamalıdır. Yazarlar, sayımı yapan merkezin ara sonucu bilmesini de oylamayı etkileyebilecek bir sorun olarak değerlendirmektedir.

Oyların gizli kalması, seçmenin baskıya karşı korunması için yeterli değildir. Juels vd. (2005, bölüm 1), baskı uygulayan kişinin seçmenden belirli bir yönde oy vermesini, oy kullanmamasını ya da gizli anahtarını vermesini isteyebileceğini varsaymaktadır. Seçmenin bu isteğe uyup uymadığı anlaşılamıyorsa sistem baskıya dayanıklı sayılmaktadır. Yazarlar makbuzsuzluğu ise daha dar bir özellik olarak ele almaktadır. Makbuzsuz bir sistemde seçmen, istese bile nasıl oy verdiğini başkasına kanıtlayamaz.

Sonucun denetlenebilmesi ayrı bir gereksinimdir. Rivest (2008, s. 3759) tarafından önerilen yazılımdan bağımsızlık ölçütü 1.1 başlığında açıklanmıştır. Rivest (2008, s. 3762), bu ölçütün güçlü biçiminde fark edilen bir hatanın seçim yinelenmeden düzeltilebilmesini de aramaktadır. Cortier vd. (2016, s. 779), doğrulanabilirliğin literatürdeki biçimsel tanımlarını ortak bir çerçevede karşılaştırmış ve bu tanımların aynı şeyi ifade etmediğini göstermiştir. Bernhard vd. (2017, bölüm 2.1.3), uçtan uca doğrulanabilirliği üç koşulla tanımlamaktadır. Seçmen, tercihinin doğru kaydedildiğini ve oyunun sayıma alındığını denetleyebilmelidir. Toplanan oyların sonuca doğru katıldığını ise herkes denetleyebilmelidir. Aynı çalışma, sonucun doğruluğuna ilişkin kanıt sunmak ile oyların gizliliğini korumak arasında bir gerilim bulunduğunu belirtmektedir.

## 2.2 Kriptografik Oylama Protokolleri

Kriptografik oylama protokolleri, seçmen ile oyu arasındaki bağı gizlerken sayımın denetlenmesini sağlamayı amaçlar. Chaum (1981, s. 84), bir iletinin kimden geldiğini gizleyen bir yöntem önermiş ve bunun seçimlerde de kullanılabileceğini belirtmiştir. Öneride oy pusulaları, kayıtlı seçmenlerin takma adlarıyla imzalanır ve gönderen belli olmadan iletilir. Böylece sayım, isteyen herkes tarafından denetlenebilir.

Fujioka vd. (1993, s. 244–248), gizliliği ve ara sonucun bilinmemesini büyük seçimlere uygun tek bir yöntemde birleştirmiştir. Seçmen oyunu taahhüt eder, yönetici taahhüdü içeriğini görmeden kör imzayla onaylar ve oy, göndereni gizleyen bir kanaldan iletilir. Oylama bitince seçmen anahtarını açıklar ve oy sayılır. Yöntemin bir sonucu, seçmenin oylama bittikten sonra yeniden işlem yapmak zorunda kalmasıdır.

Adida (2008, s. 335), web üzerinden çalışan ve herkesin denetleyebildiği Helios sistemini geliştirmiştir. Çalışmaya göre sunucu bütünüyle ele geçirilse bile seçim sonucunun doğruluğu denetlenebilir. Buna karşılık sunucu seçim bitmeden ele geçirilirse oyların gizliliği bozulabilir (s. 345). Adida (2008, s. 335) baskı sorununu çözmeyi hedeflememekte, sistemi baskının önemli bir sorun olmadığı yerel kulüpler, çevrim içi topluluklar ve öğrenci temsilciliği seçimleri için önermektedir.

Bu üç çalışmada sayımı yapan tarafa duyulan güven azaltılmıştır. Ancak gönderenin gizlendiği kanal, sunucu ya da seçmenin yeniden işlem yapması gibi başka varsayımlar gerekmiştir. Blokzincir tabanlı çalışmalar da benzer varsayımlarla karşılaşmaktadır.

## 2.3 İnternet Üzerinden Oylama Deneyimleri

Kuramsal olarak tanımlanan özelliklerin uygulamada korunması ayrı bir sorundur. Springall vd. (2014), Estonya’nın internet üzerinden oylama sistemini seçim sırasında yerinde gözlemlemiş, kodunu incelemiş ve bir kopyasını kurarak saldırı denemeleri yapmıştır. Seçmenin bilgisayarına yerleştirilen zararlı yazılım, kimlik kartı ve telefonla doğrulama önlemlerini aşarak oyu değiştirebilmiştir. Sayım sunucusuna yerleştirilen yazılım da sonucu değiştirebilmiştir (s. 704). Yazarlar sorunların temel mimari tercihlerden kaynaklandığını belirtmekte ve sistemin kullanımına son verilmesini önermektedir.

Gaudry ve Golovnev (2020, bölüm 2.1), Moskova’daki oylama için yayımlanan kaynak kodda şifreleme anahtarlarının 256 bitten kısa olduğunu belirlemiş ve gizli anahtarları hesaplamıştır. Bu sistem Ethereum blokzincirini de kullanmaktadır. Hata zincirde ya da akıllı sözleşmede değil, oyların şifrelenmesindedir.

Haines vd. (2020, s. 644–645), İsviçre için geliştirilen sistemin kriptografik ispatlarını incelemiştir. İncelemede birden çok bağımsız hata bulunmuştur. Bunlardan biri, kullanılan parametrelerin nasıl üretildiğini gösteren bir kanıtın sunulmamasıdır. Yazarlar bulunan hataların, doğrulamadan geçen oy değişikliklerine yol açabildiğini göstermiştir.

Specter vd. (2020, s. 1535), Amerika Birleşik Devletleri’nde kullanılan Voatz uygulamasını tersine mühendislikle çözümlemiştir. Sistemin blokzincir kullanmasının, sunucuya yönelik saldırılara karşı koruma sağlamasının olası olmadığı sonucuna varılmıştır. Oy, zincire doğrudan değil, bir sunucu üzerinden gönderilmektedir (s. 1540).

Bu örneklerde açıklar seçmenin cihazında, şifrelemede, ispatlarda ya da sunucuda ortaya çıkmıştır. Bu nedenle değiştirilmesi zor bir kayıt kullanılması tek başına yeterli değildir. Kayda giren oyun seçmenin tercihiyle aynı olduğu ayrıca gösterilmelidir.

## 2.4 Blokzincir Tabanlı Oylama

Blokzincir, oylama çalışmalarında çoğunlukla herkesin okuyabildiği ve sonradan değiştirilmesi zor bir kayıt olarak, akıllı sözleşmeler ise oylama kurallarını uygulayan ortam olarak kullanılmıştır. Bu başlıkta önce önerilen sistemlerin gizliliği nasıl sağladığı ve ne kadar ölçeklenebildiği incelenmekte, ardından bu yaklaşıma yöneltilen eleştiriler aktarılmaktadır.

### 2.4.1 Yaklaşımlar ve Gizlilik Çözümleri

McCorry vd. (2017, bölüm 1), sayım için bir otoriteye gerek duymayan bir protokolü Ethereum üzerinde gerçekleştirmiştir. Bu protokolde bir seçmenin oyu, ancak diğer bütün seçmenler anlaşırsa öğrenilebilir. Çalışma iki seçenekli oylamalarla sınırlıdır. Ayrıca son seçmen sonucu herkesten önce hesaplayabilmektedir. Yazarlar bu durumu, seçmenlerin şifreli oylarını önceden taahhüt ettiği isteğe bağlı bir aşamayla sınırlamıştır (bölüm 2).

Dagher vd. (2018, s. 97), üniversite ölçeği için BroncoVote sistemini geliştirmiştir. Oylar homomorfik olarak şifrelenmekte, böylece tek tek çözülmeden toplanabilmektedir. Şifreleme, toplama ve çözme işlemleri ayrı bir sunucuda yapıldığından (s. 99) oyların gizliliği bu sunucuya bağlıdır.

McCorry vd. (2021, s. 1), blokzinciri merkeziyetsiz oylama, merkezî uzaktan oylama ve merkezî sandık başı oylaması için ayrı ayrı ele almıştır. Çalışma, blokzincirin yalnızca kayıt yayımlamak için değil, protokolün doğru yürütülmesini sağlamak için de kullanılabileceğini göstermektedir. Damle vd. (2021, bölüm 2), oyunu açmak için seçmenin ikinci kez işlem yapmasını gerektiren yöntemleri büyük seçimler için gerçekçi bulmamaktadır. Önerdikleri sistemde çözme anahtarlarını, güvence yatıran gözetmenler saklar.

Taş ve Tanrıöver (2021, s. 1), yöneticilerin ve madencilerin ara sonucu görmesini engelleyen iki katmanlı bir model önermiştir. Oylar özel bir Ethereum ağında homomorfik olarak şifrelenir ve parçalara bölünerek düğümlere dağıtılır. Bir veriye ulaşmak için belirli sayıda düğümün bir araya gelmesi gerekir (s. 10).

Li vd. (2022, bölüm I), kendi kendini sayan protokollerde sonucu önceden gören bir seçmenin, sonuçtan memnun kalmazsa oyunu açıklamayabileceğine dikkat çekmektedir. Önerilen protokol, böyle bir oyun diğer seçmenlerce kurtarılmasına olanak verir (bölüm IV). Homoliak vd. (2023, özet) de McCorry vd.’nin yaklaşımını ikiden çok seçeneğe genişletmiş ve oylamayı yarıda bırakan katılımcılara karşı dayanıklı duruma getirmiştir.

Onur ve Yurdakul (2023, bölüm 1), seçmenin kimliğini sıfır bilgi ispatıyla gizleyen ElectAnon protokolünü geliştirmiştir. Oylar önce taahhüt edilmekte, sonra açılmaktadır. Süresi içinde açılmayan oylar sayılmaz (bölüm 4.5). Seçmen kimlikleri bir Merkle ağacında tutulur. Yazarlar, ağacın kökünü zincir dışında hesaplayan otoriteye güvenmek gerektiğini belirtmekte ve bu güveni azaltmak için kökün doğru hesaplandığının zincirde ispatlanmasını önermektedir (bölüm 5.2).

İncelenen çalışmalarda gizlilik üç yoldan sağlanmaktadır. Kendi kendini sayan protokoller güçlü gizlilik sunar, ancak ek bir kurtarma aşaması yoksa katılımcıların süreci yarıda bırakmasından etkilenir. Şifreli oyların sunucu, gözetmen ya da düğümler tarafından çözüldüğü sistemlerde bu taraflara güvenmek gerekir. Taahhüt ve açma yönteminde ise ara sonuç gizlenir, buna karşılık seçmen iki kez işlem yapar ve ek bir önlem alınmazsa oy açıldığında kimin verdiği görülür.

### 2.4.2 Maliyet ve Ölçeklenebilirlik

McCorry vd. (2017, Tablo 1), 40 katılımcılı denemede seçmenin işlemleri için yaklaşık 3,3 milyon gas harcandığını bildirmiştir. Blok gas sınırı nedeniyle güvenli üst sınır olarak yaklaşık 50 seçmen önerilmektedir (bölüm 6). Dagher vd. (2018, s. 103), pusulaya eklenen her seçeneğin oy verme maliyetini yaklaşık 10.000 gas artırdığını ölçmüştür.

Khan vd. (2020, bölüm 5 ve 6), maliyet yerine başarımı incelemiştir. İzinli ve izinsiz zincirlerde yapılan deneylerde blok üretim hızının ve blok boyutunun işlemlerin onaylanma hızını etkilediği görülmüştür. Yazarlar bu değişkenler arasında bir ödünleşim bulunduğunu belirtmektedir.

Homoliak vd. (2023, bölüm 5), blok sınırı 10 milyon gas alındığında sistemlerinin 135 katılımcıyı ve yedi seçeneği destekleyebildiğini hesaplamıştır. Katılımcı sayısının, sistem genişletilerek artırılabileceği de belirtilmektedir (özet). Onur ve Yurdakul (2023, bölüm 7), oyun taahhüt edilmesinin yaklaşık 315.000 gas harcadığını ve bu değerin seçmen sayısıyla değişmediğini ölçmüştür. Yazarlar sistemin 1.000.000 seçmene kadar çalıştığını bildirmekte, ancak bu büyüklükteki bir seçimin Ethereum üzerindeki maliyetini fazla yüksek bulmaktadır (bölüm 7.2).

Bu değerler doğrudan karşılaştırılamaz. Çalışmalar farklı yıllarda, farklı ağ kurallarıyla ve farklı gizlilik düzeyleriyle yapılmıştır. Ölçülen işlemler de aynı değildir. Yine de ortak bir eğilim görülmektedir. Gizlilik güçlendikçe zincirde yapılan hesaplama, seçmen sayısı arttıkça da listenin ve oyların işlenmesi belirleyici olmaktadır.

### 2.4.3 Eleştiriler ve Derleme Çalışmaları

Blokzincirin seçimlerde gerekli olup olmadığı tartışmalıdır. Bernhard vd. (2017), McCorry vd. (2021) ve Park vd. (2021) tarafından dile getirilen itirazlar 1.1 başlığında özetlenmiştir. Dricot ve Pereira (2018, bölüm VIII), hakemli olmayan ön baskılarında dağıtık bir defterin saydamlığa, denetlenebilirliğe ve hizmetin kesintiye dayanıklı olmasına katkı verebileceğini belirtmektedir. Aynı çalışmada incelenen, küçük seçimlere yönelik Ethereum tabanlı bir sistemin ise blokzincir olmadan da kurulabileceği ifade edilmektedir.

Taş ve Tanrıöver (2020, s. 1–2), 63 çalışmayı incelemiştir. Derlemeye göre blokzincir verilerin değiştirilmesini önlemeye katkı verebilir, gizlilik ve işlem hızı ise en sık vurgulanan sorunlardır. Park vd. (2021, s. 1), zararlı yazılım ve hizmet engelleme gibi saldırıların blokzincir tabanlı sistemlerde de etkili olmayı sürdürdüğünü vurgulamaktadır. Benabdallah vd. (2022, s. 70755), önerilen çözümlerin yalnızca birkaçının gerçekte uygulandığını, hiçbirinin büyük ölçekte denenmediğini belirtmektedir.

Hajian Berenjestanaki vd. (2024), 252 çalışmayı derlemiştir. Yarar olarak çalışmaların %88,89’unda güvenlik, %71,43’ünde saydamlık anılmaktadır (s. 15). Sorun olarak ise en çok gizlilik (%42,86), güvenlik (%41,27) ve ölçeklenebilirlik (%34,52) öne çıkmaktadır (s. 17). Baskıya karşı koruma (%8,33) ve kullanılabilirlik (%7,14) sorunlar arasında daha az ele alınmıştır. Güvenliğin hem yarar hem sorun olarak öne çıkması, blokzincir kullanılmasının güvenliği kendiliğinden sağlamadığını düşündürmektedir.

## 2.5 Sandık Sonuçlarının Aktarımı ve Denetlenmesi

Oylar kâğıt üzerinde verildiğinde seçmenin kendi cihazına ilişkin riskler bulunmaz. Buna karşılık sandıklarda sayılan sonuçların değişmeden birleştirilmesi gerekir. Lindeman ve Stark (2012, bölüm I), kâğıt kayıtların bir bölümünün elle incelendiği riski sınırlayan denetimi açıklamaktadır. Bu denetim sonucun doğru olduğunu garanti etmez, ancak yanlış bir sonucun düzeltilme olasılığını yükseltir. Yapılabilmesi için seçmenlerin denetleyebildiği kayıtların bulunması gerekir.

Callen ve Long (2015, s. 354–355), Afganistan’da 471 oy verme merkezini kapsayan bir saha deneyi yapmıştır. Merkezlerin bir bölümüne, sonuçların birleştirme öncesinde ve sonrasında fotoğraflanarak karşılaştırılacağı bildirilmiştir. Bu duyuru, siyasi bakımdan güçlü adayların oylarını yaklaşık %25 azaltmıştır. Callen vd. (2016, s. 4), Uganda’da benzer bir duyurunun sonuç tutanaklarının yasaya uygun biçimde asılma sıklığını artırdığını bulmuştur. İki çalışma da sandık sonucunun başkalarınca karşılaştırılabilmesinin davranışı etkilediğini göstermektedir.

Sonuçların birleştirilmesi yalnızca hileye değil, hataya da açıktır. Lie vd. (2024, s. 314), sandık sonuçlarının elle toplanıp birleştirilmesini zaman alan ve hata yapılabilen bir iş olarak nitelendirmektedir. Bu nedenle sonuç girişinde hatanın fark edilip düzeltilebilmesi de önemlidir.

Sandık sonuçlarının blokzincire yazılması düşüncesi yeni değildir. Hanifatunnisa ve Ismail (2020, s. 354), her oy verme yerinin kendi sayım sonucunu kaydettiği ve diğer düğümlere dağıttığı bir sistem geliştirmiştir. Oy verme yeri, adayların oy sayılarını özel anahtarıyla imzalayarak bir blok oluşturur. Diğer düğümler imzayı ve bloğun önceki bloklarla bağını denetler (s. 356–358). Yazarlar bloğun içeriğini anlatırken tanıkların imzalarını da saymaktadır (s. 356). Ancak imzalama ve doğrulama adımları yalnızca oy verme yerinin imzası için açıklanmıştır.

Tu vd. (2023, s. 808) sandık başında yapılan oylamayı ele almıştır. Bu çalışmada oy kâğıtla değil, sandık başındaki elektronik bir sistemle verilmekte ve seçmen biyometrik verisiyle tanınmaktadır.

Lie vd. (2024, s. 319), Endonezya’daki sandık sonuçları için bir sistem geliştirmiştir. Sandık görevlisi oy toplamlarını ve resmî sonuç formunun görüntüsünü sisteme girer. Görüntü dağıtık bir dosya sisteminde saklanır, adresi oy toplamlarıyla birlikte zincire yazılır. Her sandığın yetkili cüzdanı yalnızca bir kez giriş yapabilir (s. 325).

Bu çalışmalar, sandık sonucunun birden çok tarafça karşılaştırılabilir duruma getirilmesine odaklanmaktadır. Girilen sonucun doğruluğunu kimin onayladığı ise ayrı bir sorudur. Lie vd. (2024) bu görevi tek bir yetkiliye vermektedir. Hanifatunnisa ve Ismail (2020) tanık imzalarına yer vermekte, ancak tanıkların sonucu nasıl onayladığını açıklamamaktadır.

## 2.6 Türkiye’deki Çalışmalar ve Hukuki Çerçeve

Türkiye’de seçimler gizli oy ve açık sayım esaslarına göre yapılır (298 sayılı Kanun, 1961, m. 2). Sandık sonuç tutanağı iki nüsha düzenlenir, sandık kurulu başkanı ve üyeleri tarafından imzalanır ve mühürlenir (298 sayılı Kanun, 1961, m. 105). Sonucun birden çok kişi tarafından onaylanması bu yönüyle mevcut uygulamada da vardır.

Seçimlerin yönetiminde 22 Temmuz 2007 seçimlerinden bu yana SEÇSİS kullanılmaktadır (Erol, 2021, s. 428). Aydın (2022, s. 716), bunun bir elektronik oylama sistemi değil, seçim işlemlerinin yürütüldüğü bir yönetim sistemi olduğunu vurgulamaktadır.

Çabuk vd. (2018, s. 133), blokzincirin elektronik oylamaya uygunluğunu değerlendirmiş ve uzaktan katılımı mevcut teknolojiyle yeterince güvenli bulmamıştır. Gerekçe olarak seçmen cihazının ele geçirilebilmesi, kriptografik anahtarın kötüye kullanılabilmesi ve kimlik doğrulamadaki riskler gösterilmektedir. Bulut vd. (2019, s. 185) ise Türkiye’deki seçimler için, oy verme merkezlerini farklı düzeylerdeki zincirlere ayıran bir mimari önermiştir. Gerekçe, bütün ülkeyi kapsayan tek bir zincirde oy verme merkezleri arasındaki gecikmenin eşzamanlamayı yavaşlatmasıdır. Öneri kuramsal düzeydedir, uygulanması ve ölçülmesi sonraki çalışmalara bırakılmıştır (s. 187).

Gürfidan ve Akçay (2020, s. 148), hazır bir blokzincir ağı kullanmak yerine blok yapısını C# diliyle kendileri kodlamıştır. Yazarlar, seçmen kimlik numaraları şifrelendiği için kimin hangi karara oy verdiğinin anlaşılamadığını ileri sürmektedir (s. 155). Taş ve Tanrıöver (2021) tarafından önerilen iki katmanlı model 2.4.1 başlığında açıklanmıştır.

Diri ve Yalçınkaya (2022, s. 49), blokzincirin yapısının kişisel verilere ilişkin silme ve düzeltme haklarıyla uyumsuzluk gösterdiğini belirtmektedir. Çalışmada, kişisel verilerin blokzincirde saklanmamasına yönelik öneriler de aktarılmaktadır (s. 47).

Birol vd. (2024), elektronik oy ile kâğıt oyu aynı blokzincirde birleştiren VOTEMAT sistemini geliştirmiştir. Uzaktan oy veren seçmen kimlik kartı ve yüz tanıma ile doğrulanmaktadır (s. 2016). Kâğıt oylar, oylama bittikten sonra görevlilerce sisteme tek tek girilmektedir (s. 2029). Bu çalışma, kâğıt oyu blokzincirle ilişkilendirmesi bakımından bu tezdeki sandık tutanağı yöntemine yakındır. Girişlerin birden çok görevli tarafından onaylanmasına ilişkin bir açıklamaya ise incelenen metinde rastlanmamıştır.

## 2.7 Çalışmaların Karşılaştırılması ve Bu Çalışmanın Yeri

Tam metni incelenen blokzincir tabanlı sistemler Tablo 2.1’de karşılaştırılmıştır. Tablo, sistemlerin hangisinin daha iyi olduğunu göstermez. Her satırda gizliliğin nasıl sağlandığı ve bunun karşılığında kime güvenildiği verilmiştir. Bu çalışmaya ait satır açık oy ve kapalı zarf yöntemlerini kapsar. Açık oyda oy gizliliği sağlanmaz.

Sandık sonucunu ya da kâğıt oyu blokzincirle ilişkilendiren üç çalışma, sandık tutanağı yöntemiyle Tablo 2.2’de karşılaştırılmıştır. Tabloda, okunan metinde bulunamayan bilgiler “açıklanmıyor” olarak belirtilmiştir.

Karşılaştırma, bu çalışmada kullanılan bileşenlerin daha önce de ele alındığını göstermektedir. Akıllı sözleşmeyle oylama, taahhüt ve açma yöntemi ve sandık sonuçlarının zincire yazılması önceki çalışmalarda bulunmaktadır. Sandık sonucunun birden çok kişi tarafından imzalanması düşüncesine de rastlanmaktadır (Hanifatunnisa ve Ismail, 2020, s. 356). Merkle kökünü hesaplayan otoriteye güvenme sorunu Onur ve Yurdakul (2023) tarafından tanımlanmıştır. Platform, incelenen protokollerin bir bölümünün sağladığı oylama sonrası gizliliği sunmamaktadır. Lie vd.’nin sisteminde bulunan tutanak görüntüsü de platformda yoktur.

Tablo 2.1: Blokzincir tabanlı oylama sistemlerinin karşılaştırılması

<!-- genislik: 3.3 2.7 3.6 2.9 3.0 -->
| Çalışma | Ortam | Gizlilik yöntemi | Güvenilen taraf | Bildirilen kapsam |
|---|---|---|---|---|
| McCorry vd. (2017) | Ethereum | Kendi kendini sayan protokol | Sayım için otorite yok | ≈50 seçmen, iki seçenek |
| Dagher vd. (2018) | Ethereum test ağı | Homomorfik şifreleme | Şifreleme sunucusu | Üniversite ölçeği |
| Damle vd. (2021) | Ethereum | Gözetmen anahtarıyla şifreleme | Gözetmenler | Hesapla değerlendirme |
| Taş ve Tanrıöver (2021) | Özel Ethereum ağı | Homomorfik şifreleme, gizli paylaşım | Belirli sayıda düğüm | Benzetim |
| Li vd. (2022) | Nesnelerin interneti | Kendi kendini sayan protokol | Sayım için otorite yok | Üç cihazda deneme, özel ağ |
| Homoliak vd. (2023) | Ethereum tabanlı | Kendi kendini sayan protokol | Sayım için otorite yok | 135 katılımcı (temel sürüm) |
| Onur ve Yurdakul (2023) | Yerel Ethereum ağı | Sıfır bilgi ispatı, taahhüt ve açma | Seçmen ağacını kuran otorite | 1.000.000 seçmen |
| Birol vd. (2024) | Özel ağ | Kimliğin oydan ayrı tutulması | Sunucu ve görevliler | Kavram ispatı |
| Bu çalışma | Yerel Ethereum ağı | Kapalı zarfta, oylama süresince | Listeyi yükleyen yetkili | 1.000 seçmenle ölçüm |

Bu çalışma üç noktaya odaklanmaktadır. Birincisi, güven varsayımları farklı olan açık oy, kapalı zarf ve sandık tutanağı yöntemleri aynı büyüklükteki seçimlerde ölçülmektedir. İkincisi, seçmen kaydının Merkle köküyle temsil edilmesi ile sözleşmede saklanması arasındaki maliyet farkı aynı platformun iki sürümünde incelenmektedir. Üçüncüsü, sandık sonucunun kesinleşmesi birden çok kurul üyesinin aynı girişine bağlanmakta ve bu kuralın sınırları denenmektedir.

Tablo 2.2: Kâğıt oyu blokzincirle ilişkilendiren çalışmaların karşılaştırılması

<!-- genislik: 2.7 3.4 3.1 2.9 3.4 -->
| Özellik | Hanifatunnisa ve Ismail (2020) | Lie vd. (2024) | Birol vd. (2024) | Bu çalışma |
|---|---|---|---|---|
| Zincire yazılan bilgi | Sandık toplamı ve imza | Sandık toplamı ve form görüntüsünün adresi | Kâğıt oylar tek tek | Sandık toplamı |
| Girişi yapan | Sandığın düğümü | Sandığın yetkili cüzdanı | Yetkili görevliler | Sandık kurulunun üyeleri |
| Birden çok kişinin onayı | Tanık imzası anılıyor, işleyişi açıklanmıyor | Yok | Açıklanmıyor | Onay eşiği kadar üyenin aynı girişi |
| Girişin düzeltilmesi | Açıklanmıyor | Yok | Açıklanmıyor | Kesinleşene kadar var |
| Tutanak görüntüsü | Açıklanmıyor | Var | Açıklanmıyor | Yok |
| Deneme ortamı | Aynı ağdaki bilgisayarlar | Ethereum test ağı | Özel ağ | Yerel ağ |

Bu noktaların önceki çalışmalarda hiç ele alınmadığı ileri sürülmemektedir. Tarama sistematik değildir ve sandık sonuçlarının blokzincirle aktarımı konusundaki bazı çalışmaların tam metnine erişilememiştir. Bu nedenle sonucun birden çok üyenin aynı girişiyle kesinleştirilmesinin daha önce uygulanıp uygulanmadığı konusunda bir sonuca varılmamıştır. Literatürde açık kalan kimlik doğrulama, baskıya dayanıklılık ve kullanılabilirlik sorunları bu çalışmada da çözülmemiştir.
