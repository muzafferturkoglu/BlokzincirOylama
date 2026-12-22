<!-- Tezin ekleri. Sıra, metinde ilk değinilme sırasıdır (EK 1: 3.5.3, EK 2: 3.6, EK 3: 4.5.4). -->

@@ GIRIS
Bu bölümde sözleşmelerin veri yapıları, oylama yöntemlerinin iş akışı ve web arayüzünün başlıca ekranları sunulmaktadır.

@@ EK SÖZLEŞMELERİN VERİ YAPILARI
Alan adları ve türleri, sözleşmelerin kaynak kodundaki yapı tanımlarından alınmıştır.

@alt a) OylamaPlatformu sözleşmesi

<!-- genislik: 3.1 3.4 2.5 6.5 -->
| Yapı | Alan | Tür | Açıklama |
|---|---|---|---|
| Secim | ad | string | Seçimin adı |
| Secim | yonetici | address | Seçimi kuran cüzdan adresi |
| Secim | baslangic, bitis | uint64 | Oylamanın başlangıç ve bitiş zamanı |
| Secim | iptal | bool | Seçimin başlamadan iptal edilip edilmediği |
| Bolge | secimId | uint256 | Bölgenin ait olduğu seçim |
| Bolge | ad | string | Bölgenin adı |
| Bolge | gorevli | address | Bölge görevlisi (isteğe bağlı) |
| Bolge | secmenSayisi | uint256 | Yetkilinin bildirdiği seçmen sayısı |
| Bolge | yayinlananSayisi | uint256 | Sözleşmeye kaydedilen adres sayısı |
| Bolge | listeSurumu | uint256 | Listenin sürüm numarası |
| Pusula | secimId | uint256 | Pusulanın ait olduğu seçim |
| Pusula | baslik | string | Pusulanın başlığı |
| Pusula | tur | PusulaTuru | Aday seçimi ya da referandum |
| Pusula | secenekler | string[] | Oylanan seçenekler |
| Pusula | bolgeler | uint256[] | Geçerli olduğu bölgeler, boşsa tümü |
| SecmenKaydi | bolgeId | uint128 | Seçmenin kayıtlı olduğu bölge |
| SecmenKaydi | listeSurumu | uint128 | Kaydın yapıldığı liste sürümü |

@alt b) SandikPlatformu sözleşmesi

<!-- genislik: 3.1 3.4 2.5 6.5 -->
| Yapı | Alan | Tür | Açıklama |
|---|---|---|---|
| Secim | ad | string | Seçimin adı |
| Secim | yonetici | address | Seçimi kuran cüzdan adresi |
| Secim | baslangic, bitis | uint64 | Oylamanın başlangıç ve bitiş zamanı |
| Secim | sayimSuresi | uint64 | Bitişten sonra tutanak girme süresi |
| Secim | onayEsigi | uint8 | Aynı sayıları girmesi gereken en az üye sayısı |
| Secim | iptal | bool | Seçimin başlamadan iptal edilip edilmediği |
| Sandik | secimId | uint256 | Sandığın ait olduğu seçim |
| Sandik | ad | string | Sandığın adı |
| Sandik | kayitliSecmen | uint256 | Sandığa kayıtlı seçmen sayısı |
| Sandik | kurul | address[] | Tutanak girebilecek kurul üyeleri |
| Pusula | secimId | uint256 | Pusulanın ait olduğu seçim |
| Pusula | baslik | string | Pusulanın başlığı |
| Pusula | tur | PusulaTuru | Aday seçimi ya da referandum |
| Pusula | secenekler | string[] | Oylanan seçenekler |
| Pusula | sandiklar | uint256[] | Geçerli olduğu sandıklar, boşsa tümü |
| TutanakIcerik | oylar | uint256[] | Seçeneklerin oy sayıları |
| TutanakIcerik | gecersiz | uint256 | Geçersiz oy sayısı |
| TutanakIcerik | belgeOzeti | bytes32 | Kâğıt tutanağın görüntüsünün özeti (isteğe bağlı) |

@@ EK İŞ AKIŞ ŞEMASI
@sekil sekiller/ek-2-is-akisi.png 15.5

@@ EK WEB ARAYÜZÜNÜN BAŞLICA EKRANLARI
@sekil sekiller/ek-3-a.png 11.5
@alt a) Ana sayfada seçimlerin listelenmesi

@sekil sekiller/ek-3-b.png 11.5
@alt b) Seçim oluşturma formunun başlangıcı

@sekil sekiller/ek-3-c.png 11.5
@alt c) Görevli panelinde seçmen listelerinin durumu

@sekil sekiller/ek-3-d.png 11.5
@alt d) Oylama bittikten sonra sonuçların gösterilmesi

@sekil sekiller/ek-3-e.png 11.5
@alt e) Sandıklı seçim kurma formunun başlangıcı

@sekil sekiller/ek-3-f.png 11.5
@alt f) Oyun işlem koduyla doğrulandığı sayfa
