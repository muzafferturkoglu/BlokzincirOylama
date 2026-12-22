# Proje Veri Kataloğu

> 22.12.2026 · Tez taslaklarında **proje verisi** olarak kullanılacak her bilgi burada `P` numarasıyla durur. Her satırda bilginin nereden alındığı ve nasıl yeniden denetleneceği yazılıdır.
> Bu katalog literatürü içermez; literatür `K` numaralarıyla [01-literatur-degerlendirmesi.md](01-literatur-degerlendirmesi.md) ve [02-literatur-matrisi.xlsx](02-literatur-matrisi.xlsx) dosyalarındadır.
> Henüz yapılmamış işler `E` numaralarıyla ([00-tez-plani.md](00-tez-plani.md) §3) ve bu belgenin sonunda listelenir. **E ile işaretli bir şey tezde sonuç olarak yazılmaz.**

## Üç tür bilgi

| İşaret | Anlamı | Tezde nasıl kullanılır |
|---|---|---|
| `[Kxx]` | Literatürden, incelenmiş kaynak | Atıfla; "sınırlı kullanım" kaynakları yalnızca özetlerinin söylediği kadar |
| `[Pxx]` | Projenin kendisinden; kod, Git geçmişi ya da gerçekten çalıştırılmış test ve ölçüm | Kaynak gösterilmez; yöntem ya da bulgu olarak, tarih ve sürümüyle |
| `[Exx]` | Henüz yapılmamış ya da doğrulanmamış | Sonuç olarak yazılmaz; yapılmadığı açıkça belirtilir |

## Kod ve geliştirme süreci

> **Tarih uyarısı:** Git kaydındaki tarihler 19.12.2026'dan sonraki işlemelerde sıralı değil. Örneğin `06d256b` 28.12.2026, ondan sonra gelen `4627d66` 26.12.2026, bugünden önceki `f35bd10` ise 27.12.2026 tarihli görünüyor. Tarihler o anki bilgisayar saatinden alınmış. 21.11–28.11.2026 (ana sözleşme) ve 16.12.2026 (sandık sözleşmesi) işlemeleri kendi içinde tutarlı. Tezde sürümler **işleme kimliğiyle** anılmalı; 19.12.2026 sonrası işlemelere tarih verilmemeli ya da bu durum açıklanmalı.

| No | Bilgi | Değer | Dayanak | Doğrulama |
|---|---|---|---|---|
| P01 | Geliştirme süreci | İlk işleme `615e98c` (21.11.2026, "Proje iskeleti"). 22.12.2026 itibarıyla `sandik-yontemi` dalında 174 işleme var. Bu sayı her yeni işlemede artar; tezde verilirse tarihiyle verilmeli | Git geçmişi | `git log --reverse`, `git rev-list --count HEAD` |
| P02 | Sözleşme sürümleri | OylamaPlatformu 0.1.0 `615e98c` (21.11.2026) → 0.2.0 isteğe bağlı kapalı zarf `04df77e` (26.11.2026) → 0.3.0 seçmen adreslerinin sözleşmede saklanması, Merkle yetkilendirmesinin kaldırılması `f34eda8` (27.11.2026) → 0.3.1 metin, sayı ve tarih sınırları `51e1c01` (28.11.2026). SandikPlatformu 0.1.0 `936c64f` (16.12.2026). Proje sürümü 0.4.0 | `SURUM` sabitinin işlemelerdeki değeri | `git log -G'SURUM = "'` |
| P03 | Sözleşmelerin büyüklüğü | OylamaPlatformu: 889 satır; 13 yazma işlevi, 34 okuma işlevi (herkese açık durum değişkenleri ve sabitler dahil), 12 olay, 41 hata türü. SandikPlatformu: 544 satır; 5 yazma işlevi, 30 okuma işlevi, 7 olay, 31 hata türü | Kaynak kod ve derlenmiş ABI (`7f96374`) | `wc -l`; derleme çıktısındaki ABI |
| P04 | OylamaPlatformu yazma işlevleri | `secimOlustur`, `gizliSecimOlustur`, `secimSaatleriniGuncelle`, `secimiIptalEt`, `bolgeEkle`, `bolgeGorevlisiAta`, `secmenListesiBaslat`, `secmenleriYayinla`, `pusulaEkle`, `pusulayiGuncelle`, `oyVer`, `zarfAt`, `zarfAc` | ABI | aynı |
| P05 | SandikPlatformu yazma işlevleri | `sandikliSecimOlustur`, `secimiIptalEt`, `sandikEkle`, `pusulaEkle`, `tutanakGir` | ABI | aynı |
| P06 | Tasarım sınırları (sabitler) | OylamaPlatformu: seçenek 2–50; seçim başına en çok 100 bölge ve 100 pusula; ad, başlık ve seçenek en çok 200 bayt; zarf açma süresi 1 saat–30 gün. SandikPlatformu: seçenek 2–50; en çok 100 sandık ve 100 pusula; kurul en çok 5 adres; onay eşiği 1–5; sayım süresi 1 saat–30 gün | `OylamaPlatformu.sol` s. 77–88, 169–170; `SandikPlatformu.sol` s. 17–31, 225 | Kodda sabitler |
| P07 | Kilit kuralı | Seçimi, bölgeyi, görevliyi, pusulayı ve seçmen listesini değiştiren her işlem, blokzincirin saati başlangıç saatine ulaşınca reddedilir (`SecimBasladi`). Yalnızca seçimin yöneticisi düzenler (`YalnizcaYonetici`); liste için yönetici ya da bölgenin görevlisi | `_duzenlenebilirSecim`, `_listesiDuzenlenebilirBolge` | Kod; KİLİT etiketli testler |
| P08 | Oy hakkı denetimi | Pusula var mı, seçim iptal mi, oylama penceresi açık mı, seçimin tüm listeleri tamam mı, gönderen adres kayıtlı mı, pusula bu bölgede geçerli mi, daha önce oy/zarf kullanılmış mı | `_oyHakkiniKontrolEt` | Kod; ilgili testler |
| P09 | Kapalı zarf | Zarf = `keccak256(abi.encode(pusulaId, seçmen, seçenekNo, gizliŞifre))`. Gizli şifre tarayıcıda 32 bayt rastgele üretilir, tarayıcıda (`localStorage`) saklanır ve makbuzda metin ve QR kod olarak verilir. Zarf oylama süresinde atılır, oylama bitince [bitiş, bitiş + açma süresi) aralığında açılır | `zarfKodu`, `zarfAt`, `zarfAc`; `frontend/src/veri/zarf.js`; `OyMakbuzu.jsx` | Kod; site ve sözleşmenin aynı formülü kullandığını sınayan testler |
| P10 | Tutanak özeti ve kesinleşme | Özet = `keccak256(abi.encode(oylar, geçersiz, belgeÖzeti))`. Kurul üyesi sayım döneminde girer; aynı özeti giren üye sayısı onay eşiğine ulaşınca tutanak kesinleşir ve sonuca eklenir; farklı özet varsa `TutanakUyusmazligi` olayı yayınlanır; üye kesinleşmeden önce girişini düzeltebilir; kesin tutanak değişmez | `tutanakGir`, `_uyeTutanaginiKaydet`, `_uyusmazligiBildir`, `_kesinlestir` | Kod; 33 sandık testi; P27 |
| P11 | Kurul yapısı | Kurul bir adres dizisidir; başkan rolü ve yedek üye yoktur; sandık eklendikten sonra kurulu değiştiren işlev yoktur | `sandikEkle`; işlev listesi (P05) | Kod |
| P12 | Mimari | Sunucu ve veri tabanı yok. Site, sözleşme adresini ve ABI'yi `/dagitim.json` dosyasından okur; okumaları doğrudan düğüme JSON-RPC ile yapar (ethers `JsonRpcProvider`); yazma işlemleri cüzdanla (MetaMask, `window.ethereum`) imzalanır | `frontend/src/veri/zincir.js` s. 28, 38; `CuzdanBaglami.jsx` s. 92 | Kod |
| P13 | Demo ağı | Hardhat 3 yerel benzetimli ağ; zincir no 31337; işlem gelince ve ayrıca 3 saniyede bir blok üretir; 127.0.0.1:8545. `Demoyu-Baslat.cmd` ağı, iki sözleşmeyi, örnek seçimleri ve siteyi kurar | `blockchain/hardhat.config.js` s. 26–32; `Demoyu-Baslat.cmd` | Kod |
| P14 | Seçmen listesi yükleme | Liste önce seçmen sayısıyla başlatılır, sonra adresler işlem başına en çok 500 adreslik parçalarla kaydedilir; site CSV dosyasını tarayıcıda okur (PapaParse). Seçim kurma ekranı listeyi kurulumla birlikte yükleyebilir (`3ce9d03`) | `secmenListesi.js` s. 51; `scripts/demo/ortak.js` s. 28; `SecimOlustur.jsx` | Kod |
| P15 | Arayüz sayfaları | 14 rota + bulunamadı sayfası: ana sayfa, seçim oluştur, seçim ayrıntısı, oy ver, sonuçlar, şeffaflık, görevli paneli, oyumu doğrula, nasıl çalışır, cüzdanım, sandık listesi, sandıklı seçim kur, sandık seçimi, tutanak gir | `frontend/src/Uygulama.jsx` | Kod |
| P16 | Araç sürümleri | Node.js 24.19.0, npm 11.17.0; Hardhat 3.22.0, Solidity 0.8.28 (iyileştirme açık, 200), ethers 6.17.0, Mocha 12.0.3, Chai 6.3.0; React 19.3.1, React Router 8.5.2, Vite 8.3.8, Vitest 5.1.0, ESLint 10.15.0, Chart.js 4.6.1, PapaParse 5.7.1, qrcode 1.5.4 | [kanit/00-ortam-ve-surum.txt](kanit/00-ortam-ve-surum.txt) | `npm ls`, `package-lock.json` |
| P17 | OpenZeppelin | İki sözleşmede de OpenZeppelin içe aktarımı yoktur. `@openzeppelin/contracts` paketi kurulu ama kullanılmıyor; `@openzeppelin/merkle-tree` yalnızca bir güvenlik testinde saldırganın ağacını kurmak için kullanılıyor | `grep import contracts/*.sol`; `SecmenKaydiGuvenlik.test.js` | Kod |

## Test ve ölçüm sonuçları

| No | Bilgi | Değer | Dayanak | Durum |
|---|---|---|---|---|
| P20 | Sözleşme testleri | 167 test, 167 geçti (OylamaPlatformu 96, SecmenKaydiGuvenlik 15, SinirlarVeGirdiler 11, SandikPlatformu 33, SandikSinirliliklari 12); 109'u işlemin reddedildiğini sınıyor; 41 + 31 hata türünün hepsi en az bir testte bekleniyor. SandikSinirliliklari istenen kuralı değil mevcut davranışı belgeler | [kanit/01-sozlesme-test-ve-kapsama.txt](kanit/01-sozlesme-test-ve-kapsama.txt), `7f96374`, 22.12.2026 | Gerçek çalıştırma |
| P21 | Kapsama | Üç sözleşmede satır ve ifade kapsaması %100. **Dal kapsaması ölçülmedi** | aynı; [kanit/kapsama-raporu](kanit/kapsama-raporu/) | Gerçek çalıştırma |
| P22 | Arayüz testleri | 6 dosyada 44 test geçti; yalnızca yardımcı mantık (sayfa ve cüzdan akışı otomatik test edilmiyor) | [kanit/02-arayuz-testleri.txt](kanit/02-arayuz-testleri.txt) | Gerçek çalıştırma |
| P23 | Kod denetimi | ESLint: 0 hata, 6 uyarı | [kanit/03-arayuz-eslint.txt](kanit/03-arayuz-eslint.txt) | Gerçek çalıştırma |
| P24 | İşlem maliyetleri (OylamaPlatformu) | Ölçüm senaryosu: 1 seçim, 2 bölge, 4 pusula, 1.000 kişilik liste (1 + 10 + 100 + 389 + 500 adreslik parçalar). Sayılar kanıt dosyasında | [kanit/04-maliyet-olcumu.txt](kanit/04-maliyet-olcumu.txt), [rapor](kanit/04-rapor-02-islem-maliyetleri.md); `7f96374`, 22.12.2026, Hardhat 3.22.0 (Osaka kuralları) | Gerçek çalıştırma. 28.11.2026 ölçümünden tek fark: gizli oylu seçim oluşturma 145.050 → 145.062 gas. 3. bölümde yalnızca yöntem, sonuçlar 5. bölümde |
| P25 | Ölçeklenebilirlik | 10/100/500/1.000 seçmen; tek işlem, 250'lik ve 500'lük parçalar; 700 adreslik parçanın sığdığı, 805 adreslik işlemin reddedildiği deneme | [kanit/05-olceklenebilirlik.txt](kanit/05-olceklenebilirlik.txt), [rapor](kanit/05-rapor-03-olceklenebilirlik.md); `7f96374`, 22.12.2026 | Gerçek çalıştırma. 28.11.2026 ölçümüyle aynı |
| P26 | Tehdit modeli (OylamaPlatformu) | Roller × tehditler; sonuç sınıfları: engellenir 34 (26'sı doğrudan, 3'ü kısmen testle; 5'i yalnızca kod incelemesi), tespit edilir 6 (3'ü testli kayıtla; T-27, T-29, G-08 tartışmalı), kapsam dışı 8. Satır satır: [denetim/bolum5/03](denetim/bolum5/03-tehdit-dogrulama-tablosu.md) | `docs/rapor/04-tehdit-modeli.md` (0.3.1) | Var; T-29 ifadesi güncellenecek (B-4). SandikPlatformu için yok (E-2) |
| P27 | SandikPlatformu'nda iki sınırlılık | **Aynı seçenek:** `["Ayşe","Mehmet","Ayşe"]` doğrudan gönderilen işlemde kabul ediliyor; OylamaPlatformu aynı listeyi `AyniSecenekIkiKez` ile reddediyor. **Eşik:** 4 üye, eşik 2, 2–2 bölünmede 24 sıranın 12'sinde A, 12'sinde B kesinleşiyor; eşik 3 olunca hiçbiri kesinleşmiyor. **Her üye bir kez giriş yaparsa** 15 üye/eşik ikilisinden yalnızca 2 × eşik ≤ üye olan 6'sında sonuç sıraya bağlı (düzeltme durumu: P31) | [kanit/06-sandik-sinirliliklari.txt](kanit/06-sandik-sinirliliklari.txt), [kanit/07-deneme-kural-ekleme.txt](kanit/07-deneme-kural-ekleme.txt), `7f96374`; değerlendirme: [32](32-sandik-sinirliliklari-degerlendirmesi.md) | Gerçek çalıştırma (yerel ağ) |
| P28 | İşlem maliyetleri (SandikPlatformu) | Tutanağın toplamı (kurul 3, eşik 2): 2 seçenek 395.845, 5 seçenek 491.358, 50 seçenek 1.924.071 gas; kurul 5, eşik 3, 5 seçenek 616.345 gas. İki ayrı kopyada birebir aynı | [kanit/08-sandik-maliyeti.txt](kanit/08-sandik-maliyeti.txt); betik [araclar/sandik-maliyeti.js](araclar/sandik-maliyeti.js) (projenin parçası değil) | Gerçek çalıştırma |
| P29 | Merkle kökü kullanan 0.2.0 sürümünün maliyeti | 1.000 adreslik liste 1.063.065, tipik oy 98.810 gas. 0.3.1: 23.906.116 ve 90.332 | [kanit/09-eski-surum-0.2.0-olcumu.txt](kanit/09-eski-surum-0.2.0-olcumu.txt), `370ea37` | Gerçek çalıştırma. Betikte sabit yazılı eski değerler artık dayanak değil |
| P30 | Baştan sona seçim gas'ı (üç yöntem, aynı koşul) | 500 seçmen, 1 pusula, 5 seçenek: açık oy 57.953.673; kapalı zarf 116.439.721; sandık tutanağı (tek sandık) 1.329.387. Sandıkta 1.329.387 = seçim ve pusula 414.473 + sandık ekleme 326.580 + iki giriş 588.334. **914.914 yalnızca son iki kalemdir, seçimin toplamı değildir.** Sözleşmenin yüklenmesi hariç | [kanit/11-uctan-uca-secimler.txt](kanit/11-uctan-uca-secimler.txt); betik [araclar/uctan-uca-secimler.js](araclar/uctan-uca-secimler.js) (projenin parçası değil) | Gerçek çalıştırma, iki kopyada bire bir aynı |
| P31 | Onay eşiği, işlem sırası ve düzeltme | 11.895 sıralama. Tek girişte yarıyı aşan 9 ikilinin hiçbirinde, bir düzeltmede 2'sinde (3/2, 5/3), iki düzeltmede 8 ikilinin 4'ünde (2/2, 3/2, 4/3, 5/3) aynı girişler iki farklı sonuç verdi. Sonuç, ancak giren üye sayısı eşiğe ulaşınca kesinleşti | [kanit/12-esik-senaryolari.txt](kanit/12-esik-senaryolari.txt); betik [araclar/esik-senaryolari.js](araclar/esik-senaryolari.js) (projenin parçası değil) | Gerçek çalıştırma (yerel ağ) |

## Yapılmamış ya da bekleyen işler

| No | Konu | Tezde nasıl yazılır |
|---|---|---|
| ~~E-1~~ | SandikPlatformu işlem maliyeti | **Yapıldı (22.12.2026):** P28 |
| E-2 | SandikPlatformu için tehdit modeli yok | Çıkarılana kadar genel güvenlik iddiası yok |
| ~~E-3~~ | Gas ölçümlerinin yeniden çalıştırılması | **Yapıldı (22.12.2026):** P24, P25 |
| ~~E-4~~ | Ekran görüntüleri | **Tamamlandı (22.12.2026):** [sekiller/ekran/](sekiller/ekran/); yöntem: [41](41-bolum4-teknik-iddia-kod-kaydi.md) §2 |
| E-5 | Statik çözümleme (Slither vb.) yapılmadı | "Yapılmadı" |
| E-6 | Gerçek ağ, çok kullanıcılı yük, kullanılabilirlik deneyi yok | Sınırlılık; anket yapılırsa etik kurul onayı gerekir (kılavuz s. 37) |
| E-7 | Eski Merkle sürümünde saldırının başarılı olduğunu gösteren test yok | "Tasarım incelemesinde belirlendi"; "gösterildi" denmez |
| E-8 | Kurul sınırı ve 298 sayılı Kanun | Sınırlılık (literatür değerlendirmesi §6.1) |
| ~~E-9~~ | İmza ve adres türetmesinin kaynağı | **Tamamlandı (22.12.2026):** K47 s. 5 ve 26, K46 s. 13 |
| E-10 | K25'in tam metni okunmadı | Sandık tutanağı yöntemindeki özgün katkı iddiası bekleyen konudur |
| E-11 | YÖK rehberinin "uygulama" aşamasına ilişkin hükmü ile kodun yapay zekâ desteğiyle yazılması | Danışmanla konuşulacak ([04-yapay-zeka-kullanim-kaydi.md](04-yapay-zeka-kullanim-kaydi.md) §3) |
