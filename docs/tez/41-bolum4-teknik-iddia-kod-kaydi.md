# Bölüm 4 – Teknik İddia ve Kod Kaydı

> 22.12.2026 · Metin: [40-bolum4-uygulama.docx](40-bolum4-uygulama.docx), [40-bolum4-uygulama.md](40-bolum4-uygulama.md)
> Kod sürümü: `7f96374` (sonraki işlemelerde kod değişmedi). Satır numaraları koddan aranarak yazıldı. README ve kod yorumları tek başına dayanak olarak kullanılmadı.
> **Proje dosyalarında değişiklik yapılmadı.**

## 1. İddialar ve koddaki yerleri

### 4.1 Geliştirme süreci

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Sürümler ve içerikleri (Şekil 4.1) | – | `615e98c`–`1b33a95` (0.1.0), `04df77e` (0.2.0), `f34eda8` (0.3.0), `51e1c01` (0.3.1), `936c64f` (SandikPlatformu 0.1.0) |
| 0.3.1’de seçenek tekrarı denetimi harf büyüklüğünü gözetmez oldu | [OylamaPlatformu.sol:845](../../blockchain/contracts/OylamaPlatformu.sol#L845) | `_kucukHarfOzeti`<br>önceki hâli: `04df77e:OylamaPlatformu.sol` 789–791, doğrudan özet karşılaştırması |
| Test sayıları 78, 95, 111, 122, 155, 167 | – | ilgili işlemelerdeki `it(` sayısı: `a15e8b5`, `04df77e`, `f34eda8`, `51e1c01`, `a97fb12`, `7f96374` |
| Proje gözden geçirildi, sorunlar önem sırasına göre giderildi | – | `c0b43f4`–`fd9a047` arasındaki işlemeler; açıklamalarda P1, P2, P3 öncelikleri |

### 4.2 Proje yapısı

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Klasörler ve dosya sayıları; 889 ve 544 satır | – | `git ls-files`, `wc -l`: sayfalar 15, bileşenler 33, test 5 |
| Bağlantı dosyalarını kurulum betikleri üretir | [ortak.js:19](../../blockchain/scripts/demo/ortak.js#L19)<br>[kur.js:195](../../blockchain/scripts/sandik/kur.js#L195) | `siteIcinYaz`<br>`kur.js` |

### 4.3 OylamaPlatformu

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| 13 yazma işlevi; çağıran ve aşama (Tablo 4.2) | [OylamaPlatformu.sol:341](../../blockchain/contracts/OylamaPlatformu.sol#L341)<br>[OylamaPlatformu.sol:612](../../blockchain/contracts/OylamaPlatformu.sol#L612) | ilk yazma işlevi<br>son yazma işlevi<br>tam liste P04; diğer işlevler `view` ya da `pure` |
| Seçmen kaydı iki 128 bitlik alandır, tek depolama alanına sığar | [OylamaPlatformu.sol:136](../../blockchain/contracts/OylamaPlatformu.sol#L136) | `SecmenKaydi`<br>`solc 0.8.28 --storage-layout`: `SecmenKaydi` 32 bayt, iki alan da yuva 0’da |
| Seçenek denetimleri; A–Z küçültme; Türkçe karşılaştırma arayüzde | [OylamaPlatformu.sol:818](../../blockchain/contracts/OylamaPlatformu.sol#L818)<br>[OylamaPlatformu.sol:845](../../blockchain/contracts/OylamaPlatformu.sol#L845)<br>[dogrulama.js:42](../../frontend/src/yardimcilar/dogrulama.js#L42) | `_pusulaBilgileriniKontrolEt`<br>`_kucukHarfOzeti`<br>`ayniSecenek` |
| Aşama saklanmaz, blok zamanından belirlenir; başlangıç dahil, bitiş hariç (Şekil 4.2) | [OylamaPlatformu.sol:747](../../blockchain/contracts/OylamaPlatformu.sol#L747)<br>[OylamaPlatformu.sol:748](../../blockchain/contracts/OylamaPlatformu.sol#L748)<br>[SandikPlatformu.sol:370](../../blockchain/contracts/SandikPlatformu.sol#L370) | `_oyHakkiniKontrolEt`<br>`_oyHakkiniKontrolEt`<br>`_tutanakGirilebilirMi` |
| Düzenleme denetimi tek işlevde | [OylamaPlatformu.sol:776](../../blockchain/contracts/OylamaPlatformu.sol#L776)<br>[OylamaPlatformu.sol:786](../../blockchain/contracts/OylamaPlatformu.sol#L786) | `_duzenlenebilirSecim`<br>`_listesiDuzenlenebilirBolge` |
| Liste başlatma: sürüm artar, sayı yazılır, sayaç sıfırlanır | [OylamaPlatformu.sol:475](../../blockchain/contracts/OylamaPlatformu.sol#L475)<br>[OylamaPlatformu.sol:477](../../blockchain/contracts/OylamaPlatformu.sol#L477) | `secmenListesiBaslat`<br>`secmenListesiBaslat` |
| Adres başına üç denetim, kayıt ve olay | [OylamaPlatformu.sol:496](../../blockchain/contracts/OylamaPlatformu.sol#L496)<br>[OylamaPlatformu.sol:498](../../blockchain/contracts/OylamaPlatformu.sol#L498)<br>[OylamaPlatformu.sol:499](../../blockchain/contracts/OylamaPlatformu.sol#L499)<br>[OylamaPlatformu.sol:507](../../blockchain/contracts/OylamaPlatformu.sol#L507) | `secmenleriYayinla`<br>`secmenleriYayinla`<br>`secmenleriYayinla`<br>`secmenleriYayinla` |
| Eski sürümün kayıtları geçersiz sayılır | [OylamaPlatformu.sol:804](../../blockchain/contracts/OylamaPlatformu.sol#L804) | `_gecerliBolge` |
| Tamamlanan bölge sayısı sayaçta tutulur | [OylamaPlatformu.sol:145](../../blockchain/contracts/OylamaPlatformu.sol#L145)<br>[OylamaPlatformu.sol:682](../../blockchain/contracts/OylamaPlatformu.sol#L682) | `_tamamBolgeSayisi`<br>`secimListeleriTamamMi` |
| oyVer: denetim, işaret, dört sayaç, olay (Şekil 4.3) | [OylamaPlatformu.sol:571](../../blockchain/contracts/OylamaPlatformu.sol#L571)<br>[OylamaPlatformu.sol:738](../../blockchain/contracts/OylamaPlatformu.sol#L738) | `oyVer`<br>`_oyHakkiniKontrolEt` |
| zarfAt bölgeyi saklar, seçenek sayaçlarını değiştirmez | [OylamaPlatformu.sol:594](../../blockchain/contracts/OylamaPlatformu.sol#L594)<br>[OylamaPlatformu.sol:601](../../blockchain/contracts/OylamaPlatformu.sol#L601) | `zarfAt`<br>`zarfAt` |
| zarfAc denetimleri; aynı OyVerildi olayı | [OylamaPlatformu.sol:612](../../blockchain/contracts/OylamaPlatformu.sol#L612)<br>[OylamaPlatformu.sol:641](../../blockchain/contracts/OylamaPlatformu.sol#L641) | `zarfAc`<br>`zarfAc` |
| Bitiş zamanına üst sınır | [OylamaPlatformu.sol:771](../../blockchain/contracts/OylamaPlatformu.sol#L771) | `_saatleriKontrolEt` |

### 4.4 SandikPlatformu

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Beş yazma işlevi | [SandikPlatformu.sol:214](../../blockchain/contracts/SandikPlatformu.sol#L214)<br>[SandikPlatformu.sol:242](../../blockchain/contracts/SandikPlatformu.sol#L242)<br>[SandikPlatformu.sol:254](../../blockchain/contracts/SandikPlatformu.sol#L254)<br>[SandikPlatformu.sol:290](../../blockchain/contracts/SandikPlatformu.sol#L290)<br>[SandikPlatformu.sol:336](../../blockchain/contracts/SandikPlatformu.sol#L336) | `sandikliSecimOlustur`<br>`secimiIptalEt`<br>`sandikEkle`<br>`pusulaEkle`<br>`tutanakGir` |
| Üye başına özet, özet başına bir kez içerik | [SandikPlatformu.sol:96](../../blockchain/contracts/SandikPlatformu.sol#L96)<br>[SandikPlatformu.sol:100](../../blockchain/contracts/SandikPlatformu.sol#L100)<br>[SandikPlatformu.sol:397](../../blockchain/contracts/SandikPlatformu.sol#L397) | `_uyeOzeti`<br>`_taslaklar`<br>`_uyeTutanaginiKaydet` |
| tutanakGir’in dört adımı | [SandikPlatformu.sol:353](../../blockchain/contracts/SandikPlatformu.sol#L353)<br>[SandikPlatformu.sol:381](../../blockchain/contracts/SandikPlatformu.sol#L381)<br>[SandikPlatformu.sol:405](../../blockchain/contracts/SandikPlatformu.sol#L405)<br>[SandikPlatformu.sol:418](../../blockchain/contracts/SandikPlatformu.sol#L418) | `_tutanakGirilebilirMi`<br>`_uyeTutanaginiKaydet`<br>`_uyusmazligiBildir`<br>`_kesinlestir` |
| Durum tek okumada döner, sandık tablosu bunu kullanır | [SandikPlatformu.sol:508](../../blockchain/contracts/SandikPlatformu.sol#L508)<br>[sandik.js:122](../../frontend/src/veri/sandik.js#L122) | `tutanakDurumu`<br>`secimOku` |

### 4.5 Web arayüzü

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Tek sayfalı uygulama, sayfalar gerektikçe yüklenir | [Uygulama.jsx:24](../../frontend/src/Uygulama.jsx#L24) | `lazy` |
| Okuma işlevleri ve olay kayıtları | [kaynak.js:319](../../frontend/src/veri/kaynak.js#L319)<br>[kaynak.js:410](../../frontend/src/veri/kaynak.js#L410)<br>[kaynak.js:116](../../frontend/src/veri/kaynak.js#L116) | `kayitNotlariGetir`<br>`oyZamanSerisi`<br>`bolgeListesiniOku` |
| Olaylar bellekte tutulur; son üç blok yeniden okunur; blok küçülürse baştan okunur | [kaynak.js:57](../../frontend/src/veri/kaynak.js#L57)<br>[kaynak.js:61](../../frontend/src/veri/kaynak.js#L61) | `ORTUSME`<br>`olaylariOku` |
| Sandık girişleri her yenilemede baştan okunur | [sandik.js:228](../../frontend/src/veri/sandik.js#L228) | `secimTutanakNotlari` |
| Aşama zincir saatine göre hesaplanır | [kaynak.js:22](../../frontend/src/veri/kaynak.js#L22)<br>[kaynak.js:43](../../frontend/src/veri/kaynak.js#L43) | `zincirSaatiniGuncelle`<br>`asamaHesapla` |
| Sekiz saniyede bir yenileme; bağlantı kopunca uyarı | [SecimSayfasi.jsx:109](../../frontend/src/bilesenler/SecimSayfasi.jsx#L109)<br>[SandikSecim.jsx:169](../../frontend/src/sayfalar/SandikSecim.jsx#L169)<br>[ZincirDurumu.jsx:36](../../frontend/src/bilesenler/ZincirDurumu.jsx#L36) | `useVeri`<br>`useVeri`<br>`ZincirDurumu` |
| Ağa geçiş ve ekleme | [cuzdan.js:15](../../frontend/src/veri/cuzdan.js#L15) | `demoAginaGec` |
| 60 saniyelik sınır, durum sorgusu, yeniden denetleme | [islem.js:17](../../frontend/src/veri/islem.js#L17)<br>[islem.js:51](../../frontend/src/veri/islem.js#L51)<br>[OyVer.jsx:272](../../frontend/src/sayfalar/OyVer.jsx#L272) | `ONAY_ZAMAN_ASIMI`<br>`onayBekle`<br>`durumuKontrolEt` |
| Sandık işlemlerinde süre sınırı yok, sözleşme kodu karşılaştırılır | [sandik.js:445](../../frontend/src/veri/sandik.js#L445)<br>[sandik.js:425](../../frontend/src/veri/sandik.js#L425) | `sandikIslemi`<br>`sandikCuzdanlaCalistir` |
| Açma kodu göndermeden önce saklanır | [OyVer.jsx:250](../../frontend/src/sayfalar/OyVer.jsx#L250) | `gonder` |
| Sayfalar (Tablo 4.3) | [Uygulama.jsx:46](../../frontend/src/Uygulama.jsx#L46) | 14 rota ve bulunamadı sayfası |
| Onay adımı ve açık oy uyarısı (Şekil 4.5) | [OyVer.jsx:356](../../frontend/src/sayfalar/OyVer.jsx#L356) | `PusulaKarti` |
| Zarf makbuzu ve zarf açma ekranı (Şekil 4.6) | [OyMakbuzu.jsx:210](../../frontend/src/bilesenler/OyMakbuzu.jsx#L210)<br>[OyVer.jsx:529](../../frontend/src/sayfalar/OyVer.jsx#L529)<br>[ZarfAcma.jsx:177](../../frontend/src/bilesenler/ZarfAcma.jsx#L177) | `ZarfMakbuzu`<br>`OyVerIcerik`<br>`ZarfAcma` |
| Seçmen listesi denetimi ve çift kayıt taraması (Şekil 4.7) | [kaynak.js:434](../../frontend/src/veri/kaynak.js#L434)<br>[SeffaflikPaneli.jsx:322](../../frontend/src/sayfalar/SeffaflikPaneli.jsx#L322) | `ciftKayitlariBul`<br>`SeffaflikPaneli` |
| Tutanak formu: yalnızca üyesi olunan sandık, toplam denetimi (Şekil 4.9) | [SandikTutanak.jsx:187](../../frontend/src/sayfalar/SandikTutanak.jsx#L187)<br>[SandikTutanak.jsx:70](../../frontend/src/sayfalar/SandikTutanak.jsx#L70) | `benimSandiklarim`<br>`fazla` |
| Beş işlem; taslağın saklanması; tamamlanan adımın atlanması (Şekil 4.10) | [SecimOlustur.jsx:147](../../frontend/src/sayfalar/SecimOlustur.jsx#L147)<br>[SecimOlustur.jsx:37](../../frontend/src/sayfalar/SecimOlustur.jsx#L37)<br>[SecimOlustur.jsx:231](../../frontend/src/sayfalar/SecimOlustur.jsx#L231) | `islemSayisi`<br>`kurulumuKaydet`<br>`atla` |
| Kalan her adım için bir dakika | [SecimOlustur.jsx:28](../../frontend/src/sayfalar/SecimOlustur.jsx#L28)<br>[SecimOlustur.jsx:216](../../frontend/src/sayfalar/SecimOlustur.jsx#L216) | `ADIM_SURESI`<br>`zamaniKontrolEt` |
| Sandıklı kurulum sayfada sürdürülür, taslak saklanmaz | [SandikOlustur.jsx:137](../../frontend/src/sayfalar/SandikOlustur.jsx#L137) | `kur`<br>dosyada `localStorage` kullanımı yok |
| Her sözleşme hatasının Türkçe açıklaması test edilir | [hataMesajlari.test.js:29](../../frontend/src/yardimcilar/hataMesajlari.test.js#L29)<br>[sandik.test.js:173](../../frontend/src/veri/sandik.test.js#L173) | `OylamaPlatformu`<br>`SandikPlatformu` |
| Beklenmeyen hatada menü yerinde kalır | [HataSiniri.jsx:7](../../frontend/src/bilesenler/HataSiniri.jsx#L7)<br>[Duzen.jsx:200](../../frontend/src/bilesenler/Duzen.jsx#L200) | `HataSiniri`<br>`Duzen` |

### 4.6 Gösterim ortamı

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Tek adımda kurulum ve adımların sırası | [Demoyu-Baslat.cmd:21](../../Demoyu-Baslat.cmd#L21)<br>[Demoyu-Baslat.cmd:36](../../Demoyu-Baslat.cmd#L36) | 1. adım<br>2. adım |
| İşlem gelince ve üç saniyede bir blok | [hardhat.config.js:32](../../blockchain/hardhat.config.js#L32) | `mining` |
| Saati ilerleten betikler | [baslat.js:25](../../blockchain/scripts/demo/baslat.js#L25)<br>[bitir.js:22](../../blockchain/scripts/demo/bitir.js#L22)<br>[sonraki-asama.js:39](../../blockchain/scripts/demo/sonraki-asama.js#L39) | `baslat.js`<br>`bitir.js`<br>sonraki-asama.js |
| Zarfları açan ve çift kayıt deneyen betikler | [zarflari-ac.js:49](../../blockchain/scripts/demo/zarflari-ac.js#L49)<br>[cift-kayit-ornegi.js:1](../../blockchain/scripts/demo/cift-kayit-ornegi.js#L1) | zarflari-ac.js<br>cift-kayit-ornegi.js |
| Sandık betiği saati ilerletmez, 15 saniyelik oylamayı bekler | [kur.js:113](../../blockchain/scripts/sandik/kur.js#L113)<br>[ornekler.js:28](../../blockchain/scripts/sandik/ornekler.js#L28) | `kur.js`<br>`zincirSaatiniBekle` |
| Kayıtların arayüzsüz okunması | [zinciri-goster.js:18](../../blockchain/scripts/zinciri-goster.js#L18) | zinciri-goster.js |

### 4.7 Sorunlar

| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |
|---|---|---|
| Merkle: eski işlevler ve kitaplık | – | `04df77e:OylamaPlatformu.sol` 6 (`MerkleProof`), 527 (`oyVer`), 555 (`zarfAt`); kaldırıldığı işleme `f34eda8` |
| 15 test; kaydedilmemiş adres oy kullanamaz | [SecmenKaydiGuvenlik.test.js:66](../../blockchain/test/SecmenKaydiGuvenlik.test.js#L66) | SALDIRI testi |
| Yarım kurulum, süre denetimi, süreli bekleme, olay belleği | – | işlemeler `456bdc6`, `26d2f8b`, `c638b9d`, `805c069` |
| Yetki hatası ve işlem sayacı | [CuzdanBaglami.jsx:92](../../frontend/src/veri/CuzdanBaglami.jsx#L92)<br>[sayac-esitle.js:26](../../blockchain/scripts/demo/sayac-esitle.js#L26) | `bagla`<br>sayac-esitle.js<br>işlemeler `bb8d3dc`, `138cc43` |
| İki sınırlılık giderilmedi | [SandikSinirliliklari.test.js:34](../../blockchain/test/SandikSinirliliklari.test.js#L34) | `SandikSinirliliklari`<br>sözleşmeler `55dae05`’ten beri değişmedi |

## 2. Ekran görüntüleri nasıl alındı?

- Projenin `083eb82` işlemesinden çıkarılan geçici bir kopyada yerel ağ, örnek seçimler ve derlenmiş site çalıştırıldı. İş bitince ikisi de kapatıldı.
- Cüzdan gerektiren sayfalarda **MetaMask kullanılmadı.** Yerine, istekleri yerel ağa ileten ve işlemi ağın herkesçe bilinen test hesabıyla gönderen geçici bir sağlayıcı konuldu. İşlemler gerçekten sözleşmeye gönderildi. Bu durum 4.5.4'te yazıyor. MetaMask'in kendi onay penceresi hiçbir şekilde yer almıyor.
- Şekil 4.10'daki ret, dördüncü işlemde sağlayıcının "kullanıcı reddetti" (4001) hatası döndürmesiyle oluşturuldu.
- Görüntülerin yalnızca kenarları kırpıldı ve ince çerçeve eklendi (`araclar/sekiller4.py`). Asılları ve EK 1 için alınan diğer ekranlar: [sekiller/ekran/](sekiller/ekran/).
- Görüntülerdeki kişi adları temsilîdir. Adresler ve açma kodu yalnızca kapatılmış yerel ağa aittir.

## 3. Metinde "yok" ya da "giderilmedi" diye geçenler

| Konu | Yeri |
|---|---|
| Veri tabanı | 4.2 |
| Sandık işlemlerinde bekleme süresi sınırı | 4.5.3 |
| Sandık girişleri için bellek | 4.5.2 |
| Sandıklı seçim formunda taslağın saklanması | 4.5.5 |
| SandikPlatformu'nun iki sınırlılığının giderilmesi | 4.4.2, 4.7 |

## 4. Doğrulayamadıklarım

| Konu | Durum |
|---|---|
| Eski Merkle sürümünde saldırının gerçekten yapılabildiği | Denenmedi (E-7). Metin yalnızca "verilebilmesi" sorununu ve çözümünü anlatıyor |
| MetaMask izin ve sayaç hatalarının tam koşulları | İşleme açıklamaları ve düzeltme kodundan biliniyor; hata kaydı yok |
| 60 saniyelik beklemenin tarayıcıda sınanması | `c638b9d` açıklamasında elle denendiği yazıyor. Bu çalışmada yinelenmedi, metinde "denendi" denmedi. `onayBekle` işlevinin otomatik testi var (`islem.test.js`) |

## 5. Yazarken fark edilenler

1. P15'teki sayfa sayısı eksikti: 13 değil **14 rota** ve bulunamadı sayfası var. Katalog düzeltildi.
2. `Uygulama.jsx`'teki bir yorum, grafik kitaplığının yalnızca sonuç ve şeffaflık sayfalarında indirildiğini söylüyor. Seçim sayfası bu sayfaların kodunu önceden yüklediği için bu her zaman doğru değil. Tezde bu ifade kullanılmadı.
3. Sitede güncel olmayan iki yazı var. Tezdeki şekillerde görünmüyorlar ve değiştirilmediler:
   - Ana sayfada "146 otomatik test" yazıyor (`AnaSayfaVitrin.jsx` 158). Güncel sayı 167 sözleşme ve 44 arayüz testi.
   - Seçim formunda "Seçmen listeleri daha sonra Görevli panelinden yüklenir" yazıyor (`SecimOlustur.jsx` 647). Form artık listeyi de yüklüyor.

## 6. Diğer bölümlerle ilişki

| Konu | 3. bölüm | 4. bölüm |
|---|---|---|
| Kurallar | Hangi kurallar var (3.4.2) | Kuralı hangi işlev uygular |
| Oy hakkı denetimi | Sırası ve hataları (Şekil 3.4) | Tekrarlanmadı, şekle atıf yapıldı |
| Zarf ve tutanak özeti | Eşitlik 1 ve 2 | Tekrarlanmadı, eşitliğe atıf yapıldı |
| Merkle sorunu | Tasarım kararının nedeni (3.1) | Kodda neyin değiştiği (4.7) |
| İki MetaMask uyumsuzluğu | Kısıt olarak (3.10) | Yalnızca Tablo 4.4'te |
| İki sınırlılık | Koşulları (3.9) | Yalnızca atıf |

5. bölüme bırakılan: liste yükleme maliyeti, test sonuçları, yöntemlerin karşılaştırılması.

Bu bölümde literatür kaynağı kullanılmadı, çünkü yalnızca projenin kendisi anlatılıyor. Bu yüzden bölüm sonunda kaynak listesi yok.
