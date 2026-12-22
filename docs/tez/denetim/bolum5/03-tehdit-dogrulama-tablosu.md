# Bölüm 5 – 48 tehdidin doğrulama tablosu

> Denetim tarihi: 22.12.2026 · Kaynak liste: `docs/rapor/04-tehdit-modeli.md` · Yalnızca **OylamaPlatformu** 0.3.1 için. SandikPlatformu için tehdit listesi yoktur.

| Denetim sonucu | Sayı | Anlamı |
|---|---:|---|
| Testle gösterildi | 26 | Bir test saldırıyı doğrudan dener ve reddedildiğini görür |
| Kısmen sınandı | 3 | Test saldırının bir bölümünü ya da benzerini dener |
| Tasarıma dayanır, test yok | 5 | Kod incelenerek doğrulandı, deneyle gösterilmedi |
| **Engellenir, toplam** | **34** | |
| Kayıtta görünür, testli | 3 | T-08, T-15, G-06 |
| Tespit sınıfı tartışmalı | 3 | T-27, T-29, G-08 |
| **Tespit edilir, toplam** | **6** | |
| **Kapsam dışı** | **8** | |

- Sözleşme satırı: `blockchain/contracts/OylamaPlatformu.sol`. Test: OP = OylamaPlatformu, SKG = SecmenKaydiGuvenlik, SVG = SinirlarVeGirdiler (`blockchain/test/…test.js:satır`).
- “Testle gösterildi” yalnızca **denenen senaryoyu** kapsar. Satır ve ifade kapsamasının %100 olması güvenlik kanıtı değildir: dal kapsaması, mutasyon testi, statik çözümleme ve bağımsız inceleme yoktur.

## Listede olmayan tehditler

| Tehdit | Durum |
|---|---|
| İşlem sırasının etkisi | Listede ayrı satır yok. Bölüm 3 §3.7’de yazılı, 5.2’de yazılı değil |
| Oy işleminin blok üreticisince geciktirilmesi ya da alınmaması | Listede yok, tek düğümlü ağda ölçülemez. Süre sonuna yakın oylar etkilenebilir |
| Tek görevlinin seçimi kilitlemesi | T-12’nin notunda geçiyor, sonucu 5.2’de yazılı değil. Bu denetimde gösterildi |
| Çok sayıda seçim açılarak sitenin yavaşlatılması | T-26’nın dışında kalıyor. Kod okunarak belirlendi, ölçülmedi |

## 1. Kötü niyetli yönetici

| No | Tehdit | Listede | Denetim sonucu | Sözleşme satırı | Test | Açıklama |
|---|---|---|---|---|---|---|
| T-01 | Oylama sırasında sonuçlar işine gelmeyince seçimi iptal etmek | Engellenir | Testle gösterildi | secimiIptalEt 409 → 781 | OP:212 | Başlangıçtan sonra iptal reddedilir |
| T-02 | Oylama sırasında süreyi uzatmak veya kısaltmak | Engellenir | Testle gösterildi | secimSaatleriniGuncelle 393 → 781 | OP:174 | Saat değişikliği reddedilir |
| T-03 | Oylama sırasında adayı listeden çıkarmak / aday eklemek | Engellenir | Testle gösterildi | pusulaEkle 522, pusulayiGuncelle 547 → 781 | OP:593, OP:586 | Ekleme ve güncelleme ayrı ayrı denendi |
| T-04 | Oylama sırasında yeni bölge açmak veya görevli değiştirmek | Engellenir | Testle gösterildi | bolgeEkle 422, bolgeGorevlisiAta 444 → 781 | OP:262, OP:363 | İki işlem de denendi |
| T-05 | Oylama sırasında seçmen listesine kendi adamlarını eklemek | Engellenir | Testle gösterildi | secmenListesiBaslat 468, secmenleriYayinla 486 → 792 | OP:492 | İki işlem de denendi |
| T-06 | Verilmiş oyları değiştirmek veya silmek | Engellenir | Tasarıma dayanır, test yok | 577–581, 635–639: sayaçlar yalnız artar | – | **Listede gösterilen test oyların doğru sayıldığını sınar, değiştirmeyi denemez.** Engelleme, oy azaltan ya da silen işlev bulunmamasına dayanır |
| T-07 | Başka birinin seçimine müdahale etmek | Engellenir | Testle gösterildi | _duzenlenebilirSecim 779, 799 | OP:167, OP:574, OP:269 | Üç yol denendi |
| T-08 | Seçim başlamadan önce seçimi sürekli ertelemek veya çok kısa bir oylama süresi belirlemek | Tespit edilir | Kayıtta görünür, testli | olay 207 | OP:153 | Olay kaydı testle gösterildi. En az oylama süresi yok |

## 2. Kötü niyetli bölge görevlisi

| No | Tehdit | Listede | Denetim sonucu | Sözleşme satırı | Test | Açıklama |
|---|---|---|---|---|---|---|
| T-09 | Başka bölgenin seçmen listesini değiştirmek | Engellenir | Testle gösterildi | 789 | OP:454 | Reddedilir |
| T-10 | Kendini başka bölgeye görevli atamak | Engellenir | Testle gösterildi | 444 → 779 | OP:352 | Görevli ve yabancı ayrı denendi |
| T-11 | Beyan ettiği sayıdan fazla adres kaydetmek | Engellenir | Testle gösterildi | 490 | OP:483 | Reddedilir |
| T-12 | Listeyi yarım bırakmak (bir kısım seçmeni gizlemek) | Engellenir | Testle gösterildi | 682, 752 | OP:750, SKG:172 | Eksik listeyle oy verilemez. **Bedeli:** tek görevli seçimi kilitleyebilir; başlangıçtan sonra tamamlama, erteleme ve iptal de reddediliyor (ham/11-eksik-liste-kilidi.txt). Yönetici ancak başlangıçtan önce araya girebilir |
| T-13 | Listede (zincirdeki notlarda) görünmeyen gizli bir seçmene oy hakkı vermek | Engellenir | Testle gösterildi | 677, 755 | SKG:66, SKG:94 | Eski sürümdeki saldırı yeniden kuruldu, reddedildi |
| T-14 | Aynı kişiyi iki bölgeye kaydetmek | Engellenir | Testle gösterildi | 499 | SKG:126, OP:817 | Reddedilir. Kişi değil **adres** için geçerlidir |
| T-14b | Aynı adresi aynı listeye iki kez eklemek (sayacı şişirip listeyi eksik seçmenle "tamamlamak") | Engellenir | Testle gösterildi | 498 | SKG:110 | Aynı ve ayrı parçada denendi |
| T-15 | Seçim başlamadan önce listeyi yeniden yükleyerek seçmen çıkarmak | Tespit edilir | Kayıtta görünür, testli | olay 221, 473 | OP:435, SKG:202 | Yeni sürüm ve olay kaydı görülür. Çıkarılan kişiye haber verilmez, kaydı kendisi izlemelidir |
| T-16 | Listeye açıkça sahte (kendine ait) adresler eklemek | Kapsam dışı | Kapsam dışı | – | – | Adresin sahibi zincirden bilinemez. K-04 ile büyük ölçüde aynı konu |

## 3. Kötü niyetli seçmen

| No | Tehdit | Listede | Denetim sonucu | Sözleşme satırı | Test | Açıklama |
|---|---|---|---|---|---|---|
| T-17 | Aynı pusulaya iki kez oy vermek | Engellenir | Testle gösterildi | 761 | OP:807 | Reddedilir |
| T-18 | İkinci oyu başka bölgeden vermeyi denemek | Engellenir | Kısmen sınandı | 571 (bölge parametresi yok), 499 | SKG:231 | Test aynı pusulada ikinci oyu dener. Başka bölgeden deneme biçimi yok, çünkü işlev bölge almaz |
| T-19 | Kayıtlı olmadığı bölgeden oy vermek ("Ankara'dayım" demek) | Engellenir | Testle gösterildi | 755, 758 | OP:738, SKG:218 | Oy kayıtlı bölgeye yazılır |
| T-20 | Bölgesinde geçerli olmayan pusulaya oy vermek | Engellenir | Testle gösterildi | 758 | OP:784 | Reddedilir |
| T-21 | Oylama başlamadan veya bittikten sonra oy vermek | Engellenir | Testle gösterildi | 747, 748 | OP:831, OP:837 | İki yön de denendi |
| T-22 | Var olmayan bir seçeneğe oy vermek | Engellenir | Testle gösterildi | 574 | OP:844 | Reddedilir |

## 4. Dışarıdan biri

| No | Tehdit | Listede | Denetim sonucu | Sözleşme satırı | Test | Açıklama |
|---|---|---|---|---|---|---|
| T-23 | Listede olmadan oy vermek (ya da başka bir seçimdeki kaydıyla) | Engellenir | Testle gösterildi | 755 | OP:722, OP:792 | Reddedilir |
| T-24 | Başka bir seçmenin yerine oy vermek | Engellenir | Kısmen sınandı | 571, 577 (msg.sender) | OP:729 | Test yalnız kayıtsız kişiyi dener. Asıl engel, işlevin seçmen adresi almamasıdır |
| T-25 | Seçmen listesine kendini eklemek | Engellenir | Testle gösterildi | 789 | OP:460, SKG:146 | Reddedilir |
| T-26 | Çok büyük bir pusula, çok sayıda bölge/pusula ya da çok uzun metinlerle sistemi tıkamak | Engellenir | Kısmen sınandı | 426, 531, 826, 823 | OP:627, SVG:80, SVG:87, SVG:69 | Seçim içi sınırlar denendi. **Açılabilecek seçim sayısında sınır yok** (341–377) ve site bütün seçimleri okur (kaynak.js:231–). En büyük pusulanın gas’ı ölçülmedi |
| T-26b | Aynı seçeneği büyük/küçük harf farkıyla iki kez yazmak ("Evet"/"evet") | Engellenir | Testle gösterildi | 837, 845 | SVG:37 | Yalnız İngilizce harflerde. Türkçe harf farkını site yakalar |
| T-27 | Sahte bir web sitesi kurup seçmene yanlış aday göstermek | Tespit edilir | Tespit sınıfı tartışmalı | olay 255 | – | Test yok. Kayıt vardır, ama seçmenin kaydı **başka bir araçla** okuması gerekir |

## 5. Ağ ve genel tehditler

| No | Tehdit | Listede | Denetim sonucu | Sözleşme satırı | Test | Açıklama |
|---|---|---|---|---|---|---|
| T-28 | Sözleşme koduna sonradan arka kapı eklemek | Engellenir | Tasarıma dayanır, test yok | delegatecall, selfdestruct yok | – | Kod taramasıyla doğrulandı |
| T-29 | Ağdaki blok üreticilerinin blok saatiyle küçük oynamalar yapması | Tespit edilir | Tespit sınıfı tartışmalı | 743–748 | – | **Kayıttan tespit edilemez.** Dayandığı “birkaç saniye” varsayımı da güncel değil (metinde yazılı) |
| T-30 | Sayaçlarda taşma (çok büyük sayılar) | Engellenir | Tasarıma dayanır, test yok | unchecked, assembly yok; Solidity 0.8.28 | – | Kod taramasıyla doğrulandı |
| T-31 | Yeniden giriş (reentrancy) saldırısı | Engellenir | Tasarıma dayanır, test yok | dış çağrı, payable yok | – | Kod taramasıyla doğrulandı |

## 5b. Gizli oy (kapalı zarf)

| No | Tehdit | Listede | Denetim sonucu | Sözleşme satırı | Test | Açıklama |
|---|---|---|---|---|---|---|
| G-01 | Oylama sürerken ara sonucu öğrenmek (seçmen, yönetici ya da zinciri okuyan biri) | Engellenir | Testle gösterildi | 594, 625 | OP:931, OP:990 | Zarf açılamaz, sayaç sıfır kalır. Seçmen kendi seçimini isterse açıklayabilir |
| G-02 | Zarfı başka bir seçenekle açarak oyu sonradan değiştirmek | Engellenir | Testle gösterildi | 632 | OP:1013 | Yanlış seçenek ve yanlış şifre denendi |
| G-03 | Başkasının zarfını kopyalayıp kendi oyu gibi kullanmak | Engellenir | Testle gösterildi | 632, 646 | OP:1026 | Kopya zarf açılamaz |
| G-04 | Aynı zarfı iki kez açıp iki oy saydırmak | Engellenir | Testle gösterildi | 630 | OP:1040 | Reddedilir |
| G-05 | Zarfın içeriğini tahmin etmek (seçenekleri tek tek deneyerek) | Engellenir | Tasarıma dayanır, test yok | zarf.js:26, 32 bayt rastgele | – | Hesaplama güçlüğüne dayanır, sınanmadı |
| G-06 | Seçici açma: açılan zarflara bakıp sonucu beğenmeyen bir grubun kendi zarflarını açmaması | Tespit edilir | Kayıtta görünür, testli | 594–641 | OP:1062 | Testte 3 zarf, 2 oy görülür. Sayı görünür, niyet görünmez |
| G-07 | Açma kodunun kaybolması: seçmen kodu kaybederse oyu sayılmaz | Kapsam dışı | Kapsam dışı | – | OP:1062 | Kod kaybolursa oy sayılmaz, kurtarma yok |
| G-08 | Açma kodunun çalınması | Tespit edilir | Tespit sınıfı tartışmalı | 612–632 | OP:1052, OP:1013 | **Kodun çalındığı zincirde görünmez.** Gösterilen şey, kodu çalanın oyu değiştiremediğidir |
| G-09 | Absürt bir bitiş zamanı vererek zarf açma süresini taşırmak (zarflar hiç açılamaz) | Engellenir | Testle gösterildi | 771 | SVG:115 | Sınır ve sınırın bir fazlası denendi |

## 6. Kapsam dışı tehditler (bilinen sınırlar)

| No | Tehdit | Listede | Denetim sonucu | Sözleşme satırı | Test | Açıklama |
|---|---|---|---|---|---|---|
| K-01 | Oy gizliliği: Kimin kime oy verdiği zincirde görülebilir (gizli oyda da zarf açıldıktan sonra) | Kapsam dışı | Kapsam dışı | olay 255 | – | Oy ile adres bağı açık |
| K-02 | Ara sonuçların görülmesi (yalnızca açık oylu seçimlerde): veri herkese açık olduğu için oylama sürerken sonuçlar hesaplanabilir | Kapsam dışı | Kapsam dışı | 710 | – | Açık oyda sayaç herkese açık. G-01 ile aynı konunun açık oy tarafı |
| K-03 | Baskı ve oy satın alma: Seçmen oyunu kanıtlayabilir: açık oyda işlem koduyla, kapalı zarfta açma kodunu başkasına vererek (kodu alan kişi zarfı açar ya da açmaz). Ayrıca açma süresinde açılan zarflara bakıp kendi zarfını açmamayı seçebilir (bkz. G-06) | Kapsam dışı | Kapsam dışı | 612 | OP:1052 | Seçmen oyunu kanıtlayabilir |
| K-04 | Kimlik doğrulama: "Bu cüzdan gerçekten bu kişinin mi?" (bkz. T-16) | Kapsam dışı | Kapsam dışı | – | – | Kimlik zincir dışındadır |
| K-05 | Cüzdan anahtarının çalınması | Kapsam dışı | Kapsam dışı | – | – | Anahtarı ele geçiren oy verebilir |
| K-06 | İşlem ücreti: Seçmenin oy için ücret ödemesi gerekir | Kapsam dışı | Kapsam dışı | – | – | Ücreti işlemi gönderen öder |
