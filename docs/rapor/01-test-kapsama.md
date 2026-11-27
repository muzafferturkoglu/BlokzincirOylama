# Test Kapsama Sonuçları

> Ölçüm tarihi: 27.11.2026 · Sözleşme: `OylamaPlatformu.sol` (sürüm 0.3.0, seçmen kaydı sözleşmede) · Araç: Hardhat 3.22.0 yerleşik kapsama ölçümü

## Özet

| Ölçüt | Sonuç |
|---|---|
| Satır kapsama (line coverage) | **%100** |
| İfade kapsama (statement coverage) | **%100** |
| Toplam otomatik test | **111** (96 genel + 15 seçmen kaydı güvenliği) |
| Bunlardan kural ihlali / saldırı testi (işlemin reddedildiğini kanıtlayan) | **77** |
| Sözleşmedeki hata türü sayısı | 36 |
| En az bir testte tetiklenen hata türü | **36 / 36** |

Sözleşmenin her satırı en az bir test tarafından çalıştırılmıştır. (Ölçeklenebilirlik analizinde karşılaştırma için kullanılan `olcum/KlasikListe.sol` sözleşmesi de %100 kapsanmaktadır; bu sözleşme platformun parçası değildir.) Ayrıca sözleşmenin tanımladığı 36 hata türünün (ör. `ZatenOyKullanildi`, `ListedeYok`, `SecimBasladi`) her biri, ilgili kuralı çiğneyen bir işlemle denenmiş ve işlemin reddedildiği doğrulanmıştır.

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
| **Toplam** | **111** | **77** |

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

## Nasıl tekrarlanır?

`blockchain` klasöründe:

```
npm run kapsama
```

Ayrıntılı HTML raporu `blockchain/coverage/html/index.html` dosyasına yazılır (Git'e eklenmez, her çalıştırmada yeniden üretilir).

## Not

Kullanılan araç satır ve ifade kapsamasını ölçmektedir; dal (branch) kapsaması ayrıca raporlanmamaktadır. Dal kapsamasının eksikliği, her hata türünün ayrı bir testle tetiklenmesiyle telafi edilmiştir.
