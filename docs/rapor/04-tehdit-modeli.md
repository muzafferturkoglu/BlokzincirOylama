# Tehdit Modeli

> Hazırlanma tarihi: 21.11.2026 · Güncelleme: 26.11.2026 (gizli oy) · Sözleşme: `OylamaPlatformu.sol` (sürüm 0.2.0) · Testler: `blockchain/test/OylamaPlatformu.test.js` (95 test)

Bu bölüm, sistemdeki her rolün hangi hileleri deneyebileceğini, sistemin bunlara nasıl karşılık verdiğini ve bunun hangi otomatik testle kanıtlandığını listeler.

## Özet

**Sistemin temel güvencesi:** Kurallar akıllı sözleşmede yazılıdır ve sözleşme yüklendikten sonra değiştirilemez. Platformun bir sahibi ya da "süper yöneticisi" yoktur. Her seçimin yöneticisi yalnızca kendi seçiminde, yalnızca seçim başlamadan önce ve yalnızca izin verilen işlemleri yapabilir. Oylama başladığında yönetici dahil kimse kurallara müdahale edemez.

| Sonuç | Anlamı | Tehdit sayısı |
|---|---|---:|
| ✅ **Engellenir** | Sözleşme işlemi reddeder (25'i otomatik testle kanıtlanmıştır; 4'ü — T-28, T-30, T-31, G-05 — tasarım gereği uygulanamaz) | 29 |
| 🔍 **Tespit edilir** | Sözleşme engelleyemez, ancak her şey zincirde açık olduğu için gözlemciler fark edebilir (T-14 kısmen) | 8 |
| ⚠️ **Kapsam dışı** | Bilinen sınır; raporda tartışılır, gelecek çalışma önerisi vardır (T-16, K-01…K-06 ve G-07) | 8 |

Sürüm 0.2.0 ile eklenen **isteğe bağlı gizli oy (kapalı zarf)** için ayrı tehditler [bölüm 5b](#5b-gizli-oy-kapalı-zarf)'dedir (G-01…G-08).

## Roller

| Rol | Güvenilir mi? | Açıklama |
|---|---|---|
| **Yönetici** | Hayır | Seçimi kuran kişi. Kötü niyetli olabileceği varsayılır. |
| **Bölge görevlisi** | Hayır | Seçmen listesini yükleyen kişi. Kötü niyetli olabileceği varsayılır. |
| **Seçmen** | Hayır | Birden fazla oy kullanmaya, başka bölgeden oy vermeye çalışabilir. |
| **Dışarıdan biri** | Hayır | Hiçbir rolü olmayan herhangi bir cüzdan sahibi. |
| **Blokzincir ağı** | Kısmen | Ethereum ağının kurallarına uyduğu varsayılır (bkz. T-29). |

## 1. Kötü niyetli yönetici

| # | Tehdit | Sonuç | Sistemin karşılığı | Kanıtlayan test |
|---|---|---|---|---|
| T-01 | Oylama sırasında sonuçlar işine gelmeyince seçimi **iptal etmek** | ✅ | Seçim başladıktan sonra iptal reddedilir (`SecimBasladi`) | *KİLİT: başlamış seçimi kimse durduramamalı (yönetici bile)* |
| T-02 | Oylama sırasında **süreyi uzatmak veya kısaltmak** | ✅ | Başladıktan sonra saat değişikliği reddedilir | *KİLİT: seçim başladıktan sonra saat değişikliğini reddetmeli* |
| T-03 | Oylama sırasında **adayı listeden çıkarmak / aday eklemek** | ✅ | Başladıktan sonra pusula değiştirilemez | *KİLİT: seçim başladıktan sonra adaylar ve bölgeler değiştirilemez* · *KİLİT: seçim başladıktan sonra pusula eklenemez* |
| T-04 | Oylama sırasında **yeni bölge açmak** veya **görevli değiştirmek** | ✅ | Başladıktan sonra reddedilir | *KİLİT: seçim başladıktan sonra bölge eklenemez* · *KİLİT: seçim başladıktan sonra görevli değiştirilemez* |
| T-05 | Oylama sırasında **seçmen listesine kendi adamlarını eklemek** | ✅ | Başladıktan sonra liste değiştirilemez | *KİLİT: seçim başladıktan sonra liste başlatılamaz ve adres yayınlanamaz* |
| T-06 | Verilmiş **oyları değiştirmek veya silmek** | ✅ | Sözleşmede oy sayılarını değiştiren tek işlev `oyVer`'dir; oyları azaltan veya silen bir işlev yoktur | *oylar hem bölge bölge hem de toplamda doğru sayılmalı* |
| T-07 | **Başka birinin seçimine** müdahale etmek | ✅ | Her işlem, işlemi yapanın o seçimin yöneticisi olduğunu kontrol eder (`YalnizcaYonetici`) | *yönetici olmayan kişinin değiştirmesini reddetmeli* · *yönetici olmayan kişinin pusula eklemesini reddetmeli* · *pusula başka bir seçimin bölgesine bağlanamaz* |
| T-08 | Seçim başlamadan önce **seçimi sürekli ertelemek** veya **çok kısa bir oylama süresi** belirlemek | 🔍 | Başlamadan önce izin verilir; ancak her değişiklik zincirde kayıt notu bırakır (`SecimSaatleriGuncellendi`) ve herkes görebilir | *kayıt notu (event) yayınlamalı* · *yönetici başlamadan önce saatleri değiştirebilmeli* |

## 2. Kötü niyetli bölge görevlisi

| # | Tehdit | Sonuç | Sistemin karşılığı | Kanıtlayan test |
|---|---|---|---|---|
| T-09 | **Başka bölgenin** seçmen listesini değiştirmek | ✅ | Görevli yalnızca kendi bölgesinde yetkilidir (`YalnizcaBolgeYetkilisi`) | *görevli BAŞKA bölgenin listesine dokunamamalı* |
| T-10 | Kendini **başka bölgeye görevli atamak** | ✅ | Görevli atama yalnızca yöneticiye açıktır | *yönetici olmayan kişi görevli atayamamalı (görevlinin kendisi bile)* |
| T-11 | Beyan ettiği sayıdan **fazla adres yayınlamak** | ✅ | Reddedilir (`FazlaSecmenYayinlandi`) | *beyan edilen sayıdan fazla adres yayınlanamamalı* |
| T-12 | Listeyi **yarım bırakmak** (bir kısım seçmeni gizlemek) | ✅ | Listesi tam yayınlanmamış bölgede **hiç kimse** oy kullanamaz; hile seçimi bozar ama sonucu değiştiremez | *LİSTE: listesi tam yayınlanmamış bölgede kimse oy verememeli* |
| T-13 | Yayınladığı listeden **farklı bir parmak izi** kaydetmek (gizli seçmen eklemek) | 🔍 | Sözleşme notları okuyamadığı için engelleyemez. Şeffaflık panelindeki **"Seçmen listesini doğrula"** aracı, notlardan parmak izini yeniden hesaplayıp karşılaştırır *(arayüzde mevcut)* | Arayüz: Şeffaflık paneli → Seçmen listesi doğrulama |
| T-14 | Aynı kişiyi **iki bölgeye** kaydetmek | ✅ / 🔍 | Aynı pusulada ikinci oy engellenir (✅). Ancak bölgeye özel iki farklı pusulada (ör. iki ayrı milletvekili pusulası) oy verebilir; bu durum panelin **çift kayıt kontrolüyle** tespit edilir (🔍) | *TEK OY: görevli hatasıyla iki bölgeye kayıtlı seçmen bile ikinci kez oy verememeli* |
| T-15 | Seçim başlamadan önce listeyi yeniden yükleyerek **seçmen çıkarmak** | 🔍 | Başlamadan önce izin verilir (hata düzeltme için); her yükleme yeni bir liste sürümü ve kayıt notu bırakır. Seçmen "Oy verebileceğim pusulalar" sayfasında listede olup olmadığını görebilir | *liste baştan yüklenince eski liste geçersiz olmalı (sürüm artar, sayaç sıfırlanır)* |
| T-16 | Listeye **açıkça sahte (kendine ait) adresler** eklemek | ⚠️ | Blokzincir "bu adres gerçek bir kişiye mi ait?" sorusunu cevaplayamaz. Seçmen sayısı ve liste herkese açık olduğu için gerçek kayıtlarla karşılaştırılabilir, ancak çözüm zincir dışında **kimlik doğrulamadır** | — |

## 3. Kötü niyetli seçmen

| # | Tehdit | Sonuç | Sistemin karşılığı | Kanıtlayan test |
|---|---|---|---|---|
| T-17 | Aynı pusulaya **iki kez oy** vermek | ✅ | Pusula başına tek oy (`ZatenOyKullanildi`) | *TEK OY: aynı pusulaya ikinci oy reddedilmeli* |
| T-18 | İkinci oyu **başka bölgeden** vermeyi denemek | ✅ | "Oy kullandı" kaydı bölgeye değil pusulaya bağlıdır | *TEK OY: görevli hatasıyla iki bölgeye kayıtlı seçmen bile ikinci kez oy verememeli* |
| T-19 | **Kayıtlı olmadığı bölgeden** oy vermek ("Ankara'dayım" demek) | ✅ | Merkle kanıtı o bölgenin listesine karşı doğrulanır (`ListedeYok`) | *LİSTE: İzmir'e kayıtlı seçmen Ankara bölgesinden oy verememeli* |
| T-20 | Bölgesinde **geçerli olmayan pusulaya** oy vermek | ✅ | Reddedilir (`PusulaBuBolgedeGecersiz`) | *BÖLGE: Ankara milletvekili pusulasına İzmir'den oy verilemez* |
| T-21 | Oylama **başlamadan** veya **bittikten sonra** oy vermek | ✅ | Blokzincirin saatiyle kontrol edilir | *oylama başlamadan oy verilememeli* · *oylama bittikten sonra oy verilememeli* |
| T-22 | **Var olmayan bir seçeneğe** oy vermek | ✅ | Reddedilir (`GecersizSecenek`) | *var olmayan seçeneğe oy verilememeli* |

## 4. Dışarıdan biri

| # | Tehdit | Sonuç | Sistemin karşılığı | Kanıtlayan test |
|---|---|---|---|---|
| T-23 | Listede olmadan **oy vermek** | ✅ | Reddedilir (`ListedeYok`) | *LİSTE: listede olmayan kişi oy verememeli* |
| T-24 | **Başka bir seçmenin kanıtını** kopyalayıp onun yerine oy vermek | ✅ | Kanıt, işlemi gönderen cüzdanın adresiyle birlikte doğrulanır; başkasının kanıtı işe yaramaz | *LİSTE: başkasının kanıtını kullanarak oy verilememeli* |
| T-25 | Seçmen listesine **kendini eklemek** | ✅ | Liste yalnızca yönetici veya bölge görevlisi tarafından yüklenebilir | *ilgisiz biri listeyi başlatamamalı ve adres yayınlayamamalı* |
| T-26 | Çok büyük bir pusula ile sistemi **tıkamak** | ✅ | Seçenek sayısı 2–50 ile sınırlıdır; oy verme işleminde uzun döngü yoktur | *50 seçeneğe izin vermeli, 51 seçeneği reddetmeli* |
| T-27 | **Sahte bir web sitesi** kurup seçmene yanlış aday göstermek | 🔍 | Oy zincire kaydedildiği için seçmen **"Oyumu doğrula"** sayfasında (veya doğrudan zincirden) oyunun hangi seçeneğe gittiğini kontrol edebilir *(arayüzde mevcut)* | Arayüz: Oyumu doğrula sayfası |

## 5. Ağ ve genel tehditler

| # | Tehdit | Sonuç | Açıklama |
|---|---|---|---|
| T-28 | Sözleşme koduna sonradan **arka kapı eklemek** | ✅ | Sözleşme **güncellenemez** şekilde tasarlanmıştır (bilinçli tercih). Hata bulunursa yeni sürüm yüklenir; devam eden seçimler etkilenmez. |
| T-29 | Ağdaki blok üreticilerinin **blok saatiyle** küçük oynamalar yapması | 🔍 | Ethereum blok saatleri yalnızca birkaç saniye oynatılabilir. Bu, yalnızca başlangıç/bitiş anına saniyeler kala verilen oyları etkileyebilir; saatlerce süren bir seçimde ihmal edilebilir düzeydedir. |
| T-30 | Sayaçlarda **taşma** (çok büyük sayılar) | ✅ | Solidity 0.8 tüm aritmetik işlemleri otomatik olarak taşma kontrolünden geçirir. |
| T-31 | **Yeniden giriş (reentrancy)** saldırısı | ✅ | Sözleşme para (ETH) göndermez ve dış sözleşme çağırmaz; bu saldırı türü uygulanamaz. |

## 5b. Gizli oy (kapalı zarf)

Gizli oylu seçimde seçmen oylama sırasında yalnızca **zarfını** (seçimin parmak izi: `keccak256(pusula, seçmen, seçenek, 256 bit rastgele gizli şifre)`) zincire yazar. Oylama bitince zarf, seçenek ve gizli şifreyle açılır; oy ancak o anda sayılır. Açık oydaki tüm kurallar (zaman, liste, bölge, tek oy) zarf atarken aynen uygulanır.

| # | Tehdit | Sonuç | Nasıl | Kanıtlayan test |
|---|---|:---:|---|---|
| G-01 | Oylama sürerken **ara sonucu** öğrenmek (seçmen, yönetici ya da zinciri okuyan biri) | ✅ | Oylama sırasında sözleşmede hiç sayım yapılmaz; zarflar oylama bitmeden açılamaz | *zarf atılınca seçim GÖRÜNMEMELİ*; *zarflar oylama sürerken AÇILAMAZ* |
| G-02 | Zarfı **başka bir seçenekle** açarak oyu sonradan değiştirmek | ✅ | Parmak izi yalnızca ilk seçilen seçenek ve şifreyle tutar | *HİLE: zarf başka bir seçenekle ya da yanlış şifreyle açılamaz* |
| G-03 | Başkasının zarfını **kopyalayıp** kendi oyu gibi kullanmak | ✅ | Zarfın içine seçmenin adresi de katılır; kopya zarf açılamaz | *HİLE: başkasının zarfını kopyalayan seçmen onu kendi oyu olarak açamaz* |
| G-04 | Aynı zarfı **iki kez açıp** iki oy saydırmak | ✅ | Her zarf yalnızca bir kez açılır | *aynı zarf iki kez açılamaz* |
| G-05 | Zarfın içeriğini **tahmin etmek** (seçenekleri tek tek deneyerek) | ✅ | 256 bitlik rastgele şifre yüzünden deneme yoluyla bulmak pratikte imkânsızdır (tasarım gereği) | — |
| G-06 | **Seçici açma:** açılan zarflara bakıp sonucu beğenmeyen bir grubun kendi zarflarını açmaması | 🔍 | Sözleşme açmaya zorlayamaz; ancak atılan ve açılan zarf sayıları herkese açıktır (sitede "X zarf açıldı" olarak görünür) | — |
| G-07 | **Açma kodunun kaybolması:** seçmen kodu kaybederse oyu sayılmaz | ⚠️ | Kod iki yerde saklanır: tarayıcıda ve makbuzda (metin + QR). Yine de kaybolursa kurtarılamaz — gizliliğin bedeli | Gelecek çalışma: eşik şifreleme ile seçmen katılımı gerektirmeyen otomatik açma |
| G-08 | **Açma kodunun çalınması** | 🔍 | Kodu ele geçiren zarfı açabilir ama oyu **değiştiremez** (yalnızca gerçek seçimle açılır); ancak seçmenin seçimini erken öğrenmiş olur | — |

**Not:** Gizli oy, oylama **süresince** gizlilik sağlar (K-02'yi gizli seçimlerde çözer). Zarf açıldıktan sonra o cüzdanın neye oy verdiği zincirde görülebilir; "kimin kime oy verdiği sonsuza kadar bilinmesin" düzeyi (K-01) sıfır bilgi ispatı gerektirir ve kapsam dışıdır.

## 6. Kapsam dışı tehditler (bilinen sınırlar)

Bu tehditler projenin bilinçli olarak dışında bırakılmıştır ve raporun "Sınırlar ve Gelecek Çalışmalar" bölümünde tartışılır.

| # | Tehdit | Neden kapsam dışı | Gelecek çalışma önerisi |
|---|---|---|---|
| K-01 | **Oy gizliliği:** Kimin kime oy verdiği zincirde görülebilir (gizli oyda da zarf açıldıktan sonra) | Tam gizli oy ileri düzey kriptografi gerektirir | Sıfır bilgi ispatları ile tam gizlilik |
| K-02 | **Ara sonuçların görülmesi** (yalnızca **açık oylu** seçimlerde): veri herkese açık olduğu için oylama sürerken sonuçlar hesaplanabilir | Web sitesi sonuçları yalnızca seçim bitince gösterir, ama veri zincirde okunabilir | **Sürüm 0.2.0'da çözüldü:** seçim "gizli oy (kapalı zarf)" olarak kurulursa ara sonuç hesaplanamaz (bkz. G-01) |
| K-03 | **Baskı ve oy satın alma:** Oy açık olduğu için seçmen oyunu kanıtlayabilir | Gizli oy olmadan çözülemez | Gizli oy + yeniden oy verme hakkı |
| K-04 | **Kimlik doğrulama:** "Bu cüzdan gerçekten bu kişinin mi?" (bkz. T-16) | Blokzincirin dışında, resmi bir kimlik sistemi gerektirir | e-Devlet vb. ile entegrasyon |
| K-05 | **Cüzdan anahtarının çalınması** | Kullanıcının kendi cihaz güvenliği | Donanım cüzdanı, sosyal kurtarma |
| K-06 | **İşlem ücreti:** Seçmenin oy için ücret ödemesi gerekir | Ücreti sistemin ödemesi araya bir sunucu gerektirir | Aracı (relayer) ile ücretsiz oy |

## 7. Geliştirme araçlarının güvenlik bildirimleri

`blockchain` klasöründe `npm audit` çalıştırıldığında (21.11.2026) 14 bildirim (7 orta, 7 yüksek) görülür. Değerlendirme:

| Konu | Durum |
|---|---|
| Yayına çıkan sözleşmenin kütüphanesi (`@openzeppelin/contracts`) | **0 bildirim** (`npm audit --omit=dev`) |
| Bildirimlerin kaynağı | Yalnızca geliştirme araçları: Hardhat ve eklentileri (`zod`), test aracı Mocha (`glob`, `minimatch`), Merkle kütüphanesinin alt bağımlılığı (`uuid`) |
| Bildirim türleri | Aşırı büyük girdiyle bellek tüketme, dosya arama aracında yavaşlatma, projede kullanılmayan bir `uuid` işlevinde sınır kontrolü |
| Risk | Bu araçlar yalnızca geliştiricinin bilgisayarında, projenin kendi dosyalarıyla çalışır; dışarıdan girdi almaz. Sözleşmenin güvenliğini etkilemez. |
| Önerilen "düzeltme" | npm'in önerisi araçları eski ana sürümlere düşürmektir (ör. Hardhat 3 → 2); bu projeyi bozacağı için uygulanmamıştır. Araçların yeni sürümleri çıktığında güncellenebilir. |

## Değerlendirme

- Sözleşmenin **kendisinin** engellediği 29 tehdidin 25'i otomatik testlerle kanıtlanmıştır; kalan 4'ü (güncellenemez sözleşme, taşma koruması, yeniden giriş, zarf içeriğinin tahmin edilmesi) tasarım ve dil özellikleri gereği uygulanamaz.
- Gizli oy, açık oyun en önemli sınırı olan **ara sonuçların görülmesini** (K-02) gizli seçimlerde ortadan kaldırır; bedeli seçmenin oylama bitince zarfını açması gerekmesidir (G-07) ve oy başına yaklaşık 2,2 kat gas harcanmasıdır (bkz. işlem maliyetleri).
- Sözleşmenin engelleyemediği ama sistemin **şeffaflığı** sayesinde tespit edilebilen tehditler (🔍) için şeffaflık panelindeki liste doğrulama ve çift kayıt taraması ile oy doğrulama sayfası arayüzde hazırdır. Çift kayıt senaryosu `npm run demo:cift-kayit` ile canlı gösterilebilir.
- Kapsam dışı tehditler (⚠️) blokzincir tabanlı oylamanın genel ve bilinen sorunlarıdır; proje bunları gizlemek yerine açıkça tartışır.
