# Test ve kapsama kanıtı

Tezde verilecek test sayılarının dayanağı. Ham çıktılar bu klasörde değiştirilmeden duruyor. Yalnızca renk kodları silindi ve bilgisayardaki klasör yolları `<calisma-kopyasi>` / `<proje>` ile değiştirildi.

> Son üretim: **22.12.2026**, işleme **`7f96374`**. Önceki kanıt `55dae05` işlemesine aitti. Aradaki tek kod farkı yeni test dosyasıdır (`SandikSinirliliklari.test.js`); sözleşmeler ve arayüz aynıdır (`git diff --stat 55dae05 7f96374 -- blockchain frontend`; ayrıntı: [00-ortam-ve-surum.txt](00-ortam-ve-surum.txt)).

## Hangi sürüm test edildi?

| Bilgi | Değer |
|---|---|
| Git işlemesi | `7f9637478d6c93afbf6a31308e69bcb1352e63dd` (22.12.2026, dal `sandik-yontemi`) |
| Çalışma klasörü | Temiz (`git status --short` boş) |
| Test edilen kopya | `git archive 7f96374` ile çıkarılan temiz kopyalar. Testler sizin çalışma klasörünüzde değil, bu kopyada çalıştırıldı; böylece işlenmemiş bir değişiklik sonuca karışamaz |
| Proje sürümü | 0.4.0 (OylamaPlatformu 0.3.1, SandikPlatformu 0.1.0) |
| İşletim sistemi · Node.js · npm | Windows 11 (10.0.26300) · 24.19.0 · 11.17.0 |
| Sözleşme araçları | Hardhat 3.22.0, Solidity 0.8.28 (iyileştirme açık, 200), ethers 6.17.0, Mocha 12.0.3, Chai 6.3.0 |
| Arayüz araçları | Vitest 5.1.0, ESLint 10.15.0, Vite 8.3.8, React 19.3.1 |

### Sözleşme dosyalarının kimliği

| Dosya | Git nesne kimliği | SHA-256 (depodaki LF içerik) |
|---|---|---|
| `OylamaPlatformu.sol` | `2d45d4cb3d53998698982ef68efe5fb688a260a4` | `a2fd3b399b3b836a54fc59787ff691a2be11ad157b77ccb66f97e94903ff7db0` |
| `SandikPlatformu.sol` | `74f4664f32a049335a2a4b5a2fb60a3bae47c326` | `6f3e1aacd3b8d213c6f32d45a40e459895548e8983c413bffd10f675335ba29e` |
| `olcum/KlasikListe.sol` | `dcf57d322b79e17e640afbfc4b5e79e9d78a8e47` | `8ed5d22d0a45f51a7fedba5ac9c0c51cb80f7a33f2c5cac788dd568cb23b3715` |

Kendiniz denetlemek için: `git rev-parse 7f96374:blockchain/contracts/OylamaPlatformu.sol`.

**Önceki kanıttaki özetlerle fark:** 21.12.2026 kanıtında OylamaPlatformu için `d301beaf…` yazıyordu. O değer, Windows'un satır sonlarını CRLF'ye çevirdiği çalışma klasörü kopyasının özetiydi (`core.autocrlf=true`); içerik aynıdır. Satır sonundan etkilenmeyen Git nesne kimliği bu yüzden esas alındı.

## Komutlar ve sonuçlar

| Klasör | Komut | Sonuç | Ham çıktı |
|---|---|---|---|
| `blockchain` | `npm run kapsama` (`hardhat test --coverage`) | 167 test geçti, 0 kaldı; çıkış kodu 0; satır ve ifade kapsaması üç sözleşmede de %100 | [01-sozlesme-test-ve-kapsama.txt](01-sozlesme-test-ve-kapsama.txt) |
| `frontend` | `npx vitest run --reporter=verbose` | 6 dosyada 44 test geçti; çıkış kodu 0 | [02-arayuz-testleri.txt](02-arayuz-testleri.txt) |
| `frontend` | `npm run denetle` (`eslint .`) | 0 hata, 6 uyarı; çıkış kodu 0 | [03-arayuz-eslint.txt](03-arayuz-eslint.txt) |
| `blockchain` | `npm run maliyet` | Gas ölçümü tamamlandı; çıkış kodu 0 | [04-maliyet-olcumu.txt](04-maliyet-olcumu.txt), [ürettiği rapor](04-rapor-02-islem-maliyetleri.md) |
| `blockchain` | `npm run olcek` | Ölçek ölçümü tamamlandı; çıkış kodu 0 | [05-olceklenebilirlik.txt](05-olceklenebilirlik.txt), [ürettiği rapor](05-rapor-03-olceklenebilirlik.md) |
| `blockchain` | `KANIT=1 npx hardhat test test/SandikSinirliliklari.test.js` | 12 test geçti; iki sınırlılığın ayrıntılı çıktısı; çıkış kodu 0 | [06-sandik-sinirliliklari.txt](06-sandik-sinirliliklari.txt) |
| geçici kopya | `npx hardhat run scripts/sandik-maliyeti.js` ([betik](../araclar/sandik-maliyeti.js)) | SandikPlatformu gas ölçümü; iki ayrı kopyada aynı sonuç; çıkış kodu 0 | [08-sandik-maliyeti.txt](08-sandik-maliyeti.txt) |
| geçici kopya (`370ea37`) | 0.2.0 sürümünün kendi `maliyet` ve `olcek` betikleri | Merkle kökü kullanan sürümün gas ölçümü; çıkış kodları 0 | [09-eski-surum-0.2.0-olcumu.txt](09-eski-surum-0.2.0-olcumu.txt) |
| – | `python docs/tez/araclar/hesap5.py` | Bölüm 5'teki türetilmiş sayılar | [10-bolum5-hesaplari.txt](10-bolum5-hesaplari.txt) |
| geçici kopya | `npx hardhat run scripts/uctan-uca-secimler.js` ([betik](../araclar/uctan-uca-secimler.js)) | Üç yöntemle baştan sona seçim gas'ı; iki kopyada bire bir aynı; çıkış kodu 0 | [11-uctan-uca-secimler.txt](11-uctan-uca-secimler.txt) |
| geçici kopya | `npx hardhat run scripts/esik-senaryolari.js` ([betik](../araclar/esik-senaryolari.js)) | Giriş sırası, onay eşiği ve düzeltme; 11.895 sıralama; çıkış kodu 0 | [12-esik-senaryolari.txt](12-esik-senaryolari.txt) |
| geçici kopya | Sözleşmenin kopyasına tek kural eklenip aynı 45 test çalıştırıldı | Mevcut testlerin eksik kuralları fark edip etmediği. **Asıl sözleşme değişmedi** | [07-deneme-kural-ekleme.txt](07-deneme-kural-ekleme.txt) |

Ortam ve sürüm kaydı: [00-ortam-ve-surum.txt](00-ortam-ve-surum.txt).

**Gas ölçümleri hakkında:** `npm run maliyet` ve `npm run olcek` yalnızca OylamaPlatformu'nu ölçer. SandikPlatformu ayrı bir tez betiğiyle ölçüldü (08). Ağ kuralları Hardhat 3.22.0'ın varsayılanıdır (Osaka; işlem başına 16.777.216 gas sınırı). Raporlardaki bazı karşılaştırma sayıları (eski Merkle sürümü, blok gas sınırı) betikte sabit yazılıdır, bu çalıştırmada ölçülmemiştir; tezde ölçüm sonucu olarak kullanılmaz. Eski sürümün değerleri 09'da yeniden ölçüldü ve tezde bu ölçüm kullanıldı.

**Kapsam raporu:** [kapsama-raporu/html/index.html](kapsama-raporu/html/index.html) (tarayıcıda açılır; satır satır hangi kodun çalıştığını gösterir) ve [kapsama-raporu/lcov.info](kapsama-raporu/lcov.info) (makinenin okuyacağı biçim).

Yeniden üretmek için:

```
git checkout 7f96374
cd blockchain && npm ci && npm run kapsama
cd ../frontend && npm ci && npx vitest run --reporter=verbose && npm run denetle
```

## Testlerin dağılımı

Sayımlar test kaynak kodu taranarak yapıldı ("reddetme" = işlemin belirli bir hatayla reddedildiğini sınayan test).

| Test dosyası | Test | Reddedilmeyi sınayan |
|---|---:|---:|
| OylamaPlatformu.test.js | 96 | 64 |
| SecmenKaydiGuvenlik.test.js | 15 | 13 |
| SinirlarVeGirdiler.test.js | 11 | 8 |
| SandikPlatformu.test.js | 33 | 20 |
| SandikSinirliliklari.test.js | 12 | 4 |
| **Toplam** | **167** | **109** |

**Dikkat:** `SandikSinirliliklari.test.js:318` testinin adı, sonucun yalnızca 2 × eşik ≤ üye olduğunda sıraya bağlı olduğunu söyler. Test her üyenin **bir kez** giriş yaptığı durumu dener. Düzeltme yapılırsa bu genelleme geçerli değildir (12). Proje kodu değiştirilmediği için testin adı aynı kaldı.

`SandikSinirliliklari.test.js` istenen bir kuralı değil, **mevcut davranışı** belgeler. Geçmesi, davranışın doğru olduğu anlamına gelmez. Değerlendirme: [32-sandik-sinirliliklari-degerlendirmesi.md](../32-sandik-sinirliliklari-degerlendirmesi.md).

İki sözleşmede tanımlı hata türlerinin tümü (OylamaPlatformu 41, SandikPlatformu 31) en az bir testin beklenen hatası olarak geçiyor.

## Bu sonuçlar neyi göstermez?

- **%100 kapsama güvenlik kanıtı değildir.** Yalnızca her satırın en az bir kez çalıştığını gösterir. Bu projede somut örneği var: SandikPlatformu %100 kapsamayla aynı seçeneği iki kez kabul ediyor, çünkü yazılmamış bir kuralın kapsanacak satırı yoktur. Kapsama ile hata bulma gücü arasında düşük–orta düzeyde ilişki bulunmuştur (Inozemtseva ve Holmes, 2014 [K54]). Yüksek ifade kapsamalı sözleşme testlerinin de yüksek mutasyon puanı alamadığı gösterilmiştir (Barboni vd., 2021 [K55]).
- **Dal kapsaması ölçülmedi.** Üretilen `lcov.info` dosyasında dal verisi (`BRDA`, `BRF`) yok.
- **Yapılmayanlar:** statik çözümleme (Slither vb.), mutasyon testi, bulanık test (fuzzing), biçimsel doğrulama, bağımsız güvenlik incelemesi, gerçek ağda ya da yük altında deneme.
- **Arayüzün 44 testi** yalnızca yardımcı mantığı sınar; sayfaların ve cüzdan akışının otomatik uçtan uca testi yoktur.

## Güvenlik iddialarının kanıt durumu

| İddia | Tekrarlanabilir kanıt | Tezde nasıl yazılabilir |
|---|---|---|
| Güncel sürümde kayıtsız "gizli seçmen" oy veremez | Var: `SecmenKaydiGuvenlik.test.js`, iki SALDIRI testi | "Test edilen senaryoda reddedildi" |
| Eski sürümde (Merkle kökü) gizli seçmen oy verebiliyordu | **Yok.** Açık o günkü tehdit modelinde yazılı (T-13), ama eski sürümde başarılı saldırıyı gösteren test bulunmuyor | Test yazılana kadar "tasarım incelemesinde belirlendi" |
| SandikPlatformu'nun tehditlere dayanıklılığı | Kısmi: 33 işlev testi ve iki sınırlılığı belgeleyen 12 test var, tehdit modeli yok | Tehdit modeli çıkarılmadan genel iddia yazılmaz |
