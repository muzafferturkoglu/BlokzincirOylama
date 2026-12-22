# Bölüm 3 Denetim Raporu

> 22.12.2026 · Denetlenen metin: [30-bolum3-yontem.docx](30-bolum3-yontem.docx), sürüm 2 · Kod: `7f96374` · Satır satır dayanak: [31-bolum3-teknik-iddia-kod-kaydi.md](31-bolum3-teknik-iddia-kod-kaydi.md)

> **Düzeltme (5. bölüm yazılırken):** Bu denetimde "gereksiz" sayılıp çıkarılan giriş cümlelerinden dördü (3.3, 3.4, 3.5, 3.8) geri kondu. Kılavuz (s. 22) her başlığın altında en az bir cümle istiyor.

## 1. Yedi sorunun yanıtı

| Soru | Yanıt | Yapılan |
|---|---|---|
| Teknik açıklamalar kodla örtüşüyor mu? | Üç ifade düzeltme gerektiriyordu (3.4.2, 3.8.2, 3.8.4), gerisi örtüşüyor | §2 |
| 4. bölümle gereksiz tekrar var mı? | Vardı. Uygulama ayrıntıları 3. bölüme girmişti | Beş konu 4. bölüme bırakıldı (§4) |
| Gereksiz uzatma var mı? | Vardı: giriş cümleleri, tekrarlar ve şekillerin önündeki boşluklar | 23 sayfadan 22'ye indi (20 metin, 2 kaynakça); yeni testlerin açıklaması eklendiği hâlde kelime sayısı da azaldı |
| Şekiller ve tablolar anlatımı destekliyor mu? | Altı şekil ve beş tablo destekliyor. Sürüm şekli metni tekrarlıyordu | Sürüm şekli 4. bölüme ayrıldı; yedi şekil altıya indi (§3) |
| Dört eşitlik gerekli ve doğru mu? | Evet | Değişmedi (§3) |
| Kaynaklar açıklamaları destekliyor mu? | 19 kaynağın atıf yapılan yerleri yeniden kontrol edildi, hepsi destekliyor | Barboni vd. cümlesi kaynağa daha yakın yazıldı; Luu vd. bölüm 3.1 atfı eklendi |
| Kod ve işlev referansları doğru mu? | Biri dışında doğruydu | Eşik iddiasının satırları düzeltildi |

## 2. Kodla karşılaştırınca düzeltilenler

| Yer | Önce | Sonra | Neden |
|---|---|---|---|
| 3.4.2 | Form denetimleri yalnızca erken uyarıdır | Seçenek tekrarı istisna olarak belirtildi | Bu denetim sandıklı seçimde yalnızca formda var |
| 3.8.2 | Arayüz testleri form denetimlerini kapsar | Yalnızca OylamaPlatformu seçim formunu kapsar | Sandıklı seçim formunun testi yok |
| 3.8.4 | 1.000 adreslik liste tek işlemle yüklenmiştir | Yüklenmesi denenmiştir | Bu işlem gas sınırına takılıyor. Doğrusallık varsayımı da yazıldı |
| 3.8.1, 3.8.5 | Dört test dosyası; sürüm `55dae05` | Beş test dosyası; sürüm `7f96374` | Yeni testler |
| 3.7, 3.9 | Sınırlılıklar kod okumasına dayanıyordu | Testle doğrulandığı ve koşulları yazıldı | [32](32-sandik-sinirliliklari-degerlendirmesi.md) |
| Kayıt 31 | Eşik iddiası hata tanımına bağlıydı | Denetimin yapıldığı 225 ve 264. satırlara bağlandı | Yanlış satır |

## 3. Şekiller, tablolar ve eşitlikler

| Öge | Metne katkısı | Karar |
|---|---|---|
| Eski Şekil 3.1 Sürümler | Aynı bilgi paragrafta vardı | 4. bölüme: [bolum4-surumler.png](sekiller/bolum4-surumler.png) |
| Şekil 3.1 Bileşenler | Mimarinin tek bakışta görülmesi; kılavuzun istediği blok şema | Kaldı |
| Şekil 3.2 Okuma ve yazma | Kılavuzun istediği veri akışı | Kaldı |
| Şekil 3.3 Veri modeli | Metinde sayılmayan alanları ve ilişkileri gösterir | Kaldı |
| Şekil 3.4 Oy hakkı denetimi | Sekiz denetimin sırası ve hataları; metin tekrar etmez | Kaldı |
| Şekil 3.5 Kapalı zarf | Kimin, ne zaman, ne gönderdiği | Kaldı |
| Şekil 3.6 Tutanağın durumları | Uyuşmazlık, düzeltme ve kesinleşme yolları | Kaldı |
| Tablo 3.1 Yazılımlar | Sürümler; tekrarlanabilirlik için gerekli | Kaldı, kısaltıldı |
| Tablo 3.2 Roller | İki sözleşmenin yetkilerini karşılaştırır | Kaldı |
| Tablo 3.3 Yöntemler | Üç yöntemin tasarım farkı | Kaldı. 5. bölüm bu tabloyu tekrarlamayıp ona atıf yapmalı |
| Tablo 3.4 Değerlendirme kapsamı | Yapılan ve yapılmayan çalışmalar | Kaldı |
| Tablo 3.5 Sınırlar | Sözleşme sabitleri | Kaldı |
| Eşitlik 1 | Zarfın hesabı; `zarfKodu` ile aynı | Kaldı |
| Eşitlik 2 | Tutanak özeti; `tutanakOzeti` ile aynı. Kesinleşme bu özetleri karşılaştırdığı için gerekli | Kaldı |
| Eşitlik 3 ve 4 | Bir işleme sığan adres sayısının hesabı; ölçüm betiğiyle aynı. 5. bölümdeki sonuç bunlara dayanacak | Kaldı |

## 4. Dördüncü bölüme bırakılanlar

Kaybolmasınlar diye dayanaklarıyla listelenmiştir. 4. bölümde yazılırken yeniden doğrulanacaktır.

| Konu | Koddaki yeri |
|---|---|
| Sürüm geçmişi: 0.1.0, 0.2.0 (kapalı zarf), 0.3.0 (seçmen kaydı), 0.3.1 (sınırlar) ve şekli | İşlemeler `615e98c`–`1b33a95`, `04df77e`, `f34eda8`, `51e1c01`, `936c64f` |
| Onayın en çok 60 saniye beklenmesi ve sürenin dolması; sandık işlemlerinde sınır olmaması | `veri/islem.js` 17, `onayBekle`; `veri/sandik.js` `sandikIslemi` |
| Yerel ağın işlem gelince ve üç saniyede bir blok üretmesi | `hardhat.config.js` 32 |
| Oy verirken işaret, sayaçlar ve olay kaydının sırası | `OylamaPlatformu.sol` `oyVer` |
| Seçenek tekrarının özetle bulunması | `OylamaPlatformu.sol` `_pusulaBilgileriniKontrolEt`, `_kucukHarfOzeti` |
| MetaMask izninin ağ değişiminden sonra istenmesi | `veri/CuzdanBaglami.jsx` `baglan`; `veri/cuzdan.js` |
| İşlem geçmişi ve şeffaflık sayfalarının olay kayıtlarından kurulması | `sayfalar/SeffaflikPaneli.jsx` |
| Her sözleşme hatasının Türkçe karşılığının sınanması | `yardimcilar/hataMesajlari.test.js` |

## 5. Testler ve kapsama

| Ölçüt | Önce | Şimdi |
|---|---:|---:|
| Sözleşme testleri | 155 | **167** (hepsi geçti) |
| Satır ve ifade kapsaması | %100 | %100 |
| Arayüz testleri | 44 | 44 (hepsi geçti) |
| ESLint | 0 hata, 6 uyarı | 0 hata, 6 uyarı |
| Gas sonuçları | – | Öncekiyle aynı |

Kapsama yüzdesinin değişmemesi beklenen bir sonuçtur: yeni testler yeni satır çalıştırmıyor, aynı satırları farklı değer ve sıralarla çalıştırıyor. Ham çıktılar: [kanit/](kanit/README.md).

## 6. Doğrulanamayanlar

- MetaMask'in sürümü hiçbir dosyada kayıtlı değil. Metinde "kaydedilmemiştir" yazıyor.
- Eski Merkle sürümüne karşı saldırı denenmedi (E-7). Metinde böyle yazıyor.
- MetaMask izin ve sayaç hatalarının tam koşulları yalnızca işleme açıklamalarından ve düzeltme kodundan biliniyor. Hata kaydı saklanmamış.
