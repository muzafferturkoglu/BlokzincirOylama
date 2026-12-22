# Bölüm 1 – Kaynak ve Proje Verisi Dayanakları

> Sürüm 2 · 22.12.2026 · Metin: [20-bolum1-giris.docx](20-bolum1-giris.docx), [20-bolum1-giris.md](20-bolum1-giris.md). Her iddia kaynak metninde aranıp yeri bulundu. "Okunan" sütunu, yayım sürümü yerine başka bir sürüm okunduysa bunu gösterir.

## 1. Kaynaklar (28)

| Alt başlık | Kaynak | Metindeki iddia | Kaynaktaki yeri | Okunan |
|---|---|---|---|---|
| 1.1 | K05 Rivest 2008 | Yazılımdan bağımsızlık tanımı | s. 3759 | Yayım |
| 1.1 | K64 State Electoral Office of Estonia | 2019'da oy kullananların %43,8'i | "I-voters among participating voters" tablosu | Resmî site |
| 1.1 | K09 Springall vd. 2014 | Sistemin kopyasında sonucu değiştirebilen saldırılar | s. 703 (özet) | Yazar sürümü |
| 1.1 | K11 Haines vd. 2020 | Değiştirilmiş oylarla doğrulamadan geçen kanıt | s. 644 | Yayım |
| 1.1 | K12 Gaudry ve Golovnev 2020 | Anahtarlar dakikalar içinde; açık giderildi | Özet | arXiv; yayım sayfası verilmedi |
| 1.1 | K10 Specter vd. 2020 | Oyu değiştirme, engelleme, açığa çıkarma | s. 1535 | Yayım |
| 1.1 | K45 Nakamoto 2008 | Güvenilir aracı gerektirmeyen ödeme | s. 1 | Özgün belge |
| 1.1 | K46 Buterin 2014 | Genel amaçlı dil, akıllı sözleşme | s. 13 | ethereum.org PDF |
| 1.1 | K48 Yaga vd. 2018 | "Tamper evident and tamper resistant" | s. 1 | Yayım |
| 1.1 | K15 McCorry vd. 2021 | Geriye dönük değişikliği baştan önleme | s. 1 (özet) | Yayım |
| 1.1 | K07 Bernhard vd. 2017 | Zaten bir otorite var; kayıt daha basit yayımlanabilir | bölüm 3.3.6 | arXiv; bölüm no verildi |
| 1.1 | K13 Park vd. 2021 | Temel sorunları çözmez; siyasi seçime uygun değil | s. 12; s. 4 | **Yayım** |
| 1.1 | K32 Taş ve Tanrıöver 2020 | Gizlilik ve işlem hızı en sık vurgulanan sorunlar | s. 1 | Yayım |
| 1.1 | K33 Jafar vd. 2021 | Küçük ölçekte kullanılabilir, ulusal ölçekte verimsiz | s. 12 | Yayım |
| 1.2 | K21 Onur ve Yurdakul 2023 | Merkle ağacını kuran otoriteye güven | bölüm 5.2 | arXiv; bölüm no verildi |
| 1.2 | K23 Taş ve Tanrıöver 2021 | Önceden bilinen sonuç kararı etkileyebilir | s. 2 | Yayım |
| 1.2 | K02 Fujioka vd. 1993 | Adillik: ara sonucu kimse bilemez | s. 245 | Yayım (taranmış) |
| 1.2 | K29 Callen ve Long 2015 | %78 | s. 355 | Kabul edilmiş sürüm, yayım sayfa numaralı |
| 1.2 | K42 Aydın 2022 | SEÇSİS ve kâğıt pusula; birleştirmede manipülasyon | s. 716; s. 740 | Yayım |
| 1.2 | K26 Lie vd. 2024 | Tek ve değiştirilemez kayıt | s. 319 | Yayım |
| 1.3 | K28 Tu vd. 2023 | Sandık başı oylama daha az inceleniyor | s. 808 | Yayım |
| 1.3 | K36 Benabdallah vd. 2022 | Kâğıt oyların yerel düzeyde blokzincirle sayılması | s. 70756 | Yayım |
| 1.3 | K63 United Nations | Hedef 16.6 ve 16.7 | Hedef listesi | Resmî site |
| 1.4 | K57 Rebuffo ve Wahrstätter 2024 | İşlem başına 16.777.216 gas | Belirtim | Resmî belge |
| 1.4 | K14 McCorry vd. 2017 | Yaklaşık 50 seçmenlik üst sınır | bölüm 6 | Kurum arşivi; bölüm no verildi |
| 1.4 | K03 Juels vd. 2005 | Baskıya dayanıklılık tanımı | bölüm 1 | Yazar sürümü; bölüm no verildi |
| 1.4 | K48 Yaga vd. 2018 | Oracle sorunu | s. 36 | Yayım |
| 1.4 | K56 298 sayılı Kanun | Kurul yapısı | m. 21 | Resmî metin |
| 1.4 | K44 Diri ve Yalçınkaya 2022 | Silme ve değiştirme isteği ile kalıcı kayıt çelişkisi | s. 49 | Yayım |

Metinde doğrudan alıntı yoktur; hepsi özetleyerek aktarmadır.

## 2. Proje verileri

| Metindeki teknik bilgi | Dayanak | Kod ya da belge |
|---|---|---|
| "Apartman toplantısından ülke ölçeğine" tasarım hedefi | – | `docs/PLAN.md` §1; `README.md` |
| Bölge, pusula, bölgeye özel pusula | P04, P08 | `OylamaPlatformu.sol`, `pusulaEkle` |
| 100 bölge, 100 pusula, 100 sandık, 5 kurul adresi | P06, P11 | Sabitler; `SinirlarVeGirdiler.test.js`, `SandikPlatformu.test.js` |
| Tek ve üç bölgeli örnek seçim; altı sandıklı örnek | P13 | `scripts/demo/kur.js`; `scripts/sandik/ornekler.js` |
| En çok 1.000 adreslik liste ölçümü | P25 | `docs/rapor/03-olceklenebilirlik.md` |
| Kilit kuralı, seçmen kaydı, tek oy | P07, P08 | `_duzenlenebilirSecim`, `_oyHakkiniKontrolEt` |
| Kapalı zarf; açılmayan zarf sayılmaz | P09 | `zarfAt`, `zarfAc` |
| Tutanak ve onay eşiği | P10 | `tutanakGir`, `_kesinlestir` |
| Uygulama sunucusu ve veri tabanı yok; ethers, MetaMask | P12 | `zincir.js`, `CuzdanBaglami.jsx` |
| Merkle'den sözleşmede adrese geçiş | P02 | işleme `f34eda8` |
| İki sözleşmenin işlem maliyeti ölçüldü (P24, P28); ölçeklenebilirlik ölçümü ve tehdit modeli yalnızca OylamaPlatformu için; statik çözümleme yok | E-2, E-5 | 03-proje-verileri.md |

## 3. Açık kalan noktalar

1. **K25:** Okunmadı; özgün katkı iddiası yok.
2. **Yayım sayfası eksik olanlar:** K12, K07, K21, K14, K03. Okunan sürümün sayfaları yayımdan farklı olduğu için bölüm numarası verildi. Yayımlanmış PDF'lere üniversite ağından ulaşılırsa sayfa eklenebilir.
3. **P25 ölçümü** 28.11.2026 tarihli; 5. bölümden önce yeniden çalıştırılacak (E-3).
