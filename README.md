# AçıkSandık

Blokzincir tabanlı, genel amaçlı, şeffaf ve denetlenebilir elektronik oylama platformu.
Bitirme projesi.

## Hızlı başlangıç

**`Demoyu-Baslat.cmd`** dosyasına çift tıklayın. Demo blokzinciri, örnek seçimler ve web sitesi kendiliğinden başlar; site tarayıcıda açılır.

Ayrıntılar ve demo hesapları: [docs/DEMO.md](docs/DEMO.md)

## Öne çıkanlar

- **Genel amaçlı:** apartman toplantısından ülke seçimine; bölgeler, bölgeye özel pusulalar, aday seçimi ve referandum.
- **Değiştirilemez kurallar:** oylama başlayınca her şey kilitlenir; her seçmen her pusulada bir kez oy verir.
- **İsteğe bağlı kapalı zarf (commit-reveal):** oylama sürerken seçimler zarflarda durur, ara sonucu yönetici dahil kimse göremez; oylama bitince seçmenler zarflarını açar. Açılan zarfın seçimi herkese açık olur.
- **Kişisel bilgisiz, açık liste:** seçmen listesinde yalnızca cüzdan adresleri var; her adres bölgesiyle birlikte doğrudan akıllı sözleşmeye kaydedilir (oy hakkının tek kaynağı) ve aynı anda zincirde herkese açık not olarak yayınlanır. Aynı adres iki bölgeye kaydedilemez; herkes listeyi notlardan yeniden kurup sözleşmedeki kayıtlarla karşılaştırabilir.
- **Anonimlik garantisi yok:** açık oyda her cüzdanın seçimi, kapalı zarfta ise zarf açıldıktan sonra seçimi zincirde görünür. Ayrıntı: [tehdit modeli](docs/rapor/04-tehdit-modeli.md) (K-01, K-02).
- **Kendin doğrula:** QR kodlu oy makbuzu, "Oyumu doğrula" ekranı ve tüm oyları tarayıcıda yeniden sayan "Sayımı kendin yap".
- **Canlı:** blok gezgini, canlı oy akışı, geri sayımlar ve bölge bölge katılım paneli; blokzincir bağlantısı koparsa ekrandaki bilgilerin ne zaman okunduğu uyarısı.
- **Sunucu ve veritabanı yok:** site tüm veriyi doğrudan blokzincirden okur; ücretli hizmet kullanılmaz.

## Sandık tutanağı yöntemi (ayrı bölüm)

Sitede menüdeki **Sandık** bölümü, ayrı bir sözleşmeyle (`SandikPlatformu.sol`) çalışan ikinci bir yöntemdir:
seçmenler sandığa **kâğıtla** oy atar (cüzdan gerekmez, oy kimseyle eşleşmez); oylama bitince her sandığın
kurulu sayımı zincire **tutanak** olarak yazar. Tutanak, kurulun "onay eşiği" kadar üyesi birebir aynı
sayıları girince kesinleşir ve bir daha değiştirilemez; farklı sayılar "uyuşmazlık" olarak görünür, sayım
süresi dolunca kesinleşmeyen tutanak sonuca girmez.

- **Herkese açık tutanak girişleri:** her sandıkta hangi kurul üyesinin hangi sayıları ne zaman girdiği; farklı sayılar kırmızı.
- **Sayımı kendin yap:** tarayıcı bütün tutanak girişlerini okuyup hangi tutanağın kesinleştiğini ve sonucu kendisi hesaplar.
- **Tutanak fotoğrafını doğrula:** kâğıt tutanağın fotoğrafının parmak izi zincirdekiyle karşılaştırılır; fotoğraf hiçbir yere gönderilmez.
- **Büyük ekran** ve kurul üyesine Cüzdanım'da "Girmeniz gereken tutanak var" uyarısı.

`Demoyu-Baslat.cmd` sandık örneklerini de kurar (`npm run demo:sandik`; ayrıntı: [docs/DEMO.md](docs/DEMO.md)).
Geliştirme için asıl demoya dokunmadan 8546'da ayrı bir deneme zinciri de kullanılabilir:

```
npm run sandik:dugum   # ayrı deneme zinciri (127.0.0.1:8546)
npm run sandik:kur     # sözleşme + örnek okul, öğrenci konseyi (6 sandık) ve apartman seçimleri
```

## Testler

| Ne | Nerede | Komut |
|---|---|---|
| Akıllı sözleşme testleri (167: platform 122 + sandık 45) ve iki sözleşmede de %100 satır ve ifade kapsaması | `blockchain` | `npm test` · `npm run kapsama` |
| Web sitesi testleri (44, Vitest) | `frontend` | `npm test` |
| Web sitesi kod denetimi (ESLint) | `frontend` | `npm run denetle` |
| Üretim derlemesi | `frontend` | `npm run derle` |

Hangi özelliğin sitede nerede olduğu: [docs/DEMO.md → Sitede gösterilecek yerler](docs/DEMO.md#sitede-gösterilecek-yerler)

## Belgeler

- Projeyi anlatan belge (PDF): [docs/AcikSandik-Proje-Anlatimi.pdf](docs/AcikSandik-Proje-Anlatimi.pdf)
- Proje planı: [docs/PLAN.md](docs/PLAN.md)
- Demo kılavuzu: [docs/DEMO.md](docs/DEMO.md)
- Rapor için ölçümler: [docs/rapor/](docs/rapor/)

## Klasörler

| Klasör | İçerik |
|---|---|
| `blockchain/` | Akıllı sözleşme (Solidity), testler, ölçüm ve demo betikleri (Hardhat) |
| `frontend/` | Web sitesi (React + Vite) |
| `docs/` | Plan, demo kılavuzu, rapor ölçümleri |
