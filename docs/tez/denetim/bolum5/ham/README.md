# Ham çıktılar ve betikler

Hepsi 22.12.2026'da, projenin geçici kopyalarında ve Hardhat'in süreç içi yerel ağında üretildi. Proje dosyaları değişmedi. Bilgisayardaki klasör yolları `<calisma-kopyasi>` ve `<yol>` ile değiştirildi.

| Dosya | Üreten |
|---|---|
| 01 | `npx hardhat test --coverage` |
| 02, 02b | `npx vitest run --reporter=json`, `npx eslint . -f json` |
| 03, 04, 05 | projedeki `maliyet-olcumu.js`, `olceklenebilirlik.js`; `docs/tez/araclar/sandik-maliyeti.js` |
| 06 | `370ea37` sürümündeki `maliyet-olcumu.js` |
| 07, 12 | `uctan-uca.js`, `gas-tablo.py` |
| 08 | `merkle.js` (iki sürümde) |
| 09, 10, 11 | `duzeltme-sirasi.js`, `oybirligi.js`, `kilitlenme.js` |
| 13, 14 | `sayilar.py`, `say.cjs` |

Betikler `blockchain/scripts/` klasörüne kopyalanıp `npx hardhat run scripts/<ad>.js` ile çalıştırılır.

`sayilar.py`, `tablolar.py` ve `gas-tablo.py` denetim klasöründeki özgün adlarla çalışır (`uu.json` = 07, `merkle.json` = 08, `sayi-tablosu.json` = 13, `testler.json` = 14).
