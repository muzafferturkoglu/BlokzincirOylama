# Bölüm 5 – Sayıların doğruluk tablosu (düzeltilmiş metin)

> 22.12.2026 · Metin: [50-bolum5-bulgular.md](50-bolum5-bulgular.md) · Üreten betik: [araclar/sayi5.py](araclar/sayi5.py)
> Düzeltmeden önceki tablo: [denetim/bolum5/01-sayi-dogruluk-tablosu.md](denetim/bolum5/01-sayi-dogruluk-tablosu.md)

**177 değer ham kanıttan yeniden hesaplandı: 177 doğru, 0 hatalı.** Metinde bu tabloda karşılığı olmayan sayı: yok.

- **Kanıttan:** `kanit/` klasöründeki ham çıktıdan hesaplanan değer.
- **Yineleme:** Denetimde ayrıca çalıştırılan test ya da ölçüm (`denetim/bolum5/ham/`). 82 değer böyle iki kez üretildi. Küçük farklar işlem verisindeki sıfır baytların sayısından gelir (saat, adres).
- Tablo 5.10 ve 5.11'deki bütün değerler iki ayrı kopyada bire bir aynı çıktı.
- Betik, yazıyla yazılan ve tek basamaklı sayıları aramaz ("altı uyarı", "üç tehdit" gibi). Bunlar kaynaklarıyla okunarak karşılaştırıldı.

| Yer | Değer | Tezde | Kanıttan | Yineleme | Sonuç | Kaynak ya da hesap | Not |
|---|---|---:|---:|---:|---|---|---|
| 5.1.1 | Geçen sözleşme testi | 167 | 167 | 167 | Doğru | kanit/01 |  |
| 5.1.1 | Reddi sınayan test | 109 | 109 | – | Doğru | ham/14 (sözdizim ağacı) |  |
| 5.1.1 | Hata türü | 72 | 72 | – | Doğru | iki .sol dosyası (41 + 31) |  |
| 5.1.1 | Satır kapsaması | %100 | %100 | – | Doğru | lcov.info, 526/526 satır |  |
| Tablo 5.1 | OylamaPlatformu, test | 96 | 96 | – | Doğru | ham/14 |  |
| Tablo 5.1 | OylamaPlatformu, reddi sınayan | 64 | 64 | – | Doğru | ham/14 |  |
| Tablo 5.1 | SecmenKaydiGuvenlik, test | 15 | 15 | – | Doğru | ham/14 |  |
| Tablo 5.1 | SecmenKaydiGuvenlik, reddi sınayan | 13 | 13 | – | Doğru | ham/14 |  |
| Tablo 5.1 | SinirlarVeGirdiler, test | 11 | 11 | – | Doğru | ham/14 |  |
| Tablo 5.1 | SinirlarVeGirdiler, reddi sınayan | 8 | 8 | – | Doğru | ham/14 |  |
| Tablo 5.1 | SandikPlatformu, test | 33 | 33 | – | Doğru | ham/14 |  |
| Tablo 5.1 | SandikPlatformu, reddi sınayan | 20 | 20 | – | Doğru | ham/14 |  |
| Tablo 5.1 | SandikSinirliliklari, test | 12 | 12 | – | Doğru | ham/14 |  |
| Tablo 5.1 | SandikSinirliliklari, reddi sınayan | 4 | 4 | – | Doğru | ham/14 |  |
| 5.1.2 | Arayüz testi | 44 | 44 | 44 | Doğru | kanit/02 |  |
| 5.1.3 | Kopya seçenek, oy sayısı | 9 | 9 | – | Doğru | kanit/06 |  |
| 5.1.3 | Kopya seçenek, oy sayısı | 10 | 10 | – | Doğru | kanit/06 |  |
| 5.1.3 | Kopya seçenek, oy sayısı | 8 | 8 | – | Doğru | kanit/06 |  |
| 5.1.3 | Kopya seçenek, oy sayısı | 17 | 17 | – | Doğru | kanit/06 |  |
| 5.1.3 | Dört girişin sıralaması | 24 | 24 | – | Doğru | kanit/06 |  |
| 5.1.3 | Denenen ikili, S0 ve S1 | 15 | 15 | – | Doğru | kanit/12 |  |
| 5.1.3 | Denenen ikili, S2 | 14 | 14 | – | Doğru | kanit/12 |  |
| Tablo 5.3 | Desen başına sıralama | 4 | 4 | – | Doğru | kanit/06 | 6 desen |
| Tablo 5.4 | Her üye bir giriş: sıralama | 258 | 258 | – | Doğru | kanit/12 |  |
| Tablo 5.4 | Her üye bir giriş: yarıyı aşmayan | 6 ikilinin 6 | 6 ikilinin 6 | – | Doğru | kanit/12 |  |
| Tablo 5.4 | Her üye bir giriş: yarıyı aşan | 9 ikilinin hiçbiri | 9 ikilinin hiçbiri | – | Doğru | kanit/12 |  |
| Tablo 5.4 | Bir düzeltme: sıralama | 1.605 | 1.605 | – | Doğru | kanit/12 |  |
| Tablo 5.4 | Bir düzeltme: yarıyı aşmayan | 6 ikilinin 6 | 6 ikilinin 6 | – | Doğru | kanit/12 |  |
| Tablo 5.4 | Bir düzeltme: yarıyı aşan | 9 ikilinin 2 | 9 ikilinin 2 | – | Doğru | kanit/12 |  |
| Tablo 5.4 | İki düzeltme: sıralama | 10.032 | 10.032 | – | Doğru | kanit/12 |  |
| Tablo 5.4 | İki düzeltme: yarıyı aşmayan | 6 ikilinin 6 | 6 ikilinin 6 | – | Doğru | kanit/12 |  |
| Tablo 5.4 | İki düzeltme: yarıyı aşan | 8 ikilinin 4 | 8 ikilinin 4 | – | Doğru | kanit/12 |  |
| 5.2 | Listedeki tehdit | 48 | 48 | – | Doğru | denetim/bolum5/03 |  |
| 5.2 | Engellenen | 34 | 34 | – | Doğru | denetim/bolum5/03 |  |
| 5.2 | Testle sınanan | 29 | 29 | – | Doğru | denetim/bolum5/03 |  |
| 5.2 | Doğrudan sınanan | 26 | 26 | – | Doğru | denetim/bolum5/03 |  |
| 5.2 | Şifre uzunluğu (bayt) | 32 | 32 | – | Doğru | frontend/src/veri/zarf.js |  |
| Tablo 5.5 | Yönetici | 6 / 0 / 1 / 1 / 0 / 8 | 6 / 0 / 1 / 1 / 0 / 8 | – | Doğru | denetim/bolum5/03 (48 satır) | doğrudan / kısmen / kod / tespit / dışı / toplam |
| Tablo 5.5 | Bölge görevlisi | 7 / 0 / 0 / 1 / 1 / 9 | 7 / 0 / 0 / 1 / 1 / 9 | – | Doğru | denetim/bolum5/03 (48 satır) | doğrudan / kısmen / kod / tespit / dışı / toplam |
| Tablo 5.5 | Seçmen | 5 / 1 / 0 / 0 / 0 / 6 | 5 / 1 / 0 / 0 / 0 / 6 | – | Doğru | denetim/bolum5/03 (48 satır) | doğrudan / kısmen / kod / tespit / dışı / toplam |
| Tablo 5.5 | Rolü olmayan kişi | 3 / 2 / 0 / 1 / 0 / 6 | 3 / 2 / 0 / 1 / 0 / 6 | – | Doğru | denetim/bolum5/03 (48 satır) | doğrudan / kısmen / kod / tespit / dışı / toplam |
| Tablo 5.5 | Ağ ve sözleşme kodu | 0 / 0 / 3 / 1 / 0 / 4 | 0 / 0 / 3 / 1 / 0 / 4 | – | Doğru | denetim/bolum5/03 (48 satır) | doğrudan / kısmen / kod / tespit / dışı / toplam |
| Tablo 5.5 | Kapalı zarfa özgü tehditler | 5 / 0 / 1 / 2 / 1 / 9 | 5 / 0 / 1 / 2 / 1 / 9 | – | Doğru | denetim/bolum5/03 (48 satır) | doğrudan / kısmen / kod / tespit / dışı / toplam |
| Tablo 5.5 | Genel tehditler | 0 / 0 / 0 / 0 / 6 / 6 | 0 / 0 / 0 / 0 / 6 / 6 | – | Doğru | denetim/bolum5/03 (48 satır) | doğrudan / kısmen / kod / tespit / dışı / toplam |
| Tablo 5.5 | Toplam | 26 / 3 / 5 / 6 / 8 / 48 | 26 / 3 / 5 / 6 / 8 / 48 | – | Doğru | denetim/bolum5/03 (48 satır) | doğrudan / kısmen / kod / tespit / dışı / toplam |
| 5.3.1 | İlk oy − sonraki oy | 68.400 | 68.400 | – | Doğru | 158.732 − 90.332 |  |
| 5.3.1 | Zarf atma + açma | 207.147 | 207.147 | – | Doğru | 122.404 + 84.743 |  |
| 5.3.1 | Kapalı zarf / açık oy | 2,29 | 2,29 | – | Doğru | 207.147 / 90.332 |  |
| Tablo 5.6 | Sözleşmenin yüklenmesi | 2.816.543 | 2.816.543 | 2.816.543 | Doğru | kanit/04 |  |
| Tablo 5.6 | Açık oylu seçim | 116.014 | 116.014 | 116.002 | Doğru (yinelemede fark -12) | kanit/04 |  |
| Tablo 5.6 | Kapalı zarflı seçim | 145.062 | 145.062 | 145.050 | Doğru (yinelemede fark -12) | kanit/04 |  |
| Tablo 5.6 | İlk bölge | 141.203 | 141.203 | 141.203 | Doğru | kanit/04 |  |
| Tablo 5.6 | Pusula, 5 seçenek | 274.858 | 274.858 | 274.858 | Doğru | kanit/04 |  |
| Tablo 5.6 | Pusula, 50 seçenek | 1.647.419 | 1.647.419 | 1.647.419 | Doğru | kanit/04 |  |
| Tablo 5.6 | 500 adres | 11.918.953 | 11.918.953 | 11.918.953 | Doğru | kanit/04 |  |
| Tablo 5.6 | İlk oy | 158.732 | 158.732 | 158.732 | Doğru | kanit/04 |  |
| Tablo 5.6 | Sonraki oy | 90.332 | 90.332 | 90.332 | Doğru | kanit/04 |  |
| Tablo 5.6 | Zarf atma | 122.404 | 122.404 | 122.404 | Doğru | kanit/04 |  |
| Tablo 5.6 | Zarf açma | 84.743 | 84.743 | 84.743 | Doğru | kanit/04 |  |
| 5.3.2 | Kurul 5, eşik 3 | 616.345 | 616.345 | 616.345 | Doğru | kanit/08, üç giriş |  |
| 5.3.2 | Oranı | 1,25 | 1,25 | – | Doğru | 616.345 / 491.358 |  |
| 5.3.2 | Uyuşmazlıklı tutanak | 751.275 | 751.275 | 751.275 | Doğru | kanit/08, üç giriş |  |
| Tablo 5.7 | Sözleşmenin yüklenmesi | 2.437.183 | 2.437.183 | 2.437.183 | Doğru | kanit/08 |  |
| Tablo 5.7 | Seçim oluşturma | 117.194 | 117.194 | 117.182 | Doğru (yinelemede fark -12) | kanit/08 |  |
| Tablo 5.7 | Sandık, 3 üye, ilk | 326.580 | 326.580 | 326.580 | Doğru | kanit/08 |  |
| Tablo 5.7 | Sandık, 3 üye, sonraki | 292.380 | 292.380 | 292.380 | Doğru | kanit/08 |  |
| Tablo 5.7 | Sandık, 5 üye, sonraki | 385.084 | 385.084 | 385.084 | Doğru | kanit/08 |  |
| Tablo 5.7 | Pusula, 5 seçenek | 263.223 | 263.223 | 263.223 | Doğru | kanit/08 |  |
| Tablo 5.7 | Tutanak, ilk üye | 266.513 | 266.513 | 266.513 | Doğru | kanit/08 |  |
| Tablo 5.7 | Kesinleştiren giriş, ilk sandık | 361.645 | 361.645 | 361.645 | Doğru | kanit/08 |  |
| Tablo 5.7 | Kesinleştiren giriş, sonraki | 224.845 | 224.845 | 224.845 | Doğru | kanit/08 |  |
| Tablo 5.7 | Toplam, 5 seçenek, ilk sandık | 628.158 | 628.158 | 628.158 | Doğru | kanit/08 |  |
| Tablo 5.7 | Toplam, 2 seçenek, sonraki | 395.845 | 395.845 | 395.845 | Doğru | kanit/08 |  |
| Tablo 5.7 | Toplam, 5 seçenek, sonraki | 491.358 | 491.358 | 491.358 | Doğru | kanit/08 |  |
| Tablo 5.7 | Toplam, 50 seçenek, sonraki | 1.924.071 | 1.924.071 | 1.924.071 | Doğru | kanit/08 |  |
| 5.3.3 | Oy başına fark, 1.000 adres | 8.478 | 8.478 | 8.488 | Doğru (yinelemede fark 10) | 98.810 − 90.332 |  |
| 5.3.3 | Oy azalması, 100 adres | %5,7 | %5,7 | – | Doğru | ham/08 |  |
| 5.3.3 | Oy azalması, 10 adres | %4,2 | %4,2 | – | Doğru | ham/08 |  |
| 5.3.3 | Üç pusula, 1.000 seçmen: azalma | %0,9 | %0,9 | – | Doğru | ham/08 |  |
| Tablo 5.8 | 0.2.0, 500 adres | 481.370 | 481.370 | – | Doğru | kanit/09 |  |
| Tablo 5.8 | 500 adreste oran | 24,8 | 24,8 | – | Doğru | 11.918.953 / 481.370 |  |
| Tablo 5.8 | 0.2.0, 1.000 adres | 1.063.065 | 1.063.065 | 1.062.705 | Doğru (yinelemede fark -360) | kanit/09 | Yinelemede başka adresler kullanıldı |
| Tablo 5.8 | 0.3.1, 1.000 adres | 23.906.116 | 23.906.116 | 23.905.864 | Doğru (yinelemede fark -252) | kanit/05 | Yinelemede başka adresler kullanıldı |
| Tablo 5.8 | 1.000 adreste oran | 22,5 | 22,5 | 22,5 | Doğru | 23.906.116 / 1.063.065 |  |
| Tablo 5.8 | 0.2.0, sonraki oy | 98.810 | 98.810 | 98.832 | Doğru (yinelemede fark 22) | kanit/09 |  |
| Tablo 5.8 | Oy azalması, 1.000 adres | %8,6 | %8,6 | %8,6 | Doğru | (98.810 − 90.332) / 98.810 |  |
| 5.4 | Adres başına ek gas | 23.708 | 23.708 | 23.708 | Doğru | Eşitlik 3 |  |
| 5.4 | Sabit bölüm | 40.104 | 40.104 | 40.104 | Doğru | G500 − 500m |  |
| 5.4 | Sığan adres | 705 | 705 | – | Doğru | Eşitlik 4 |  |
| 5.4 | 700 adreslik parça | 16.637.515 | 16.637.515 | 16.637.515 | Doğru | kanit/05 |  |
| 5.4 | Reddedilen parça | 805 | 805 | – | Doğru | ham/04 |  |
| 5.4 | 500 adresin sınıra oranı | %71 | %71 | – | Doğru | 11.918.953 / 16.777.216 |  |
| 5.4 | Yaklaşık düzey | 24.000 | 24.000 | – | Doğru | yuvarlama (23.906–24.103) |  |
| 5.4 | İlk oy, dört listede | 158.732 | 158.732 | – | Doğru | kanit/04, 05 |  |
| 5.4 | Sonraki oy, dört listede | 90.332 | 90.332 | – | Doğru | kanit/04, 05 |  |
| Tablo 5.9 | 10 seçmen, Tek işlem: toplam (2 işlem) | 396.651 | 396.651 | 396.651 | Doğru | kanit/05 |  |
| Tablo 5.9 | 10 seçmen, Tek işlem: seçmen başına | 39.665 | 39.665 | – | Doğru | 396.651 / 10 |  |
| Tablo 5.9 | 100 seçmen, Tek işlem: toplam (2 işlem) | 2.529.459 | 2.529.459 | 2.529.459 | Doğru | kanit/05 |  |
| Tablo 5.9 | 100 seçmen, Tek işlem: seçmen başına | 25.295 | 25.295 | – | Doğru | 2.529.459 / 100 |  |
| Tablo 5.9 | 500 seçmen, Tek işlem: toplam (2 işlem) | 12.011.758 | 12.011.758 | 12.011.758 | Doğru | kanit/05 |  |
| Tablo 5.9 | 500 seçmen, Tek işlem: seçmen başına | 24.024 | 24.024 | – | Doğru | 12.011.758 / 500 |  |
| Tablo 5.9 | 500 seçmen, 250'lik parçalar: toplam (3 işlem) | 12.051.550 | 12.051.550 | 12.051.550 | Doğru | kanit/05 |  |
| Tablo 5.9 | 500 seçmen, 250'lik parçalar: seçmen başına | 24.103 | 24.103 | – | Doğru | 12.051.550 / 500 |  |
| Tablo 5.9 | 1.000 seçmen, 500'lik parçalar: toplam (3 işlem) | 23.906.116 | 23.906.116 | 23.906.116 | Doğru | kanit/05 |  |
| Tablo 5.9 | 1.000 seçmen, 500'lik parçalar: seçmen başına | 23.906 | 23.906 | – | Doğru | 23.906.116 / 1.000 |  |
| Tablo 5.9 | 1.000 seçmen, 250'lik parçalar: toplam (5 işlem) | 23.986.120 | 23.986.120 | 23.986.120 | Doğru | kanit/05 |  |
| Tablo 5.9 | 1.000 seçmen, 250'lik parçalar: seçmen başına | 23.986 | 23.986 | – | Doğru | 23.986.120 / 1.000 |  |
| 5.5 | Seçim + pusula | 414.473 | 414.473 | – | Doğru | 117.158 + 297.315 |  |
| 5.5 | Sandık ekleme | 326.580 | 326.580 | – | Doğru | kanit/11 |  |
| 5.5 | İki tutanak girişi | 588.334 | 588.334 | – | Doğru | kanit/11 |  |
| 5.5 | Yalnız sandığa bağlı kalemler | 914.914 | 914.914 | – | Doğru | 326.580 + 588.334 | Seçimin toplamı değildir |
| 5.5 | Seçimin toplamı, tek sandık | 1.329.387 | 1.329.387 | – | Doğru | 414.473 + 914.914 |  |
| 5.5 | Eklenen seçmen, açık oy | 114.130 | 114.130 | – | Doğru | (115.018.795 − 57.953.673) / 500 |  |
| 5.5 | Eklenen seçmen, kapalı zarf | 230.941 | 230.941 | – | Doğru | (231.910.243 − 116.439.721) / 500 |  |
| 5.5 | Kapalı zarf / açık oy | 2,01 | 2,01 | – | Doğru | 116.439.721 / 57.953.673 |  |
| 5.5 | İkinci sandık | 760.990 | 760.990 | – | Doğru | 2.090.377 − 1.329.387 |  |
| 5.5 | Normalize, tek sandık | 2.659 | 2.659 | – | Doğru | 1.329.387 / 500 |  |
| 5.5 | Normalize, beş sandık | 8.747 | 8.747 | – | Doğru | 4.373.383 / 500 |  |
| Tablo 5.10 | Seçim oluşturma, açık oy | 115.978 | 115.978 | 115.978 | Doğru | kanit/11 |  |
| Tablo 5.10 | Seçim oluşturma, kapalı zarf | 162.198 | 162.198 | 162.198 | Doğru | kanit/11 |  |
| Tablo 5.10 | Seçim oluşturma, sandık | 117.158 | 117.158 | 117.158 | Doğru | kanit/11 |  |
| Tablo 5.10 | Bölge ya da sandık, açık oy | 141.203 | 141.203 | 141.203 | Doğru | kanit/11 |  |
| Tablo 5.10 | Bölge ya da sandık, kapalı zarf | 141.203 | 141.203 | 141.203 | Doğru | kanit/11 |  |
| Tablo 5.10 | Bölge ya da sandık, sandık | 326.580 | 326.580 | 326.580 | Doğru | kanit/11 |  |
| Tablo 5.10 | Pusula, açık oy | 308.950 | 308.950 | 308.950 | Doğru | kanit/11 |  |
| Tablo 5.10 | Pusula, kapalı zarf | 308.950 | 308.950 | 308.950 | Doğru | kanit/11 |  |
| Tablo 5.10 | Pusula, sandık | 297.315 | 297.315 | 297.315 | Doğru | kanit/11 |  |
| Tablo 5.10 | Kurulum, açık oy | 566.131 | 566.131 | 566.131 | Doğru | kanit/11 |  |
| Tablo 5.10 | Kurulum, kapalı zarf | 612.351 | 612.351 | 612.351 | Doğru | kanit/11 |  |
| Tablo 5.10 | Kurulum, sandık | 741.053 | 741.053 | 741.053 | Doğru | kanit/11 |  |
| Tablo 5.10 | Liste, açık oy | 12.011.542 | 12.011.542 | 12.011.542 | Doğru | kanit/11 |  |
| Tablo 5.10 | Liste, kapalı zarf | 12.011.542 | 12.011.542 | 12.011.542 | Doğru | kanit/11 |  |
| Tablo 5.10 | Oy ya da zarf, açık oy | 45.376.000 | 45.376.000 | 45.376.000 | Doğru | kanit/11 |  |
| Tablo 5.10 | Oy ya da zarf, kapalı zarf | 61.235.672 | 61.235.672 | 61.235.672 | Doğru | kanit/11 |  |
| Tablo 5.10 | Zarf açma, kapalı zarf | 42.580.156 | 42.580.156 | 42.580.156 | Doğru | kanit/11 |  |
| Tablo 5.10 | Tutanak, sandık | 588.334 | 588.334 | 588.334 | Doğru | kanit/11 |  |
| Tablo 5.10 | Tekrarlanan, açık oy | 57.387.542 | 57.387.542 | 57.387.542 | Doğru | kanit/11 |  |
| Tablo 5.10 | Tekrarlanan, kapalı zarf | 115.827.370 | 115.827.370 | 115.827.370 | Doğru | kanit/11 |  |
| Tablo 5.10 | Tekrarlanan, sandık | 588.334 | 588.334 | 588.334 | Doğru | kanit/11 |  |
| Tablo 5.10 | Seçimin toplamı, açık oy | 57.953.673 | 57.953.673 | 57.953.673 | Doğru | kanit/11 |  |
| Tablo 5.10 | Seçimin toplamı, kapalı zarf | 116.439.721 | 116.439.721 | 116.439.721 | Doğru | kanit/11 |  |
| Tablo 5.10 | Seçimin toplamı, sandık | 1.329.387 | 1.329.387 | 1.329.387 | Doğru | kanit/11 |  |
| Tablo 5.10 | İşlem sayısı, açık oy | 505 | 505 | 505 | Doğru | kanit/11 |  |
| Tablo 5.10 | İşlem sayısı, kapalı zarf | 1.005 | 1.005 | 1.005 | Doğru | kanit/11 |  |
| Tablo 5.10 | İşlem sayısı, sandık | 5 | 5 | 5 | Doğru | kanit/11 |  |
| Tablo 5.11 | Açık oy, 100: toplam | 12.334.818 | 12.334.818 | 12.334.818 | Doğru | kanit/11 |  |
| Tablo 5.11 | Açık oy, 100: / seçmen | 123.348 | 123.348 | – | Doğru | 12.334.818 / 100 |  |
| Tablo 5.11 | Açık oy, 500: toplam | 57.953.673 | 57.953.673 | 57.953.673 | Doğru | kanit/11 |  |
| Tablo 5.11 | Açık oy, 500: / seçmen | 115.907 | 115.907 | – | Doğru | 57.953.673 / 500 |  |
| Tablo 5.11 | Açık oy, 1.000: toplam | 115.018.795 | 115.018.795 | 115.018.795 | Doğru | kanit/11 |  |
| Tablo 5.11 | Açık oy, 1.000: / seçmen | 115.019 | 115.019 | – | Doğru | 115.018.795 / 1.000 |  |
| Tablo 5.11 | Kapalı zarf, 100: toplam | 24.096.342 | 24.096.342 | 24.096.342 | Doğru | kanit/11 |  |
| Tablo 5.11 | Kapalı zarf, 100: / seçmen | 240.963 | 240.963 | – | Doğru | 24.096.342 / 100 |  |
| Tablo 5.11 | Kapalı zarf, 500: toplam | 116.439.721 | 116.439.721 | 116.439.721 | Doğru | kanit/11 |  |
| Tablo 5.11 | Kapalı zarf, 500: / seçmen | 232.879 | 232.879 | – | Doğru | 116.439.721 / 500 |  |
| Tablo 5.11 | Kapalı zarf, 1.000: toplam | 231.910.243 | 231.910.243 | 231.910.243 | Doğru | kanit/11 |  |
| Tablo 5.11 | Kapalı zarf, 1.000: / seçmen | 231.910 | 231.910 | – | Doğru | 231.910.243 / 1.000 |  |
| Tablo 5.11 | Tek sandık, 100: toplam | 1.329.375 | 1.329.375 | 1.329.375 | Doğru | kanit/11 |  |
| Tablo 5.11 | Tek sandık, 100: / seçmen | 13.294 | 13.294 | – | Doğru | 1.329.375 / 100 |  |
| Tablo 5.11 | Tek sandık, 500: toplam | 1.329.387 | 1.329.387 | 1.329.387 | Doğru | kanit/11 |  |
| Tablo 5.11 | Tek sandık, 500: / seçmen | 2.659 | 2.659 | – | Doğru | 1.329.387 / 500 |  |
| Tablo 5.11 | Tek sandık, 1.000: toplam | 1.329.387 | 1.329.387 | 1.329.387 | Doğru | kanit/11 |  |
| Tablo 5.11 | Tek sandık, 1.000: / seçmen | 1.329 | 1.329 | – | Doğru | 1.329.387 / 1.000 |  |
| Tablo 5.11 | Beş sandık, 100: toplam | 4.373.383 | 4.373.383 | 4.373.383 | Doğru | kanit/11 |  |
| Tablo 5.11 | Beş sandık, 100: / seçmen | 43.734 | 43.734 | – | Doğru | 4.373.383 / 100 |  |
| Tablo 5.11 | Beş sandık, 500: toplam | 4.373.383 | 4.373.383 | 4.373.383 | Doğru | kanit/11 |  |
| Tablo 5.11 | Beş sandık, 500: / seçmen | 8.747 | 8.747 | – | Doğru | 4.373.383 / 500 |  |
| Tablo 5.11 | Beş sandık, 1.000: toplam | 4.373.383 | 4.373.383 | 4.373.383 | Doğru | kanit/11 |  |
| Tablo 5.11 | Beş sandık, 1.000: / seçmen | 4.373 | 4.373 | – | Doğru | 4.373.383 / 1.000 |  |
| 5.6.2 | McCorry vd., seçmenin işlemleri | 3.323.642 | 3.323.642 | – | Doğru | Kaynak, Tablo 1: 763.118 + 70.112 + 2.490.412 |  |
| 5.6.2 | McCorry vd., katılımcı | 40 | 40 | – | Doğru | Kaynak, Tablo 1 |  |
| 5.6.2 | Onur ve Yurdakul, bir oy | 420.000 | 420.000 | – | Doğru | Kaynak, Tablo 4: 312.856 + 105.140 = 417.996 (yuvarlama) |  |
| 5.6.2 | Açık oy | 90.332 | 90.332 | – | Doğru | kanit/04 |  |
| 5.6.2 | Kapalı zarf | 207.147 | 207.147 | – | Doğru | kanit/04 |  |
| 5.6.3 | 1.000.000 adres (milyar gas) | 24 | 24 | – | Doğru | 10⁶ × 23.708 + 2.000 × 40.104, uzatma |  |
| 5.6.3 | İşlem sayısı | 2.000 | 2.000 | – | Doğru | 1.000.000 / 500 |  |
| 5.6.3 | 1.000.000 açık oy (milyar gas) | 90 | 90 | – | Doğru | 10⁶ × 90.332, uzatma |  |
