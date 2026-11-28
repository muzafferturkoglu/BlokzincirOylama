# Test Kapsama Sonuçları

> Ölçüm tarihi: 28.11.2026 · Sözleşme: `OylamaPlatformu.sol` (sürüm 0.3.1, metin/sayı sınırları eklendi) · Araç: Hardhat 3.22.0 yerleşik kapsama ölçümü

## Özet

| Ölçüt | Sonuç |
|---|---|
| Satır kapsama (line coverage) | **%100** |
| İfade kapsama (statement coverage) | **%100** |
| Toplam otomatik sözleşme testi | **122** (96 genel + 15 seçmen kaydı güvenliği + 11 sınır ve girdi) |
| Bunlardan kural ihlali / saldırı testi (işlemin reddedildiğini kanıtlayan) | **85** |
| Sözleşmedeki hata türü sayısı | 41 |
| En az bir testte tetiklenen hata türü | **41 / 41** |
| Arayüz (web sitesi) otomatik testleri | **24** (Vitest) |
| Arayüz kod denetimi (ESLint) | **0 hata** |

Sözleşmenin her satırı en az bir test tarafından çalıştırılmıştır. (Ölçeklenebilirlik analizinde karşılaştırma için kullanılan `olcum/KlasikListe.sol` sözleşmesi de %100 kapsanmaktadır; bu sözleşme platformun parçası değildir.) Ayrıca sözleşmenin tanımladığı 41 hata türünün (ör. `ZatenOyKullanildi`, `ListedeYok`, `SecimBasladi`) her biri, ilgili kuralı çiğneyen bir işlemle denenmiş ve işlemin reddedildiği doğrulanmıştır.

## Testlerin dağılımı

| Test grubu | Test sayısı | Reddetme testi |
|---|---|---|
| Genel (yükleme, sürüm, ölçüm sözleşmesi) | 2 | 0 |
| Seçim oluşturma | 7 | 4 |
| Seçim saatlerini güncelleme | 5 | 4 |
| Seçimi iptal etme | 4 | 3 |
| Bölgeler | 6 | 5 |
| Bölge görevlileri | 9 | 3 |
| Seçmen listesi kaydı | 13 | 8 |
| Pusulalar | 15 | 11 |
| Oy verme | 18 | 14 |
| Gizli oy (kapalı zarf) | 17 | 12 |
| Seçmen kaydı güvenliği (`SecmenKaydiGuvenlik.test.js`) | 15 | 13 |
| Sınırlar ve girdi kontrolleri (`SinirlarVeGirdiler.test.js`) | 11 | 8 |
| **Toplam** | **122** | **85** |

## Test adlarındaki etiketler

Rapor ve sunumda öne çıkarılacak testler adlarında etiketlidir:

| Etiket | Kanıtladığı kural |
|---|---|
| **KİLİT** | Seçim başladıktan sonra saat, bölge, görevli, pusula ve seçmen listesi değiştirilemez; seçim durdurulamaz |
| **TEK OY** | Bir adres bir pusulaya yalnızca bir kez oy verebilir (başka bölgeden denese bile) |
| **LİSTE** | Yalnızca sözleşmeye kayıtlı seçmen oy verebilir; seçimin tüm bölgelerinin listesi tamamlanmadan kimse oy kullanamaz |
| **SALDIRI** | Görevli, listede görünmeyen (yalnızca bir Merkle köküne eklenmiş) bir adrese oy hakkı veremez; sayacı gizli adresle şişiremez |
| **ÇİFT KAYIT** / **KİMLİK** | Aynı adres iki bölgeye kaydedilemez; oy hakkı yalnızca işlemi gönderen cüzdanın kendi kaydına bağlıdır |
| **BÖLGE** | Oy, seçmenin kayıtlı olduğu bölgeye sayılır (bölge beyan edilemez); pusula yalnızca geçerli olduğu bölgede kullanılabilir |

## Arayüz testleri

Web sitesinin sözleşmeyle konuşmayan ama hata yapılırsa kullanıcıyı yanıltabilecek mantığı ayrıca test edilir
(`frontend` klasöründe `npm test`, Vitest):

| Dosya | Test | Kanıtladığı |
|---|---:|---|
| `yardimcilar/dogrulama.test.js` | 11 | Form kuralları sözleşmeyle aynı; Türkçe harf farkı (İSTANBUL = istanbul), bayt uzunluğu, geçersiz tarih, zarf açma süresi |
| `veri/islem.test.js` | 6 | Bekleme süresi dolunca işlemin gerçek durumu okunur; bekleyen işlem "başarısız" diye gösterilmez |
| `veri/zarf.test.js` | 4 | Açma kodu gidiş-dönüş; zarf, sözleşmedeki `zarfKodu` ile aynı kodlanır; bozuk kodlar reddedilir |
| `yardimcilar/hataMesajlari.test.js` | 4 | Derlenmiş sözleşmedeki her hatanın Türkçe karşılığı var; cüzdan reddi anlaşılır |

Kod denetimi: `frontend` klasöründe `npm run denetle` (ESLint). Sonuç: 0 hata; 6 uyarı yalnızca geliştirme sırasındaki
hızlı yenilemeyle ilgilidir (bileşenle aynı dosyadan yardımcı işlev dışa aktarılması).

## Nasıl tekrarlanır?

`blockchain` klasöründe:

```
npm run kapsama
```

Ayrıntılı HTML raporu `blockchain/coverage/html/index.html` dosyasına yazılır (Git'e eklenmez, her çalıştırmada yeniden üretilir).

## Not

Kullanılan araç satır ve ifade kapsamasını ölçmektedir; dal (branch) kapsaması ayrıca raporlanmamaktadır. Dal kapsamasının eksikliği, her hata türünün ayrı bir testle tetiklenmesiyle telafi edilmiştir.
