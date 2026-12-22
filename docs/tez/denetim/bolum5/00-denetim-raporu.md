# Bölüm 5 (Bulgular ve Tartışma) – Denetim raporu

> Denetim tarihi: 22.12.2026 · Denetlenen metin: [50-bolum5-bulgular.md](../../50-bolum5-bulgular.md) (`1e51e20`), kod `7f96374`
> **Hiçbir tez belgesi, sözleşme ya da arayüz dosyası değiştirilmedi.** Düzeltmeler yalnızca öneridir.

> **Not:** Bu rapor düzeltmeden **önceki** metne aittir ve kayıt olarak korunuyor. Yapılan düzeltmeler: [53-bolum5-degisiklikler.md](../../53-bolum5-degisiklikler.md).

**Ekler:** [01 Sayıların doğruluk tablosu](01-sayi-dogruluk-tablosu.md) · [02 Gas hesabı](02-gas-yeniden-hesap.md) · [03 Tehdit tablosu](03-tehdit-dogrulama-tablosu.md) · [ham çıktılar ve betikler](ham/)

## 1. Sonuç

**Bölüm bu hâliyle onaya hazır değil.** Ham ölçümler doğru, ama bunlardan çıkarılan dört sonuç yanlış ya da yanıltıcı.

| Konu | Sonuç |
|---|---|
| Testler (167, 44, 109, 72, %100) | Doğrulandı |
| Ham gas ölçümleri (Tablo 5.5–5.8) | Doğrulandı |
| Merkle: 22,5 kat ve %8,6 | Doğrulandı, ikincisinin koşulu eksik |
| **Sandık tutanağı: 1.567, 7.837, 784 ve 783.738** | **Hatalı** |
| **Onay eşiğiyle ilgili iki sonuç (5.6.1)** | **Hatalı** |
| 34 / 6 / 8 dağılımı | Listeyle aynı. “30’u sınandı” hatalı, doğrusu 29 |
| On kaynak | Gerçek, künyeleri doğru, iddiaları destekliyor |

113 değerin 103’ü doğru, 3’ünün koşulu eksik, 7’si hatalı.

**Bu denetimin sınırı:** Metni yazan ile denetleyen aynı yapay zekâdır; ölçümler de aynı bilgisayarda ve aynı araçla yinelendi. Bu çalışma bağımsız bir hakem incelemesinin yerini tutmaz.

## 2. Hatalar ve önem dereceleri

Satır numaraları `50-bolum5-bulgular.md` dosyasınındır.

### Yüksek

| No | Yer | Bulgu | Kanıt |
|---|---|---|---|
| **Y1** | 185, 192–196, Şekil 5.2 | Metin tek sandık diyor, kullanılan değerler sonraki sandığa ait. Doğrusu 783.738 değil **914.914**; 500 seçmende 1.567 değil **1.830** | [02 §2](02-gas-yeniden-hesap.md), [ham/05](ham/05-sandik-maliyeti.txt), [ham/07](ham/07-uctan-uca-secimler.json) |
| **Y2** | 214 | “Çoğunluğun anlaşarak yanlış sonuç girmesi hiçbir eşikle önlenemez” **yanlış**. Üç üyede eşik üç iken iki üyenin yanlış girişi kesinleşmedi. Önlenemeyen şey, *eşik sayısı kadar* üyenin anlaşmasıdır. Bölüm 1 (satır 64) bunu doğru yazıyor, iki bölüm çelişiyor | [ham/10](ham/10-oybirligi-esigi.txt); `SandikPlatformu.sol:264, 348` |
| **Y3** | 68, 214 | “Eşik yarıyı aşınca sonuç işlem sırasından bağımsızdır, sorun ortadan kalkar” **fazla genel**. Testlerde her üye bir kez giriş yaptı. Düzeltme yapılırsa, üç üye ve eşik ikide aynı dört giriş iki farklı sonuç verdi. Bu, formun varsayılan eşiğidir | [ham/09](ham/09-duzeltme-ve-islem-sirasi.txt); `SandikSinirliliklari.test.js:318` |
| **Y4** | 185–196, 222 | “Seçmen başına gas” sandık için ölçülen bir maliyet gibi sunuluyor. Oysa toplamın paylaştırılması; 500 seçmende sandık sayısına göre 1.830–7.918 arasında değişiyor | [02 §5](02-gas-yeniden-hesap.md) |

Y3 benim önceki hatamdır. 32 numaralı belgede ve Bölüm 3’te de aynı genellemeyi yapmıştım.

### Orta

| No | Yer | Bulgu |
|---|---|---|
| **O1** | 230 | Ülke ölçeğinin “liste yükleme maliyeti yüzünden” güç olduğu desteklenmiyor. Aynı uzatmada 1.000.000 açık oy yaklaşık 90 milyar gas, liste 24 milyar gas eder. Büyük pay listede değil, oylarda. Uygulanabilirlik zaten ölçülmedi |
| **O2** | 88 | “30’u testlerle sınanmıştır” yanlış. T-06’nın testi oy değiştirmeyi denemiyor. Doğrusu: 26 doğrudan, 3 kısmen, 5 tasarıma dayalı |
| **O3** | 90 | “Altı tehditte zincirdeki kayıt durumu görünür kılar” hepsi için doğru değil. Blok saati oynaması (T-29) ve açma kodunun çalınması (G-08) kayıttan anlaşılmaz. Bölüm 3 §3.7’deki tanıma da uymuyorlar. T-27’nin testi yok |
| **O4** | 185 | Bölge ekleme (141.203) açık oyda ve kapalı zarfta hariç, karşılığı olan sandık ekleme dâhil. Metinde yazmıyor |
| **O5** | 185 | Bütün oylar “sonraki oy” sayılmış. Baştan sona ölçüm 114.775 ve 231.655 (fark %0,4 ve %0,2). Bu varsayım yalnızca 51 numaralı belgede yazılı |
| **O6** | 158 | “Her oy 8.478 gas daha ucuz” yalnızca 1.000 adreslik listede doğru. 100 adreste azalma %5,7, 10 adreste %4,2 |
| **O7** | 107–141 | Tablo 5.5’te bölge ekleme *ilk* bölge, Tablo 5.6’da sandık ekleme *üçüncü* sandık. Hangisinin ölçüldüğü yazılmamış. Y1’in kaynağı da bu |
| **O8** | 92–94 | Tehdit listesinde işlem sırası ve oyların geciktirilmesi yok. Tek görevlinin eksik listeyle seçimi kilitleyebildiği de 5.2’de yazmıyor. Denendi: başlangıçtan sonra tamamlama, erteleme ve iptal reddediliyor ([ham/11](ham/11-eksik-liste-kilidi.txt)) |

### Düşük

| No | Yer | Bulgu |
|---|---|---|
| D1 | 143 | Kurul büyüklüğü ile eşik birlikte değişmiş. Artış tek başına “eşiğin yükselmesine” bağlanamaz |
| D2 | Şekil 5.1 | 805’teki işaretin yüksekliği ölçüm değil, hesap. Ölçülen nokta ile hesaplanan doğru şekilde ayrılmamış. 389’un neden seçildiği yalnızca Bölüm 3’te |
| D3 | 44 | “Kodun her satırı” yerine “ölçülen her satırı” olmalı |
| D4 | 228 | “Gas değişmez” için aynı *girdi* koşulu da gerekli. Yinelemede 12 gas’lık farklar görüldü. Aynı eksik Bölüm 3 §3.8.3’te de var |
| D5 | 218 | “Literatürde” iki çalışmaya dayanıyor. “Seçmen başına” burada yalnızca seçmenin gönderdiği işlemler, Tablo 5.9’da ise liste dâhil |
| D6 | 234 | Gizlilik ve doğrulanabilirlik ölçülmedi, tasarımdan çıkarıldı. “Sonuçlar … göstermektedir” ikisini ölçümle karıştırıyor |
| D7 | 102, 125, 158, 200 | “Pahalı” ve “ucuz” sözcükleri para çağrıştırıyor. “Daha çok gas harcar” daha doğru |
| D8 | Bölüm 3, 66 ve 267 | Derleyicinin EVM hedefi (cancun) yazılmamış, yalnızca ağ kuralı (Osaka) var |
| D9 | 25 | Sekiz kural da denenmiş, ama başlamış sandıklı seçime *pusula ekleme* hazır testlerde yok. Bu denetimde denendi, reddedildi ([ham/10](ham/10-oybirligi-esigi.txt)) |
| D10 | 92 | T-16 ile K-04 büyük ölçüde aynı tehdit, G-01 ile K-02 de aynı konunun iki yüzü. 48, birbirinden bağımsız 48 tehdit demek değil |

## 3. Güvenlik değerlendirmesi

Ayrıntı: [03 Tehdit tablosu](03-tehdit-dogrulama-tablosu.md).

- Doğru yazılmış: %100 kapsamanın güvenlik kanıtı sayılmaması, değerlendirmenin yalnızca OylamaPlatformu için yapılması, SandikPlatformu için liste bulunmaması.
- “Engellenir” sınıfı iki farklı şeyi birleştiriyor: testle gösterilenler (26 + 3) ve kod incelemesine dayananlar (5). Metin bunu ayırıyor, ama sayıları yanlış.
- Testler denenen senaryoları gösterir, saldırının olanaksız olduğunu kanıtlamaz.

## 4. Tablolar ve şekiller

Hepsinin numarası doğru ve metinde atfı var. Word ile Markdown metinleri ve tabloları birebir aynı. Şekiller gri tonlu, etiketleri doğrudan üzerinde; siyah-beyaz baskıya uygun.

| Öge | Sonuç | Öneri |
|---|---|---|
| Tablo 5.1, 5.2 | Doğru | – |
| Tablo 5.3 | Doğru | Başlığa ya da metne “her üye bir giriş yapar” koşulu (Y3) |
| Tablo 5.4 | Doğru | – |
| Tablo 5.5, 5.6 | Doğru, satırların koşulu eksik | “İlk bölge”, “sonraki sandık” yazılmalı (O7) |
| Tablo 5.7 | Doğru | Oy satırına “1.000 adreslik liste” (O6) |
| Tablo 5.8 | Doğru | – |
| **Tablo 5.9** | **Sandık sütunu hatalı** | Toplam seçim gas’ını veren tabloyla değiştirilmeli (Y1, Y4) |
| Şekil 5.1 | Doğru | Açıklamaya ölçülen ve hesaplanan ayrımı (D2) |
| **Şekil 5.2** | **Sandık değeri hatalı** | Tablo 5.9’un 500 satırını yineliyor ve sandık çubuğu neredeyse görünmüyor. **Çıkarılabilecek tek öge bu; karar sizin** |

## 5. Önceki bölümlerle tutarsızlıklar

| Yer | Sorun |
|---|---|
| Bölüm 3, satır 306 | “Eşik kurulun yarısından fazla olduğunda iki farklı tutanak eşiğe ulaşamaz” yalnızca *aynı anda* için doğru (Y3) |
| Belge 32, satır 63–67, 82 ve 103 | “Çoğunluk eşiği sorunu giderir” ve “güvenli en küçük eşik” aynı genellemeye dayanıyor |
| Bölüm 1, satır 64 ile Bölüm 5, satır 214 | Yanlış tutanak konusunda çelişiyor. Bölüm 1 doğru (Y2) |
| Bölüm 3, §3.7 | “Tespit edilir” tanımına T-29 ve G-08 uymuyor (O3) |
| Belge 51 ve `kanit/10` | Y1’deki sandık değerlerini içeriyor |
| Site, `AnaSayfaVitrin.jsx:158` | “146 otomatik test” yazıyor; güncel toplam 167 + 44. Proje kodu olduğu için yalnızca bildiriyorum |

Bunların dışında bölümler uyumlu: test sayıları (78, 95, 111, 122, 155, 167), sürümler, mimari ve sandık kurulunun eksikleri. “Maliyeti ölçülmemiştir” gibi eskimiş bir cümle kalmamış.

## 6. Kaynaklar

On kaynağın künyesi yayıncı kaydıyla (Crossref) ya da resmî depoyla, iddiaları kendi metniyle karşılaştırıldı. Metindeki on kaynağın hepsi kaynakçada, kaynakçadakilerin hepsi metinde.

| Kaynak | Yer | Sonuç |
|---|---|---|
| Benabdallah vd. (2022) | s. 70756 | Destekliyor |
| Ethereum Foundation (2026) | Blok zamanı denetimi | Destekliyor |
| Inozemtseva ve Holmes (2014) | Bölüm 8 | Destekliyor |
| Li vd. (2022) | Bölüm I ve III | Destekliyor. Ön baskı okundu |
| Lie vd. (2024) | s. 325 | Destekliyor. Crossref’te yazar ve sayfa yok; derginin PDF’inden doğrulandı |
| Luu vd. (2016) | Bölüm 3.1 | Destekliyor |
| McCorry vd. (2017) | Tablo 1 | Destekliyor: 763.118 + 70.112 + 2.490.412 = 3.323.642 |
| Onur ve Yurdakul (2023) | Bölüm 5.2 ve 7 | Destekliyor: 417.996, on aday, taahhüt ve açma birlikte. Ön baskı okundu |
| Park vd. (2021) | Özet | Destekliyor. Sayfa numarası eklenebilir |
| Rivest (2008) | s. 3759 | Destekliyor |

**Doğrulanamayan:** Li vd. ile Onur ve Yurdakul’un yayımlanan sürümündeki bölüm numaraları.

## 7. Düzeltilmesini önerdiğim cümleler

| No | Şimdiki anlam | Önerilen cümle |
|---|---|---|
| Y1, Y4 | Tablo 5.9 ve satır 196 | “Tek sandıklı bir seçimde sandığın eklenmesi ve tutanağın kesinleşmesi 914.914 gas harcamıştır. Bu değer seçmen sayısıyla değişmez, sandık sayısıyla artar. Seçmenler zincire işlem göndermediğinden seçmen başına değer, toplamın seçmen sayısına bölünmesidir.” Tablo: [02 §3](02-gas-yeniden-hesap.md) |
| Y2 | Satır 214, son cümle | “Eşik sayısı kadar üyenin anlaşarak yanlış sonuç girmesi önlenemez. Eşik kurulun tamamı olarak seçilirse tek bir farklı giriş kesinleşmeyi engeller.” |
| Y3 | Satır 214 | “Her üyenin tek giriş yaptığı denemelerde, eşik kurulun yarısını aştığında sonuç işlem sırasından etkilenmemiştir. Üyeler girişlerini düzeltebildiği için bu sonuç genellenemez: üç üyeli ve eşiği iki olan bir kurulda aynı dört giriş, sıraya göre iki farklı sonuç vermiştir.” |
| Y3 | Satır 68 | “… altısında” ifadesinden önce “her üye bir giriş yaptığında” |
| Y3 | Bölüm 3, satır 306 | “… iki farklı tutanak **aynı anda** eşiğe ulaşamaz. Girişler düzeltilebildiği için hangisinin kesinleşeceği yine sıraya bağlı olabilir.” |
| O1 | Satır 230, son cümle | “Aynı artış sürerse tek pusuladaki 1.000.000 açık oy yaklaşık 90 milyar gas daha gerektirir. Bu değerler ölçüm değil, uzatmadır. Bu büyüklükte bir seçimin gerçek ağda yürütülüp yürütülemeyeceği ölçülmemiştir.” |
| O2 | Satır 88 | “Engellenen 34 tehdidin 26’sı testlerle doğrudan, üçü kısmen sınanmıştır. Kalan beşinin değerlendirmesi tasarım özelliklerine dayanır.” |
| O3 | Satır 90 | Genelleme yerine tehditler ayrılmalı: üçü kayıtta görünür; sahte site ancak seçmen kaydı ayrıca okursa anlaşılır; saat oynaması ve kod hırsızlığı kayıttan anlaşılmaz |
| O4, O5 | Satır 185 | “Bölge ekleme hesaba katılmamış, bütün oylar için sonraki oyun maliyeti kullanılmıştır.” Tablo 5.9 baştan sona ölçümle değiştirilirse gerek kalmaz |
| O6 | Satır 158 | “1.000 adreslik listede her oy 8.478 gas daha az harcamıştır.” |
| O8 | Satır 92’den sonra | “Bir bölgenin listesi eksik kalırsa seçimde kimse oy veremez ve oylama başladıktan sonra bu durum düzeltilemez.” |

## 8. Tartışma bölümü (5.6)

**İyi olan:** Kaynaklarla gerçekten karşılaştırma yapılıyor. Maliyet farkı üstünlük olarak sunulmuyor. Zincirin sağlayamadıkları ayrı yazılmış. “İlk” ya da “yeni” iddiası yok.

**Zayıf olan:** Y2, Y3 ve O1 dışında, Park vd. ile karşılaştırma yalnızca “çelişmemektedir” düzeyinde kalıyor (208). Kapanıştaki cümle ölçülen maliyet ile tasarımdan çıkarılan gizliliği birleştiriyor (234).

**Sizin değerlendirmeniz gereken yorumlar.** Bunlar için görüş yazmadım:

1. **Güven (210):** Merkle kökünden vazgeçmek güven sorununu ne ölçüde çözdü? Artan liste maliyetine değdi mi?
2. **Ülke ölçeği (230):** Yalnızca ölçülmedi mi denecek, yoksa bir görüş bildirecek misiniz?
3. **Sandıkta güven (214):** Güvenin kurula kayması kabul edilebilir mi? Bir eşik önerecek misiniz?
4. **İki sınırlılık (226):** Bunları tasarım tercihi mi, eksiklik mi olarak sunacaksınız?
5. **Uygun kullanım:** Hangi yöntem hangi seçime uygun? Metinde bu yorum yok.
6. **Yazılımdan bağımsızlık (212):** Yeniden sayım sürecinin bulunmaması ne kadar önemli?
7. **Katkı cümlesi (234):** Çalışmanın katkısını bu sözlerle mi anlatmak istersiniz?

## 9. Sizden beklenen kararlar

1. Bölüm 5’te Y ve O bulguları önerildiği gibi düzeltilsin mi?
2. Tablo 5.9 toplam seçim gas’ı tablosuyla değiştirilsin mi? Önerim: evet.
3. Şekil 5.2 kalsın mı, çıkarılsın mı? Önerim: toplam gas’ı gösterecek biçimde yenilensin.
4. Onaylı Bölüm 3’teki tek cümle (satır 306) ve belge 32 de düzeltilsin mi? Önerim: evet, yoksa Bölüm 5 ile çelişir.
