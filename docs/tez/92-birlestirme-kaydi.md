# Ön Bölümler, Ekler ve Birleştirme Kaydı (22.12.2026)

> Tezin parçası değildir. Teslim dosyaları: [Word](teslim/AcikSandik-Bitirme-Tezi.docx), [PDF](teslim/AcikSandik-Bitirme-Tezi.pdf). 107 sayfa: 14 ön sayfa (i–xiv) ve 93 metin sayfası.

## 1. Doldurulacak yerler (belgede kırmızı, köşeli ayraçlı)

Bütün bilgiler [kapak-bilgileri.json](kapak-bilgileri.json) dosyasından gelir.

| Alan | Bilgi | Nerede görünür |
|---|---|---|
| `NO`, `AD` | Öğrenci numarası, adı ve soyadı | Kapak, Ön Söz, Özet, Abstract |
| `DAN` | Danışmanın unvanı, adı ve soyadı | Kapak, Ön Söz, Özet, Abstract |
| `YIL` | Yıl | Kapak, Özet, Abstract |
| `TESEKKUR`, `DESTEK` | Danışman dışında katkısı olanlar; maddi destek | Ön Söz (boşsa belgeye girmez) |

Ön Söz, öğrencinin isteğiyle yalnızca danışmana kısa bir teşekkürdür. Öğrenci 22.12.2026’da danışman dışında teşekkür edilecek kişi ya da kurum bulunmadığını ve maddi destek almadığını bildirdi; `TESEKKUR` ve `DESTEK` alanları boş kalacak.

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

SEÇSİS’in açılımı (Seçim Bilişim Sistemi) Erol (2021, s. 428) kaynağından alındı. Önceki kayıtta açılımın bulunamadığı yazıyordu; nihai denetimde kaynağın metninde bulundu.

## 4. Son biçim denetimi (`araclar/tez_denetle.py`)

- Kenar yorumu, izlenen değişiklik ve taslak notu yok.
- 100 numaralı başlık, 27 tablo, 18 şekil, 4 eşitlik ve 3 ek sırasında numaralı; tablo, şekil, eşitlik ve eklerin hepsi metinde anılıyor.
- Kaynakçada 57 kaynak var; hepsi metinde anılıyor, metindeki her atıf kaynakçada bulunuyor. Sıralama alfabetik.
- 158 dizin satırının hepsi doğru sayfayı gösteriyor.
- Gövde metni (460 blok) ve tablolar (236 satır) bölüm dosyalarıyla aynı.
- Betik, bilerek beş hata konmuş bir kopyada denendi; beşini de buldu.

## 5. Teslim hazırlığı

- **Word ve PDF aynı:** Word’deki her paragraf ve tablo hücresi PDF’te, belge sırasıyla bulundu; dört eşitlik ve 26 görsel iki dosyada da var. Denetleyen: `araclar/word_pdf_esit.py`.
- **Sayfa numaraları korunuyor:** Her üretimde dizinlerdeki 158 satır bir önceki sürümle karşılaştırılır.
- **Yer tutucu kalırsa teslim sürümü üretilmez.** Boş bilgiyle denendi, durdu. Örnek bilgilerle geçici klasörde yapılan prova bütün denetimlerden geçti; 107 sayfa ve sayfa numaraları değişmedi.

## 6. Yeniden üretme (proje kökünden)

```
python docs/tez/araclar/tez_uret.py             (inceleme sürümü)
python docs/tez/araclar/tez_uret.py --teslim    (teslim sürümü)
```

Dosyalar, ancak bütün denetimler geçerse `teslim/` klasörüne yazılır.
