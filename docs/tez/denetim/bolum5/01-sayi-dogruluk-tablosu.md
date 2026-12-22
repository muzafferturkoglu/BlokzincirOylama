# Bölüm 5 – Sayıların doğruluk tablosu

> Denetim tarihi: 22.12.2026 · Metin: `50-bolum5-bulgular.md`, `1e51e20` · Üreten betik: [ham/tablolar.py](ham/tablolar.py), [ham/sayilar.py](ham/sayilar.py)

**113 değer** denetlendi: **103 doğru, 3 koşulu eksik, 7 hatalı.**

- “Yeniden bulunan” sütunu bu denetimde sıfırdan çalıştırılan testlerden ve ölçümlerden gelir. Tezin `kanit/` klasörü ve `hesap5.py` kullanılmadı.
- Parantezdeki fark, işlem verisindeki sıfır baytların sayısı (zaman damgası, adres) değiştiği için oluşur. 12–360 gas düzeyindedir.
- Test kısaltmaları: OP = OylamaPlatformu, SKG = SecmenKaydiGuvenlik, SVG = SinirlarVeGirdiler, SP = SandikPlatformu, SS = SandikSinirliliklari (`blockchain/test/…test.js:satır`).

| Yer | Değer | Tezde | Yeniden bulunan | Birim | Sonuç | Ham kaynak ya da hesap | Not |
|---|---|---:|---:|---|---|---|---|
| 5.1.1 | Geçen sözleşme testi | 167 | 167 | test | DOĞRU | hardhat test --coverage |  |
| 5.1.1 | En az bir reddi sınayan test | 109 | 109 | test | DOĞRU | sözdizim ağacı sayımı |  |
| 5.1.1 | Hata türü (41 + 31) | 72 | 72 | tür | DOĞRU | iki .sol dosyası |  |
| 5.1.1 | Satır kapsaması, iki sözleşme | %100 | %100 |  | DOĞRU | lcov.info: 526/526 satır |  |
| 5.1.1 | Kural sayısı ve denemesi | sekiz | 8 | kural | DOĞRU | Bölüm 3 §3.4.2 ve 167 test | Başlamış sandıklı seçime pusula ekleme hazır testlerde yok; bugün ayrıca denendi, reddedildi (D9) |
| Tablo 5.1 | OylamaPlatformu: test | 96 | 96 | test | DOĞRU | OylamaPlatformu.test.js |  |
| Tablo 5.1 | OylamaPlatformu: reddi sınayan | 64 | 64 | test | DOĞRU | OylamaPlatformu.test.js |  |
| Tablo 5.1 | SecmenKaydiGuvenlik: test | 15 | 15 | test | DOĞRU | SecmenKaydiGuvenlik.test.js |  |
| Tablo 5.1 | SecmenKaydiGuvenlik: reddi sınayan | 13 | 13 | test | DOĞRU | SecmenKaydiGuvenlik.test.js |  |
| Tablo 5.1 | SinirlarVeGirdiler: test | 11 | 11 | test | DOĞRU | SinirlarVeGirdiler.test.js |  |
| Tablo 5.1 | SinirlarVeGirdiler: reddi sınayan | 8 | 8 | test | DOĞRU | SinirlarVeGirdiler.test.js |  |
| Tablo 5.1 | SandikPlatformu: test | 33 | 33 | test | DOĞRU | SandikPlatformu.test.js |  |
| Tablo 5.1 | SandikPlatformu: reddi sınayan | 20 | 20 | test | DOĞRU | SandikPlatformu.test.js |  |
| Tablo 5.1 | SandikSinirliliklari: test | 12 | 12 | test | DOĞRU | SandikSinirliliklari.test.js |  |
| Tablo 5.1 | SandikSinirliliklari: reddi sınayan | 4 | 4 | test | DOĞRU | SandikSinirliliklari.test.js |  |
| Tablo 5.1 | Toplam satırı | 167 / 109 | 167 / 109 | test | DOĞRU | sözdizim ağacı sayımı |  |
| 5.1.2 | Arayüz testi | 44 | 44 | test | DOĞRU | vitest --reporter=json |  |
| 5.1.2 | ESLint uyarısı | altı | altı |  | DOĞRU | eslint -f json |  |
| 5.1.2 | Test dosyası | Altı | 6 | dosya | DOĞRU | vitest.json |  |
| 5.1.2 | Sayfalarda kullanılmayan işlevi sınayan test | beşi | 5 | test | DOĞRU | sandik.test.js:115, 129, 134, 140, 147 | İşlev: tutanaklariYenidenSay (sandik.js:262) |
| 5.1.3 | Kopya seçenekli tutanak | 9, 10, 8; toplam 17 | aynı | oy | DOĞRU | SS:89 |  |
| 5.1.3 | Eşik üçte kesinleşen | 0 | 0 | sıralama | DOĞRU | SS:297 |  |
| 5.1.3 | Sıraya bağlı ikili | 15’te 6 | 15’te 6 | ikili | KOŞUL EKSİK | SS:318 | Yalnız her üye bir kez giriş yaparsa. Düzeltme olunca 3/2 ve 4/3 kurulda da sıra belirliyor (Y3) |
| 5.1.3, Tablo 5.3 | 24 sıralama: A / B | 6 desen × 4 | 12 / 12 | sıralama | DOĞRU | SS:215 |  |
| 5.2 | Testle sınanan engelleme | 30 | 29 | tehdit | **HATALI** | 48 satırın testleri tek tek okundu | T-06’nın testi oyu değiştirmeyi denemiyor. 29’un 26’sı doğrudan, 3’ü kısmen |
| 5.2 | Tasarıma dayanan engelleme | dört | beş | tehdit | **HATALI** | aynı inceleme | T-06 eklenmeli |
| 5.2 | Zarf şifresi | 32 bayt | 32 | bayt | DOĞRU | frontend/src/veri/zarf.js:26 |  |
| Tablo 5.4 | Yönetici: engellenir/tespit/kapsam dışı | 7/1/0 | 7/1/0 | tehdit | DOĞRU | 04-tehdit-modeli.md satır sayımı |  |
| Tablo 5.4 | Bölge görevlisi: engellenir/tespit/kapsam dışı | 7/1/1 | 7/1/1 | tehdit | DOĞRU | 04-tehdit-modeli.md satır sayımı |  |
| Tablo 5.4 | Seçmen: engellenir/tespit/kapsam dışı | 6/0/0 | 6/0/0 | tehdit | DOĞRU | 04-tehdit-modeli.md satır sayımı |  |
| Tablo 5.4 | Rolü olmayan kişi: engellenir/tespit/kapsam dışı | 5/1/0 | 5/1/0 | tehdit | DOĞRU | 04-tehdit-modeli.md satır sayımı |  |
| Tablo 5.4 | Ağ ve sözleşme kodu: engellenir/tespit/kapsam dışı | 3/1/0 | 3/1/0 | tehdit | DOĞRU | 04-tehdit-modeli.md satır sayımı |  |
| Tablo 5.4 | Kapalı zarf: engellenir/tespit/kapsam dışı | 6/2/1 | 6/2/1 | tehdit | DOĞRU | 04-tehdit-modeli.md satır sayımı |  |
| Tablo 5.4 | Genel: engellenir/tespit/kapsam dışı | 0/0/6 | 0/0/6 | tehdit | DOĞRU | 04-tehdit-modeli.md satır sayımı |  |
| Tablo 5.4 | Toplam | 34/6/8 = 48 | 34/6/8 = 48 | tehdit | DOĞRU | aynı sayım | Sınıflar listenin kendi değerlendirmesidir |
| Tablo 5.5 | Sözleşmenin yüklenmesi | 2.816.543 | 2.816.543 | gas | DOĞRU | maliyet-olcumu.js |  |
| Tablo 5.5 | Açık oylu seçim oluşturma | 116.014 | 116.002 | gas | DOĞRU (fark -12) | maliyet-olcumu.js |  |
| Tablo 5.5 | Kapalı zarflı seçim oluşturma | 145.062 | 145.050 | gas | DOĞRU (fark -12) | maliyet-olcumu.js |  |
| Tablo 5.5 | Bölge ekleme | 141.203 | 141.203 | gas | DOĞRU | maliyet-olcumu.js |  |
| Tablo 5.5 | Pusula ekleme, 5 seçenek | 274.858 | 274.858 | gas | DOĞRU | maliyet-olcumu.js |  |
| Tablo 5.5 | Pusula ekleme, 50 seçenek | 1.647.419 | 1.647.419 | gas | DOĞRU | maliyet-olcumu.js |  |
| Tablo 5.5 | 500 adresin kaydedilmesi | 11.918.953 | 11.918.953 | gas | DOĞRU | maliyet-olcumu.js |  |
| Tablo 5.5 | Oy verme, ilk oy | 158.732 | 158.732 | gas | DOĞRU | maliyet-olcumu.js |  |
| Tablo 5.5 | Oy verme, sonraki oy | 90.332 | 90.332 | gas | DOĞRU | maliyet-olcumu.js |  |
| Tablo 5.5 | Zarf atma, sonraki | 122.404 | 122.404 | gas | DOĞRU | maliyet-olcumu.js |  |
| Tablo 5.5 | Zarf açma, sonraki | 84.743 | 84.743 | gas | DOĞRU | maliyet-olcumu.js |  |
| 5.3.1 | İlk oy ile sonraki oy farkı | 68.400 | 68.400 | gas | DOĞRU | 158.732 − 90.332 |  |
| 5.3.1 | Zarf atma + açma | 207.147 | 207.147 | gas | DOĞRU | 122.404 + 84.743 |  |
| 5.3.1 | Kapalı zarf / açık oy | 2,29 | 2,29 | kat | DOĞRU | 207.147 / 90.332 |  |
| Tablo 5.6 | Sözleşmenin yüklenmesi | 2.437.183 | 2.437.183 | gas | DOĞRU | sandik-maliyeti.js |  |
| Tablo 5.6 | Seçim oluşturma | 117.194 | 117.182 | gas | DOĞRU (fark -12) | sandik-maliyeti.js |  |
| Tablo 5.6 | Sandık ekleme, 3 üye (sonraki sandık) | 292.380 | 292.380 | gas | DOĞRU | sandik-maliyeti.js |  |
| Tablo 5.6 | Sandık ekleme, 5 üye (sonraki sandık) | 385.084 | 385.084 | gas | DOĞRU | sandik-maliyeti.js |  |
| Tablo 5.6 | Pusula ekleme, 5 seçenek | 263.223 | 263.223 | gas | DOĞRU | sandik-maliyeti.js |  |
| Tablo 5.6 | Tutanak, ilk üye | 266.513 | 266.513 | gas | DOĞRU | sandik-maliyeti.js |  |
| Tablo 5.6 | Tutanak, ikinci üye | 224.845 | 224.845 | gas | DOĞRU | sandik-maliyeti.js |  |
| Tablo 5.6 | Tutanak toplamı, 2 seçenek | 395.845 | 395.845 | gas | DOĞRU | sandik-maliyeti.js |  |
| Tablo 5.6 | Tutanak toplamı, 5 seçenek | 491.358 | 491.358 | gas | DOĞRU | sandik-maliyeti.js |  |
| Tablo 5.6 | Tutanak toplamı, 50 seçenek | 1.924.071 | 1.924.071 | gas | DOĞRU | sandik-maliyeti.js |  |
| 5.3.2 | Kurul 5, eşik 3 toplamı | 616.345 | 616.345 | gas | DOĞRU | üç girişin toplamı |  |
| 5.3.2 | Oranı | 1,25 | 1,25 | kat | DOĞRU | 616.345 / 491.358 |  |
| 5.3.2 | Uyuşmazlıklı tutanak | 751.275 | 751.275 | gas | DOĞRU | üç girişin toplamı |  |
| Tablo 5.7 | 0.2.0: 500 adres | 481.370 | 481.370 | gas | DOĞRU | 370ea37 maliyet-olcumu.js |  |
| Tablo 5.7 | 500 adres oranı | 24,8 | 24,8 | kat | DOĞRU | 11.918.953 / 481.370 |  |
| Tablo 5.7 | 0.2.0: 1.000 adreslik liste | 1.063.065 | 1.062.705 | gas | DOĞRU (fark -360) | bağımsız betik merkle.js (farklı adresler) |  |
| Tablo 5.7 | 0.3.1: 1.000 adreslik liste | 23.906.116 | 23.905.864 | gas | DOĞRU (fark -252) | bağımsız betik merkle.js (farklı adresler) |  |
| Tablo 5.7 | Liste oranı | 22,5 | 22,5 | kat | DOĞRU | bağımsız ölçüm |  |
| Tablo 5.7 | 0.2.0: sonraki oy | 98.810 | 98.810 | gas | DOĞRU | 370ea37 maliyet-olcumu.js |  |
| Tablo 5.7 | Oy azalması | 8,6 | 8,6 | % | KOŞUL EKSİK | (98.810 − 90.332) / 98.810 | Yalnız 1.000 adreslik listede. 100 adreste %5,7; 10 adreste %4,2 |
| 5.3.3 | Oy başına fark | 8.478 | 8.478 | gas | KOŞUL EKSİK | 98.810 − 90.332 | “Her oy” yazılmış; 1.000 adreslik listeye özgü |
| 5.3.3 | 1.000 seçmende toplamın yeni sürümde düştüğü pusula sayısı | üç | üç |  | DOĞRU | uçtan uca ölçüm: yeni/eski 1,144 · 1,030 · 0,991 |  |
| Tablo 5.8 | 10 seçmen, Tek işlem: toplam | 396.651 | 396.651 | gas | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 10 seçmen, Tek işlem: seçmen başına | 39.665 | 39.665 | gas | DOĞRU | 396.651 / 10 |  |
| Tablo 5.8 | 10 seçmen, Tek işlem: işlem | 2 | 2 | işlem | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 100 seçmen, Tek işlem: toplam | 2.529.459 | 2.529.459 | gas | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 100 seçmen, Tek işlem: seçmen başına | 25.295 | 25.295 | gas | DOĞRU | 2.529.459 / 100 |  |
| Tablo 5.8 | 100 seçmen, Tek işlem: işlem | 2 | 2 | işlem | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 500 seçmen, Tek işlem: toplam | 12.011.758 | 12.011.758 | gas | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 500 seçmen, Tek işlem: seçmen başına | 24.024 | 24.024 | gas | DOĞRU | 12.011.758 / 500 |  |
| Tablo 5.8 | 500 seçmen, Tek işlem: işlem | 2 | 2 | işlem | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 500 seçmen, 250'lik parçalar: toplam | 12.051.550 | 12.051.550 | gas | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 500 seçmen, 250'lik parçalar: seçmen başına | 24.103 | 24.103 | gas | DOĞRU | 12.051.550 / 500 |  |
| Tablo 5.8 | 500 seçmen, 250'lik parçalar: işlem | 3 | 3 | işlem | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 1.000 seçmen, 500'lik parçalar: toplam | 23.906.116 | 23.906.116 | gas | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 1.000 seçmen, 500'lik parçalar: seçmen başına | 23.906 | 23.906 | gas | DOĞRU | 23.906.116 / 1.000 |  |
| Tablo 5.8 | 1.000 seçmen, 500'lik parçalar: işlem | 3 | 3 | işlem | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 1.000 seçmen, 250'lik parçalar: toplam | 23.986.120 | 23.986.120 | gas | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 1.000 seçmen, 250'lik parçalar: seçmen başına | 23.986 | 23.986 | gas | DOĞRU | 23.986.120 / 1.000 |  |
| Tablo 5.8 | 1.000 seçmen, 250'lik parçalar: işlem | 5 | 5 | işlem | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.8 | 1.000 seçmen, tek işlem | Reddedildi | Reddedildi |  | DOĞRU | olceklenebilirlik.js |  |
| 5.4 | Adres başına ek maliyet (Eşitlik 3) | 23.708 | 23.708 | gas | DOĞRU | (G500 − G250) / 250 |  |
| 5.4 | Sabit maliyet | 40.104 | 40.104 | gas | DOĞRU | G500 − 500m |  |
| 5.4 | Sığan adres (Eşitlik 4) | 705 | 705 | adres | DOĞRU | (16.777.216 − 40.104) / 23.708 |  |
| 5.4 | 500 adreslik parçanın sınıra oranı | 71 | 71 | % | DOĞRU | 11.918.953 / 16.777.216 |  |
| 5.4 | Oy maliyeti (10/100/500/1.000 listede) | 90.332 | 90.332 | gas | DOĞRU | olceklenebilirlik.js Soru 3 |  |
| 5.4 | Reddedilen parça | 805 | reddedildi | adres | DOĞRU | olcek.txt:27 |  |
| 5.4, Şekil 5.1 | 700 adreslik parça | 16.637.515 | 16.637.515 | gas | DOĞRU | olceklenebilirlik.js |  |
| Tablo 5.9 | 100: açık oy | 115.627 | 115.627 | gas | DOĞRU (yaklaşık) | liste + N × 90.332 | uçtan uca ölçüm 117.687 |
| Tablo 5.9 | 100: kapalı zarf | 232.442 | 232.442 | gas | DOĞRU (yaklaşık) | liste + N × 207.147 | uçtan uca ölçüm 234.840 |
| Tablo 5.9 | 100: sandık | 7.837 | 9.149 | gas | **HATALI** | (292.380 + 491.358) / N | Toplama işlemi doğru, ama metindeki tek sandık senaryosu yerine **sonraki** sandığın değerleri kullanılmış |
| Tablo 5.9 | 500: açık oy | 114.356 | 114.356 | gas | DOĞRU (yaklaşık) | liste + N × 90.332 | uçtan uca ölçüm 114.775 |
| Tablo 5.9 | 500: kapalı zarf | 231.171 | 231.171 | gas | DOĞRU (yaklaşık) | liste + N × 207.147 | uçtan uca ölçüm 231.655 |
| Tablo 5.9 | 500: sandık | 1.567 | 1.830 | gas | **HATALI** | (292.380 + 491.358) / N | Toplama işlemi doğru, ama metindeki tek sandık senaryosu yerine **sonraki** sandığın değerleri kullanılmış |
| Tablo 5.9 | 1.000: açık oy | 114.238 | 114.238 | gas | DOĞRU (yaklaşık) | liste + N × 90.332 | uçtan uca ölçüm 114.453 |
| Tablo 5.9 | 1.000: kapalı zarf | 231.053 | 231.053 | gas | DOĞRU (yaklaşık) | liste + N × 207.147 | uçtan uca ölçüm 231.298 |
| Tablo 5.9 | 1.000: sandık | 784 | 915 | gas | **HATALI** | (292.380 + 491.358) / N | Toplama işlemi doğru, ama metindeki tek sandık senaryosu yerine **sonraki** sandığın değerleri kullanılmış |
| 5.5 | Sandık toplamı | 783.738 | 914.914 | gas | **HATALI** | 292.380 + 491.358 | Aynı neden. Geçersiz oy sıfırdan farklıysa 954.738 |
| 5.5 | Tutanak / açık oy | 5,4 | 6,5 | kat | **HATALI** | 491.358 / 90.332 | Tek sandıkta 588.334 / 90.332 |
| 5.6.2 | McCorry vd., katılımcı | 40 | 40 | kişi | DOĞRU | Tablo 1, PDF s. 14 |  |
| 5.6.2 | McCorry vd., seçmen toplamı | 3.323.642 | 3.323.642 | gas | DOĞRU | 763.118 + 70.112 + 2.490.412 | Kayıt + taahhüt + oy |
| 5.6.2 | Onur ve Yurdakul, bir oy | 420.000 | 417.996 | gas | DOĞRU (yaklaşık) | Tablo 4: 312.856 + 105.140 | 10 aday, taahhüt + açma |
| 5.6.3 | 1.000.000 adres, milyar gas | 24 | 24 | milyar gas | HESAP DOĞRU | 10^6 × 23.708 + 2.000 × 40.104 = 23,79 milyar | Uzatma (extrapolation); ölçüm değil. Sonuca bağlanan neden desteklenmiyor (O1) |
| 5.6.3 | 1.000.000 seçmende işlem | 2.000 | 2.000 | işlem | DOĞRU | 1.000.000 / 500 |  |
