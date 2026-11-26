# Ölçeklenebilirlik Analizi ve Seçmen Listesi Yöntemlerinin Karşılaştırılması

> Bu dosya `blockchain/scripts/olceklenebilirlik.js` tarafından otomatik üretilmiştir. Yeniden üretmek için `blockchain` klasöründe `npm run olcek` çalıştırın.
>
> Ölçüm tarihi: 26.11.2026 · Sözleşme sürümü: 0.2.0 · Solidity 0.8.28 (optimizasyon açık) · Hardhat yerel ağı · Parça büyüklüğü: 500 adres/işlem

## Sonuç

- **Bizim yöntemimiz (B), seçmen listesini klasik yönteme (A) göre yaklaşık 23,9 kat daha ucuza kaydeder** ve listeyi yine de herkese açık tutar.
- **Oy verme maliyeti liste büyüklüğünden neredeyse bağımsızdır:** liste 2 kişiden 65.536 kişiye (32.768 kat) büyüdüğünde bir oyun maliyeti yalnızca %12,3 artmıştır.

## 1. Seçmen listesini kaydetmenin maliyeti (gas)

| Yöntem | Açıklama |
|---|---|
| **A) Klasik** | Her adres sözleşmenin kalıcı deposuna (kasaya) tek tek yazılır. Benzer projelerin çoğu bu yöntemi kullanır. |
| **B) Bizim yöntem** | Adresler yalnızca **not (event)** olarak yayınlanır; depoya tek bir **parmak izi** (Merkle kökü) ve seçmen sayısı yazılır. Liste herkese açıktır ve denetlenebilir. |
| **C) Yalnızca parmak izi** | Depoya yalnızca parmak izi yazılır; liste zincir dışında (ör. dosya olarak) dağıtılır. En ucuzudur ama liste zincirde görünmez, denetim ve "oy verebileceğim pusulalar" özelliği dosyaya bağımlı kalır. |

| Seçmen sayısı | A) Klasik | B) Bizim yöntem | C) Yalnız parmak izi | A / B | Nasıl elde edildi |
|---|---:|---:|---:|---:|---|
| 10 | 251.253 | 167.164 | 100.823 | 1,5 kat | ölçüldü |
| 1.000 | 22.979.962 | 1.063.065 | 100.835 | 21,6 kat | ölçüldü |
| 1.000.000 | 22.979.974.000 | 961.640.835 | 100.835 | 23,9 kat | ölçülen ${PARCA}'lük parça maliyetinden hesaplandı |

**Birim maliyetler** (tam dolu 500'lük parçalardan ölçülmüştür):

| | Gas |
|---|---:|
| A) Klasik — adres başına | 22.980 |
| B) Bizim yöntem — adres başına | 962 |
| B) Listeyi başlatma (liste başına bir kez) | 100.835 |

**Neden bu kadar fark var?** Ethereum'da kalıcı depoya yeni bir değer yazmak en pahalı işlemlerden biridir. Klasik yöntem bunu her seçmen için bir kez yapar. Bizim yöntem ise adresleri yalnızca işlem verisi ve not olarak taşır; depoya liste başına yalnızca birkaç değer yazar. Liste yine zincirde herkese açık kalır; tek fark, sözleşmenin bu notları okuyamamasıdır. Bu yüzden oy verirken seçmen, listede olduğunu Merkle kanıtıyla gösterir.

**C neden seçilmedi?** C en ucuz yöntemdir, ancak liste zincirde görünmediği için gözlemciler listeyi denetleyemez ve seçmenin hangi pusulalarda oy verebileceğini site kendiliğinden bulamaz (proje planı, Bölüm 6). Şeffaflık projenin temel amacı olduğu için B tercih edilmiştir.

## 2. Oy verme maliyeti, liste büyüklüğüne göre

Her satırda, o büyüklükteki listeye kayıtlı bir seçmenin **tipik oyu** (bölgedeki ilk oy değil) ölçülmüştür.

| Listedeki seçmen | Kanıt uzunluğu (adım) | Bir oyun maliyeti (gas) |
|---:|---:|---:|
| 2 | 1 | 92.003 |
| 16 | 4 | 94.264 |
| 256 | 8 | 97.296 |
| 1.024 | 10 | 98.798 |
| 4.096 | 12 | 100.297 |
| 16.384 | 14 | 101.824 |
| 65.536 | 16 | 103.324 |
| 1.000.000 *(hesaplanan)* | 20 | ≈ 106.346 |
| 10.000.000 *(hesaplanan)* | 24 | ≈ 109.366 |

- Kanıtın her adımı oy maliyetine yaklaşık **755 gas** ekler (ölçümlere uydurulan doğrunun eğimi).
- Liste **2 katına** çıktığında kanıta yalnızca **1 adım** eklenir. Bu yüzden maliyet seçmen sayısıyla değil, onun **logaritmasıyla** artar.
- Hesaplanan satırlar, ölçülen değerlere uydurulan doğrudan (oy maliyeti ≈ 91.248 + 755 × adım) elde edilmiştir.

## Sınırlar

- 1.000.000 ve 10.000.000 satırları doğrudan ölçülmemiş, ölçülen birim maliyetlerden **hesaplanmıştır**. Hesap, birim maliyetin liste büyüdükçe sabit kaldığı varsayımına dayanır; ölçülen aralıkta bu varsayım doğrulanmıştır.
- Çok büyük listelerde asıl darboğaz zincir değil, **tarayıcının** listeyi okuyup kanıt üretmesidir. Bu, proje planındaki "bilinen sınırlar" arasındadır; bölgelere bölmek her bölgenin listesini küçülterek bunu hafifletir.
