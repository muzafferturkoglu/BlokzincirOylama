# İşlem Maliyetleri (Gas Ölçümü)

> Bu dosya `blockchain/scripts/maliyet-olcumu.js` tarafından otomatik üretilmiştir. Elle düzenlemeyin; yeniden üretmek için `blockchain` klasöründe `npm run maliyet` çalıştırın.
>
> Ölçüm tarihi: 27.11.2026 · Sözleşme sürümü: 0.3.0 · Solidity 0.8.28 (optimizasyon açık, 200 çalıştırma) · Hardhat yerel ağı

**Gas**, bir işlemin blokzincirde ne kadar hesaplama ve depolama yaptığının ölçüsüdür. Ödenen ücret = *harcanan gas × gas fiyatı*. Gas fiyatı ağa ve zamana göre değiştiği için karşılaştırmalarda değişmeyen ölçü olan gas kullanılmıştır.


## Kurulum

| İşlem | Gas | Not |
|---|---:|---|
| Sözleşmenin yüklenmesi (bir kez) | 2.651.495 | Platform başına bir kez |

## Seçim

| İşlem | Gas | Not |
|---|---:|---|
| Seçim oluşturma | 115.793 |  |
| Seçim saatlerini güncelleme | 31.996 |  |
| Seçimi iptal etme | 30.421 |  |

## Bölge

| İşlem | Gas | Not |
|---|---:|---|
| Bölge ekleme | 140.967 |  |
| Bölge görevlisi atama | 52.998 |  |

## Pusula

| İşlem | Gas | Not |
|---|---:|---|
| Pusula ekleme – 2 seçenek (Evet/Hayır), tüm bölgeler | 242.553 |  |
| Pusula ekleme – 5 seçenek, tüm bölgeler | 269.079 |  |
| Pusula ekleme – 5 seçenek, 1 bölge | 336.566 |  |
| Pusula ekleme – 50 seçenek (üst sınır) | 1.952.024 |  |
| Pusula güncelleme – 5 seçenek | 79.696 |  |

## Seçmen listesi

| İşlem | Gas | Not |
|---|---:|---|
| Listeyi başlatma (seçmen sayısı) | 80.289 |  |
| Adres kaydı – 1 adres tek işlemde | 85.376 | adres başına ≈ 85.376 (ilk parça: sayaç sıfırdan yazılır) |
| Adres kaydı – 10 adres tek işlemde | 281.542 | adres başına ≈ 28.154 |
| Adres kaydı – 100 adres tek işlemde | 2.414.254 | adres başına ≈ 24.143 |
| Adres kaydı – 389 adres tek işlemde | 9.264.603 | adres başına ≈ 23.816 |
| Adres kaydı – 500 adres tek işlemde | 11.918.953 | adres başına ≈ 23.838 |

## Oy verme

| İşlem | Gas | Not |
|---|---:|---|
| Oy verme – pusuladaki İLK oy | 158.710 | 1000 kişilik liste |
| Oy verme – aynı adaya sonraki oy | 90.310 | tipik oy |
| Oy verme – henüz oy almamış adaya ilk oy | 124.522 |  |
| Oy verme – aynı seçmen ikinci pusulada | 158.710 | o pusulanın da ilk oyu olduğu için ilk oy maliyetinde |

## Gizli oy

| İşlem | Gas | Not |
|---|---:|---|
| Gizli oylu seçim oluşturma | 144.841 | açık seçim oluşturmaya göre fark: zarf açma süresi kaydı |
| Zarf atma – pusuladaki İLK zarf | 156.570 | 1000 kişilik liste |
| Zarf atma – sonraki zarf | 122.382 | tipik zarf |
| Zarf atma – sonraki zarf | 122.382 | tipik zarf |
| Zarf açma – pusuladaki İLK açılış | 153.119 |  |
| Zarf açma – aynı adaya sonraki | 84.743 | tipik açılış (zarf zaten kayıtlı seçmene ait) |
| Zarf açma – henüz oy almamış adaya ilk | 118.955 |  |

## Ölçüm senaryosu

- Bir seçim, 2 bölge (Ankara 1, İzmir 1), 4 pusula kurulmuştur.
- Ankara 1 bölgesine **1000 kişilik** bir seçmen listesi yüklenmiştir (10 gerçek test hesabı + 990 sahte adres). Liste 5 parçada (1 + 10 + 100 + 389 + 500 adres) sözleşmeye kaydedilmiştir.
- Oy hakkı sözleşmedeki adres kaydından okunur (sürüm 0.3.0; Merkle kanıtı yoktur).

## Okuma notları

- **Sözleşmenin yüklenmesi** platform başına bir kez yapılır; sonraki tüm seçimler aynı sözleşmeyi kullanır.
- **İlk oy neden daha pahalı?** Ethereum'da boş bir kayıt alanına ilk kez değer yazmak, dolu bir alanı güncellemekten çok daha pahalıdır. Bir pusuladaki ilk oy, sayaçları sıfırdan başlattığı için daha fazla gas harcar.
- **Adres kaydı** maliyeti adres sayısıyla doğru orantılıdır. Sürüm 0.3.0'da her adres sözleşmenin deposuna yazılır (oy hakkının tek kaynağı); bu yüzden adres başına maliyet, yalnızca not yayınlayan eski sürüme göre yaklaşık 24 kat yüksektir (≈1.000 → ≈23.800 gas). Ayrıntı ve 10/100/500/1000 seçmen ölçümü: [ölçeklenebilirlik analizi](03-olceklenebilirlik.md).
- **Tipik bir oy** (sayaçları zaten başlamış bir pusulada) yaklaşık **90.300 gas** harcar. Pusula başına yalnızca ilk birkaç oy daha pahalıdır. (Sürüm 0.3.0 ile oy başına ≈8.500 gas azaldı: Merkle kanıtı doğrulanmıyor, oy hakkı tek bir kayıttan okunuyor.)
- **Gizli oy** iki işlemden oluşur: oylama sırasında *zarf atma* (seçmen kaydı burada kontrol edilir) ve oylama bitince *zarf açma* (sayım burada yapılır). Seçmen başına toplam maliyet açık oydan yüksektir; karşılığında oylama sürerken ara sonuç hiç kimse tarafından görülemez. Tipik değerlerle seçmen başına gizli oy ≈ 122.400 (zarf) + 84.700 (açma) ≈ **207.100 gas**, açık oyun (≈90.300) yaklaşık **2,3 katı**.
- **Oy verme** maliyeti seçmen listesinin büyüklüğünden bağımsızdır: oy hakkı tek bir kayıt okumasıyla kontrol edilir (kanıt yoktur). Ölçümü ölçeklenebilirlik analizindedir.
