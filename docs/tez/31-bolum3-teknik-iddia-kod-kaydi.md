# Bölüm 3 – Teknik İddia ve Kod Kaydı

> 22.12.2026, sürüm 4 (Bölüm 5 denetiminden sonra: onay eşiği ve düzeltme denemeleri, baştan sona gas ölçümü, derleyici hedefi eklendi). Sürüm 3 (5. bölüm yazılırken: SandikPlatformu ve 0.2.0 ölçümleri eklendi; kılavuz s. 22 gereği 3.3, 3.4, 3.5 ve 3.8 başlıklarına giriş cümlesi kondu) · Metin: [30-bolum3-yontem.docx](30-bolum3-yontem.docx), [30-bolum3-yontem.md](30-bolum3-yontem.md) · Denetim: [33-bolum3-denetim-raporu.md](33-bolum3-denetim-raporu.md)
> Kod sürümü: `7f96374`. `55dae05` işlemesinden bu yana sözleşmelerde ve arayüzde değişiklik yoktur; yalnızca `SandikSinirliliklari.test.js` eklendi. Satır numaraları koddan aranarak yazıldı; README hiçbir satırda dayanak olarak kullanılmadı.

## 1. Mevcut uygulama: iddialar ve koddaki yerleri

### 3.1

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Plan; roller, sözleşme kuralları, sayfalar, sınırlar ve aşamalar | – | `docs/PLAN.md` §3–§12; ilk işleme `615e98c` |
| Sıra: sözleşme ve testler → ölçümler ve tehdit modeli → gösterim ağı → arayüz | – | işlemeler `d926422`–`1b33a95` → `c19b8d7`, `77d4861`, `8a47293`, `79357d0` → `5298373` → `3f0ee33` |
| Ele alınan sürümler 0.3.1 ve 0.1.0; OylamaPlatformu dört sürümde geliştirildi | [OylamaPlatformu.sol:22](../../blockchain/contracts/OylamaPlatformu.sol#L22)<br>[SandikPlatformu.sol:18](../../blockchain/contracts/SandikPlatformu.sol#L18) | `SURUM`<br>`SURUM` |
| Her sürüm testleriyle birlikte kaydedildi | – | `615e98c`–`1b33a95` (0.1.0), `04df77e` (0.2.0), `f34eda8` (0.3.0), `51e1c01` (0.3.1), `936c64f` (SandikPlatformu 0.1.0); her birinde `contracts/` ve `test/` birlikte değişmiş |
| Eski sürümde Merkle kökü ile yayımlanan adresler ayrı işlemlerle yazılıyor, eşleşme denetlenmiyordu | – | `04df77e:OylamaPlatformu.sol`, `secmenListesiBaslat(bolgeId, merkleKoku, secmenSayisi)` ve `secmenleriYayinla` (yalnızca olay) |
| SandikPlatformu ayrı bir sözleşmedir; ana sözleşme değiştirilmemiştir | [SandikPlatformu.sol:13](../../blockchain/contracts/SandikPlatformu.sol#L13) | contract SandikPlatformu<br>`git log -- OylamaPlatformu.sol`: `936c64f` bu dosyayı değiştirmiyor |

### 3.2

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Süreler blok zamanıyla denetlenir | [OylamaPlatformu.sol:747](../../blockchain/contracts/OylamaPlatformu.sol#L747)<br>[SandikPlatformu.sol:370](../../blockchain/contracts/SandikPlatformu.sol#L370) | `_oyHakkiniKontrolEt`<br>`_tutanakGirilebilirMi` |
| Yetki ve oy hakkı `msg.sender` ile denetlenir | [OylamaPlatformu.sol:754](../../blockchain/contracts/OylamaPlatformu.sol#L754)<br>[SandikPlatformu.sol:365](../../blockchain/contracts/SandikPlatformu.sol#L365) | `_oyHakkiniKontrolEt`<br>`_tutanakGirilebilirMi` |
| Kural sağlanmazsa işlem adlandırılmış bir hatayla geri çevrilir | – | 41 (OylamaPlatformu) + 31 (SandikPlatformu) hata türü, P03 |
| Her yazma işlemi olay kaydı bırakır | – | `emit`: OylamaPlatformu’nda 13, SandikPlatformu’nda 7 yerde; 13 + 5 yazma işlevinin hepsi en az bir olay üretiyor |

### 3.3

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Sürümler paket dosyalarında sabit (aralık işareti yok) | [package.json:37](../../blockchain/package.json#L37)<br>[package.json:23](../../frontend/package.json#L23) | `hardhat`<br>`react` |
| Solidity 0.8.28, iyileştirme açık, 200 çalıştırma | [hardhat.config.js:51](../../blockchain/hardhat.config.js#L51)<br>[hardhat.config.js:54](../../blockchain/hardhat.config.js#L54) | `solidity`<br>`optimizer` |
| Sözleşmelerde dış kitaplık ve `unchecked` yok | – | `import` ve `unchecked` sözcükleri iki sözleşmede de aranıp bulunmadı |
| Türetilmiş adres = sabit metin ve sıra numarasının Keccak-256 özetinin ilk 20 baytı | [maliyet-olcumu.js:33](../../blockchain/scripts/maliyet-olcumu.js#L33)<br>[olceklenebilirlik.js:31](../../blockchain/scripts/olceklenebilirlik.js#L31) | `sahteAdresler`<br>`sahteAdresler` |
| Örnek seçimler: apartman, üç bölgeli genel seçim, kapalı zarflı kulüp, altı sandıklı öğrenci konseyi | [kur.js:71](../../blockchain/scripts/demo/kur.js#L71)<br>[kur.js:89](../../blockchain/scripts/demo/kur.js#L89)<br>[kur.js:119](../../blockchain/scripts/demo/kur.js#L119)<br>[ornekler.js:39](../../blockchain/scripts/sandik/ornekler.js#L39) | `kur.js`<br>`kur.js`<br>`kur.js`<br>`FAKULTELER` |
| Zincire seçmen adı ya da kimlik numarası yazılmaz | [OylamaPlatformu.sol:136](../../blockchain/contracts/OylamaPlatformu.sol#L136) | SecmenKaydi (yalnızca bölge ve liste sürümü) |

### 3.4

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Seçimi oluşturan adres yönetici olur; platformun sahibi yoktur | [OylamaPlatformu.sol:367](../../blockchain/contracts/OylamaPlatformu.sol#L367)<br>[OylamaPlatformu.sol:382](../../blockchain/contracts/OylamaPlatformu.sol#L382) | `_secimOlustur`<br>yönetici ataması |
| Yönetici ya da görevli liste yükler; görevli isteğe bağlıdır | [OylamaPlatformu.sol:786](../../blockchain/contracts/OylamaPlatformu.sol#L786)<br>[OylamaPlatformu.sol:444](../../blockchain/contracts/OylamaPlatformu.sol#L444) | `_listesiDuzenlenebilirBolge`<br>`bolgeGorevlisiAta` |
| Kural 1: Başladıktan sonra değişiklik ve iptal yok | [OylamaPlatformu.sol:776](../../blockchain/contracts/OylamaPlatformu.sol#L776)<br>[SandikPlatformu.sol:537](../../blockchain/contracts/SandikPlatformu.sol#L537) | `_duzenlenebilirSecim`<br>`_duzenlenebilirSecim` |
| Kural 2–4: Kayıt, bölge, tek oy, bütün listeler | [OylamaPlatformu.sol:738](../../blockchain/contracts/OylamaPlatformu.sol#L738) | `_oyHakkiniKontrolEt` |
| Kural 5: Aynı adres iki kez ya da iki bölgeye yazılamaz | [OylamaPlatformu.sol:486](../../blockchain/contracts/OylamaPlatformu.sol#L486) | `secmenleriYayinla` |
| Kural 6: Zarf açma koşulları | [OylamaPlatformu.sol:612](../../blockchain/contracts/OylamaPlatformu.sol#L612) | `zarfAc` |
| Kural 7–8: Tutanak koşulları, kesin tutanak değişmez | [SandikPlatformu.sol:353](../../blockchain/contracts/SandikPlatformu.sol#L353)<br>[SandikPlatformu.sol:372](../../blockchain/contracts/SandikPlatformu.sol#L372)<br>[SandikPlatformu.sol:377](../../blockchain/contracts/SandikPlatformu.sol#L377) | `_tutanakGirilebilirMi`<br>`TutanakZatenKesin`<br>`KayitliSecmendenFazlaOy` |

### 3.5

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Arayüz adres ve ABI’yi iki dosyadan okur, düğüme doğrudan bağlanır | [zincir.js:28](../../frontend/src/veri/zincir.js#L28)<br>[zincir.js:38](../../frontend/src/veri/zincir.js#L38)<br>[sandik.js:38](../../frontend/src/veri/sandik.js#L38) | `dagitim.json`<br>`JsonRpcProvider`<br>sandik-dagitim.json |
| Gösterim ağı tek düğümlü yerel Hardhat ağıdır | [hardhat.config.js:29](../../blockchain/hardhat.config.js#L29) | demo ağı |
| İki sözleşme birbirini çağırmaz | – | iki dosyada da `import`, `interface` ve dış çağrı yok |
| Yazma işlemi MetaMask ile imzalanır | [cuzdan.js:70](../../frontend/src/veri/cuzdan.js#L70) | `BrowserProvider` |
| Arayüz sonucu işlem makbuzundan okur | [islem.js:51](../../frontend/src/veri/islem.js#L51)<br>[sandik.js:445](../../frontend/src/veri/sandik.js#L445) | `onayBekle`<br>`sandikIslemi` |
| Veri modeli (Şekil 3.3) | [OylamaPlatformu.sol:30](../../blockchain/contracts/OylamaPlatformu.sol#L30)<br>[OylamaPlatformu.sol:41](../../blockchain/contracts/OylamaPlatformu.sol#L41)<br>[OylamaPlatformu.sol:63](../../blockchain/contracts/OylamaPlatformu.sol#L63)<br>[OylamaPlatformu.sol:136](../../blockchain/contracts/OylamaPlatformu.sol#L136)<br>[SandikPlatformu.sol:47](../../blockchain/contracts/SandikPlatformu.sol#L47)<br>[SandikPlatformu.sol:68](../../blockchain/contracts/SandikPlatformu.sol#L68) | `Secim`<br>`Bolge`<br>`Pusula`<br>`SecmenKaydi`<br>`Sandik`<br>`TutanakIcerik` |

### 3.6

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Önce sayı bildirilir, sonra adresler kaydedilir; yeniden yükleme sürümü artırır | [OylamaPlatformu.sol:468](../../blockchain/contracts/OylamaPlatformu.sol#L468)<br>[OylamaPlatformu.sol:804](../../blockchain/contracts/OylamaPlatformu.sol#L804) | `secmenListesiBaslat`<br>`_gecerliBolge` |
| Arayüz işlem başına en çok 500 adres gönderir | [secmenListesi.js:51](../../frontend/src/yardimcilar/secmenListesi.js#L51) | `PARCA` |
| Arayüz listeyi olaylardan kurup sözleşmedeki kayıtla karşılaştırabilir | [kaynak.js:116](../../frontend/src/veri/kaynak.js#L116) | `bolgeListesiniOku` |
| Denetim sırası ve hata adları (Şekil 3.4) | [OylamaPlatformu.sol:738](../../blockchain/contracts/OylamaPlatformu.sol#L738) | `_oyHakkiniKontrolEt` |
| Açık oy: önce işaret, sonra sayaçlar, son olarak olay | [OylamaPlatformu.sol:571](../../blockchain/contracts/OylamaPlatformu.sol#L571) | `oyVer` |
| Sonuç sayfası dağılımı oylama bitince gösterir | [Sonuclar.jsx:279](../../frontend/src/sayfalar/Sonuclar.jsx#L279) | `bitti` |
| Eşitlik 1 | [OylamaPlatformu.sol:646](../../blockchain/contracts/OylamaPlatformu.sol#L646)<br>[zarf.js:20](../../frontend/src/veri/zarf.js#L20) | `zarfKodu`<br>`zarfHesapla` |
| Gizli şifre 32 rastgele bayttır; açma kodu göndermeden önce tarayıcıda saklanır | [zarf.js:26](../../frontend/src/veri/zarf.js#L26)<br>[OyVer.jsx:250](../../frontend/src/sayfalar/OyVer.jsx#L250) | `zarfHazirla`<br>oy gönderimi |
| Açma kodu makbuzda metin ve karekod olarak bulunur | [OyMakbuzu.jsx:210](../../frontend/src/bilesenler/OyMakbuzu.jsx#L210) | `ZarfMakbuzu` |
| Zarfı, kodu bilen herkes açabilir; bir zarf bir kez açılır | [OylamaPlatformu.sol:612](../../blockchain/contracts/OylamaPlatformu.sol#L612)<br>[OylamaPlatformu.sol:630](../../blockchain/contracts/OylamaPlatformu.sol#L630) | zarfAc (gönderen denetlenmez)<br>`ZarfZatenAcildi` |
| Eşitlik 2 | [SandikPlatformu.sol:437](../../blockchain/contracts/SandikPlatformu.sol#L437) | `tutanakOzeti` |
| Arayüz belge özetini kullanmaz, sıfır gönderir | [SandikTutanak.jsx:78](../../frontend/src/sayfalar/SandikTutanak.jsx#L78)<br>[sandik.js:398](../../frontend/src/veri/sandik.js#L398) | tutanakGir çağrısı<br>`BOS_OZET` |
| Eşiğe ilk ulaşan özet kesinleşir, sonraki girişler reddedilir | [SandikPlatformu.sol:348](../../blockchain/contracts/SandikPlatformu.sol#L348)<br>[SandikPlatformu.sol:372](../../blockchain/contracts/SandikPlatformu.sol#L372) | `tutanakGir`<br>`_tutanakGirilebilirMi` |
| Kesinleşme, uyuşmazlık kaydı ve düzeltme (Şekil 3.6) | [SandikPlatformu.sol:336](../../blockchain/contracts/SandikPlatformu.sol#L336)<br>[SandikPlatformu.sol:381](../../blockchain/contracts/SandikPlatformu.sol#L381)<br>[SandikPlatformu.sol:405](../../blockchain/contracts/SandikPlatformu.sol#L405)<br>[SandikPlatformu.sol:418](../../blockchain/contracts/SandikPlatformu.sol#L418) | `tutanakGir`<br>`_uyeTutanaginiKaydet`<br>`_uyusmazligiBildir`<br>`_kesinlestir` |

### 3.7

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Roller, varsayımlar ve sınıflar | [04-tehdit-modeli.md:21](../../docs/rapor/04-tehdit-modeli.md#L21)<br>[04-tehdit-modeli.md:15](../../docs/rapor/04-tehdit-modeli.md#L15) | `Roller`<br>Özet tablosu |
| Ether kabul eden ya da gönderen işlev ve dış çağrı yok | – | `payable`, `.call`, `.transfer(`, `.send(`, `delegatecall` iki sözleşmede de aranıp bulunmadı |
| Döngüler sabit sınırlarla ya da gönderilen liste uzunluğuyla sınırlı | – | OylamaPlatformu’nda 9, SandikPlatformu’nda 9 `for` döngüsü incelendi; gönderenin belirlediği tek büyük liste `secmenleriYayinla` adresleridir |

### 3.8

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Beş test dosyası, her test yeni yüklenmiş sözleşmeyle başlar | [OylamaPlatformu.test.js:33](../../blockchain/test/OylamaPlatformu.test.js#L33)<br>[SecmenKaydiGuvenlik.test.js:26](../../blockchain/test/SecmenKaydiGuvenlik.test.js#L26)<br>[SinirlarVeGirdiler.test.js:20](../../blockchain/test/SinirlarVeGirdiler.test.js#L20)<br>[SandikPlatformu.test.js:25](../../blockchain/test/SandikPlatformu.test.js#L25)<br>[SandikSinirliliklari.test.js:38](../../blockchain/test/SandikSinirliliklari.test.js#L38) | `kurulum`<br>`kurulum`<br>`kurulum`<br>`kurulum`<br>`secimKur` |
| İşlemler arayüz kullanılmadan sözleşmenin adresine gönderildi | [SandikSinirliliklari.test.js:48](../../blockchain/test/SandikSinirliliklari.test.js#L48) | `dogrudanGonder` |
| Dört üye, eşik iki: aynı başlangıçtan 24 sıra | [SandikSinirliliklari.test.js:215](../../blockchain/test/SandikSinirliliklari.test.js#L215) | 24 sıralama testi |
| 15 kurul büyüklüğü ve eşik ikilisi | [SandikSinirliliklari.test.js:318](../../blockchain/test/SandikSinirliliklari.test.js#L318) | 15 ikili testi |
| Merkle sorununun yeni sürümde oy hakkı vermediği sınanır | [SecmenKaydiGuvenlik.test.js:66](../../blockchain/test/SecmenKaydiGuvenlik.test.js#L66) | SALDIRI testi |
| KlasikListe platformun parçası değildir, bir testte kullanılır | [KlasikListe.sol:12](../../blockchain/contracts/olcum/KlasikListe.sol#L12)<br>[OylamaPlatformu.test.js:75](../../blockchain/test/OylamaPlatformu.test.js#L75) | `KlasikListe`<br>tek kullanım |
| Özetler arayüz ve sözleşme testlerinde ayrıca hesaplanan değerle karşılaştırılır | [zarf.test.js:20](../../frontend/src/veri/zarf.test.js#L20)<br>[sandik.test.js:153](../../frontend/src/veri/sandik.test.js#L153)<br>[OylamaPlatformu.test.js:1091](../../blockchain/test/OylamaPlatformu.test.js#L1091)<br>[SandikPlatformu.test.js:322](../../blockchain/test/SandikPlatformu.test.js#L322) | `zarf`<br>`tutanak`<br>`zarfKodu`<br>`tutanakOzeti` |
| OylamaPlatformu seçim formunun denetimleri test edilir; sandıklı formunkiler edilmez | [dogrulama.test.js:25](../../frontend/src/yardimcilar/dogrulama.test.js#L25)<br>[SandikOlustur.jsx:71](../../frontend/src/sayfalar/SandikOlustur.jsx#L71) | `dogrulama.test.js`<br>sayfa içinde, testi yok |
| Gas `gasUsed` değerinden okunur | [maliyet-olcumu.js:28](../../blockchain/scripts/maliyet-olcumu.js#L28) | `olc` |
| Maliyet senaryosu: 2 bölge; 2, 5, 5 ve 50 seçenek; 1, 10, 100, 389, 500 adres; 3 zarf | [maliyet-olcumu.js:93](../../blockchain/scripts/maliyet-olcumu.js#L93)<br>[maliyet-olcumu.js:81](../../blockchain/scripts/maliyet-olcumu.js#L81)<br>[maliyet-olcumu.js:140](../../blockchain/scripts/maliyet-olcumu.js#L140) | `parcalar`<br>`pusulalar`<br>`zarflar` |
| Ölçek senaryosu: 10, 100, 500, 1.000 adres; 500 ve 250’lik parçalar | [olceklenebilirlik.js:21](../../blockchain/scripts/olceklenebilirlik.js#L21)<br>[olceklenebilirlik.js:22](../../blockchain/scripts/olceklenebilirlik.js#L22) | `BOYUTLAR`<br>`PARCALAR` |
| SandikPlatformu ölçüm senaryosu ve sıfırdan farklı oy sayıları | [sandik-maliyeti.js:18](../../docs/tez/araclar/sandik-maliyeti.js#L18) | sandik-maliyeti.js (tez betiği, projenin parçası değil)<br>çıktı: `kanit/08-sandik-maliyeti.txt` |
| 0.2.0 sürümünün yeniden ölçülmesi | – | `370ea37` kopyasında o sürümün `maliyet-olcumu.js` ve `olceklenebilirlik.js` betikleri; çıktı: `kanit/09-eski-surum-0.2.0-olcumu.txt` |
| Eşitlik 3 ve 4; N − 5 ve N + 100 denemeleri | [olceklenebilirlik.js:112](../../blockchain/scripts/olceklenebilirlik.js#L112)<br>[olceklenebilirlik.js:114](../../blockchain/scripts/olceklenebilirlik.js#L114)<br>[olceklenebilirlik.js:121](../../blockchain/scripts/olceklenebilirlik.js#L121)<br>[olceklenebilirlik.js:130](../../blockchain/scripts/olceklenebilirlik.js#L130) | `marjinal`<br>`azami`<br>kabul denemesi<br>ret denemesi |
| Varsayılan ağ kuralları Osaka | – | Hardhat 3.22.0 paketi: `edr/types/hardfork.js`, `L1_LATEST_STABLE_HARDFORK`; `hardhat.config.js` içinde `hardfork` ayarı yok |
| 15 ikilide tek giriş, bir düzeltme ve iki ters düzeltme; bütün sıralamalar | [SandikPlatformu.sol:336](../../blockchain/contracts/SandikPlatformu.sol#L336)<br>[SandikPlatformu.sol:348](../../blockchain/contracts/SandikPlatformu.sol#L348) | `tutanakGir`; [esik-senaryolari.js](araclar/esik-senaryolari.js) (tez betiği)<br>çıktı: `kanit/12-esik-senaryolari.txt` |
| Girişin düzeltilebilmesi ayrıca sınanmıştır | [SandikPlatformu.test.js:249](../../blockchain/test/SandikPlatformu.test.js#L249)<br>[SandikPlatformu.test.js:259](../../blockchain/test/SandikPlatformu.test.js#L259) | iki düzeltme testi |
| Üç yöntemle baştan sona seçimler (100, 500, 1.000 seçmen; 1, 2, 5 sandık) | – | [uctan-uca-secimler.js](araclar/uctan-uca-secimler.js) (tez betiği)<br>çıktı: `kanit/11-uctan-uca-secimler.txt` |
| Aynı üç pusulalı seçimin iki sürümde ölçülmesi | – | `denetim/bolum5/ham/merkle.js`<br>çıktı: `denetim/bolum5/ham/08-merkle-karsilastirmasi.json` |
| Cancun hedefi, iki sürümde aynı derleyici ayarı | – | Derleme kaydı (`artifacts/build-info`, `evmVersion: cancun`); `hardhat.config.js` içinde `evmVersion` ayarı yok, değer Hardhat’in varsayılanıdır |
| Engellenen tehditlerin test dayanağına göre ayrılması | – | [denetim/bolum5/03](denetim/bolum5/03-tehdit-dogrulama-tablosu.md) |

### 3.9

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Tablo 3.5’teki sınırlar | [OylamaPlatformu.sol:77](../../blockchain/contracts/OylamaPlatformu.sol#L77)<br>[OylamaPlatformu.sol:88](../../blockchain/contracts/OylamaPlatformu.sol#L88)<br>[OylamaPlatformu.sol:169](../../blockchain/contracts/OylamaPlatformu.sol#L169)<br>[SandikPlatformu.sol:20](../../blockchain/contracts/SandikPlatformu.sol#L20)<br>[SandikPlatformu.sol:27](../../blockchain/contracts/SandikPlatformu.sol#L27)<br>[SandikPlatformu.sol:264](../../blockchain/contracts/SandikPlatformu.sol#L264) | OylamaPlatformu sabitleri<br>`metin`<br>açma süresi<br>SandikPlatformu sabitleri<br>`kurul`<br>eşik–kurul |
| Kurul, sandık, pusula ve saat sonradan düzenlenemez; başkan ve yedek rolü yok | – | SandikPlatformu’nun 5 yazma işlevi: `sandikliSecimOlustur`, `secimiIptalEt`, `sandikEkle`, `pusulaEkle`, `tutanakGir` |
| Eşiğin yarıdan fazla olması zorunlu değil | [SandikPlatformu.sol:225](../../blockchain/contracts/SandikPlatformu.sol#L225)<br>[SandikPlatformu.sol:264](../../blockchain/contracts/SandikPlatformu.sol#L264)<br>[SandikOlustur.jsx:84](../../frontend/src/sayfalar/SandikOlustur.jsx#L84) | `sandikliSecimOlustur`<br>`sandikEkle`<br>form denetimi |
| Eşik iki, dört üye: sonuç işlem sırasına bağlı | [SandikSinirliliklari.test.js:193](../../blockchain/test/SandikSinirliliklari.test.js#L193) | sıra testi<br>çıktı: `kanit/06-sandik-sinirliliklari.txt` |
| Kesinleşince diğer üyeler giremez, uyuşmazlık kaydı kalır | [SandikSinirliliklari.test.js:272](../../blockchain/test/SandikSinirliliklari.test.js#L272) | itiraz testi |
| Eşik yarıdan fazlaysa iki farklı tutanak aynı anda eşiğe ulaşamaz; anlaşma yoksa kesinleşmez; düzeltme olunca sıra yine etkili olabilir (`kanit/12-esik-senaryolari.txt`) | [SandikSinirliliklari.test.js:297](../../blockchain/test/SandikSinirliliklari.test.js#L297)<br>[SandikSinirliliklari.test.js:318](../../blockchain/test/SandikSinirliliklari.test.js#L318) | eşik 3 testi<br>15 ikili testi |
| OylamaPlatformu aynı seçeneği sözleşmede reddeder | [OylamaPlatformu.sol:837](../../blockchain/contracts/OylamaPlatformu.sol#L837)<br>[SandikSinirliliklari.test.js:75](../../blockchain/test/SandikSinirliliklari.test.js#L75) | `_pusulaBilgileriniKontrolEt`<br>karşılaştırma testi |
| Seçenek tekrarı sandıklı seçimde yalnızca formda denetlenir | [SandikPlatformu.sol:290](../../blockchain/contracts/SandikPlatformu.sol#L290)<br>[SandikOlustur.jsx:106](../../frontend/src/sayfalar/SandikOlustur.jsx#L106) | pusulaEkle (denetim yok)<br>form denetimi |
| Arayüz dışından gönderilen kopya seçenekli işlem kabul edilir; oylar ayrı toplanır; üyeler farklı satıra yazabilir | [SandikSinirliliklari.test.js:60](../../blockchain/test/SandikSinirliliklari.test.js#L60)<br>[SandikSinirliliklari.test.js:89](../../blockchain/test/SandikSinirliliklari.test.js#L89)<br>[SandikSinirliliklari.test.js:106](../../blockchain/test/SandikSinirliliklari.test.js#L106) | kabul testi<br>sonuç testi<br>uyuşmazlık testi |
| Sözleşmeler güncellenemez | – | vekil (proxy) yapısı, sahip hesabı ya da `delegatecall` yok; `docs/PLAN.md` §5 madde 8 |

### 3.10

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| İşlem sayacı uyumsuzluğu ve sayaç yükseltme | [sayac-esitle.js:26](../../blockchain/scripts/demo/sayac-esitle.js#L26) | sayac-esitle.js<br>işleme `138cc43` |
| Ağa göre değişen izin; izin yeniden istenir, işlem bir kez daha denenir | [CuzdanBaglami.jsx:92](../../frontend/src/veri/CuzdanBaglami.jsx#L92)<br>[cuzdan.js:55](../../frontend/src/veri/cuzdan.js#L55) | `baglan`<br>`cuzdanlaCalistir`<br>işleme `bb8d3dc` |

## 2. Uygulamada bulunmayanlar

Bölüm 3'te öneri yoktur. Aşağıdakiler metinde "yok", "yapılmadı" ya da "ölçülmedi" diye geçer; hiçbiri var gibi anlatılmamıştır.

| Konu | Metindeki yeri |
|---|---|
| Dal kapsaması, statik çözümleme, mutasyon testi, bulanık test, biçimsel doğrulama | 3.8.1, Tablo 3.4 |
| SandikPlatformu için tehdit modeli (E-2) ve ölçeklenebilirlik ölçümü | 3.7, Tablo 3.4 |
| Gerçek ağ, gecikme, eşzamanlı yük ve kullanılabilirlik ölçümü | 3.8.5, Tablo 3.4 |
| İşlem sırasına bağımlılığın OylamaPlatformu tehdit listesinde ayrı başlık olarak incelenmesi (SandikPlatformu’nda kesinleşme sırası testle incelendi) | 3.7, 3.8.1 |
| SandikPlatformu’nda aynı seçeneği reddeden kural ve çoğunluk eşiği kuralı | 3.9; öneriler yalnızca [32-sandik-sinirliliklari-degerlendirmesi.md](32-sandik-sinirliliklari-degerlendirmesi.md) dosyasında |
| Sandıklı seçim formunun denetimleri için otomatik test | 3.8.2 |
| Sayfa görünümü ve MetaMask akışı için otomatik test | 3.8.2 |
| Kurulda başkan ve yedek üye, sonradan kurul düzenleme, eşikte çoğunluk zorunluluğu | 3.9 |
| Kâğıt pusulaların yeniden sayılması, kimlik doğrulama, baskıya karşı koruma | 3.6.4, 3.9 |
| Tutanak fotoğrafının özeti: alan sözleşmede var, arayüz kullanmıyor | 3.6.4 |

## 3. Doğrulayamadıklarım

| Konu | Durum |
|---|---|
| MetaMask sürümü | Hiçbir dosyada kayıtlı değil. Metinde "kaydedilmemiştir" yazıyor |
| Merkle sorununun eski sürümde gerçekten kullanılabildiği | Kod incelemesinden çıkarıldı, eski sürüme karşı deneme yapılmadı (E-7). Metinde böyle yazıyor |
| MetaMask izin ve işlem sayacı hatalarının tam koşulları | Yalnızca işleme açıklamaları (`bb8d3dc`, `138cc43`) ve düzeltme kodu var; hata kaydı saklanmamış |

## 4. Yazarken kodla karşılaştırıp düzelttiklerim

1. Kitaplık: Güncel sözleşmelerde OpenZeppelin yok. 0.2.0 sürümüne kadar Merkle kanıtı için kullanılmıştı.
2. SandikPlatformu bir pusulada aynı seçeneğin iki kez yazılmasını denetlemiyor. Plan ya da belgelerde geçmeyen bu eksik 3.9'a yazıldı ve doğrudan gönderilen işlemle doğrulandı.
3. 60 saniyelik bekleme sınırı yalnızca OylamaPlatformu işlemlerinde var. Sandık işlemleri süresiz bekliyor (bu ayrıntı 4. bölüme taşındı).
4. Kapsama raporunda üçüncü bir sözleşme (KlasikListe) görünüyor. Platformun parçası olmadığı 3.8.1'de belirtildi.
5. Tehdit modelindeki T-29 maddesinin "blok üreticisi saati oynatabilir" ifadesi eskimiş. Metinde güncel belirtim [K60] kullanıldı.
6. Sürüm 2: "Eşiğin yarıdan fazla olması zorunlu değil" iddiası yanlış satıra (hata tanımına) bağlanmıştı. Denetimin yapıldığı satırlara bağlandı: `SandikPlatformu.sol` 225 ve 264.
7. Sürüm 2: 3.4.2'deki "form denetimleri kullanıcıyı erken uyarmak içindir" ifadesi eksikti, çünkü seçenek tekrarı sandıklı seçimde yalnızca formda denetleniyor. Metne bu istisna eklendi.
8. Sürüm 2: 1.000 adreslik liste tek işleme sığmadığı için 3.8.4'teki "yüklenmiştir" ifadesi "yüklenmesi denenmiştir" oldu.
9. Sürüm 2: 3.8.2 "form denetimlerini" kapsadığını söylüyordu. Testler yalnızca OylamaPlatformu seçim formunu kapsıyor; metin buna göre daraltıldı.

## 5. Kaynak dayanakları

| Alt başlık | Kaynak | Metindeki iddia | Kaynaktaki yeri |
|---|---|---|---|
| 3.1 | K21 Onur ve Yurdakul 2023 | Kökü hesaplayan otoriteye güven; zincirde sıfır bilgi ispatıyla doğrulama önerisi | bölüm 5.2 (arXiv sürümü okundu) |
| 3.2.1 | K48 Yaga vd. 2018 | Tanım; zaman damgası; blokların bağlanması; gerçek dünya verisi | s. 1, 15, 17, 36 |
| 3.2.1 | K60 Ethereum Foundation 2026 | Blok zamanı, dilim zamanına eşit olmalı | `process_execution_payload` |
| 3.2.2 | K48 Yaga vd. 2018 | Özet fonksiyonu tanımı ve özellikleri | s. 7, 51 |
| 3.2.2–3.2.4 | K47 Wood 2025 | Keccak-256; imza ve gönderen; adres; 21.000 ve 20.000 gas | s. 3, 5, 26, 28 |
| 3.2.3 | K46 Buterin 2014 | Özel anahtarla yönetilen hesaplar | s. 13 |
| 3.2.4 | K48 Yaga vd. 2018 | Akıllı sözleşme tanımı | s. 32 |
| 3.2.4 | K57 Rebuffo ve Wahrstätter 2024 | İşlem başına 16.777.216 gas | Belirtim |
| 3.2.4 | K65 Solidity Authors 2024a | Olay kayıtları; sözleşmeden erişilemez | "Events" |
| 3.2.4 | K66 Solidity Authors 2024b | Gas harcanması | "Gas" |
| 3.2.4, 3.3.1, 3.9 | K61 Solidity Authors 2024c | Verinin açıklığı; taşma denetimi; sınırsız döngüler | "Private Information", "Two's Complement", "Gas Limit and Loops" |
| 3.2.5 | K49 Naor 1991 | Taahhüt ve kilitli kutu benzetmesi | s. 151 |
| 3.2.5 | K02 Fujioka vd. 1993 | Ara sonucun bilinmemesi; kör imza, taahhüt, anonim kanal | s. 245–246 (taranmış sayfa) |
| 3.6.4 | K05 Rivest 2008 | Kâğıt pusulanın denetimde kullanılması | s. 3763 |
| 3.7, 3.9 | K50 Luu vd. 2016 | Bilinen açık türleri; işlem sırasına bağımlılık | bölüm 3 ve 3.1 (yazar sürümü) |
| 3.7 | K51 Chen vd. 2021 | Açıkların sınıflandırılması | bölüm III (arXiv) |
| 3.8.1 | K54 Inozemtseva ve Holmes 2014 | Yüksek kapsama, etkili test anlamına gelmez | bölüm 8 (yazar sürümü) |
| 3.8.1 | K55 Barboni vd. 2021 | İncelenen iki uygulamada iyi kapsama, yüksek mutasyon puanı getirmemiş | bölüm IV (arXiv) |
| 3.9 | K56 298 sayılı Kanun | Sandık kurulunun yapısı | m. 21 |
| 3.9 | K36 Benabdallah vd. 2022 | Merkezî otorite gereksinimi sürer | s. 70756 |
| 3.9 | K44 Diri ve Yalçınkaya 2022 | Silme ve düzeltme istekleri ile kalıcı kayıt | s. 49, 51 |

Metinde doğrudan alıntı yoktur; hepsi özetleyerek aktarmadır. 22.12.2026 denetiminde 19 kaynağın atıf yapılan yerleri yeniden kontrol edildi.
