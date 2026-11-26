# İşlem Maliyetleri (Gas Ölçümü)

> Bu dosya `blockchain/scripts/maliyet-olcumu.js` tarafından otomatik üretilmiştir. Elle düzenlemeyin; yeniden üretmek için `blockchain` klasöründe `npm run maliyet` çalıştırın.
>
> Ölçüm tarihi: 26.11.2026 · Sözleşme sürümü: 0.2.0 · Solidity 0.8.28 (optimizasyon açık, 200 çalıştırma) · Hardhat yerel ağı

**Gas**, bir işlemin blokzincirde ne kadar hesaplama ve depolama yaptığının ölçüsüdür. Ödenen ücret = *harcanan gas × gas fiyatı*. Gas fiyatı ağa ve zamana göre değiştiği için karşılaştırmalarda değişmeyen ölçü olan gas kullanılmıştır.


## Kurulum

| İşlem | Gas | Not |
|---|---:|---|
| Sözleşmenin yüklenmesi (bir kez) | 2.592.226 | Platform başına bir kez |

## Seçim

| İşlem | Gas | Not |
|---|---:|---|
| Seçim oluşturma | 115.793 |  |
| Seçim saatlerini güncelleme | 32.018 |  |
| Seçimi iptal etme | 30.443 |  |

## Bölge

| İşlem | Gas | Not |
|---|---:|---|
| Bölge ekleme | 140.989 |  |
| Bölge görevlisi atama | 53.042 |  |

## Pusula

| İşlem | Gas | Not |
|---|---:|---|
| Pusula ekleme – 2 seçenek (Evet/Hayır), tüm bölgeler | 242.575 |  |
| Pusula ekleme – 5 seçenek, tüm bölgeler | 269.101 |  |
| Pusula ekleme – 5 seçenek, 1 bölge | 336.588 |  |
| Pusula ekleme – 50 seçenek (üst sınır) | 1.952.046 |  |
| Pusula güncelleme – 5 seçenek | 79.696 |  |

## Seçmen listesi

| İşlem | Gas | Not |
|---|---:|---|
| Listeyi başlatma (parmak izi + sayı) | 103.119 |  |
| Adres yayınlama – 1 adres tek işlemde | 61.410 | adres başına ≈ 61.410 (ilk parça: sayaç sıfırdan yazılır, bkz. not) |
| Adres yayınlama – 10 adres tek işlemde | 51.537 | adres başına ≈ 5.154 |
| Adres yayınlama – 100 adres tek işlemde | 123.720 | adres başına ≈ 1.237 |
| Adres yayınlama – 389 adres tek işlemde | 379.040 | adres başına ≈ 974 |
| Adres yayınlama – 500 adres tek işlemde | 481.370 | adres başına ≈ 963 |

## Oy verme

| İşlem | Gas | Not |
|---|---:|---|
| Oy verme – pusuladaki İLK oy | 167.197 | 1000 kişilik liste, kanıt 10 adım |
| Oy verme – aynı adaya sonraki oy | 98.810 | tipik oy |
| Oy verme – henüz oy almamış adaya ilk oy | 133.018 |  |
| Oy verme – aynı seçmen ikinci pusulada | 167.197 | o pusulanın da ilk oyu olduğu için ilk oy maliyetinde |

## Gizli oy

| İşlem | Gas | Not |
|---|---:|---|
| Gizli oylu seçim oluşturma | 144.841 | açık seçim oluşturmaya göre fark: zarf açma süresi kaydı |
| Zarf atma – pusuladaki İLK zarf | 165.122 | 1000 kişilik liste, kanıt 10 adım |
| Zarf atma – sonraki zarf | 130.947 | tipik zarf |
| Zarf atma – sonraki zarf | 130.943 | tipik zarf |
| Zarf açma – pusuladaki İLK açılış | 153.141 |  |
| Zarf açma – aynı adaya sonraki | 84.765 | tipik açılış; kanıt gerekmez (zarf zaten listedeki seçmene ait) |
| Zarf açma – henüz oy almamış adaya ilk | 118.977 |  |

## Ölçüm senaryosu

- Bir seçim, 2 bölge (Ankara 1, İzmir 1), 4 pusula kurulmuştur.
- Ankara 1 bölgesine **1000 kişilik** bir seçmen listesi yüklenmiştir (10 gerçek test hesabı + 990 sahte adres). Liste 5 parçada (1 + 10 + 100 + 389 + 500 adres) yayınlanmıştır.
- Oylar 1000 kişilik listeye karşı Merkle kanıtıyla verilmiştir (kanıt uzunluğu: 10 adım).

## Okuma notları

- **Sözleşmenin yüklenmesi** platform başına bir kez yapılır; sonraki tüm seçimler aynı sözleşmeyi kullanır.
- **İlk oy neden daha pahalı?** Ethereum'da boş bir kayıt alanına ilk kez değer yazmak, dolu bir alanı güncellemekten çok daha pahalıdır. Bir pusuladaki ilk oy, sayaçları sıfırdan başlattığı için daha fazla gas harcar.
- **Adres yayınlama** maliyeti adres sayısıyla doğru orantılıdır; parça büyüdükçe işlem başına sabit maliyet paylaşıldığı için adres başına maliyet düşer ve büyük parçalarda **adres başına yaklaşık 1.000 gas**'a iner. Listenin ilk parçası, "yayınlanan adres sayısı" sayacını sıfırdan yazdığı için (yukarıdaki "ilk oy" ile aynı nedenle) ek maliyet taşır; bu yüzden 1 adreslik ilk parça 10 adreslik ikinci parçadan pahalı görünür.
- **Tipik bir oy** (sayaçları zaten başlamış bir pusulada) yaklaşık **98.800 gas** harcar. Pusula başına yalnızca ilk birkaç oy daha pahalıdır. (Sürüm 0.2.0 ile oy başına ≈2.300 gas arttı: sözleşme her oyda seçimin gizli oylu olup olmadığına bakar.)
- **Gizli oy** iki işlemden oluşur: oylama sırasında *zarf atma* (liste kanıtı burada kontrol edilir) ve oylama bitince *zarf açma* (sayım burada yapılır). Seçmen başına toplam maliyet açık oydan yüksektir; karşılığında oylama sürerken ara sonuç hiç kimse tarafından görülemez. Tipik değerlerle seçmen başına gizli oy ≈ 130.900 (zarf) + 84.800 (açma) ≈ **215.700 gas**, açık oyun (≈98.800) yaklaşık **2,2 katı**.
- **Oy verme** maliyeti seçmen listesinin büyüklüğünden neredeyse bağımsızdır: liste 2 katına çıktığında kanıta yalnızca 1 adım eklenir. Bunun ayrıntılı ölçümü ölçeklenebilirlik analizinde yapılmıştır.
