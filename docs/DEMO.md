# Demo Kılavuzu

Bu kılavuz, sunumda kullanılacak demo ortamının nasıl çalıştırılacağını anlatır.
Tüm komutlar `blockchain` klasöründe çalıştırılır.

## Demoda neler var?

| Seçim | Ölçek | Bölgeler | Pusulalar | Seçmen |
|---|---|---|---|---|
| **Haziran Genel Kurulu – Çınar Apartmanı** | Küçük | 1 (Apartman Sakinleri), görevli yok | Yönetici seçimi · "Asansör yapılsın mı?" (Evet/Hayır/Çekimser) · "Aidat 750 TL'ye çıkarılsın mı?" (Evet/Hayır) | 5 |
| **2028 Genel Seçimi (Demo)** | Büyük | 3 (Ankara 1, İzmir 1, İstanbul 1), her birinin görevlisi var | Cumhurbaşkanlığı (tüm bölgeler) · Milletvekili – Ankara 1 · Milletvekili – İzmir 1 · Milletvekili – İstanbul 1 | 10 |

Aday ve parti adları hayalidir.

### Hesaplar ve rolleri

Demo ağı açılırken 20 test hesabını (`Account #0` … `#19`) ve özel anahtarlarını listeler. Bu hesaplar **yalnızca deneme ağında** geçerlidir ve herkesçe bilinir; gerçek ağda asla kullanılmamalıdır.

| Hesap | Rol |
|---|---|
| #0 | Ülke seçimi yöneticisi |
| #1 | Apartman yöneticisi |
| #2 / #3 / #4 | Ankara 1 / İzmir 1 / İstanbul 1 görevlisi |
| #5 – #9 | Apartman sakinleri |
| #10 – #13 | Ankara 1 seçmenleri |
| #14 – #16 | İzmir 1 seçmenleri |
| #17 – #19 | İstanbul 1 seçmenleri |

`demo:ornek-oylar` komutu her bölgenin **son seçmenini** (#9, #13, #16, #19) bilerek oy vermeden bırakır; sunumda bu seçmenlerle canlı oy verilir.

## Çalıştırma

İki terminal penceresi gerekir.

**1. terminal: demo ağını başlat** (açık kalmalı; kapatınca tüm veriler silinir)

```powershell
npm run demo:dugum
```

**2. terminal: demoyu kur ve yönet**

```powershell
npm run demo:kur
```

**3. terminal: web sitesini başlat** (`frontend` klasöründe)

```powershell
npm run gelistir
```

Ardından tarayıcıda **http://localhost:5173** adresini açın. Site, `demo:kur` komutunun ürettiği `frontend/public/dagitim.json` dosyasından sözleşmenin adresini okur ve verileri doğrudan demo blokzincirinden gösterir. Saat ileri sarıldıktan sonra sayfayı yenileyin.

Kurulumdan sonra seçimler **Hazırlık** aşamasındadır ve 10 dakika sonra başlar. Beklememek için:

| Komut | Ne yapar |
|---|---|
| `npm run demo:durum` | Seçimlerin anlık durumunu gösterir (aşama, listeler, katılım; bittiyse sonuçlar) |
| `npm run demo:baslat` | Saati oylamanın başına ileri sarar → **Oylama** aşaması |
| `npm run demo:ornek-oylar` | Seçmenlerin çoğu adına örnek oylar verir (oylama sürerken) |
| `npm run demo:bitir` | Saati oylamanın sonuna ileri sarar → **Bitti** aşaması, sonuçlar görünür |

### Önerilen sunum akışı

1. `demo:kur` → seçimler Hazırlık aşamasında, ayarlar değiştirilebilir.
2. `demo:baslat` → oylama başlar, ayarlar **kilitlenir**.
3. `demo:ornek-oylar` → sonuç ekranları dolsun.
4. *(Aşama 6'dan sonra)* Web sitesinden kalan seçmenlerle canlı oy verilir.
5. `demo:bitir` → sonuçlar açıklanır.

### Baştan başlamak

1. terminalde demo ağını kapatın (`Ctrl + C`) ve yeniden başlatın, ardından 2. terminalde `npm run demo:kur` çalıştırın.

## "Saati ileri sarmak hile değil mi?"

Hayır. Saati ileri sarmak **yalnızca bilgisayardaki deneme ağında** mümkündür ve sunumda bir günlük oylamayı beklememek için kullanılır. Gerçek bir blokzincirde saati kimse değiştiremez; sistemin "başlamış seçime kimse dokunamaz" güvencesi tam olarak buna dayanır.

## Sık karşılaşılan durumlar

| Mesaj | Çözüm |
|---|---|
| `Önce demo kurulmalı` | `npm run demo:kur` çalıştırın. |
| `Sözleşme bu ağda bulunamadı` | Demo ağı yeniden başlatılmış; `npm run demo:kur` çalıştırın. |
| `Oylama henüz başlamadı` | `npm run demo:baslat` çalıştırın. |
| `Oylama bitmiş` | Baştan başlamak için yukarıdaki adımları izleyin. |
| Bağlantı hatası (`ECONNREFUSED`) | 1. terminalde `npm run demo:dugum` çalışmıyor; başlatın. |
| Sitede "Demo blokzincirine bağlanılamadı" | 1. terminalde demo ağı çalışmıyor; başlatın ve `npm run demo:kur` çalıştırın. |
| Sitede "Sözleşme bilgisi bulunamadı" | Henüz `npm run demo:kur` çalıştırılmamış. |
| Site eski aşamayı gösteriyor | Saat ileri sarıldıktan sonra sayfayı yenileyin. |
