# Nihai Proje Planı 🔒

> Bu plan donduruldu. Değişiklik kuralı en altta.

## 1. Proje

- **Ad:** Blokzincir Tabanlı Genel Amaçlı, Şeffaf ve Denetlenebilir Elektronik Oylama Platformu
- **Tür:** Bitirme projesi (Tübitak projesinden tamamen ayrı)
- **Özgünlük (tek cümle):** Benzer projeler bir sandığı blokzincire taşıyor; biz bir seçim sisteminin tamamını taşıdık, ölçtük ve sınırlarını analiz ettik.
- **Kapsam:** Apartman toplantısından ülke seçimine kadar her ölçekte kullanılabilen genel bir platform.

## 2. Çalışma kuralları

- Paralı hiçbir hizmet kullanılmaz.
- Kodu Claude yazar; kurulum/tıklama gibi işler adım adım tarif edilir.
- Her adım küçüktür ve sonunda "çalıştı mı?" kontrolü yapılır.
- Kodda Türkçe açıklamalar ve "Jüri sorarsa" notları bulunur.

## 3. Yapı

```
SEÇİM (ad, başlangıç/bitiş saati, yönetici)
 ├── BÖLGELER: her birinin görevlisi (isteğe bağlı) ve seçmen listesi
 └── PUSULALAR: aday seçimi veya Evet/Hayır (+ isteğe bağlı Çekimser),
                geçerli olduğu bölgeler (tümü veya seçilenler)
```

Örnekler:

| | Seçim | Bölgeler | Pusulalar |
|---|---|---|---|
| Ülke | 2028 Genel Seçimi | Ankara 1, İzmir 1, … | Cumhurbaşkanlığı (tümü), Milletvekili – Ankara 1 (Ankara 1), … |
| Apartman | Haziran Genel Kurulu | Apartman | Yönetici seçimi, "Asansör yapılsın mı?" |

## 4. Roller

| Rol | Yetki |
|---|---|
| Yönetici | Seçimi kurar; bölge/pusula ekler ve düzenler; görevli atar; gerekirse her işi kendisi yapar; başlamadan önce iptal edebilir |
| Bölge görevlisi | Yalnızca kendi bölgesinin seçmen listesini yükler |
| Seçmen | Bölgesinde geçerli her pusulaya birer oy verir |
| Gözlemci | Herkes, cüzdansız; sonuçları, kayıtları ve listeleri denetler |

## 5. Sözleşme kuralları (kimse çiğneyemez)

1. Oylama başlayınca saatler, bölgeler, pusulalar ve listeler kilitlenir.
2. Bir adres bir pusulaya yalnızca bir kez oy verir.
3. Yalnızca listedeki seçmen, yalnızca kendi bölgesinde geçerli pusulaya oy verir.
4. Listesi tam yayınlanmamış bölgede oy kullanılamaz.
5. Görevli yalnızca kendi bölgesinde işlem yapar; kimse başkasının seçimine karışamaz.
6. Silme yoktur; seçim iptali yalnızca başlamadan önce yapılabilir.
7. İşlemlerde uzun döngü yoktur (bölge sayısına sınır gerekmez); yalnızca seçenek sayısına makul sınır (ör. 50).
8. Sözleşme yüklendikten sonra değiştirilemez (bilinçli tercih).

## 6. Seçmen listesi

CSV (yalnızca cüzdan adresleri) bütün hâlinde yüklenir → önce **seçmen sayısı** beyan edilir → adresler 500'lük parçalarla **sözleşmenin deposuna** (bölgesiyle birlikte) kaydedilir; her parça aynı işlemde herkese açık **not (event)** olarak da yayınlanır → oy verirken sözleşme bu kayda bakar. Oy hakkının tek kaynağı sözleşmedeki kayıttır; aynı adres iki kez ya da iki bölgeye kaydedilemez, seçimin tüm listeleri tamamlanmadan kimse oy veremez.

*Değişiklik (sürüm 0.3.0, P1-4):* İlk sürümde depoya yalnızca listenin Merkle kökü yazılıyordu. Kök, yayınlanan adreslerden bağımsız yazılabildiği için görevli listede görünmeyen bir adrese oy hakkı verebiliyordu. Bu yüzden Merkle yöntemi kaldırıldı (bkz. docs/rapor/04-tehdit-modeli.md, T-13).
Zincire isim/kimlik numarası yazılmaz (KVKK).

## 7. Özellikler

**🔴 Çekirdek**
- Seçim, bölgeler, pusulalar (aday / referandum şablonu)
- Sözleşmede seçmen kaydı + not olarak liste + seçmen sayısı (sürüm 0.3.0; ilk sürümde Merkle kökü)
- Kilit kuralları, pusula başına tek oy
- Sonuçlar: pusula + bölge + seçim geneli toplam (seçim bitince); oylama sırasında yalnızca katılım
- Her adımda testler

**🟡 Özgünlük katmanı**
- Roller (isteğe bağlı görevli)
- CSV ile toplu kayıt
- "Oy verebileceğim pusulalar" (otomatik)
- "Oyumu doğrula"
- Şeffaflık paneli + grafikler + liste doğrulama + çift kayıt kontrolü

**🟢 Değerlendirme ve sunum**
- Saldırı testleri + tehdit modeli
- Maliyet/ölçeklenebilirlik analizi: 10/100/500/1000 seçmen, tek işlem ve parçalı yükleme, önceki (Merkle) yöntemle karşılaştırma
- Test kapsama oranı (+ isteğe bağlı Slither taraması)
- Demo verisi (apartman + 3 bölgeli mini ülke seçimi) + "saati ileri sar"

**⚪ Sonraya**
- Oylama bitene kadar gizli oy (taahhüt-açıklama) — ilk aday
- İnternette yayınlama
- İç içe bölgeler

**Yedek plan:** Merkle kısmı beklenmedik sorun çıkarırsa klasik liste yöntemine dönülür. *(Uygulandı: sürüm 0.3.0 seçmen kaydını sözleşmede tutar.)*

## 8. Sayfalar

Ana sayfa · Seçim detayı · Seçim oluştur/düzenle · Görevli paneli · Oy ver · Sonuçlar* · Oyumu doğrula* · Şeffaflık paneli*
(* cüzdansız açılır)

## 9. Teknolojiler (hepsi ücretsiz)

Solidity + OpenZeppelin · Hardhat · React + Vite + React Router · ethers.js · PapaParse · Chart.js · MetaMask · Node.js · VS Code · Git

Sürümler kurulumda sabitlenir, proje boyunca değişmez.
Demo ağı birkaç saniyede bir blok üretir; site her zaman blokzincirin saatini kullanır.

## 10. Bilerek yapılmayanlar

Oy değiştirme hakkı · seçmenin ücret ödememesi · sandalye hesabı/baraj · itiraz sistemi · mobil uygulama · güncellenebilir sözleşme

## 11. Bilinen sınırlar (raporda yazılacak)

Oylar açık oyda gizli değil (gizli oyda oylama süresince gizli, zarf açılınca görünür) · kimlik doğrulama zincir dışında · baskı altında oy riski · seçmenin işlem ücreti · erişilebilirlik · hukuki altyapı · görevlinin açıkça (listede görünen) sahte adres eklemesi · liste yükleme maliyeti (adres başına ≈ 23.700 gas) · bir bölgenin listesi tamamlanmazsa seçimde kimse oy veremez · çok büyük listelerde tarayıcının yavaşlaması

## 12. Yol haritası

| Aşama | İçerik | Durum |
|---|---|---|
| 0. Hazırlık | Node.js, VS Code, Git · klasör · plan dosyası · hoca özeti | ✅ |
| 1. Sözleşme – temel | Seçim, pusula, saat/kilit kuralları, oy verme + testleri | ✅ (40 test) |
| 2. Sözleşme – kapsayıcılık | Bölgeler, roller, Merkle, liste notları + testleri | ✅ (77 test) |
| 3. Güvenlik ve ölçüm | Saldırı testleri, tehdit modeli, maliyet analizi, kapsama | ✅ (bkz. docs/rapor) |
| 4. Demo verisi | Apartman + mini ülke seçimi, saati ileri sar | ✅ (bkz. docs/DEMO.md) |
| 5. Arayüz iskeleti | Sayfaların görünümü | ✅ (örnek veriyle) |
| 6. Bağlantı | **MetaMask kurulumu** + site ↔ sözleşme | ✅ |
| 7. Özgünlük katmanı | CSV, görevli paneli, doğrulama, şeffaflık paneli, grafikler | ✅ |
| 8. Cilalama | Tasarım, Türkçe hata mesajları, telefonda görünüm | ✅ |
| 9. Rapor ve sunum | Diyagramlar, tablolar, jüri soru-cevap | ⏳ |
| 10. Gizli oy | Kapalı zarf (commit-reveal), isteğe bağlı; zarf atma/açma ekranları, demo | ✅ (95 test, sürüm 0.2.0) |
| 11. (İsteğe bağlı) | İnternette yayınlama | ⏳ |
| 12. Denetim düzeltmeleri (P1) | Seçmen kaydı sözleşmede (Merkle kaldırıldı), yarım kalan kurulum, açıklamalar, bağımlılık açıkları | ✅ (111 test, sürüm 0.3.0) |
| 13. Denetim düzeltmeleri (P2/P3) | Bağlantı kopması uyarısı, bekleyen işlem, kurulum zamanı, geçmiş önbelleği, Oyumu doğrula, Türkçe arama, sınırlar, cüzdan bağlantısını kesme, ESLint, arayüz testleri | ✅ (122 sözleşme + 24 arayüz testi, sürüm 0.3.1) |
| 14. Sandık tutanağı yöntemi | Ayrı sözleşme (`SandikPlatformu`): kâğıtla oy, kurulun çoklu onaylı tutanağı, uyuşmazlık, fotoğraf parmak izi; Sandık bölümü (seçim kurma ve yarım kalan kurulumu sürdürme, yöneticinin iptali, tutanak girme, herkese açık girişler, sayımı kendin yap, büyük ekran, Cüzdanım uyarısı), demo verisi | ✅ (155 sözleşme + 41 arayüz testi, sürüm 0.4.0; ana sözleşme 0.3.1 olarak değişmedi) |

## 13. Değişiklik kuralı

- Küçük teknik sorunlar planın ruhuna uygun çözülür, ne yapıldığı söylenir.
- Sistemin ne yaptığını değiştiren her şey önce sorulur.
- İstenmedikçe yeni özellik eklenmez.
