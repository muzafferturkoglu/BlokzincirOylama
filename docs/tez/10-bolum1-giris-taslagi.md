# Bölüm 1. GİRİŞ – Ayrıntılı Taslak

> 22.12.2026 · **Bu bir taslak plandır, tez metni değildir.** Paragrafları siz yazacaksınız. Bu belge her alt başlıkta neyin, hangi dayanakla söyleneceğini ve sizin hangi soruları kendi cümlelerinizle yanıtlamanız gerektiğini gösterir.
> İşaretler: `[Kxx]` incelenmiş kaynak · `[Pxx]` proje verisi ([03-proje-verileri.md](03-proje-verileri.md)) · `[E-x]` yapılmamış iş, sonuç olarak yazılmaz.
> Yapay zekâ desteğiyle (Claude Opus 5.5) hazırlandı; kayıt: [04-yapay-zeka-kullanim-kaydi.md](04-yapay-zeka-kullanim-kaydi.md).

## Kılavuzun bu bölümden istedikleri

- Okuyucu bölüm sonunda dört soruya yanıt bulmalı: *Çalışma ne hakkında? Neden önemli? Hangi problemi çözüyor? Nasıl bir yöntemle ilerleyecek?* (kılavuz s. 2).
- Kapsam ve Sınırlılıklar alt başlığı zorunlu ögeler içerir: kapsanan yönler, kapsam dışı yönler, donanım ve yazılım kısıtları, zaman, bütçe ve personel sınırları, erişim kısıtları, gerekiyorsa etik ve yasal sınırlar (s. 2).
- Yöntem burada yalnızca özetlenir; ayrıntı 3. bölümdedir (s. 1).
- Biçim: başlık 14 punto, kalın, ortalı, büyük harf; alt başlıklar 12 punto, kalın, iki yana yaslı; her başlığın altında en az bir cümle; bir düzeyde en az iki alt başlık; üçüncü tekil şahıs, nesnel dil (s. 21–22).
- Önerilen uzunluk: 4–5 sayfa (plan; kılavuz sınır koymuyor).

## Bölümün ana fikri

Elektronik oylamada sonuç çoğu zaman onu yayımlayan merkezî tarafa güvenmeyi gerektirir. Bu çalışma, seçim kurallarının ve kayıtlarının bu tarafa güvenmeden denetlenebildiği bir platform kurar, üç oylama yöntemini aynı platformda gerçekleştirir ve sınırlarını test ve ölçümle ortaya koyar. "Ulusal seçimde kullanılabilir" ya da "ilk" iddiası yoktur.

> **Sizin göreviniz:** Bu ana fikri kendi cümlenizle tek cümlede yazın. Tez boyunca bu cümleye bağlı kalacağız.

---

## 1.1 Konunun Arka Planı (≈ 1 sayfa)

**Amaç:** Okuyucuyu elektronik oylama ve blokzincir kavramlarına hazırlamak; neden bu ikisinin birlikte tartışıldığını göstermek.

**Ana noktalar ve dayanakları:**

| # | Nokta | Dayanak |
|---|---|---|
| 1.1-a | Elektronik oylama sistemleri ulusal seçimlerde kullanılıyor; bir örnek Estonya: 2019 parlamento seçimlerinde oyların yaklaşık %44'ü internetten verilmiş | [K36] s. 70754 (tam metin) |
| 1.1-b | Uygulanmış internet oylama sistemlerinde ciddi açıklar bulundu: Estonya [K09], İsviçre'de doğrulama kanıtının sahtelenebilmesi [K11], Moskova'da şifrelemenin kırılması [K12], ABD'de Voatz [K10] | Hepsi tam metin; ayrıntı 2.3'te |
| 1.1-c | Blokzincir, bir kaydın sonradan sessizce değiştirilmesini zorlaştıran ortak bir defter olarak önerildi [K45]; Ethereum bu deftere kuralları kod olarak yazmayı (akıllı sözleşme) ekledi [K46] | Tam metin |
| 1.1-d | NIST'e göre blokzincir "kurcalamayı belli eden ve kurcalamaya dirençli" bir defterdir; tümüyle değiştirilemez sayılmaz | [K48] (tam metin) |
| 1.1-e | Blokzinciri oylamaya uygulayan çok sayıda çalışma var; derlemeler bu çalışmaların çoğunun küçük ölçekte kaldığını ve gerçek dünya denemelerinin az olduğunu belirtiyor | [K32], [K33], [K34] (tam metin) |

**Sizin yazmanız gereken:** Bu konuyu neden seçtiniz? Bir apartman, okul ya da kulüp seçiminde gözlediğiniz bir güven sorunu var mı? (Kişisel deneyim tezde üçüncü şahısla ve kanıt gibi değil, motivasyon olarak anlatılabilir; isterseniz hiç kullanmayın.)

**Kaçınılacak:** "Blokzincir değiştirilemez" (yerine [K48]'deki ifade), "blokzincir seçim güvenliğini sağlar" (karşı görüş [K13], [K07] var).

---

## 1.2 Problemin Tanımı (≈ 1 sayfa)

**Amaç:** Çalışmanın ele aldığı problemi açık ve sınırlı biçimde tanımlamak.

**Önerilen problem parçaları:**

| # | Problem | Dayanak | Not |
|---|---|---|---|
| 1.2-a | **Merkezî güven:** Elektronik sistemlerde kuralları uygulayan ve sonucu yayımlayan taraf, kayıtları ve kuralları değiştirebilecek konumdadır; dışarıdan bunun fark edilmesi güçtür | [K15] (blokzincirin üstünlüğü: yayımlanmış kaydın değiştirilmesini baştan önlemek), [K05] (yazılımdan bağımsızlık) | |
| 1.2-b | **Ara sonucun sızması:** Oylama sürerken ara sonucun bilinmesi henüz oy vermemiş seçmenleri etkileyebilir; literatürde bu, adillik özelliği olarak tanımlanır | [K02] (tam metin), [K23] s. 2 (tam metin) | |
| 1.2-c | **Sandık sonuçlarının aktarımı:** Kâğıtla oy verilen seçimlerde sorun çoğu kez sayımdan sonraki aktarım ve birleştirme aşamasındadır: Afganistan 2010'da gözlenen yerlerin %78'inde birleştirme öncesi ve sonrası sayılar farklıdır | [K29] s. 354–356 (tam metin) | Meksika verisi [K31] **yalnızca özet** düzeyinde: kullanılacaksa "özete göre" diye ve tek cümleyle |
| 1.2-d | **Türkiye'deki durum:** Seçim yönetiminde elektronik araçlar kullanılıyor; seçmen tercihini kâğıtla yapıyor; tutanakların birleştirilmesi klasik yöntemin zayıf noktalarından sayılıyor | [K41] s. 427–428, [K42] s. 711, 740–741 (tam metin) | Türkiye'ye ilişkin sayısal hata oranı kaynağımız **yok**; oran verilmez |

**Problem cümlesi için ölçü (taslak değil, sizin yazmanız için yön):** "Küçük ve orta ölçekli seçimlerde seçim kurallarının, seçmen listesinin, oyların ya da sandık sonuçlarının, seçimi düzenleyen tarafa güvenmeden nasıl denetlenebileceği" gibi bir soru. Ulusal seçim kapsamı dışındadır (1.4).

**Sizin düşünmeniz gereken sorular:**
1. Üç problem parçasından hangisini ana problem, hangilerini alt problem olarak görüyorsunuz?
2. Problemi "güven" sözcüğüyle mi, "denetlenebilirlik" sözcüğüyle mi kurmak istersiniz? İkisi farklı şeyler vurgular.

---

## 1.3 Çalışmanın Amacı ve Önemi (≈ 1 sayfa)

**Ana amaç (önerilen):** Seçim, bölge ve pusula yapısını genel biçimde tanımlayan; açık oy, kapalı zarf ve sandık tutanağı yöntemlerini akıllı sözleşmelerle gerçekleştiren bir platformun tasarlanması, gerçekleştirilmesi ve test ile maliyet ölçümü yoluyla değerlendirilmesi.

**Alt amaçlar ve her birinin dayanağı:**

| # | Alt amaç | Projede karşılığı | Durum |
|---|---|---|---|
| A1 | Seçim kurallarını oylama başlayınca değiştirilemez kılmak | [P07] kilit kuralı | Gerçekleştirildi, testli [P20] |
| A2 | Oy hakkını sözleşmedeki seçmen kaydına bağlamak; tek oy ve bölge kurallarını uygulamak | [P08] | Gerçekleştirildi, testli |
| A3 | Oylama süresince ara sonucu gizleyen isteğe bağlı kapalı zarf | [P09] | Gerçekleştirildi, testli |
| A4 | Kâğıt oyun korunduğu, sandık sonucunun kurul üyelerinin aynı sayıları girmesiyle kesinleştiği yöntem | [P10] | Gerçekleştirildi, testli; maliyeti ölçülmedi [E-1], tehdit modeli yok [E-2] |
| A5 | Kuralların uygulandığını otomatik testlerle göstermek | [P20]–[P23] | Yapıldı |
| A6 | İşlem maliyetini ve seçmen listesi ölçeğini ölçmek | [P24], [P25] | Ana sözleşme için yapıldı; yeniden üretilecek [E-3] |
| A7 | Sistemin sınırlarını açıkça ortaya koymak | Tehdit modeli [P26]; literatür değerlendirmesi §3, §6 | Kısmen |

**Önemi (önerilen eksenler):**

- **Toplumsal:** Hesap verebilir ve saydam kurumlar ile katılımcı karar alma hedefleri (BM SKA 16.6 ve 16.7) [K63]. Ayrıntısı 7. bölümde.
- **Teknik:** Üç yöntemin aynı platformda, aynı ölçüm düzeniyle karşılaştırılması. **Uyarı:** Sandık yöntemi ölçülmediği için bu karşılaştırma şu an yalnızca tasarım düzeyindedir [E-1].
- **Uygulama:** Apartman, okul, kulüp gibi küçük topluluk seçimleri; düşük baskı riskli seçimler için öneri [K04] s. 335–336.

**Özgün katkı hakkında (bekleyen konu):** Sandık tutanağının çok üyeli onay eşiğiyle kesinleşmesine incelenen kaynaklarda rastlanmadı; ancak en yakın çalışmanın [K25] tam metni okunmadığından **bu konuda kesin ifade kullanılmayacak** [E-10]. Girişte "katkı" yerine "bu çalışmada ... gerçekleştirilmiş ve ... karşılaştırılmıştır" gibi betimleyici cümleler kurulmalı.

**Sizin yazmanız gereken:** Çalışmanın sizin için önemi nedir, bir yönetici ya da seçmen bu sistemden neyi farklı görür? (Yorum, sizin değerlendirmeniz olmalı; YÖK rehberi yorum ve tartışma aşamalarında yapay zekâ kullanılmamasını ister [K62] s. 1.)

---

## 1.4 Kapsam ve Sınırlılıklar (≈ 1–1,5 sayfa)

**Amaç:** Kılavuzun istediği altı ögeyi tek tek karşılamak. Bu alt başlık iki parçaya ayrılabilir: **1.4.1 Kapsam**, **1.4.2 Sınırlılıklar** (kılavuz: bir düzeyde en az iki alt başlık).

**Kapsanan yönler:**

| Öge | Projede | Dayanak |
|---|---|---|
| İki akıllı sözleşme | OylamaPlatformu 0.3.1 ve SandikPlatformu 0.1.0 | [P02], [P03] |
| Üç oylama yöntemi | Açık oy, kapalı zarf, sandık tutanağı | [P04], [P05], [P09], [P10] |
| Web arayüzü | Sunucusuz, tarayıcıda çalışan React uygulaması; 13 sayfa | [P12], [P15] |
| Yerel demo ağı | Hardhat, tek düğüm | [P13] |
| Değerlendirme | Otomatik testler, kapsama, işlem maliyeti ölçümü, tehdit modeli | [P20]–[P26] |

**Kapsam dışı bırakılanlar** (her birinin neden dışarıda olduğu yazılmalı):

| Konu | Neden | Dayanak |
|---|---|---|
| Kimlik doğrulama ("bu cüzdan kimin?") | Zincir dışında resmî bir kimlik sistemi gerektirir | Tehdit modeli K-04 [P26]; [K40] (Türkiye örneğinde de sonraya bırakılmış) |
| Oylama bittikten sonra da süren tam oy gizliliği | Sıfır bilgi ispatı gibi ileri kriptografi gerektirir; kapalı zarf yalnızca oylama süresince gizler | [K14], [K21]; [P09] |
| Baskıya ve oy satın almaya dayanıklılık | Doğrulanabilir makbuz bunu zorlaştırır | [K03]; tehdit modeli K-03 |
| Gerçek Ethereum ağına dağıtım, çok kullanıcılı yük | Ücret ve zaman | [E-6] |
| Kullanılabilirlik çalışması | İnsan katılımcı gerektirir, etik kurul onayı ister (kılavuz s. 37) | [E-6] |
| Resmî seçim mevzuatına uyum | Kurul yapısı ve tutanak içeriği kanundakinden farklı | [K56]; literatür değerlendirmesi §6.1 [E-8] |
| Seçmenin işlem ücreti ödememesi | Bir aracı sunucu gerektirir | Tehdit modeli K-06 |

**Kısıtlar (kılavuzun istediği başlıklarla):**

| Kılavuz ögesi | İçerik | Dayanak |
|---|---|---|
| Donanım ve yazılım | Tek bilgisayar, yerel Hardhat ağı (zincir no 31337, 3 sn'de bir blok); tarayıcı + MetaMask; işlem başına gas sınırı (16.777.216) nedeniyle seçmen listesi 500 adreslik parçalarla yüklenir | [P13], [P14]; [K57] |
| Zaman | Geliştirme 21.11.2026'da başladı; ana sözleşme 28.11.2026'da 0.3.1'e ulaştı, sandık sözleşmesi 16.12.2026'da eklendi | [P01], [P02] (19.12 sonrası Git tarihleri için uyarıya bakınız) |
| Bütçe | Ücretli hizmet kullanılmadı | `docs/PLAN.md` §2 |
| Personel | Tek öğrenci; yazılım ve belgelerde yapay zekâ desteği | 3.10; [04-yapay-zeka-kullanim-kaydi.md](04-yapay-zeka-kullanim-kaydi.md) |
| Erişim | Gerçek seçmen verisi kullanılmadı; bazı yayınların tam metnine erişilemedi (5 kaynak sınırlı kullanımda) | Literatür değerlendirmesi §2, §7.2 |
| Etik ve yasal | Cüzdan adresi kişisel veri sayılabilir; silme ve düzeltme hakları değiştirilemez kayıtla çelişir. Çalışmada insan katılımcı yok; etik kurul onayı gerekmedi | [K44] s. 47, 49, 63; kılavuz s. 37 |

**Kaçınılacak:** "KVKK'ya uygundur", "anonimdir", "güvenlidir".

**Sizin karar vermeniz gereken:** Bu sınırlılıklardan hangilerini 6. bölümde gelecek çalışma olarak önereceksiniz? Seçiminiz 1.4 ile 6.3 arasında tutarlı olmalı.

---

## 1.5 Yöntemin Genel Çerçevesi (≈ 0,5 sayfa)

**Amaç:** 3. bölüme köprü kurmak; ayrıntıya girmemek.

**Kısaca söylenecekler:**
- Yinelemeli geliştirme: her sürümde kural ekleme ve testlerle doğrulama [P02].
- Araçlar: Solidity ile akıllı sözleşme, Hardhat ile derleme, test ve yerel ağ, React ile arayüz, ethers ile zincir bağlantısı [P16].
- Değerlendirme: otomatik testler ve kapsama [P20]–[P23], rol temelli tehdit modeli [P26], işlem maliyeti ve seçmen listesi ölçeği ölçümleri [P24], [P25].
- Literatür: kaynaklar doğrulanmış bir havuzdan seçildi; sistematik derleme değildir (literatür değerlendirmesi §1).

**Kaçınılacak:** Sonuç sayıları (155 test, %100 kapsama, gas değerleri) girişte verilmeyebilir; verilirse "%100 satır ve ifade kapsaması; dal kapsaması ölçülmedi" biçiminde eksiksiz verilmeli [P21].

---

## 1.6 Raporun Yapısı (≈ 0,5 sayfa)

Kılavuzdaki sırayla bir paragraf: 2. Literatür Özeti, 3. Materyal ve Yöntem, 4. Uygulama ve Gerçekleştirim, 5. Bulgular ve Tartışma, 6. Sonuç ve Öneriler, 7. BM Sürdürülebilir Kalkınma Amaçları ile İlişkilendirme, Kaynaklar, Ekler. Her bölüm için bir cümle.

---

## Bu bölümde kullanılacak kaynaklar

| Kaynak | İnceleme | Nerede |
|---|---|---|
| [K02] Fujioka vd. 1993 | Tam metin | 1.2 |
| [K03] Juels vd. 2005 | Tam metin | 1.4 |
| [K04] Adida 2008 | Tam metin | 1.3 |
| [K05] Rivest 2008 | Tam metin | 1.2 |
| [K07] Bernhard vd. 2017 | Tam metin | 1.1 (karşı görüş) |
| [K09] Springall vd. 2014 | Tam metin | 1.1 |
| [K10] Specter vd. 2020 | Tam metin | 1.1 |
| [K11] Haines vd. 2020 | Tam metin | 1.1 |
| [K12] Gaudry ve Golovnev 2020 | Tam metin | 1.1 |
| [K13] Park vd. 2021 | Tam metin | 1.1 (karşı görüş) |
| [K14] McCorry vd. 2017 · [K21] Onur ve Yurdakul 2023 | Tam metin | 1.4 |
| [K15] McCorry vd. 2021 | Tam metin | 1.2 |
| [K23] Taş ve Tanrıöver 2021 | Tam metin | 1.2 |
| [K29] Callen ve Long 2015 | Tam metin | 1.2 |
| [K31] Challú vd. 2020 | **Yalnızca özet** – sınırlı | 1.2 (isteğe bağlı, tek cümle) |
| [K32] [K33] [K34] [K36] derlemeler | Tam metin | 1.1 |
| [K40] [K41] [K42] Türkiye | Tam metin | 1.2, 1.4 |
| [K44] Diri ve Yalçınkaya 2022 | Tam metin | 1.4 |
| [K45] Nakamoto · [K46] Buterin · [K48] Yaga vd. | Tam metin | 1.1 |
| [K56] 298 sayılı Kanun | Resmî belge | 1.4 |
| [K57] EIP-7825 | Resmî belge | 1.4 |
| [K62] YÖK rehberi · [K63] BM SKA 16 | Resmî belge | 1.3, 1.4 |

**Kullanılmayacak:** [K25] özgünlük karşılaştırmasında [E-10]; [K24], [K35] (çıkarıldı).

## Şekil ve tablo önerisi

- **Tablo 1.1:** Kapsam ve sınırlılıklar özeti (yukarıdaki iki tablodan sadeleştirilebilir). Kılavuz: tablo başlığın hemen altında olmaz, önce en az bir paragraf (s. 31).
- Girişte şekil gerekmez; mimari şekli 3. bölümdedir.

## Bu bölüm yazılmadan önce sizden beklenenler

1. Ana fikir cümlesi ve problem cümlesi (sizin cümleniz).
2. 1.2'deki üç problem parçasının önem sırası.
3. 1.3'teki alt amaç listesinden çıkarmak ya da eklemek istedikleriniz.
4. [K36], [K29], [K41], [K42] kaynaklarının ilgili sayfalarını okuyup matristeki "Okudum mu?" sütununu doldurmanız (kılavuz s. 24: kaynakçadaki eserler yazarın bizzat okuyup yararlandığı eserler olmalıdır).
