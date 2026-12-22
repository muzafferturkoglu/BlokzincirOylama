# Ön Bölümler, Ekler ve Birleştirme Kaydı (22.12.2026)

> Tezin parçası değildir. Teslim dosyaları: [Word](teslim/AcikSandik-Bitirme-Tezi.docx), [PDF](teslim/AcikSandik-Bitirme-Tezi.pdf). 107 sayfa: 14 ön sayfa (i–xiv) ve 93 metin sayfası.

## 1. Doldurulacak yerler (belgede kırmızı, köşeli ayraçlı)

| Yer tutucu | Nerede |
|---|---|
| `[ÖĞRENCİ NUMARASI]`, `[Adı SOYADI]` | Kapak, Ön Söz, Özet, Abstract |
| `[UNVANI Adı SOYADI]` (danışman) | Kapak, Ön Söz, Özet, Abstract |
| `[YIL]` | Kapak, Özet, Abstract |
| Adı anılacak kişi ve kurumlar; maddi destek | Ön Söz (yoksa satır silinir) |

Başlık, projenin çalışma adıdır; danışmana bildirilen resmî başlıkla karşılaştırılmalı. Yapay zekâ kullanım beyanı danışmanın yanıtını beklediği için belgede yoktur ([taslak](23-yapay-zeka-beyani-taslak.md)).

## 2. Onaylanmış bölümlerde yapılan küçük değişiklikler

| Yer | Değişiklik | Neden |
|---|---|---|
| 3.9, 5.6.1, 6.1 (metin ve Tablo 6.1), 6.3, 6.4 | İşlem sırasına bağlı sonuç, “denenen senaryolarda” kaydıyla yazıldı | Öğrencinin 1. isteği |
| 3.2.2, 3.2.3, Tablo 3.1, 3.5.2 | SHA-3, ECDSA, CSV ve JSON-RPC ilk geçtiği yerde açıklandı | Kılavuz 1.12.4 |
| 3.5.3, 3.6, 4.5.4 | EK 1, EK 2 ve EK 3’e birer cümlelik gönderme eklendi | Kılavuz 1.11.1 |

Bunların dışında hiçbir cümle, sayı, tablo ya da kaynak değişmedi. Bölüm 7’de olası katkı ile gösterilmiş etki ayrımı zaten korunuyordu, değiştirilmedi.

## 3. Eklerin dayanağı

| Ek | Dayanak |
|---|---|
| EK 1 | İki sözleşmedeki `struct` tanımları; alan adı ve türleri kodla otomatik karşılaştırıldı (18 ve 19 alan, fark yok) |
| EK 2 | `OylamaPlatformu.sol`: `secimOlustur`, `gizliSecimOlustur`, `_oyHakkiniKontrolEt`, `oyVer`, `zarfAt`, `zarfAc`; `SandikPlatformu.sol`: `sandikliSecimOlustur`, `sandikEkle`, `pusulaEkle`, `tutanakGir`, `_kesinlestir` |
| EK 3 | `sekiller/ekran/` içindeki gösterim ortamı görüntüleri; yalnızca kırpıldı |

SEÇSİS’in açılımı okunan kaynaklarda bulunmadığından dizinde açılım yerine tanım verildi.

## 4. Son biçim denetimi (`araclar/tez_denetle.py`)

- Kenar yorumu, izlenen değişiklik ve taslak notu yok.
- 100 numaralı başlık, 27 tablo, 18 şekil, 4 eşitlik ve 3 ek sırasında numaralı; tablo, şekil, eşitlik ve eklerin hepsi metinde anılıyor.
- Kaynakçada 57 kaynak var; hepsi metinde anılıyor, metindeki her atıf kaynakçada bulunuyor. Sıralama alfabetik.
- 158 dizin satırının hepsi doğru sayfayı gösteriyor.
- Gövde metni (460 blok) ve tablolar (236 satır) bölüm dosyalarıyla aynı.
- Betik, bilerek beş hata konmuş bir kopyada denendi; beşini de buldu.

## 5. Yeniden üretme

```
python docs/tez/araclar/tez_birlestir.py docs/tez ham.docx
powershell -File docs/tez/araclar/tez_bitir.ps1 -giris <tam yol>\ham.docx -word <tam yol>\Tez.docx -pdf <tam yol>\Tez.pdf
python docs/tez/araclar/tez_denetle.py docs/tez Tez.docx Tez.pdf
```

Kapak bilgileri `tez_birlestir.py` içindeki `BILGI` tablosundan bütün belgeye dağılır.
