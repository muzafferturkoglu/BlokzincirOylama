# Demo Kılavuzu

Bu kılavuz, sunumda kullanılacak demo ortamının nasıl çalıştırılacağını anlatır.
Tüm komutlar `blockchain` klasöründe çalıştırılır.

## Demoda neler var?

| Seçim | Ölçek | Bölgeler | Pusulalar | Seçmen |
|---|---|---|---|---|
| **Haziran Genel Kurulu – Çınar Apartmanı** | Küçük | 1 (Apartman Sakinleri), görevli yok | Yönetici seçimi · "Asansör yapılsın mı?" (Evet/Hayır/Çekimser) · "Aidat 750 TL'ye çıkarılsın mı?" (Evet/Hayır) | 5 |
| **2028 Genel Seçimi (Demo)** | Büyük | 3 (Ankara 1, İzmir 1, İstanbul 1), her birinin görevlisi var | Cumhurbaşkanlığı (tüm bölgeler) · Milletvekili – Ankara 1 · Milletvekili – İzmir 1 · Milletvekili – İstanbul 1 | 10 |
| **Satranç Kulübü Başkanlığı (Kapalı Zarf)** | Küçük, **kapalı zarf** | 1 (Kulüp Üyeleri = apartman sakinleri #5–#9) | Kulüp Başkanı · "Yıllık aidat 600 TL olsun mu?" (Evet/Hayır) | 5 |

Kapalı zarflı seçimde oylama sürerken seçimler zarftadır (zarf açılınca o cüzdanın seçimi herkese açık olur); oylama bitince zarflar **1 gün** içinde açılır, kesin sonuç bu süre dolunca çıkar.

Aday ve parti adları hayalidir.

### Sandık bölümü (sandık tutanağı yöntemi)

Menüdeki **Sandık** bölümü ayrı bir sözleşmeyle (`SandikPlatformu`) çalışır: seçmenler sandığa kâğıtla oy atar, oylama bitince her sandığın kurulu sayımı zincire **tutanak** olarak yazar. Tutanak, kurulun 2 üyesi birebir aynı sayıları girince kesinleşir.

| Seçim | Durum | Sandıklar (kurul) | Pusulalar |
|---|---|---|---|
| **Okul Temsilciliği Seçimi** | Sayım sürüyor (2 gün) | **9-A** (#1–#3): kesin, kâğıt tutanağın fotoğraf parmak izi zincirde · **9-B** (#4–#6): kesin, bir üye önce yanlış girip düzeltti · **10-A** (#7–#9): **uyuşmazlık**, #7 ile #8 farklı sayı girdi | Okul temsilcisi (tüm sandıklar) · Sınıf başkanı – 9-A |
| **Öğrenci Konseyi Seçimi** (6 sandık) | Sayım sürüyor (2 gün) | Her fakülte bir sandık, toplam 520 seçmen. **Mühendislik** (#1, #2), **Tıp** (#3, #4), **Hukuk** (#5, #6), **İktisat** (#7, #8): kesin · **Eğitim** (#10–#12): başkan pusulasında **uyuşmazlık** · **Fen-Edebiyat** (#13, #9): **1/2 onay** | Öğrenci konseyi başkanı (3 aday) · "Kampüse yeni kütüphane yapılsın mı?" |
| **Apartman Yönetim Kurulu (Sandıklı)** | Kâğıtla oylama sürüyor (1 gün) | Apartman toplantı salonu (#1, #2) | Apartman yöneticisi · "Asansör yenilensin mi?" |

10-A kurulunun üçüncü üyesi ve Fen-Edebiyat kurulunun ikinci üyesi **#9** (MetaMask'teki demo hesabı): sunumda okulda uyuşmazlığı çözer, üniversitede eksik onayı tamamlar. `demo:sandik` ayrıca `blockchain/demo-cikti/` klasörüne iki örnek tutanak görseli yazar: `tutanak-9A.svg` (zincirdeki parmak iziyle eşleşir) ve `tutanak-9A-degistirilmis.svg` (bir sayısı değiştirilmiş, eşleşmez).

### Hesaplar ve rolleri

Demo ağı açılırken 20 test hesabını (`Account #0` … `#19`) ve özel anahtarlarını listeler. Bu hesaplar **yalnızca deneme ağında** geçerlidir ve herkesçe bilinir; gerçek ağda asla kullanılmamalıdır.

| Hesap | Rol |
|---|---|
| #0 | Ülke seçimi yöneticisi |
| #1 | Apartman yöneticisi |
| #2 / #3 / #4 | Ankara 1 / İzmir 1 / İstanbul 1 görevlisi |
| #5 – #9 | Apartman sakinleri |
| #10 – #13 | Ankara 1 seçmenleri |
| #14 – #16 | İzmir 1 seçmenleri |
| #17 – #19 | İstanbul 1 seçmenleri |
| #1 – #13 | Ayrıca Sandık bölümünde sandık kurulu üyeleri. Okul: 9-A #1–#3 · 9-B #4–#6 · 10-A #7–#9. Öğrenci konseyi: yukarıdaki tabloya bakın |

`demo:ornek-oylar` komutu her bölgenin **son seçmenini** (#9, #13, #16, #19) bilerek oy vermeden bırakır; sunumda bu seçmenlerle canlı oy verilir.

## En kolay yol: tek tıkla başlat

Proje klasöründeki **`Demoyu-Baslat.cmd`** dosyasına çift tıklayın. Dosya sırayla:

1. Demo zincirini kendi penceresinde başlatır,
2. Örnek seçimleri kurar, oylamayı başlatır ve örnek oyları verir; Sandık bölümünün örnek seçimlerini ve tutanaklarını kurar (yaklaşık yarım dakika),
3. Web sitesini kendi penceresinde başlatır,
4. Tarayıcıda **http://localhost:5173** adresini açar.

Açılan **"Demo zinciri"** ve **"Web sitesi"** pencereleri açık kalmalıdır; kapatınca demo durur. Zincir kapanınca tüm demo verisi silinir; yeniden başlatmak için dosyaya tekrar çift tıklayın. Zincir veya site zaten çalışıyorsa dosya yenisini açmaz, mevcut olanı kullanır.

## Elle çalıştırma (komutlarla)

İki terminal penceresi gerekir.

**1. terminal: demo ağını başlat** (açık kalmalı; kapatınca tüm veriler silinir)

```powershell
npm run demo:dugum
```

**2. terminal: demoyu kur ve yönet**

```powershell
npm run demo:kur
```

**3. terminal: web sitesini başlat** (`frontend` klasöründe)

```powershell
npm run gelistir
```

Ardından tarayıcıda **http://localhost:5173** adresini açın. Site, `demo:kur` komutunun ürettiği `frontend/public/dagitim.json` dosyasından sözleşmenin adresini okur ve verileri doğrudan demo blokzincirinden gösterir. Saat ileri sarıldıktan sonra sayfayı yenileyin.

Kurulumdan sonra seçimler **Hazırlık** aşamasındadır ve 10 dakika sonra başlar. Beklememek için:

| Komut | Ne yapar |
|---|---|
| `npm run demo:durum` | Seçimlerin anlık durumunu gösterir (aşama, listeler, katılım; bittiyse sonuçlar) |
| `npm run demo:baslat` | Saati oylamanın başına ileri sarar → **Oylama** aşaması |
| `npm run demo:ornek-oylar` | Seçmenlerin çoğu adına örnek oylar verir (oylama sürerken) |
| `npm run demo:bitir` | Saati oylamanın sonuna ileri sarar → **Bitti** aşaması, sonuçlar görünür |
| `npm run demo:sonraki-asama` | Saati, **herhangi bir** seçimin (siteden kurulanlar dahil) en yakın başlangıç/bitiş anına ileri sarar |
| `npm run demo:cift-kayit` | Görevlinin bir seçmeni iki bölgeye kaydetmeye çalıştığı örnek seçim kurar; sözleşme ikinci kaydı reddeder (`SecmenBaskaBolgedeKayitli`, tehdit modeli T-14) |
| `npm run demo:zarflari-ac` | Gizli seçimde örnek zarfları açar (oylama bittikten sonra); sonuncusunu canlı açmak için kapalı bırakır. Açma kodları yalnızca `blockchain/demo-cikti/zarflar.json` dosyasındadır |
| `npm run demo:sandik` | Sandık bölümünü kurar: `SandikPlatformu` sözleşmesi, örnek okul, 6 sandıklı öğrenci konseyi ve apartman seçimleri, tutanaklar ve örnek tutanak görselleri. Saati ileri sarmaz; okul seçiminin birkaç saniyelik oylamasının bitmesini bekler (`Demoyu-Baslat.cmd` bunu kendisi yapar) |
| `npm run demo:sandik-universite` | Yalnızca 6 sandıklı öğrenci konseyi seçimini **mevcut** sandık sözleşmesine ekler (sözleşme yeniden kurulmaz, diğer sandıklı seçimler olduğu gibi kalır). Yeni kurulan demolarda gerekmez |
| `npm run demo:sayac` | Demo hesaplarının işlem sayacını MetaMask'in hatırladığından büyük bir değere çıkarır ("nonce" hatasını önler; `Demoyu-Baslat.cmd` bunu kendisi yapar) |

Siteden seçmen listesi yüklemek için örnek dosya: [ornek-secmen-listesi.csv](ornek-secmen-listesi.csv) (#10–#13 hesapları).

### Önerilen sunum akışı

1. `demo:kur` → seçimler Hazırlık aşamasında, ayarlar değiştirilebilir.
2. `demo:baslat` → oylama başlar, ayarlar **kilitlenir**.
3. `demo:ornek-oylar` → sonuç ekranları dolsun.
4. Web sitesinden kalan seçmenlerle (#9, #13, #16, #19) canlı oy verilir.
5. `demo:bitir` → açık oylu seçimlerin sonuçları açıklanır; sonuç sayfası ilk açılışta kazanan anonsunu oynatır. Gizli seçim **"Zarflar açılıyor"** aşamasına geçer.
6. *(Kapalı zarf)* Oylama sırasında #9 hesabıyla kulüp seçiminde **zarf atın** (makbuzda açma kodu ve QR çıkar). `demo:bitir`'den sonra aynı hesapla "Oy ver" sayfasında **"Zarfı aç"** deyin; `demo:zarflari-ac` diğer zarfları açar. `demo:sonraki-asama` açma süresini bitirir, kesin sonuç ve anons görünür.
7. *(Sandık bölümü)* Menü → **Sandık** → Okul Temsilciliği Seçimi:
   - Tutanak tablosunda bir satırın **"üye"** düğmesine basın: kurul üyelerinin girdiği sayılar ve saatler herkese açık. 9-B'de düzeltilen giriş, 10-A'da farklı yazılan sayılar kırmızı görünür.
   - #9 hesabıyla **"Tutanak gir"** → 10-A, okul temsilcisi: **10 · 14 · 6**, geçersiz **2** → tutanak kesinleşir, sonuç güncellenir. (Cüzdanım sayfası da #9'a "Girmeniz gereken tutanak var" uyarısı gösterir.)
   - **Sayımı kendin yap**: tarayıcı bütün tutanak girişlerini okuyup sonucu kendisi hesaplar.
   - **Tutanak fotoğrafını doğrula**: önce `tutanak-9A.svg` (eşleşir), sonra `tutanak-9A-degistirilmis.svg` (eşleşmez).
   - **Büyük ekran**: kesinleşen sandık sayısı ve sandıkların durumu.
8. *(Sandık bölümü, 6 sandık)* **Öğrenci Konseyi Seçimi**: daha büyük bir seçimde tablo ve büyük ekran ("Kesinleşen sandık 4 / 6"). #9 hesabıyla **Tutanak gir** → Fen-Edebiyat: başkan **35 · 33 · 22**, geçersiz **3**; kütüphane **58 · 32**, geçersiz **3** → iki tutanak da kesinleşir, büyük ekranda 5 / 6 olur. Eğitim'deki uyuşmazlık açık kalır (#12'nin hesabıyla çözülür).

### Sitede gösterilecek yerler

| Ne | Nerede |
|---|---|
| Canlı sayılar, canlı blok şeridi, **blok gezgini** (bir bloğa tıklayın) | Ana sayfa |
| Öne çıkan seçim, kart / liste görünümü, arama | Ana sayfa → Tüm seçimler |
| Oyun cüzdandan zincire yolculuğu (animasyonlu şema), sık sorulanlar | Nasıl çalışır |
| Hazır şablonlar (apartman, kulüp, öğrenci temsilciliği, genel seçim), canlı önizleme | Seçim oluştur |
| Geri sayım, **bölge bölge katılım paneli**, **canlı oy akışı**, **afiş ve QR kodu** | Seçim → Genel bakış |
| Mühür animasyonu, 4 adımlı oy yolculuğu, **QR kodlu ve indirilebilir makbuz** | Seçim → Oy ver |
| **Kapalı zarf:** oy türü seçimi (Seçim oluştur), kapalı zarf, zarf makbuzu (açma kodu + QR), "Zarfı aç" ve "Kodla aç" | Satranç Kulübü seçimi → Oy ver |
| **Sayımı kendin yap** (bağımsız sayım), **CSV indir**, kazanan anonsu | Seçim → Sonuçlar |
| Liste doğrulaması, çift kayıt kontrolü, oyların zaman içindeki birikimi, kayıt notları | Seçim → Şeffaflık paneli |
| Adım adım kontroller ve canlı onay sayısı; kapalı zarf işlem kodu girilirse zarfın açılıp açılmadığı | Oyumu doğrula |
| Verilen oylar, açılmayı bekleyen zarflar, makbuzlar ve **Bağlantıyı kes** | Cüzdan rozeti → Cüzdanım |
| **Sandık tutanağı yöntemi:** kesinleşen / uyuşmazlık / kesinleşmedi durumları, herkese açık kurul girişleri, ara ve kesin sonuç | Sandık → seçim |
| Kurul üyesinin tutanak formu (toplam kontrolü, fotoğraf parmak izi, uyuşmazlıkta farklı sayılar kırmızı) | Sandık → seçim → Tutanak gir |
| Sandık için **Sayımı kendin yap**, **Tutanak fotoğrafını doğrula**, **Büyük ekran** | Sandık → seçim |
| Sandıklı seçim kurma (sandıklar, kurul adresleri, onay eşiği, sayım süresi, "Örnekle doldur") | Sandık → Sandıklı seçim kur |
| Kurul üyesine "Girmeniz gereken tutanak var" uyarısı ve görev listesi | Cüzdanım (#9 ile) |

### Baştan başlamak

1. terminalde demo ağını kapatın (`Ctrl + C`) ve yeniden başlatın, ardından 2. terminalde `npm run demo:kur` çalıştırın.

## "Saati ileri sarmak hile değil mi?"

Hayır. Saati ileri sarmak **yalnızca bilgisayardaki deneme ağında** mümkündür ve sunumda bir günlük oylamayı beklememek için kullanılır. Gerçek bir blokzincirde saati kimse değiştiremez; sistemin "başlamış seçime kimse dokunamaz" güvencesi tam olarak buna dayanır.

## Sık karşılaşılan durumlar

| Mesaj | Çözüm |
|---|---|
| PowerShell'de `running scripts is disabled on this system` | Windows betik engeli. Komutlarda `npm` yerine **`npm.cmd`** yazın (ör. `npm.cmd run demo:dugum`). |
| MetaMask'te `nonce` hatası (demo ağı yeniden başlatıldıktan sonra) | `Demoyu-Baslat.cmd` bunu kendisi önler (`npm run demo:sayac` demo hesaplarının işlem sayacını MetaMask'in hatırladığından büyük bir değere çıkarır). Yine de görülürse `blockchain` klasöründe `npm run demo:sayac` çalıştırıp tekrar deneyin. |
| `Önce demo kurulmalı` | `npm run demo:kur` çalıştırın. |
| `Sözleşme bu ağda bulunamadı` | Demo ağı yeniden başlatılmış; `npm run demo:kur` çalıştırın. |
| `Oylama henüz başlamadı` | `npm run demo:baslat` çalıştırın. |
| `Oylama bitmiş` | Baştan başlamak için yukarıdaki adımları izleyin. |
| Bağlantı hatası (`ECONNREFUSED`) | 1. terminalde `npm run demo:dugum` çalışmıyor; başlatın. |
| Sitede "Demo blokzincirine bağlanılamadı" | 1. terminalde demo ağı çalışmıyor; başlatın ve `npm run demo:kur` çalıştırın. |
| Sitede "Sözleşme bilgisi bulunamadı" | Henüz `npm run demo:kur` çalıştırılmamış. |
| Sandık sayfasında "Sandık sözleşmesinin bilgisi bulunamadı" ya da "bu ağda bulunamadı" | `npm run demo:sandik` çalıştırın (Demoyu-Baslat.cmd bunu kendisi yapar). |
| Site eski aşamayı gösteriyor | Saat ileri sarıldıktan sonra sayfayı yenileyin. |
| Menünün altında "Blokzincire bağlantı koptu" uyarısı | Demo zinciri kapanmış; `Demoyu-Baslat.cmd` dosyasını yeniden çalıştırın. Bağlantı gelince uyarı kendiliğinden kalkar. |
| Oy verdikten sonra "İşleminiz gönderildi ama henüz bloğa eklenmedi" | İşlem başarısız değil, yalnızca 60 sn içinde onaylanmadı. Aynı oyu yeniden göndermeyin; "Durumu kontrol et"e basın. |

## Demo hesaplarının özel anahtarları (MetaMask'e içe aktarmak için)

> ⚠️ Bunlar Hardhat'in **herkesçe bilinen test anahtarlarıdır** ve yalnızca bilgisayardaki deneme ağında geçerlidir. Bu hesaplara **asla gerçek para göndermeyin** ve gerçek bir ağda kullanmayın. Demo ağı her başlatıldığında aynı anahtarlar kullanılır.

| Hesap | Rol | Adres | Özel anahtar |
|---|---|---|---|
| #0 | Ülke seçimi yöneticisi | `0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266` | `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80` |
| #1 | Apartman yöneticisi | `0x70997970c51812dc3a010c7d01b50e0d17dc79c8` | `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d` |
| #2 | Ankara 1 görevlisi | `0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc` | `0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a` |
| #3 | İzmir 1 görevlisi | `0x90f79bf6eb2c4f870365e785982e1f101e93b906` | `0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6` |
| #4 | İstanbul 1 görevlisi | `0x15d34aaf54267db7d7c367839aaf71a00a2c6a65` | `0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a` |
| #5 | Apartman sakini | `0x9965507d1a55bcc2695c58ba16fb37d819b0a4dc` | `0x8b3a350cf5c34c9194ca85829a2df0ec3153be0318b5e2d3348e872092edffba` |
| #6 | Apartman sakini | `0x976ea74026e726554db657fa54763abd0c3a0aa9` | `0x92db14e403b83dfe3df233f83dfa3a0d7096f21ca9b0d6d6b8d88b2b4ec1564e` |
| #7 | Apartman sakini | `0x14dc79964da2c08b23698b3d3cc7ca32193d9955` | `0x4bbbf85ce3377467afe5d46f804f221813b2bb87f24d81f60f1fcdbf7cbf4356` |
| #8 | Apartman sakini | `0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f` | `0xdbda1821b80551c9d65939329250298aa3472ba22feea921c0cf5d620ea67b97` |
| #9 | Apartman sakini — canlı oy için boş bırakıldı | `0xa0ee7a142d267c1f36714e4a8f75612f20a79720` | `0x2a871d0798f97d79848a013d4936a73bf4cc922c825d33c1cf7073dff6d409c6` |
| #10 | Ankara 1 seçmeni | `0xbcd4042de499d14e55001ccbb24a551f3b954096` | `0xf214f2b2cd398c806f84e317254e0f0b801d0643303237d97a22a48e01628897` |
| #11 | Ankara 1 seçmeni | `0x71be63f3384f5fb98995898a86b02fb2426c5788` | `0x701b615bbdfb9de65240bc28bd21bbc0d996645a3dd57e7b12bc2bdf6f192c82` |
| #12 | Ankara 1 seçmeni | `0xfabb0ac9d68b0b445fb7357272ff202c5651694a` | `0xa267530f49f8280200edf313ee7af6b827f2a8bce2897751d06a843f644967b1` |
| #13 | Ankara 1 seçmeni — canlı oy için boş bırakıldı | `0x1cbd3b2770909d4e10f157cabc84c7264073c9ec` | `0x47c99abed3324a2707c28affff1267e45918ec8c3f20b8aa892e8b065d2942dd` |
| #14 | İzmir 1 seçmeni | `0xdf3e18d64bc6a983f673ab319ccae4f1a57c7097` | `0xc526ee95bf44d8fc405a158bb884d9d1238d99f0612e9f33d006bb0789009aaa` |
| #15 | İzmir 1 seçmeni | `0xcd3b766ccdd6ae721141f452c550ca635964ce71` | `0x8166f546bab6da521a8369cab06c5d2b9e46670292d85c875ee9ec20e84ffb61` |
| #16 | İzmir 1 seçmeni — canlı oy için boş bırakıldı | `0x2546bcd3c84621e976d8185a91a922ae77ecec30` | `0xea6c44ac03bff858b476bba40716402b03e41b8e97e276d1baec7c37d42484a0` |
| #17 | İstanbul 1 seçmeni | `0xbda5747bfd65f08deb54cb465eb87d40e51b197e` | `0x689af8efa8c651a91ad287602527f3af2fe9f6501a7ac4b061667b5a93e037fd` |
| #18 | İstanbul 1 seçmeni | `0xdd2fd4581271e230360230f9337d5c0430bf44c0` | `0xde9be858da4a475276426320d5e9262ecfc3ba460bfac56360bfa6c4c28b4ee0` |
| #19 | İstanbul 1 seçmeni — canlı oy için boş bırakıldı | `0x8626f6940e2eb28930efb4cef49b2d1f2c9c1199` | `0xdf57089febbacf7ba0bc227dafbffa9fc08a93fdc68e1e42411a14efcf23656e` |
