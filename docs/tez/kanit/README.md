# Test ve kapsama kanıtı

Tezde verilecek test sayılarının dayanağı. Ham çıktılar bu klasörde, değiştirilmeden duruyor (yalnızca renk kodları ve kullanıcı klasörünün yolu silindi).

## Çalıştırma koşulları

| Bilgi | Değer |
|---|---|
| Tarih | 21.12.2026 |
| Proje sürümü | 0.4.0 (OylamaPlatformu 0.3.1, SandikPlatformu 0.1.0) |
| Git işlemesi | `e53a30b59ab42d7c28c72fbaa50c190b3c548684`, dal `sandik-yontemi` |
| İşletim sistemi · Node.js | Windows 11 · 24.19.0 |
| Sözleşme araçları | Hardhat 3.22.0, Solidity 0.8.28 (iyileştirme açık, 200), ethers 6.17.0, Mocha 12.0.3, Chai 6.3.0 |
| Arayüz araçları | Vitest 5.1.0, ESLint 10.15.0, Vite 8.3.8, React 19.3.1 |
| OylamaPlatformu.sol SHA-256 | `d301beaf8026739e59165652dfd7d72e1b2f8f0a5142084cafbdcb4e13663629` |
| SandikPlatformu.sol SHA-256 | `6f3e1aacd3b8d213c6f32d45a40e459895548e8983c413bffd10f675335ba29e` |

## Komutlar ve sonuçlar

| Klasör | Komut | Sonuç | Ham çıktı |
|---|---|---|---|
| `blockchain` | `npm run kapsama` (`hardhat test --coverage`) | 155 test geçti, 0 kaldı; satır ve ifade kapsaması %100 | [01-sozlesme-test-ve-kapsama.txt](01-sozlesme-test-ve-kapsama.txt) |
| `frontend` | `npx vitest run --reporter=verbose` | 6 dosyada 44 test geçti | [02-arayuz-testleri.txt](02-arayuz-testleri.txt) |
| `frontend` | `npm run denetle` (`eslint .`) | 0 hata, 6 uyarı | [03-arayuz-eslint.txt](03-arayuz-eslint.txt) |

Yeniden üretmek için: `git checkout e53a30b`, iki klasörde `npm ci`, ardından yukarıdaki komutlar.

## Testlerin dağılımı

| Test dosyası | Test | İşlemin reddedildiğini sınayan |
|---|---:|---:|
| OylamaPlatformu.test.js | 96 | 64 |
| SecmenKaydiGuvenlik.test.js | 15 | 13 |
| SinirlarVeGirdiler.test.js | 11 | 8 |
| SandikPlatformu.test.js | 33 | 20 |
| **Toplam** | **155** | **105** |

İki sözleşmede tanımlı hata türlerinin tümü (41 ve 31) en az bir testin beklenen hatası olarak geçiyor. Bu iki sayım test kaynak kodu taranarak yapıldı.

## Bu sonuçlar neyi göstermez?

- **%100 kapsama güvenlik kanıtı değildir.** Yalnızca her satırın en az bir kez çalıştığını gösterir. Kapsama ile hata bulma gücü arasında düşük–orta ilişki bulunmuştur (Inozemtseva ve Holmes, 2014). Yüksek ifade kapsamalı sözleşme testlerinin de yüksek mutasyon puanı alamadığı gösterilmiştir (Barboni vd., 2021).
- **Dal kapsaması ölçülmedi.** Üretilen `lcov.info` dosyasında dal verisi yok.
- **Yapılmayanlar:** statik çözümleme (Slither vb.), mutasyon testi, bulanık test (fuzzing), biçimsel doğrulama, bağımsız güvenlik incelemesi, gerçek ağda ya da yük altında deneme.
- **Arayüzün 44 testi** yalnızca yardımcı mantığı sınar; sayfaların ve cüzdan akışının otomatik uçtan uca testi yoktur.

## Güvenlik iddialarının kanıt durumu

| İddia | Tekrarlanabilir kanıt | Tezde nasıl yazılabilir |
|---|---|---|
| Güncel sürümde kayıtsız "gizli seçmen" oy veremez | Var: `SecmenKaydiGuvenlik.test.js`, iki SALDIRI testi | "Test edilen senaryoda reddedildi" |
| Eski sürümde (Merkle kökü) gizli seçmen oy verebiliyordu | **Yok.** Açık o günkü tehdit modelinde yazılı (T-13), ama eski sürümde başarılı saldırıyı gösteren test bulunmuyor | Test yazılana kadar "tasarım incelemesinde belirlendi" |
| SandikPlatformu'nun tehditlere dayanıklılığı | Kısmi: 33 işlev testi var, tehdit modeli yok | Tehdit modeli çıkarılmadan genel iddia yazılmaz |
