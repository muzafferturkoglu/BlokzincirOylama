# Bölüm 5 – Gas ölçümlerinin bağımsız hesabı

> Denetim tarihi: 22.12.2026 · Ham veriler: [ham/](ham/) · **Gas, para değildir.** Ödenecek ücret gas fiyatına ve ağa bağlıdır, burada hesaplanmadı.

## 1. Ölçüm koşulları

| Konu | Bulgu | Kaynak |
|---|---|---|
| Sözleşmeler | OylamaPlatformu 0.3.1, SandikPlatformu 0.1.0 (`7f96374` ile `1e51e20` arasında sözleşmeler aynı) | `git diff` |
| Derleyici | solc 0.8.28+commit.7893614a, iyileştirme açık, 200 çalıştırma, viaIR yok | derleme kaydı |
| EVM hedefi | Derleyici **cancun**, yerel ağ **osaka** kuralları. Tezde yalnızca Osaka yazılı | derleme kaydı, ağ ayarı |
| Araç | Hardhat 3.22.0, ethers 6.17.0, zincir 31337, blok gas sınırı 60.000.000 | çalışan ağdan okundu |
| Ölçülen değer | İşlem makbuzundaki `gasUsed` | betikler |
| Yineleme | Tezdeki betikler temiz kopyada yeniden çalıştırıldı. Sonuçlar 12 gas içinde aynı | [ham/03](ham/03-maliyet-olcumu.txt), [04](ham/04-olceklenebilirlik.txt), [05](ham/05-sandik-maliyeti.txt), [06](ham/06-surum-0.2.0-maliyet.txt) |

## 2. Tezdeki üç sayı nasıl hesaplanmış?

500 seçmen, tek pusula, beş seçenek (`araclar/hesap5.py`):

| Yöntem | Formül | Sonuç |
|---|---|---:|
| Açık oy | (12.011.758 liste + 500 × 90.332) / 500 | 114.356 |
| Kapalı zarf | (12.011.758 liste + 500 × (122.404 + 84.743)) / 500 | 231.171 |
| Sandık tutanağı | (292.380 sandık ekleme + 491.358 iki giriş) / 500 | 1.567 |

| Soru | Açık oy | Kapalı zarf | Sandık tutanağı |
|---|---|---|---|
| Sözleşmenin yüklenmesi | Hariç | Hariç | Hariç |
| Seçim ve pusula kurulumu | Hariç (yazılı) | Hariç (yazılı) | Hariç (yazılı) |
| Bölge ya da sandık ekleme | **Hariç, yazılı değil** | **Hariç, yazılı değil** | Dâhil |
| Liste yükleme | Dâhil | Dâhil | Yok. Yalnızca kayıtlı seçmen **sayısı** yazılır |
| Oy, taahhüt, açma | Dâhil | İkisi de dâhil | Yok, oy kâğıttadır |
| Kurul girişleri ve onay | – | – | Dâhil. Onay ayrı işlem değildir, eşiği dolduran giriştir |
| İlk oyun daha pahalı olması | **Hesaba katılmamış** | **Hesaba katılmamış** | **Hesaba katılmamış; asıl hata burada** |

**Hata:** Metin “tek bir sandık” diyor (`50-bolum5-bulgular.md:185`), ama 292.380 seçimin üçüncü sandığının, 491.358 ise pusulanın sonraki sandığının maliyeti. Tek sandıkta her ikisi de ilk kez yazılan alanlara denk gelir ve daha pahalıdır:

| | Tezde (sonraki sandık) | Tek sandık, geçersiz oy 0 | Tek sandık, geçersiz oy sıfırdan farklı |
|---|---:|---:|---:|
| Sandık ekleme | 292.380 | 326.580 | 326.580 |
| Tutanak, iki giriş | 491.358 | 588.334 | 628.158 |
| Toplam | **783.738** | **914.914** | **954.738** |
| 500 seçmene bölünürse | 1.567 | 1.830 | 1.909 |

Tezdeki değer gerçeğin yaklaşık %14–18 altında. Sonucun büyüklük düzeyi değişmiyor.

## 3. Baştan sona ölçüm

Toplama yerine seçimler gerçekten kurulup tamamlandı ve her işlemin gas’ı toplandı ([ham/uctan-uca.js](ham/uctan-uca.js), [ham/07](ham/07-uctan-uca-secimler.json)). Koşullar aynı: bir pusula, beş seçenek, eşit dağılan oylar, bir bölge. Sandıkta kurul üç, eşik iki, uyuşmazlık ve geçersiz oy yok. Kurulum: seçim, bölge ve pusula; sandıkta seçim ve pusula.

| Yöntem | Seçmen | İşlem | Kurulum | Liste ya da sandık ekleme | Oy, zarf ya da tutanak | Zarf açma | **Toplam seçim gas’ı** | Toplam / seçmen | Kurulum hariç / seçmen |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Açık oy | 100 | 105 | 566.131 | 2.529.327 | 9.239.360 | – | **12.334.818** | 123.348 | 117.687 |
| Açık oy | 500 | 505 | 566.131 | 12.011.542 | 45.376.000 | – | **57.953.673** | 115.907 | 114.775 |
| Açık oy | 1.000 | 1.006 | 566.131 | 23.905.864 | 90.546.800 | – | **115.018.795** | 115.019 | 114.453 |
| Kapalı zarf | 100 | 205 | 612.351 | 2.529.327 | 12.274.516 | 8.680.148 | **24.096.342** | 240.963 | 234.840 |
| Kapalı zarf | 500 | 1.005 | 612.351 | 12.011.542 | 61.235.672 | 42.580.156 | **116.439.721** | 232.879 | 231.655 |
| Kapalı zarf | 1.000 | 2.006 | 612.351 | 23.905.864 | 122.436.700 | 84.955.328 | **231.910.243** | 231.910 | 231.298 |
| Sandık tutanağı, 1 sandık | 100 | 5 | 414.473 | 326.568 | 588.334 | – | **1.329.375** | 13.294 | 9.149 |
| Sandık tutanağı, 1 sandık | 500 | 5 | 414.473 | 326.580 | 588.334 | – | **1.329.387** | 2.659 | 1.830 |
| Sandık tutanağı, 1 sandık | 1.000 | 5 | 414.473 | 326.580 | 588.334 | – | **1.329.387** | 1.329 | 915 |
| Sandık tutanağı, 2 sandık | 100 | 8 | 414.473 | 618.936 | 1.056.968 | – | **2.090.377** | 20.904 | 16.759 |
| Sandık tutanağı, 2 sandık | 500 | 8 | 414.473 | 618.936 | 1.056.968 | – | **2.090.377** | 4.181 | 3.352 |
| Sandık tutanağı, 2 sandık | 1.000 | 8 | 414.473 | 618.960 | 1.056.968 | – | **2.090.401** | 2.090 | 1.676 |
| Sandık tutanağı, 5 sandık | 100 | 17 | 414.473 | 1.496.040 | 2.462.870 | – | **4.373.383** | 43.734 | 39.589 |
| Sandık tutanağı, 5 sandık | 500 | 17 | 414.473 | 1.496.040 | 2.462.870 | – | **4.373.383** | 8.747 | 7.918 |
| Sandık tutanağı, 5 sandık | 1.000 | 17 | 414.473 | 1.496.040 | 2.462.870 | – | **4.373.383** | 4.373 | 3.959 |

Sözleşmenin yüklenmesi hariçtir ve bir kez yapılır: 2.816.543 (OylamaPlatformu), 2.437.183 (SandikPlatformu).

## 4. Tek seferlik ve artan maliyetler

| | Açık oy | Kapalı zarf | Sandık tutanağı |
|---|---|---|---|
| Sabit bölüm (kurulum) | 566.131 | 612.351 | 414.473 |
| Her ek **seçmen** | yaklaşık 114.130 | yaklaşık 230.941 | **0** |
| Her ek **sandık** | – | – | yaklaşık 760.990 (ilk sandık 914.914) |
| İşlemi gönderen | Yetkili ve her seçmen | Yetkili ve her seçmen (iki kez) | Yönetici ve kurul üyeleri |

500 seçmende toplam: kapalı zarf açık oyun 2,01 katı; açık oy tek sandıklı tutanağın 43,6 katı, kapalı zarf 87,6 katı. Sandık sayısı artarsa bu oranlar düşer.

Kurulum dışında, ortalama bir açık oyla karşılaştırılırsa tek sandık yaklaşık 8 seçmenin maliyetine denk gelir (914.914 / 114.775). Bu bir hesaptır, ölçülmedi.

## 5. “Seçmen başına 1.567 gas” doğru bir ifade mi?

**Bu hâliyle hayır.** Üç ayrı nedeni var:

1. **Sayı yanlış sandığa ait** (yukarıda).
2. **Seçmen başına maliyet yok, paylaştırma var.** Seçmen zincire işlem göndermez. 500 yerine 1.000 seçmen olsa toplam değişmez, yalnızca bölen değişir. Açık oyda ise her yeni seçmen gerçekten gas harcatır.
3. **Sonuç sandık başına düşen seçmene bağlı.** 500 seçmen bir sandıkta 1.830, beş sandıkta 7.918 çıkar. Tek bir sayı bunu gizler.

Karşılaştırmanın sınırları:

- Yöntemler aynı işi yapmaz. Açık oy ve kapalı zarf tek tek oyları, sandık yalnızca toplamı kaydeder.
- Sandıkta seçmen listesi zincirde değildir. Bu iş ve maliyeti zincir dışında kalır.
- Kâğıt, taşıma ve sayım maliyeti ölçüme girmez.
- Uyuşmazlık, daha yüksek eşik ve daha çok seçenek sandık maliyetini artırır (Tablo 5.6).

**Önerilen gösterim:** Ana ölçü olarak **toplam seçim gas’ı** (§3) ve ek seçmen ile ek sandık maliyeti (§4). Seçmen başına ortalama ayrı sütunda, “toplamın seçmen sayısına bölümü” notuyla verilebilir.

## 6. Merkle karşılaştırması

İki sürüm `370ea37` (0.2.0) ve `7f96374` (0.3.1). Derleyici, iyileştirme ve EVM hedefi **aynı**. `hardhat.config.js` dosyasındaki tek fark, ölçümü etkilemeyen bir demo ağı tanımı. Tezdeki sayılar iki ayrı betikten geldiği için aynı seçim iki sürümde yeniden kuruldu ([ham/merkle.js](ham/merkle.js), [ham/08](ham/08-merkle-karsilastirmasi.json)).

| Liste | Liste gas’ı, 0.2.0 → 0.3.1 | Kat | Sonraki oy, 0.2.0 → 0.3.1 | Azalma | Kanıt adımı |
|---:|---|---:|---|---:|---:|
| 10 | 167.164 → 396.639 | 2,4 | 94.285 → 90.344 | %4,2 | 3 |
| 100 | 239.323 → 2.529.327 | 10,6 | 95.800 → 90.344 | %5,7 | 7 |
| 1.000 | 1.062.705 → 23.905.864 | **22,5** ✓ | 98.832 → 90.344 | **%8,6** ✓ | 10 |

- 22,5 kat ve %8,6 doğru, ama **1.000 adreslik listeye özgü**. Kanıt liste büyüdükçe uzadığı için oran değişir.
- “Üç ya da daha çok pusulada yeni sürüm daha az harcar” sonucu 1.000 seçmende ölçümle doğrulandı. Yeni/eski toplam oranı: bir pusulada 1,144, ikide 1,030, üçte 0,991. 100 seçmende (1,017) ve 10 seçmende (1,035) üç pusula yetmiyor. Metin 1.000 seçmen koşulunu yazdığı için cümle doğru.
