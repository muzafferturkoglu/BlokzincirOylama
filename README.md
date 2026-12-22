# AçıkSandık

Blokzincir tabanlı, genel amaçlı, şeffaf ve denetlenebilir elektronik oylama platformu.
Bitirme projesi.

## Hızlı başlangıç

**`Demoyu-Baslat.cmd`** dosyasına çift tıklayın. Demo blokzinciri, örnek seçimler ve web sitesi kendiliğinden başlar; site tarayıcıda açılır.

Ayrıntılar ve demo hesapları: [docs/DEMO.md](docs/DEMO.md)

## Üç oylama yöntemi

Platform iki bağımsız akıllı sözleşmeden oluşur. Bir seçim kurulurken yöntemlerden biri seçilir.

| | Açık oy | Kapalı zarf | Sandık tutanağı |
|---|---|---|---|
| Sözleşme | `OylamaPlatformu.sol` (0.3.1) | `OylamaPlatformu.sol` (0.3.1) | `SandikPlatformu.sol` (0.1.0) |
| Seçmen ne yapar? | Oyunu cüzdanıyla gönderir | Oylamada zarf atar, oylama bitince zarfını açar | Sandıkta kâğıtla oy verir, cüzdan gerekmez |
| Zincire ne yazılır? | Adres ve seçenek | Önce zarf (özet), açılınca adres ve seçenek | Sandığın toplamları ve kurul üyelerinin girişleri |
| Oylama sürerken ara sonuç | Zincirden hesaplanabilir | Hesaplanamaz | Zincirde bulunmaz |
| Sonuç nasıl kesinleşir? | Her oy anında sayılır | Yalnızca süresi içinde açılan zarflar sayılır | Onay eşiği kadar kurul üyesi aynı sayıları girince |

### Açık oy ve kapalı zarf (OylamaPlatformu)

- **Seçim yapısı:** bölgeler, bölgeye özel pusulalar, aday seçimi ve referandum.
- **Kilitlenen kurallar:** oylama başlayınca saatler, bölgeler, pusulalar ve seçmen listeleri değiştirilemez. Bir adres bir pusulada bir kez oy verir.
- **Seçmen listesi:** yalnızca cüzdan adreslerinden oluşur. Her adres bölgesiyle birlikte sözleşmeye kaydedilir, oy hakkı yalnızca bu kayıttan okunur. Aynı adres iki bölgeye kaydedilemez.
- **Oy makbuzu:** seçmen işlem koduyla oyunun zincirdeki kaydını "Oyumu doğrula" ekranında görebilir.
- **Canlı izleme:** son bloklar, oy akışı, geri sayımlar ve bölge bölge katılım; blokzincir bağlantısı koparsa uyarı gösterilir.
- **Sunucu ve veritabanı yok:** site veriyi doğrudan blokzincir düğümünden okur.

### Sandık tutanağı (SandikPlatformu)

Seçmenler sandığa kâğıtla oy atar. Oylama bitince her sandığın kurulu sayım sonucunu zincire **tutanak** olarak yazar.
Tutanak, onay eşiği kadar üye birebir aynı sayıları girince kesinleşir. Farklı girişler "uyuşmazlık" olarak görünür.
Sayım süresi dolduğunda kesinleşmemiş tutanaklar sonuca eklenmez. Hangi üyenin hangi sayıları ne zaman girdiği herkese açıktır.
Sonuçlar büyük ekranda gösterilebilir; kurul üyesi, girmesi gereken tutanağı Cüzdanım sayfasında görür.

`Demoyu-Baslat.cmd` sandık örneklerini de kurar (`npm run demo:sandik`; ayrıntı: [docs/DEMO.md](docs/DEMO.md)).
Geliştirme için asıl demoya dokunmadan 8546'da ayrı bir deneme zinciri de kullanılabilir:

```
npm run sandik:dugum   # ayrı deneme zinciri (127.0.0.1:8546)
npm run sandik:kur     # sözleşme + örnek okul, öğrenci konseyi (6 sandık) ve apartman seçimleri
```

## Bilinen sınırlar

- Yerel, tek düğümlü bir deneme ağında geliştirildi. Gerçek bir ağda ya da gerçek bir seçimde kullanılmadı.
- **Tam oy gizliliği yok:** açık oyda seçim, kapalı zarfta zarf açıldıktan sonraki seçim cüzdan adresiyle birlikte görünür.
- Bir adresin gerçekte kime ait olduğu denetlenemez. Baskıya ve oy satın almaya karşı koruma yoktur.
- `SandikPlatformu` aynı seçeneğin iki kez yazılmasını reddetmez (yalnızca sitedeki form denetler) ve onay eşiğinin kurulun yarısını aşmasını zorunlu tutmaz. İki davranış da testlerle belgelendi.
- Bağımsız güvenlik denetimi yapılmadı. `OylamaPlatformu` için tehdit modeli: [docs/rapor/04-tehdit-modeli.md](docs/rapor/04-tehdit-modeli.md)

## Testler

**167 sözleşme testi ve 44 arayüz testi** vardır, hepsi geçer (son çalıştırma: 22.12.2026).

| Ne | Sayı | Nerede | Komut |
|---|---|---|---|
| Akıllı sözleşme testleri | 167 (OylamaPlatformu 122, SandikPlatformu 45) | `blockchain` | `npm test` |
| Satır ve ifade kapsaması | %100 (dal kapsaması ölçülmedi) | `blockchain` | `npm run kapsama` |
| Arayüz testleri (Vitest) | 44 | `frontend` | `npm test` |
| Arayüz kod denetimi (ESLint) | 0 hata, 6 uyarı | `frontend` | `npm run denetle` |
| Üretim derlemesi | – | `frontend` | `npm run derle` |

Önce sözleşme testlerini çalıştırın. Arayüz testlerinden biri sözleşmelerin derleme çıktısını okur, çıktı yoksa atlanır (43 geçer, 1 atlanır).
Kapsama oranı, sistemin güvenli olduğunun kanıtı değildir.

Hangi özelliğin sitede nerede olduğu: [docs/DEMO.md → Sitede gösterilecek yerler](docs/DEMO.md#sitede-gösterilecek-yerler)

## Tezde kullanılan sürüm

Bitirme tezinde esas alınan kod `tez-teslim-2026-12-22` etiketiyle sabitlenmiştir (işleme `7f96374`):

```
git checkout tez-teslim-2026-12-22
```

## Belgeler

- Projeyi anlatan belge (PDF): [docs/AcikSandik-Proje-Anlatimi.pdf](docs/AcikSandik-Proje-Anlatimi.pdf)
- Proje planı: [docs/PLAN.md](docs/PLAN.md)
- Demo kılavuzu: [docs/DEMO.md](docs/DEMO.md)
- Rapor için ölçümler: [docs/rapor/](docs/rapor/)

## Klasörler

| Klasör | İçerik |
|---|---|
| `blockchain/` | İki akıllı sözleşme (Solidity), testler, ölçüm ve demo betikleri (Hardhat) |
| `frontend/` | Web sitesi (React + Vite) |
| `docs/` | Plan, demo kılavuzu, rapor ölçümleri, tezin çalışma dosyaları ve test kanıtları |
