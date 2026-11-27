# Ölçeklenebilirlik Analizi — Sözleşmede Saklanan Seçmen Listesi

> Bu dosya `blockchain/scripts/olceklenebilirlik.js` tarafından otomatik üretilmiştir. Yeniden üretmek için `blockchain` klasöründe `npm run olcek` çalıştırın.
>
> Ölçüm tarihi: 27.11.2026 · Sözleşme sürümü: 0.3.0 · Solidity 0.8.28 (optimizasyon açık) · Hardhat yerel ağı

Sürüm 0.3.0'dan itibaren oy hakkının **tek kaynağı** sözleşmenin deposundaki seçmen kayıtlarıdır: her adres, kayıtlı olduğu bölgeyle birlikte sözleşmeye yazılır ve oy verilirken bu kayıt okunur. (Önceki sürümdeki Merkle kökü/kanıtı kaldırılmıştır.) Bu rapor, bu tasarımın maliyetini ölçer.

## Sonuç

- **Adres başına kayıt maliyeti ≈ 23.708 gas**'tır ve liste büyüdükçe sabit kalır; liste başına ek olarak bir kez ≈ 77.998 gas'lık "listeyi başlatma" işlemi vardır.
- **Tek bir işleme en fazla ≈ 705 adres sığar** (işlem başına 16.777.216 gas sınırı, EIP-7825). Bu yüzden **1.000 kişilik liste tek işlemde yüklenemez**; liste parçalara bölünmelidir.
- **Önerilen parça büyüklüğü: 500 adres/işlem.** 500'lük bir parça ≈ 11.916.650 gas harcar: sınırın %71'i. Bu, sınıra yaklaşmadan pay bırakır ve bir bloğa (≈ 45.000.000 gas) birden çok parça sığar. Parçalara bölmek toplam maliyeti neredeyse değiştirmez (işlem başına yalnızca ≈ 21.000 gas'lık sabit ücret eklenir).
- **Parçalı yükleme güvenlidir:** her parça ya bütünüyle kaydedilir ya da hiç kaydedilmez; aynı adres ikinci kez eklenemez; liste tamamlanmadan (yüklenen = beyan edilen sayı) seçimde hiç kimse oy veremez.
- **Oy verme maliyeti liste büyüklüğünden bağımsızdır** (tipik oy ≈ 90.310 gas): oy hakkı tek bir kayıt okumasıyla kontrol edilir.

## 1. Seçmen listesini kaydetmenin maliyeti (gas)

"Toplam" sütunu, listeyi başlatma işlemi dahil tüm işlemlerin toplamıdır. "En pahalı işlem" tek bir işlemin harcadığı en yüksek gas'tır; bunun işlem sınırının (16.777.216) altında kalması gerekir.

| Seçmen | Yükleme biçimi | İşlem sayısı | Toplam gas | En pahalı işlem | Seçmen başına |
|---:|---|---:|---:|---:|---:|
| 10 | Tek işlem | 2 | 396.629 | 318.631 (sınırın %2 kadarı) | 39.663 |
| 100 | Tek işlem | 2 | 2.529.437 | 2.451.439 (sınırın %15 kadarı) | 25.294 |
| 500 | Tek işlem | 2 | 12.011.736 | 11.933.726 (sınırın %71 kadarı) | 24.023 |
| 500 | 250'lik parçalar | 3 | 12.051.528 | 5.989.397 (sınırın %36 kadarı) | 24.103 |
| 1.000 | Tek işlem | — | — | **Sığmaz** (işlem sınırı aşılır) | — |
| 1.000 | 500'lik parçalar | 3 | 23.906.094 | 11.916.650 (sınırın %71 kadarı) | 23.906 |
| 1.000 | 250'lik parçalar | 5 | 23.986.098 | 5.989.469 (sınırın %36 kadarı) | 23.986 |

> 1.000 seçmenin tek işlemde yüklenmesi denendi ve **reddedildi**: `Transaction ran out of gas`

## 2. Tek işlem mi, parçalara bölmek mi?

| Ölçüm | Değer |
|---|---:|
| Adres başına marjinal maliyet (250'lik ve 500'lük parçalardan) | 23.708 gas |
| Parça başına sabit maliyet (işlem ücreti + sayaç güncelleme) | ≈ 40.104 gas |
| İşlem başına gas sınırı (EIP-7825) | 16.777.216 gas |
| **Tek işleme sığan en fazla adres (hesap)** | **≈ 705** |
| Doğrulama: 700 adreslik tek parça | 16.637.515 gas (sınırın %99 kadarı) — sığdı |
| Sınırı aşan 805 adreslik tek işlem | ağ tarafından **reddedildi** |

**Değerlendirme:**

- **Tek işlem** yalnızca küçük listelerde (≈ 705 adrese kadar) mümkündür. Sınıra yakın bir işlem, gas tahmininde küçük bir sapmada bile reddedilebilir ve reddedilirse ödenen ücret boşa gider. Bu yüzden önerilmez.
- **500'lük parçalar** sınırın yaklaşık %71'ini kullanır; pay bırakır, işlem sayısını düşük tutar. Proje bu değeri kullanır (`PARCA = 500`: görevli paneli ve demo betikleri).
- **250'lik parçalar** da güvenlidir; işlem sayısı iki katına çıkar, toplam maliyet yalnızca işlem başına sabit ücret kadar artar. Blokların dolu olduğu yoğun bir ağda daha küçük parçalar daha kolay bloğa girer.
- Parçalar sırayla gönderilir. Yarıda kalırsa görevli kaldığı yerden devam eder; zaten kayıtlı bir adresi tekrar göndermek işlemi bütünüyle reddeder (`SecmenZatenKayitli`), böylece hiçbir adres iki kez sayılmaz.

## 3. Oy verme maliyeti, liste büyüklüğüne göre

| Listedeki seçmen | Pusuladaki ilk oy | Tipik oy |
|---:|---:|---:|
| 10 | 158.710 | 90.310 |
| 100 | 158.710 | 90.310 |
| 500 | 158.710 | 90.310 |
| 1.000 | 158.710 | 90.310 |

Oy hakkı, seçmenin adresine karşılık gelen **tek bir kayıt** okunarak kontrol edilir. Bu yüzden oy maliyeti seçmen sayısından bağımsızdır; önceki sürümdeki gibi kanıt uzunluğuna bağlı bir artış yoktur.

## 4. Önceki yöntemle karşılaştırma (sürüm 0.2.0)

| | Sürüm 0.2.0 (not + Merkle kökü) | Sürüm 0.3.0 (sözleşmede kayıt) |
|---|---:|---:|
| Adres başına kayıt | 962 gas | 23.708 gas |
| 1.000 kişilik liste (toplam) | 1.063.065 gas | 23.906.094 gas |
| Tipik oy (≈1.000 kişilik liste) | 98.798 gas | 90.310 gas |
| Oy hakkının kaynağı | Merkle kökü (listeden bağımsız yazılabilir) | Sözleşmedeki adres kaydı (tek kaynak) |
| Görevli, listede görünmeyen bir adrese oy hakkı verebilir mi? | **Evet** (köke gizli adres eklenebiliyordu) | **Hayır** (kayıt = yayınlanan not; test: `SecmenKaydiGuvenlik.test.js`) |
| Aynı adresin iki bölgeye kaydı | Yalnızca tespit edilebiliyordu | Sözleşme reddeder |

Liste yükleme maliyeti yaklaşık **25 kat** artmıştır; karşılığında oy hakkının tek ve denetlenebilir bir kaynağı vardır. Oy verme ise biraz ucuzlamıştır. Liste yükleme seçim başına bir kez, görevli tarafından yapılır; oy verme ise her seçmen tarafından yapılır.

## Sınırlar

- Ölçümler Hardhat yerel ağında yapılmıştır; gas miktarları gerçek ağla aynıdır, ama ücret (gas fiyatı) ağa ve zamana göre değişir. Bu rapor ücret hesabı yapmaz.
- Blok gas sınırı (≈ 45.000.000) ağın ayarıdır ve zamanla değişebilir; 500'lük parça seçimi buna değil, işlem başına sınıra (16.777.216) göre yapılmıştır.
- Çok büyük listelerde (ör. 1.000.000 seçmen) yükleme ≈ 24 milyar gas ve 2.000 işlem gerektirir. Bu, gerçek ağda yüksek bir maliyettir; proje bu ölçeği hedeflememektedir (bkz. proje planı, bilinen sınırlar).
