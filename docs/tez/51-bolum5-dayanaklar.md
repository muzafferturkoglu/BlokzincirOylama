# Bölüm 5 – Bulguların Dayanakları

> 22.12.2026, sürüm 2 (denetimden sonra) · Metin: [50-bolum5-bulgular.docx](50-bolum5-bulgular.docx), [50-bolum5-bulgular.md](50-bolum5-bulgular.md)
> Test edilen kod: `7f96374`. **Proje dosyalarında değişiklik yapılmadı.** Ölçümler geçici kopyalarda çalıştırıldı.
> Her sayının kaynağı: [52-bolum5-sayi-dogruluk-tablosu.md](52-bolum5-sayi-dogruluk-tablosu.md) · Değişiklikler: [53-bolum5-degisiklikler.md](53-bolum5-degisiklikler.md) · Önceki sürüm: [onceki-surumler](onceki-surumler/2026-12-22-bolum5-denetim-oncesi/)

## 1. Tablolar ve şekiller

| Öge | Kaynak |
|---|---|
| Tablo 5.1 Testlerin dağılımı | [kanit/01](kanit/01-sozlesme-test-ve-kapsama.txt); sayım [denetim/bolum5/ham/14](denetim/bolum5/ham/14-test-sayimi.json) |
| Tablo 5.2 Kural ihlalleri | §2'deki testler; hepsi `kanit/01` çıktısında geçti |
| Kapsama | [kanit/01](kanit/01-sozlesme-test-ve-kapsama.txt), [kapsama-raporu](kanit/kapsama-raporu/) |
| Arayüz testleri, ESLint | [kanit/02](kanit/02-arayuz-testleri.txt), [kanit/03](kanit/03-arayuz-eslint.txt) |
| Tablo 5.3 İşlem sırası, tek giriş | [kanit/06](kanit/06-sandik-sinirliliklari.txt) |
| **Tablo 5.4** Tek giriş, düzeltme, sıra | [kanit/12](kanit/12-esik-senaryolari.txt); betik [esik-senaryolari.js](araclar/esik-senaryolari.js) |
| Eşik 2 ve 3'te iki yanlış giriş | [kanit/12](kanit/12-esik-senaryolari.txt) (S0, üye 3); ayrıca [denetim/bolum5/ham/10](denetim/bolum5/ham/10-oybirligi-esigi.txt) |
| **Tablo 5.5** Tehditler ve dayanakları | [denetim/bolum5/03](denetim/bolum5/03-tehdit-dogrulama-tablosu.md): 48 satır, sözleşme satırı ve test |
| Eksik listenin seçimi kilitlemesi | [denetim/bolum5/ham/11](denetim/bolum5/ham/11-eksik-liste-kilidi.txt) |
| Tablo 5.6 OylamaPlatformu gas | [kanit/04](kanit/04-rapor-02-islem-maliyetleri.md) |
| Tablo 5.7 SandikPlatformu gas | [kanit/08](kanit/08-sandik-maliyeti.txt); betik [sandik-maliyeti.js](araclar/sandik-maliyeti.js) |
| Tablo 5.8 Merkle karşılaştırması | [kanit/09](kanit/09-eski-surum-0.2.0-olcumu.txt), `kanit/04`, `kanit/05`; 10 ve 100 adres ile üç pusula: [denetim/bolum5/ham/08](denetim/bolum5/ham/08-merkle-karsilastirmasi.json) |
| Tablo 5.9, Şekil 5.1 Liste yükleme | [kanit/05](kanit/05-rapor-03-olceklenebilirlik.md), `kanit/04` |
| **Tablo 5.10, 5.11, Şekil 5.2** Yöntemler | **Ölçüm:** [kanit/11](kanit/11-uctan-uca-secimler.txt); betik [uctan-uca-secimler.js](araclar/uctan-uca-secimler.js) |
| Türetilmiş değerler | [kanit/10](kanit/10-bolum5-hesaplari.txt); betik [hesap5.py](araclar/hesap5.py) |

**Yöntem karşılaştırmasının kapsamı.** Dâhil: seçim oluşturma, bölge ya da sandık ekleme, pusula ekleme, liste yükleme, oy ya da zarf, zarf açma, tutanak girişleri. Hariç: sözleşmenin yüklenmesi (seçime değil platforma ait, bir kez yapılır). Ücret hesaplanmadı.

## 2. Tablo 5.2'deki satırların testleri

| Kural | Test | Dosya |
|---|---|---|
| 1 | KİLİT: başlamış seçimi kimse durduramamalı (yönetici bile) | OylamaPlatformu |
| 2 | listede bulunmayan seçmen oy kullanamaz | SecmenKaydiGuvenlik |
| 2 | farklı bölgelerin seçmenleri birbirlerinin bölge pusulalarında oy kullanamaz | SecmenKaydiGuvenlik |
| 3 | TEK OY: aynı pusulaya ikinci oy reddedilmeli · TEK OY: aynı pusulaya ikinci zarf atılamaz | OylamaPlatformu |
| 4 | tüm bölgelerin listesi tamamlanmadan seçimde kimse oy veremez | SecmenKaydiGuvenlik |
| 5 | aynı adres aynı seçimin iki bölgesine kaydedilemez | SecmenKaydiGuvenlik |
| 6 | zarflar oylama sürerken AÇILAMAZ · HİLE: zarf başka bir seçenekle ya da yanlış şifreyle açılamaz | OylamaPlatformu |
| 7 | yalnızca o sandığın kurul üyesi girebilir · toplam oy kayıtlı seçmen sayısını geçemez | SandikPlatformu |
| 8 | kesinleşen tutanak bir daha değiştirilemez | SandikPlatformu |

## 3. Tartışmada kullanılan kaynaklar

Yerleri denetimde kaynak metinlerinden yeniden kontrol edildi.

| Kaynak | Metindeki iddia | Kaynaktaki yeri |
|---|---|---|
| K13 Park vd. 2021 | İnternet oylamasının riskleri blokzincirde de sürer, yeni sorunlar eklenebilir | s. 1 (özet) |
| K36 Benabdallah vd. 2022 | Merkezî otorite gereksinimi sürer | s. 70756 |
| K21 Onur ve Yurdakul 2023 | Kökün sıfır bilgi ispatıyla doğrulanması; oy başına yaklaşık 420.000 gas (taahhüt ve açma, on aday); kimliğin gizlenmesi | bölüm 5.2 ve 7 (ön baskı) |
| K05 Rivest 2008 | Yazılımdan bağımsızlık tanımı | s. 3759 |
| K26 Lie vd. 2024 | Sandık başına tek cüzdan, tek giriş | s. 325 (PDF 13) |
| K50 Luu vd. 2016 | İşlem sırasına bağımlılık | bölüm 3.1 |
| K14 McCorry vd. 2017 | Seçmenin kayıt, taahhüt ve oy işlemleri toplam 3.323.642 gas, 40 katılımcı | Tablo 1 |
| K22 Li vd. 2022 | Oyunu tamamlamadan ayrılan seçmen adillik sorunu doğurur; kurtarma aşaması | bölüm I ve III (ön baskı) |
| K54 Inozemtseva ve Holmes 2014 | Yüksek kapsama etkili test anlamına gelmez | bölüm 8 |
| K60 Ethereum Foundation 2026 | Blok zamanı zaman dilimine bağlıdır | `process_execution_payload` |

## 4. Sizin değerlendirmenize bırakılanlar

5.6 Tartışma bir taslaktır. Görüşünüzü bekleyen yedi konu ayrı belgede: [54-bolum5-tartisma-konulari.docx](54-bolum5-tartisma-konulari.docx). Metinde bu konularda yalnızca bulgu ve sınır yazıyor, sizin adınıza görüş yazılmadı.

## 5. Sınırlar

- Karşılaştırma tek pusula ve beş seçenekle yapıldı. Pusula ya da seçenek sayısı değişirse oranlar da değişir.
- Sandıkta uyuşmazlık, geçersiz oy ve daha yüksek eşik toplamı artırır; bunlar karşılaştırmaya katılmadı.
- Sıralama denemelerinde A ile B simetriktir. Bir düzeltmede yalnızca B'den A'ya dönüş çalıştırıldı. İkiden çok düzeltme ve aynı üyenin iki kez düzeltmesi denenmedi.
- Beş tehdidin engellendiği yalnızca kod incelemesine dayanıyor.
- SandikPlatformu için tehdit listesi yok (E-2). Mutasyon testi, statik çözümleme ve bağımsız inceleme yapılmadı.
- Metni yazan ile denetleyen aynı yapay zekâdır; ölçümler aynı bilgisayarda yinelendi.
