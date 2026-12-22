# Nihai Denetim Raporu

> 22.12.2026 · Tezin parçası değildir. Denetlenen belge: [Word](teslim/AcikSandik-Bitirme-Tezi.docx), [PDF](teslim/AcikSandik-Bitirme-Tezi.pdf).
> Denetimden önceki sürüm: `nihai-denetim-oncesi` etiketi ve [onceki-surumler/2026-12-22-nihai-denetim-oncesi](onceki-surumler/2026-12-22-nihai-denetim-oncesi/).

## 1. Asıl soru

**“Bu tezde anlatılan sistem, belirtilen Git commit'indeki gerçek proje kodu ve çalışan uygulamayla teknik açıdan uyumlu mu?”**

**Kod için evet.** Tezin esas aldığı `7f96374` işlemesindeki kod ile bugünkü kod aynıdır. Metindeki teknik iddialar bu kodla karşılaştırıldı; koda aykırı bir iddia bulunmadı. Altı noktada eksik ya da yanlış anlaşılabilecek ifade vardı, düzeltildi (bölüm 3).

**Çalışan uygulama için kısmen doğrulandı.** Arayüz temiz bir kopyada hatasız derlendi, testleri geçti. Ekran görüntülerinin alındığı işlemedeki arayüz kodu bugünküyle aynı. Ancak bu denetimde demo ağı ve site **yeniden başlatılmadı**, MetaMask ile elle deneme yapılmadı.

**Bir depo sorunu var (tezde değil):** GitHub'da varsayılan dal `main` (`fe0fe00`) ve bu dalda **SandikPlatformu yok**. Depoyu açan bir jüri üyesi tezde anlatılan sistemin bir bölümünü göremez (bulgu B-1).

## 2. Hangi sürüm denetlendi?

| Soru | Yanıt | Kanıt |
|---|---|---|
| Dal ve işleme | `sandik-yontemi` = `tasarim-yenileme` = `085b594`; uzak depo ile aynı | `git fetch`, `git rev-parse` |
| Kaydedilmemiş değişiklik | Yoktu | `git status --short` |
| Tezin esas aldığı sürüm | `7f96374` (3.8.5) | Metin |
| O günden bugüne kod farkı | Yok | `git diff --stat 7f96374 HEAD -- blockchain frontend` boş |
| Sözleşmeler | OylamaPlatformu 0.3.1 (889 satır), SandikPlatformu 0.1.0 (544 satır) | `SURUM` sabitleri |
| Derleyici ve EVM | Solidity 0.8.28, iyileştirme 200, hedef Cancun | Derleme çıktısındaki `settings` |
| Araçlar | Hardhat 3.22.0, ethers 6.17.0, Mocha 12.0.3, Chai 6.3.0, React 19.3.1, Vite 8.3.8, Vitest 5.1.0, Node 24.19.0 | `package.json`, `npm ls` |

## 3. Bulgular ve düzeltmeler

Tezde **kritik** bulgu yok: yanlış test sonucu, yanlış sayı, uydurma kaynak ya da kodla çelişen iddia bulunmadı.

### Tezde düzeltilenler

| No | Önem | Yer | Sorun | Gerçek durum ve kanıt | Neden önemli | Düzeltme |
|---|---|---|---|---|---|---|
| T-1 | Önemli | 3.9 (s. 39), 6.3 (s. 75) | Aynı kişinin kurula birden çok adresle yazılabileceği anlatılmıyordu | `SandikPlatformu.sandikEkle` yalnızca sıfır adresi ve aynı adresin yinelenmesini reddeder | Çoklu onayın sağladığı güvence olduğundan güçlü görünebilirdi | Bu kişinin onay eşiğini tek başına doldurabileceği yazıldı |
| T-2 | Önemli | 2.7 (s. 17), 5.5 (s. 68), 5.6.3 (s. 71) | “Üç yöntem aynı koşullarda ölçüldü” | Seçim büyüklüğü aynı, zincirde yapılan iş farklı: sandıkta oy ve seçmen listesi zincir dışında (`uctan-uca-secimler.js`) | Gas farkı üstünlük gibi okunabilirdi | “Aynı büyüklükteki seçimlerde” yazıldı; koşulların eşdeğer olmadığı 5.5'te açıkça belirtildi |
| T-3 | Önemli | 3.8.2 (s. 34) | 44 arayüz testinin hangi koşulda geçtiği eksikti | `hataMesajlari.test.js` derleme çıktısını okur. Sözleşmeler derlenmeden çalıştırınca 43 geçti, 1 atlandı; derleyince 44/44 | Jüri testleri çalıştırırsa farklı sayı görebilir | Koşul yazıldı |
| T-4 | Orta | 3.3.1 (s. 23) | “Dış kitaplık kullanılmamıştır” cümlesi `package.json` ile çelişiyor görünebilirdi | Güncel sözleşmelerde `import` yok; OpenZeppelin paketi 0.2.0'dan kalma | Paket dosyasına bakan kişi çelişki sanabilir | Açıklama eklendi |
| T-5 | Orta | 1.2 (s. 3), Kısaltmalar (s. xiv) | SEÇSİS açılımı yoktu | Erol (2021, s. 428): “Seçim Bilişim Sistemi” | Kılavuz 1.12.4 ilk kullanımda açıklama istiyor | Açılım ve atıf eklendi |
| T-6 | Küçük | 3.10 (s. 39) | “demo ağı” ile “gösterim ağı” karışık kullanılmıştı | Aynı ağ | Terim tutarlılığı | “gösterim ağı” |

### Tez dışında, değiştirilmeyenler

| No | Önem | Sorun | Neden önemli | Öneri |
|---|---|---|---|---|
| B-1 | **Kritik (depo)** | Varsayılan dal `main` = `fe0fe00`; SandikPlatformu ve 45 testi bu dalda yok | Jüri GitHub'da tezdeki sistemi bulamaz | `main` dalını tez sürümüne ilerletmek ya da jüriye `tasarim-yenileme` dalını bildirmek. `main` korunsun talimatı olduğu için dokunulmadı |
| B-2 | Orta | Sitenin ana sayfasında “146 Otomatik test” yazıyor (`AnaSayfaVitrin.jsx:158`) | Tezde 167 sözleşme ve 44 arayüz testi var; demoda sorulabilir | Kod değiştirilmedi. Sorulursa: sayı eski bir sürümden kalma |
| B-3 | Küçük | `docs/rapor/04-tehdit-modeli.md` 34 tehdit için “30 test, 4 tasarım” diyor | Tezde testler yeniden okundu: 26 doğrudan, 3 kısmen, 5 yalnızca kod incelemesi | Tezdeki ayrım daha ihtiyatlı ve doğrudur |
| B-4 | Küçük | Bazı Git işlemeleri 27.12.2026 tarihli | Bilgisayar saati o dönemde ileriydi | Tarih sorulursa bilinmeli |

## 4. Doğrulanan teknik iddialar

| Konu | Sonuç | Kanıt |
|---|---|---|
| Mimari | İki bağımsız sözleşme, tek sayfalı arayüz, veri tabanı ve uygulama sunucusu yok | `contracts/`, `zincir.js`, `cuzdan.js`, `sandik.js` |
| Açık oy | Sekiz denetimin sırası, dört sayaç, `OyVerildi` olayı | `_oyHakkiniKontrolEt`, `oyVer`; Şekil 3.4 ve 4.3 |
| Kapalı zarf | Zarf formülü, açma süresi, tek açılış, kodu bilen herkesin açabilmesi; gizlilik yalnızca oylama süresince | `zarfAt`, `zarfAc`, `zarfKodu`, `zarf.js` |
| Sandık tutanağı | Özet, düzeltme, uyuşmazlık, eşikte kesinleşme | `tutanakGir`, `_uyeTutanaginiKaydet`, `_uyusmazligiBildir`, `_kesinlestir` |
| Seçmen kaydı | Bölge ve liste sürümü, yinelenen adresin reddi, listeler tamamlanmadan oy verilememesi | `secmenleriYayinla`, `_gecerliBolge`, `secimListeleriTamamMi` |
| **Sınırlılık 1** | Yinelenen seçenek SandikPlatformu'nda **hâlâ kabul ediliyor** | `pusulaEkle` içinde denetim yok; test yeniden geçti |
| **Sınırlılık 2** | Yarıyı aşmayan onay eşiği **hâlâ kabul ediliyor** | `sandikliSecimOlustur` yalnızca 1–5 aralığını denetler; test yeniden geçti |
| Arayüz | 500 adreslik parça, 60 saniye bekleme, 8 saniyede yenileme, adım başına bir dakika, varsayılan eşik 2 | `secmenListesi.js:51`, `islem.js`, `SecimSayfasi.jsx:109`, `SecimOlustur.jsx:28`, `SandikOlustur.jsx:46` |
| Veri yapıları (EK 1) | 18 ve 19 alan kodla aynı | `struct` tanımlarıyla otomatik karşılaştırma |
| Şekiller | Projede olmayan bileşen yok | 18 şekil ve 3 ek kodla karşılaştırıldı |

## 5. Testler ve ölçümler

Testler bu denetimde temiz kopyalarda **yeniden çalıştırıldı**.

| Ölçüt | Tez | Yeniden sonuç |
|---|---|---|
| Sözleşme testi | 167 | 167 geçti |
| Satır ve ifade kapsaması | %100 | %100 |
| Reddi sınayan test | 109 | 109 (dosyalardan yeniden sayıldı) |
| Hata türü | 72 | 41 + 31 = 72, hepsi testlerde geçiyor |
| Arayüz testi | 44 | 44 geçti (sözleşmeler derlendikten sonra) |
| ESLint | 0 hata, 6 uyarı | Aynı |
| Sürümlere göre test sayısı | 78, 95, 111, 122, 155, 167 | Aynı |

**Neyin ne kadar sınandığı (OylamaPlatformu, 48 tehdit):** 26'sı doğrudan, 3'ü kısmen test edildi, 5'i yalnızca kod incelemesine dayanıyor, 6'sı tespit edilir, 8'i kapsam dışı.
**Hiç test edilmeyenler:** sayfaların görünümü, MetaMask akışı, sandıklı seçim formu, dal kapsaması, gerçek ağ. SandikPlatformu için tehdit listesi ve bağımsız güvenlik denetimi yok; tez bunu açıkça yazıyor.

**Gas:** Ölçümler yinelenmedi, çünkü ölçülen kod değişmedi ve hata bulunmadı. 5. bölümdeki 177 değer ham çıktılardan yeniden hesaplandı, yanlış çıkmadı.

- Sözleşme yükleme, seçim kurma, liste yükleme, oy verme, zarf açma ve tutanak girişi ayrı verilmiş; bir kez yapılan ve tekrarlanan işlemler Tablo 5.10'da ayrılmış.
- Sandıkta “seçmen başına” değerin maliyet değil, bölme işlemi olduğu yazılı.
- Gas hiçbir yerde para karşılığı olarak sunulmuyor.
- Merkle karşılaştırması eşdeğer ayarlarla yapılmış: iki sürümde de Solidity 0.8.28, iyileştirme 200, aynı Hardhat.

## 6. Kaynaklar

- **57 kaynağın tamamı gerçek.** DOI'li olanlar Crossref kayıtlarıyla karşılaştırıldı; çıkan farklar yalnızca yazım biçimi (örneğin “Ab Aziz” / “Aziz”). Web kaynaklarının biri dışında hepsi açıldı.
- Metinde anılan her kaynak kaynakçada, kaynakçadaki her kaynak metinde.
- 55 kaynağın temel iddiası bu denetimde kaynağın kendi metninde yeniden arandı ve bulundu. Taranmış görüntü olan Chaum (1981) ve Fujioka vd. (1993) metin olarak aranamadı; bu ikisinde önceki dayanak kaydı ([61](61-bolum2-dayanaklar.md)) esas alındı.
- Arama her kaynağın başlıca iddialarını kapsar; 1.118 cümlenin her biri kaynağıyla tek tek yeniden karşılaştırılmadı. Bölüm bölüm dayanak kayıtları: [21](21-bolum1-dayanaklar.md), [31](31-bolum3-teknik-iddia-kod-kaydi.md), [51](51-bolum5-dayanaklar.md), [61](61-bolum2-dayanaklar.md), [71](71-bolum6-7-dayanaklar.md).
- Ön baskı, yazar kopyası ve kurum arşivi sürümleri kaynakçada “İncelenen sürüm” notuyla ayrılmış.

## 7. Bölüm tutarlılığı ve dil

- 1.3'teki altı amaç Tablo 6.1'de tek tek değerlendirilmiş; ikisi “kısmen ulaşıldı”.
- 2. bölümdeki karşılaştırmalar 5.6'daki değerlendirmeyle çelişmiyor. Sonuç bölümünde testle desteklenmeyen bir başarı iddiası yok.
- 1.118 cümle tarandı: ortalama 12 kelime, 35 kelimeyi aşan bir cümle var. Kalıp ifade ya da abartılı iddia bulunmadı. Bölümler arasında birkaç hatırlatma cümlesi benzer; bilgi yinelemesi rahatsız edici düzeyde değil, değiştirilmedi.

## 8. Yazım kılavuzu

Kenar boşlukları (3 / 2,5 cm), Times New Roman, 12 ve 14 punto, 1,5 ve tek satır aralıkları, sayfa numaraları (i–xiv, sonra 1'den başlayarak), başlık, tablo, şekil ve ek numaraları, Özet (310) ve Abstract (465) kelime sayıları uygun. Boş sayfa, taşma, sayfa sonunda tek kalan başlık yok.

## 9. Doğrulanamayanlar ve danışman onayı gerekenler

> Bu denetimi, tez metninin çoğunu da yazan yapay zekâ aracı yaptı. Bağımsız bir inceleme yerine geçmez; öğrencinin ve danışmanın okuması ayrıca gereklidir.

| Konu | Durum |
|---|---|
| Sitenin MetaMask ile uçtan uca çalışması | Bu denetimde denenmedi |
| Gerçek ağda ücret, gecikme ve yük | Ölçülmedi; tezde sınırlılık olarak yazılı |
| Kullanılan MetaMask sürümü | Kaydedilmemiş; tezde belirtilmiş |
| Nakamoto (2008) bağlantısı | Site otomatik erişimi reddetti; içerik saklanan kopyadan doğrulandı |
| Yapay zekâ kullanım beyanı | **Danışman yanıtı bekleniyor.** Kod ve metin yapay zekâ desteğiyle yazıldı; beyan tezde henüz yok ([taslak](23-yapay-zeka-beyani-taslak.md)) |
| Resmî başlık ve benzerlik oranı | Danışmanla teyit edilmeli |
| Kapak bilgileri | Öğrenci numarası, ad soyad, danışman ve yıl eksik. **Bu yüzden belge henüz teslim sürümü değildir** |

## 10. Son belge

- Word ve PDF aynı içeriği taşıyor: Word'deki bütün paragraf ve hücreler PDF'te bulundu; 26 görsel ve dört eşitlik ikisinde de var.
- 107 sayfa. Dizinlerdeki 158 sayfa numarası düzeltmelerden sonra da değişmedi.
- Kenar yorumu, izlenen değişiklik ve taslak notu yok. Kalan tek yer tutucular kapak bilgileri.
- Proje kodunda, testlerde ve ölçümlerde hiçbir değişiklik yapılmadı.
