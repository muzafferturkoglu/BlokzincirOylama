# SandikPlatformu'ndaki İki Sınırlılık: Kanıt ve Değerlendirme

> 22.12.2026 · Kod: `7f96374` (SandikPlatformu 0.1.0) · **Sözleşme kodu değiştirilmedi.**
> **Karar (22.12.2026, öğrenci):** Kod değişmeyecek. §6'daki **C seçeneği** geçerli: iki durum tezde sınırlılık olarak yazıldı, düzeltme gelecek çalışmaya bırakıldı.
> **Düzeltme (22.12.2026, Bölüm 5 denetimi):** Bu belgenin ilk sürümü, eşik kurulun yarısını aşınca sonucun işlem sırasından etkilenmeyeceğini söylüyordu. Bu, yalnızca her üye bir kez giriş yaparsa doğrudur. §4 ve §6 yeni denemelere göre düzeltildi ([kanit/12-esik-senaryolari.txt](kanit/12-esik-senaryolari.txt)). Önceki sürüm: [onceki-surumler](onceki-surumler/2026-12-22-bolum5-denetim-oncesi/32-sandik-sinirliliklari-degerlendirmesi.md).
> Testler: [SandikSinirliliklari.test.js](../../blockchain/test/SandikSinirliliklari.test.js) (12 test) · Çıktı: [kanit/06-sandik-sinirliliklari.txt](kanit/06-sandik-sinirliliklari.txt)

## 1. Sonuç

| Davranış | Kanıtlandı mı? | Değerlendirme |
|---|---|---|
| Pusulada aynı seçenek iki kez yazılabiliyor | Evet | **Eksiklik.** Giderilmesi önerilir |
| 4 üye ve eşik 2 iken sonuç işlem sırasına bağlı | Evet | Eşiğin yöneticiye bırakılması **tasarım tercihi**. Eşiğin kurulun yarısını aşmasının ne zorunlu tutulması ne de uyarılması **tasarım eksikliği** |
| Üyeler girişini düzeltirse yarıyı aşan eşiklerde de sonuç sıraya bağlı olabiliyor | Evet (3/2, 5/3; iki düzeltmede ayrıca 2/2, 4/3) | Düzeltme hakkı ile ilk ulaşanın kesinleşmesi kuralının birlikte sonucu |

**Terim düzeltmesi:** Birinci durum tutanakta değil, **pusulanın tanımında** (`pusulaEkle`) oluşur. Tutanakta seçenek adı yoktur, yalnızca pusuladaki sırayla sayılar vardır. Pusuladakinden fazla sayı içeren tutanak zaten reddedilir (`OySayisiUyusmuyor`).

## 2. Test yöntemi

- Arayüz kullanılmadı. Çağrı verisi kodlanıp `signer.sendTransaction({ to, data })` ile doğrudan sözleşmenin adresine gönderildi. Bu yüzden formdaki denetimler devreye girmedi.
- Bütün testler Hardhat'in yerel ağında ve test hesaplarıyla çalıştı.
- Sıra denemelerinin her biri aynı başlangıç durumundan başladı (anlık görüntüye dönülerek). Denemeler arasında değişen tek şey sıradır.

Yeniden üretmek için `blockchain` klasöründe:

```powershell
$env:KANIT="1"; npx hardhat test test/SandikSinirliliklari.test.js
```

## 3. Birinci durum: aynı seçeneğin iki kez yazılması

| Deneme | Sonuç |
|---|---|
| `SandikPlatformu.pusulaEkle(["Ayşe","Mehmet","Ayşe"])` | Kabul edildi, üç seçenek saklandı |
| Aynı liste `OylamaPlatformu.pusulaEkle` ile | Reddedildi: `AyniSecenekIkiKez` |
| Tutanak: Ayşe 9, Mehmet 10, Ayşe 8 | Kesinleşti. En yüksek satır Mehmet (10), oysa "Ayşe" adının toplamı 17 |
| Aynı sayım iki üyede farklı bölünürse: [17, 10, 0] ve [0, 10, 17] | Uyuşmazlık oluştu, tutanak kesinleşmedi |
| Hatanın sonradan düzeltilmesi | Pusulayı değiştiren ya da silen işlev yok. Tek yol, oylama başlamadan seçimi iptal etmek |

**Kim yapabilir?** Yalnızca seçimin yöneticisi, oylama başlamadan önce. Dışarıdan bir saldırgan yapamaz ve kopya seçenek zincirde herkese görünür. Web formu bu listeyi engeller (`SandikOlustur.jsx` 106). Durum bu nedenle arayüz dışından ya da başka bir arayüzle seçim kurulduğunda ortaya çıkar.

**Neden eksiklik?**

1. Kardeş sözleşme aynı durumu reddediyor (`OylamaPlatformu.sol` 837).
2. Web formu da reddediyor. Yani amaçlanan kural "seçenekler farklı olmalı"dır, ama sözleşmede yoktur.
3. SandikPlatformu diğer listelerinde tekrarı reddediyor: kurul üyesi (271) ve sandık (312).
4. Planda, belgelerde ya da işleme açıklamalarında bilinçli bir istisna olduğuna ilişkin kayıt yok.

## 4. İkinci durum: 4 üye, onay eşiği 2

Üye 1 ve 3, A sonucunu (Ayşe 12, Mehmet 10) girer. Üye 2 ve 4, B sonucunu (Ayşe 10, Mehmet 12) girer.

| İşlem sırası | Kesinleşen | Son giriş |
|---|---|---|
| 1 → 2 → 3 → 4 | **A** | Üye 4 reddedildi: `TutanakZatenKesin` |
| 1 → 2 → 4 → 3 | **B** | Üye 3 reddedildi: `TutanakZatenKesin` |

Dört giriş iki denemede de aynıdır. Değişen tek şey son iki işlemin sırasıdır ve kazanan değişir. **Kesinleşme davranışı işlem sırasına bağlıdır.**

| Ek deneme | Sonuç |
|---|---|
| 24 sıralamanın tamamı | 12'sinde A, 12'sinde B kesinleşti. Eşiğe önce ulaşan kazandı |
| İki belirleyici giriş aynı blokta | Blok içindeki sıra belirledi. Yerel ağda yüksek öncelik ücreti veren işlem öne geçti, diğeri geri çevrildi |
| Kesinleşmeden sonra itiraz | Yok. Uyuşmazlık kaydı ve olayları kalıyor, 4. üyenin tutanağı sözleşmeye hiç yazılmıyor |
| Karşılaştırma: eşik 3, aynı 2–2 bölünme | 24 sıralamanın hiçbirinde kesinleşmedi. Bir üye girişini düzeltince kesinleşti |

Sözleşmenin izin verdiği 15 üye/eşik ikilisinin tamamı denendi. **Her üye bir kez giriş yaptığında** sonuç yalnızca 2 × eşik ≤ üye sayısı olduğunda sıraya bağlıdır:

| Üye sayısı | Sıraya bağlı eşikler | Bağlı olmayan en küçük eşik (düzeltme yoksa) |
|---:|---|---:|
| 1 | – | 1 |
| 2 | 1 | 2 |
| 3 | 1 | 2 |
| 4 | 1, 2 | 3 |
| 5 | 1, 2 | 3 |

**Üyeler girişini düzeltirse** (üye/eşik; bütün sıralamalar sözleşmede çalıştırıldı, [kanit/12](kanit/12-esik-senaryolari.txt)):

| Durum | Sıralama | Yarıyı aşan eşiklerde iki farklı sonuç çıkan ikililer |
|---|---:|---|
| Her üye bir giriş yapar | 258 | Yok |
| Bir üye girişini düzeltir | 1.605 | 3/2, 5/3 |
| İki üye ters yönde düzeltir | 10.032 | 2/2, 3/2, 4/3, 5/3 |

Örnek (3 üye, eşik 2; aynı dört giriş): Üye X önce B girer, sonra A diye düzeltir; öteki iki üyeden biri A, biri B girer. X'in düzeltmesi önce işlenirse A, üçüncü üyenin B girişi önce işlenirse B kesinleşir. 3/3, 4/4, 5/4 ve 5/5'te iki farklı sonuç çıkmadı, ama aynı girişlerin kesinleşip kesinleşmemesi sıraya göre değişti.

**Anlaşarak yanlış giriş:** Bir sonuç, ancak onu giren üye sayısı eşiğe ulaşınca kesinleşti. 3 üyede iki yanlış ve bir doğru girişte eşik 2 iken yanlış sonuç kesinleşti, eşik 3 iken tutanak kesinleşmedi.

**Kim karşılaşabilir?** Bu durum web formundan da kurulabilir: varsayılan eşik 2'dir (`SandikOlustur.jsx` 46), kurul 5 üyeye kadar çıkabilir ve form yalnızca eşik 1 için uyarır. Projedeki demo seçimleri ve hazır şablonlar 2–3 üyeli ve eşik 2'dir; her üye bir kez giriş yaparsa etkilenmezler, girişler düzeltilirse etkilenebilirler.

**Neden iki parçalı bir değerlendirme?**

- *Tasarım tercihi olan kısım:* Eşik 1–5 arasında bilinçli olarak yöneticiye bırakılmış (`SandikPlatformu.sol` 225). Form eşik 1'in anlamını açıklıyor ve mevcut bir test eşik 1'in çalıştığını özellikle doğruluyor. "Eşik kadar üye aynı sayıları girince kesinleşir" kuralı da belgelenmiş.
- *Eksik olan kısım:* Yarıyı aşmayan bir eşiğin iki geçerli sonuç doğurabileceği hiçbir belgede, testte ya da uyarıda yer almıyor. Yani bu sonuç bilinerek kabul edilmiş değil, incelenmemiş.

**Akademik çerçeve:** İşlem sırasına bağımlılık, akıllı sözleşmelerde tanımlanmış bir sorun türüdür (Luu vd., 2016, bölüm 3.1). Çoğunluk eşiği sorunu tek giriş durumunda giderir, düzeltme yapılabildiğinde tek başına gidermez. Bedeli de vardır: üyeler anlaşamazsa tutanak hiç kesinleşmeyebilir. Hiçbir eşik, eşik sayısı kadar üyenin anlaşarak yanlış sayı girmesini engellemez. Bunu ortaya çıkarmak için kâğıt pusulaların yeniden sayılması gerekir.

## 5. Mevcut testler bunları neden yakalamadı?

| Neden | Aynı seçenek | Onay eşiği |
|---|---|---|
| Neyi sınıyorlardı? | Yalnızca kodda **yazılı olan** kuralları: seçenek sayısı, boş metin, uzunluk | Kesinleşmenin eşikte gerçekleşmesini. Kurulların çoğu 3 ya da 2 üyeli ve eşik 2 idi; bunlarda iki sonuç birden eşiğe ulaşamaz |
| Eksik olan neydi? | OylamaPlatformu'ndaki tekrar testi sandık testlerine taşınmamıştı | "Onay eşiği 1 ise tek üye yeterlidir" testinde kurul 2 üyeliydi, yani sıraya bağlı bir yapı aslında kurulmuştu. Ama yalnızca **tek tutanak** girildi; ikinci ve farklı bir giriş denenmedi, sıra değiştirilmedi |
| %100 kapsama neden uyarmadı? | Yazılmamış bir kuralın çalıştırılmamış satırı da olmaz | Kesinleşme satırları zaten çalışıyordu. Kapsama, satırların hangi sırayla ve hangi değerlerle çalıştığını göstermez |

Bu açıklama denenerek doğrulandı. Sözleşmenin **geçici kopyalarına** birer kural eklendi ([kanit/07-deneme-kural-ekleme.txt](kanit/07-deneme-kural-ekleme.txt)):

| Kopyaya eklenen kural | Mevcut 33 test | Yeni 12 test |
|---|---|---|
| Aynı seçenek reddedilir | 33'ü de geçti: **kuralın varlığını ya da yokluğunu fark etmiyorlar** | 4'ü kaldı |
| Eşik, kurulun yarısını aşmalı | 32'si geçti. "Onay eşiği 1 ise tek üye yeterlidir" kaldı, çünkü bugünkü tercihi doğruluyor | 5'i kaldı |

## 6. Seçenekler (öneri, uygulanmadı)

| Seçenek | Kazanç | Bedel |
|---|---|---|
| **A. İkisi de yeni sürümde düzeltilir (önerilen)** | `pusulaEkle` tekrarı reddeder. `sandikEkle`, 2 × eşik > üye koşulunu ister. Tek giriş durumunda sonuç sıraya bağlı olmaz. Düzeltme durumu için ayrı bir kural da gerekir (örneğin düzeltmenin sınırlanması); bu tasarlanmadı ve denenmedi | SandikPlatformu 0.2.0 olur ve yeni adrese yüklenir. Form, belirtilen testler ve 3.9 güncellenir. Anlaşmazlıkta tutanak kesinleşmeyebilir |
| B. Yalnızca aynı seçenek düzeltilir, eşik için form uyarısı eklenir | Eşik serbestliği korunur | Doğrudan gönderilen işlemde sıra bağımlılığı sürer |
| C. Kod değişmez, ikisi de sınırlılık olarak yazılır | Ek iş yoktur, metin bugünkü hâliyle doğrudur | Bilinen eksiklikler kalır |

- Eşik seçim başına, kurul sandık başına belirlendiği için denetimin yeri `sandikEkle` olmalıdır.
- Hiçbir seçenek OylamaPlatformu'na dokunmaz.
- Üç seçenek de dürüst biçimde yazılırsa tezde savunulabilir. A'nın üstünlüğü, "eksik bulundu, testle kanıtlandı, giderildi" sürecini de göstermesidir.
- **Karar zamanı:** 4. bölüm kodu anlatacağı için karar 4. bölümden önce verilirse aynı metin iki kez yazılmaz.

## 7. Tezdeki yeri

| Bölüm | İçerik | Durum |
|---|---|---|
| 3.8.1 | Bu testlerin yöntemi | Yazıldı |
| 3.9 | İki sınırlılık ve koşulları | Yazıldı |
| 5.1.3, 5.6.1 | Test sonuçları (§3 ve §4'teki tablolar) | Yazıldı, denetimden sonra düzeltildi |
| 4 ya da 7 | Karara göre: yapılan düzeltme ya da gelecek çalışma | Karara bağlı |

## 8. Bu çalışmanın sınırları

- Sonuçlar yerel ve tek düğümlü ağa aittir. Gerçek ağda işlem sırasını blok üreticisi belirler ve oradaki davranış ölçülmedi.
- Türkçe harflerde büyük/küçük harf farkı ayrıca denenmedi. OylamaPlatformu'nun karşılaştırması yalnızca A–Z harflerini küçültür.
- Bunlar SandikPlatformu'nun bütün eksiklerinin listesi değildir. Bu sözleşme için tehdit modeli hâlâ yoktur (E-2).
