# Bölüm 5 – Değişiklik listesi (denetimden sonra, 22.12.2026)

> Denetim: [denetim/bolum5/00-denetim-raporu.md](denetim/bolum5/00-denetim-raporu.md) · **Sözleşmeler, arayüz ve testler değişmedi.**
> **Geri dönüş:** Önceki belgeler [onceki-surumler/2026-12-22-bolum5-denetim-oncesi](onceki-surumler/2026-12-22-bolum5-denetim-oncesi/) klasöründe. Git etiketi: `bolum5-duzeltme-oncesi`.

## 1. Bölüm 5'te düzeltilenler

| No | Yer | Önce | Şimdi |
|---|---|---|---|
| **Y1** | 5.5 | Sandık tutanağı 783.738 gas; seçmen başına 7.837, 1.567, 784 (sonraki sandığın değerleri) | Tek sandıklı seçimin ölçülen toplamı **1.329.387** gas |
| **Y2** | 5.6.1 | "Çoğunluğun yanlış sonuç girmesi hiçbir eşikle önlenemez" | Önlenemeyen, **eşik sayısı kadar** üyenin anlaşması. 3 üyede iki yanlış giriş eşik 2 iken kesinleşti, eşik 3 iken kesinleşmedi |
| **Y3** | 5.1.3, 5.6.1 | "Eşik yarıyı aşınca sıra etkisi ortadan kalkar" | Yalnızca her üye bir giriş yaptığında. Düzeltme senaryoları ayrıca denendi: **yeni Tablo 5.4** |
| **Y4** | 5.5 | Yalnızca seçmen başına değer | Toplam gas ve normalize değer ayrı (**Tablo 5.11**). Sandıkta seçmenin işlem göndermediği yazıldı |
| O1 | 5.6.3 | Ülke ölçeği "liste maliyeti yüzünden güç" | Liste yaklaşık 24, oylar yaklaşık 90 milyar gas; ikisi de uzatma. Uygulanabilirlik bu ölçümlerden çıkarılamaz |
| O2 | 5.2 | 34 tehdidin 30'u testli | 29'u testli: 26 doğrudan, 3 kısmen. 5'i yalnızca kod incelemesi. **Tablo 5.5** buna göre bölündü |
| O3 | 5.2 | Altı tehdidin hepsi kayıtta görünür | Üçü testli kayıtla görünür; sahte site, blok zamanı ve kod hırsızlığı ayrıldı |
| O4, O5 | 5.5 | Bölge ekleme hariç, bütün oylar "sonraki oy" | Hesap yerine baştan sona ölçüm; bütün işlemler üç yöntemde de dâhil |
| O6 | 5.3.3 | "Her oy 8.478 gas daha ucuz" | 1.000 adreslik listeye özgü. 100 adreste %5,7, 10 adreste %4,2 |
| O7 | Tablo 5.6, 5.7 | Satırların hangi örnek olduğu yazılmamış | "İlk" ve "sonraki" yazıldı. İlk sandığın değerleri eklendi |
| O8 | 5.2 | Listenin eksikleri yazılmamış | Tek görevlinin seçimi durdurabilmesi, işlem sırası ve oyların geciktirilmesi yazıldı |
| D1 | 5.3.2 | Artış yalnızca eşiğe bağlanmış | Kurul ve eşik birlikte değişti, etkileri ayrı bilinmiyor |
| D2 | Şekil 5.1 | Ölçülen ve hesaplanan ayrılmamış | Açıklama kutusu ve metin eklendi |
| D3 | 5.1.1 | "Kodun her satırı" | "Ölçülen her kod satırı" |
| D4 | 5.6.3 | Gas'ın değişmezliğinde işlem verisi yok | Eklendi |
| D5 | 5.6.2 | "Literatürde" | "Karşılaştırılan iki çalışmada"; hangi işlemlerin sayıldığı yazıldı |
| D6 | 5.6.3 | Gizlilik farkı ölçülmüş gibi | Ölçüme değil, tasarıma ve testlere dayandığı yazıldı |
| D7 | 5.3, 5.5 | "Pahalı", "ucuz" | "Daha çok" ya da "daha az gas harcar". Gas'ın ücret olmadığı 5.5'te yazılı |
| D9 | 5.1.1 | Sekiz kural "ihlal eden işlemlerle" | "En az bir işlem" |
| D10 | 5.2 | 48 tehdit bağımsızmış gibi | Bazılarının birbirine yakın olduğu yazıldı |

**Tablo numaraları:** Eski 5.4–5.8, yeni 5.5–5.9 oldu. Eski 5.9'un yerini 5.10 ve 5.11 aldı. Şekil 5.2 toplam gas'ı gösterecek biçimde yeniden çizildi.

## 2. 914.914 ile 1.329.387 neden farklı?

| İşlem (tek sandık, 500 seçmen) | Gas | 914.914'te | 1.329.387'de |
|---|---:|:---:|:---:|
| Seçim oluşturma | 117.158 | – | ✓ |
| Pusula ekleme | 297.315 | – | ✓ |
| Sandık ekleme | 326.580 | ✓ | ✓ |
| Kurulun iki tutanak girişi | 588.334 | ✓ | ✓ |

Karşılaştırmada **1.329.387** kullanıldı. Açık oy ve kapalı zarfın toplamları da seçim, bölge ve pusula kurulumunu içeriyor. 914.914 metinde yalnızca bu farkı açıklamak için geçiyor. Sözleşmenin yüklenmesi üçünde de ayrı.

## 3. Diğer bölümler

| Bölüm | Sonuç |
|---|---|
| 1 | Kontrol edildi, **değişmedi.** Eski gas değeri ya da eşik yorumu yok. 1.4.2 zaten "onay için gereken sayıda üye" diyor |
| 3 | 3.7: engellenen tehditler test dayanağına göre ayrıldı. 3.8.1: düzeltme denemelerinin yöntemi. 3.8.3: baştan sona ölçümün yöntemi, işlem verisi koşulu. 3.8.5: Cancun hedefi (D8). 3.9: "aynı anda" ve düzeltme koşulu. Tablo 3.4'e bir satır. Bir paragrafın yeri değişti |
| 4 | Kontrol edildi, **değişmedi.** Eşik ve düzeltme akışını doğru anlatıyor; sınırlılıklar için 3.9'a gönderiyor |

Güncellenen kayıtlar: 00, 03 (P26, P27, P30, P31), 04, 31, 32, 51 ve `kanit/README.md`.

## 4. Yeni kanıt

| Dosya | İçerik |
|---|---|
| [kanit/11](kanit/11-uctan-uca-secimler.txt) | 15 seçim, baştan sona gas. İki kopyada bire bir aynı |
| [kanit/12](kanit/12-esik-senaryolari.txt) | 11.895 sıralama: tek giriş, bir düzeltme, iki ters düzeltme |
| [52 sayı tablosu](52-bolum5-sayi-dogruluk-tablosu.md) | 177 değer ham kanıttan yeniden hesaplandı |

## 5. Bilerek dokunulmayanlar

- **Tehdit listesinin kendisi** (`docs/rapor/04-tehdit-modeli.md`): T-06 satırı hâlâ onu göstermeyen bir testi anıyor. Proje belgesi olduğu için değiştirilmedi.
- **Test adı** (`SandikSinirliliklari.test.js:318`): Fazla genel bir ad taşıyor. Proje kodu değişmedi, not `kanit/README.md` dosyasında.
- **Sitedeki "146 otomatik test" yazısı** (`AnaSayfaVitrin.jsx:158`): Eski sayı, proje kodu.
