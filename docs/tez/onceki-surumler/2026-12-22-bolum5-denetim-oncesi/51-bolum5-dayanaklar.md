# Bölüm 5 – Bulguların Dayanakları

> 22.12.2026 · Metin: [50-bolum5-bulgular.docx](50-bolum5-bulgular.docx), [50-bolum5-bulgular.md](50-bolum5-bulgular.md)
> Test edilen kod: `7f96374`. **Proje dosyalarında değişiklik yapılmadı.** Ölçümler geçici kopyalarda çalıştırıldı.
> Metindeki binlik ve ondalıklı 65 sayı bir betikle kanıt dosyalarında arandı. Yalnızca "yaklaşık 24.000" bir yuvarlamadır (23.906–24.024).

## 1. Tablolar ve şekiller

| Öge | Kaynak |
|---|---|
| Tablo 5.1 Testlerin dağılımı | [kanit/01](kanit/01-sozlesme-test-ve-kapsama.txt); reddetme sayıları test kodundan sayıldı ([kanit/README.md](kanit/README.md)) |
| Tablo 5.2 Kural ihlalleri | §2'deki testler; hepsi `kanit/01` çıktısında geçti |
| Kapsama | [kanit/01](kanit/01-sozlesme-test-ve-kapsama.txt), [kapsama-raporu](kanit/kapsama-raporu/) |
| Arayüz testleri, ESLint | [kanit/02](kanit/02-arayuz-testleri.txt), [kanit/03](kanit/03-arayuz-eslint.txt) |
| Tablo 5.3 İşlem sırası | [kanit/06](kanit/06-sandik-sinirliliklari.txt) |
| Tablo 5.4 Tehditler | `docs/rapor/04-tehdit-modeli.md`; 48 satır betikle yeniden sayıldı (34, 6, 8). Listede adı geçen testlerin tamamı test dosyalarında bulundu |
| Tablo 5.5 OylamaPlatformu gas | [kanit/04](kanit/04-rapor-02-islem-maliyetleri.md) |
| Tablo 5.6 SandikPlatformu gas | **Yeni ölçüm:** [kanit/08](kanit/08-sandik-maliyeti.txt); betik [sandik-maliyeti.js](araclar/sandik-maliyeti.js) |
| Tablo 5.7 Merkle karşılaştırması | **Yeni ölçüm:** [kanit/09](kanit/09-eski-surum-0.2.0-olcumu.txt) ve `kanit/04`, `kanit/05` |
| Tablo 5.8, Şekil 5.1 Liste yükleme | [kanit/05](kanit/05-rapor-03-olceklenebilirlik.md), `kanit/04` |
| Tablo 5.9, Şekil 5.2 Yöntemler | **Hesap:** [kanit/10](kanit/10-bolum5-hesaplari.txt); betik [hesap5.py](araclar/hesap5.py) |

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

| Kaynak | Metindeki iddia | Kaynaktaki yeri |
|---|---|---|
| K13 Park vd. 2021 | İnternet oylamasının riskleri blokzincirde de sürer, yeni sorunlar eklenebilir | Özet, bölüm 1 |
| K36 Benabdallah vd. 2022 | Merkezî otorite gereksinimi sürer | s. 70756 |
| K21 Onur ve Yurdakul 2023 | Kökün sıfır bilgi ispatıyla doğrulanması; oy başına yaklaşık 420.000 gas; kimliğin gizlenmesi | bölüm 5.2 ve 7 (arXiv sürümü) |
| K05 Rivest 2008 | Yazılımdan bağımsızlık tanımı | s. 3759 |
| K26 Lie vd. 2024 | Sandık başına tek cüzdan, tek giriş | s. 325 (PDF 13) |
| K50 Luu vd. 2016 | İşlem sırasına bağımlılık | bölüm 3.1 |
| K14 McCorry vd. 2017 | Seçmen başına toplam 3.323.642 gas, 40 katılımcı | Tablo 1 |
| K22 Li vd. 2022 | Oyunu tamamlamadan ayrılan seçmen adillik sorunu doğurur; kurtarma aşaması | bölüm I ve III (arXiv sürümü) |
| K54 Inozemtseva ve Holmes 2014 | Yüksek kapsama etkili test anlamına gelmez | bölüm 8 |
| K60 Ethereum Foundation 2026 | Blok zamanı zaman dilimine bağlıdır | `process_execution_payload` |

## 4. Sizin kararınıza bırakılanlar

**5.6 Tartışma bir taslaktır.** YÖK rehberi yorumlamayı araştırmacıya bıraktığı için bu kısmı okuyup kendi görüşünüzle düzeltmeniz gerekir. Özellikle şu dört yorum sizin onayınızı bekliyor:

1. Merkle kökünden vazgeçmek yetkiliye duyulan güveni kaldırmadı, yaptığı kaydı görünür kıldı (5.6.1).
2. Diğer çalışmalardaki daha yüksek maliyet, bu platformun üstün olduğu anlamına gelmez (5.6.2).
3. Açık oy ve kapalı zarfın ülke ölçeğinde bu tasarımla uygulanması liste maliyeti yüzünden güç görünüyor (5.6.3). 1. bölümdeki "hedeflenen kapsam" ile çelişmez: orada tasarımın bu seçimleri *tanımlayabildiği*, denenmediği yazıyor.
4. Son paragraftaki katkı cümlesi. "İlk" ya da "yeni" denmedi (E-10).

## 5. Sınırlar

- Sandık ölçümünde oy sayıları sıfırdan farklıdır. Sıfır oy alan seçenek varsa gas biraz daha düşük çıkar.
- Tablo 5.9'da "sonraki oy" maliyeti bütün oylar için kullanıldı. İlk oylar daha pahalıdır; bu yüzden gerçek toplam çok az daha yüksektir.
- Tablo 5.7'deki "üç ya da daha çok pusula" sonucu hesaptır, böyle bir seçim kurulup ölçülmedi.
- SandikPlatformu için tehdit listesi yok (E-2). Mutasyon testi, statik çözümleme ve bağımsız inceleme yapılmadı.

## 6. Bu bölüm yazılırken önceki bölümlerde değişenler

| Bölüm | Değişiklik |
|---|---|
| 1 | 1.4.2: "SandikPlatformu'nun maliyeti ölçülmemiştir" cümlesi düzeltildi |
| 3 | 3.8.3 ve 3.8.5'e yeni ölçümlerin yöntemi eklendi; Tablo 3.4'te satır ikiye ayrıldı; 3.3, 3.4, 3.5 ve 3.8'e giriş cümlesi kondu; birkaç cümle kısaltıldı |
| 4 | 4.3, 4.4 ve 4.5'e giriş cümlesi kondu |

Giriş cümlelerinin nedeni: kılavuz (s. 22) her başlığın altında en az bir cümle istiyor.
