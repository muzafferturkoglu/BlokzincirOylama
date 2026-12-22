# 5. BULGULAR VE TARTIŞMA (TESTLER VE SONUÇLAR)

Bu bölümde test, güvenlik değerlendirmesi ve ölçüm sonuçları verilmektedir. Önce testlerin sonuçları, ardından güvenlik değerlendirmesi, işlem maliyetleri ve ölçeklenebilirlik ele alınmıştır. Son iki başlıkta üç oylama yöntemi karşılaştırılmış, bulgular literatürle birlikte tartışılmıştır. Testlerin ve ölçümlerin nasıl yapıldığı 3.7 ve 3.8 başlıklarında açıklanmıştır.

## 5.1 Test Sonuçları

Sözleşme testleri, arayüz testleri ve kod denetimi temiz bir kopyada çalıştırılmış ve hatasız tamamlanmıştır. Aşağıda önce bu sonuçlar, ardından SandikPlatformu’nda belirlenen iki sınırlılığa ilişkin denemeler verilmiştir.

### 5.1.1 Sözleşme Testleri

Sözleşme testlerinin 167’si de geçmiştir. Testlerin dosyalara dağılımı Tablo 5.1’de verilmiştir. Testlerin 109’u, en az bir işlemin beklenen hatayla reddedildiğini sınar. İki sözleşmede tanımlı 72 hata türünün her biri en az bir testte beklenen sonuç olarak yer alır.

Tablo 5.1: Sözleşme testlerinin dağılımı

<!-- genislik: 4.4 6.3 1.9 2.9 -->
| Test dosyası | Konu | Test | Reddedilen işlemi sınayan |
|---|---|---|---|
| OylamaPlatformu | Seçim, bölge, pusula, liste, oy ve kapalı zarf kuralları | 96 | 64 |
| SecmenKaydiGuvenlik | Seçmen kaydına yönelik saldırılar | 15 | 13 |
| SinirlarVeGirdiler | Metin, sayı ve tarih sınırları | 11 | 8 |
| SandikPlatformu | Sandık, kurul ve tutanak kuralları | 33 | 20 |
| SandikSinirliliklari | Belirlenen iki sınırlılık | 12 | 4 |
| Toplam | | 167 | 109 |

3.4.2 başlığında verilen sekiz kuralın her biri için kuralı ihlal eden en az bir işlem denenmiştir. Bu denemelerden örnekler Tablo 5.2’de gösterilmiştir. Tablodaki bütün işlemler sözleşme tarafından reddedilmiştir.

Tablo 5.2: Temel kuralları ihlal eden işlem örnekleri ve sonuçları

<!-- genislik: 1.8 8.0 5.7 -->
| Kural | Denenen işlem | Sözleşmenin verdiği hata |
|---|---|---|
| 1 | Yöneticinin başlamış seçimi iptal etmesi | SecimBasladi |
| 2 | Listede bulunmayan bir adresin oy vermesi | ListedeYok |
| 2 | Seçmenin başka bölgenin pusulasında oy vermesi | PusulaBuBolgedeGecersiz |
| 3 | Aynı pusulada ikinci kez oy verilmesi ya da zarf atılması | ZatenOyKullanildi |
| 4 | Bölgelerden birinin listesi eksikken oy verilmesi | ListeTamamlanmamis |
| 5 | Aynı adresin seçimin iki bölgesine kaydedilmesi | SecmenBaskaBolgedeKayitli |
| 6 | Zarfın oylama sürerken açılması | ZarfAcmaZamaniDegil |
| 6 | Zarfın başka bir seçenekle açılması | ZarfUyusmuyor |
| 7 | Kurul üyesi olmayan bir adresin tutanak girmesi | YalnizcaKurulUyesi |
| 7 | Oy toplamının kayıtlı seçmen sayısını aşması | KayitliSecmendenFazlaOy |
| 8 | Kesinleşen tutanağın değiştirilmesi | TutanakZatenKesin |

İki sözleşmede de satır ve ifade kapsaması %100’dür. Ölçülen her kod satırı testlerde en az bir kez çalışmıştır. Dal kapsaması ölçülmediğinden, koşulların bütün sonuçlarının denendiği söylenemez.

### 5.1.2 Arayüz Testleri ve Kod Denetimi

Altı dosyadaki 44 arayüz testinin tamamı geçmiştir. Testler yardımcı işlevlerle sınırlıdır, sayfaların görünümünü ve cüzdan akışını kapsamaz. Testlerin beşi, tutanak girişlerinden sonucu yeniden hesaplayan ve güncel sayfalarda kullanılmayan bir işlevi sınar. ESLint taramasında hata bulunmamış, altı uyarı verilmiştir. Uyarıların tamamı, geliştirme sırasında sayfanın hızlı yenilenmesiyle ilgilidir.

### 5.1.3 SandikPlatformu’nda Belirlenen İki Sınırlılık

İlk denemede SandikPlatformu’na içinde aynı ad iki kez geçen Ayşe, Mehmet, Ayşe seçenekleriyle bir pusula gönderilmiştir. İşlem kabul edilmiş ve üç seçenek saklanmıştır. Aynı liste OylamaPlatformu’nda *AyniSecenekIkiKez* hatasıyla reddedilmiştir. SandikPlatformu’ndaki pusulada 9, 10 ve 8 oyluk bir tutanak kesinleştirildiğinde en yüksek oy Mehmet’in satırında kalmıştır. Oysa Ayşe adının iki satırdaki toplamı 17’dir. Aynı sayımı satırlara farklı bölen iki üyenin tutanakları ise uyuşmazlık oluşturmuş ve kesinleşmemiştir.

İkinci denemede dört üyeli ve onay eşiği iki olan bir kurul kullanılmıştır. İki üye A, diğer iki üye B sonucunu birer kez girmiştir. Dört giriş 24 farklı sırayla gönderilmiş, sonuçlar Tablo 5.3’te verilmiştir. Girişler değişmediği hâlde sıralamaların yarısında A, yarısında B kesinleşmiştir. Belirleyici olan, eşiğe önce hangi sonucun ulaştığıdır.

Tablo 5.3: Dört üyeli ve onay eşiği iki olan kurulda giriş sırasına göre kesinleşen sonuç

<!-- genislik: 5.4 5.0 5.1 -->
| Giriş sırası | Kesinleşen sonuç | Sıralama sayısı |
|---|---|---|
| A, A, B, B | A | 4 |
| A, B, A, B | A | 4 |
| B, A, A, B | A | 4 |
| A, B, B, A | B | 4 |
| B, A, B, A | B | 4 |
| B, B, A, A | B | 4 |

Eşik üçe çıkarıldığında aynı dört girişin 24 sıralamasının hiçbirinde tutanak kesinleşmemiştir. Bir üye girişini düzelttiğinde tutanak üç onayla kesinleşmiştir.

Üyeler tutanak kesinleşmeden önce girişlerini düzeltebildiği için sıralama denemesi genişletilmiştir. Sözleşmenin izin verdiği 15 kurul büyüklüğü ve eşik ikilisi üç durumda denenmiştir: her üyenin bir giriş yapması, bir üyenin ayrıca girişini düzeltmesi ve iki üyenin girişlerini ters yönde düzeltmesi. Son durum en az iki üye gerektirdiğinden 14 ikilide denenmiştir. Her durumda olası sıralamaların tamamı çalıştırılmıştır. Aynı girişlerin sıraya göre iki farklı sonucu kesinleştirebildiği ikililerin sayısı Tablo 5.4’te verilmiştir.

Tablo 5.4: Aynı girişlerin iki farklı sonuç kesinleştirebildiği kurul ve eşik ikilileri

<!-- genislik: 5.0 2.7 3.9 3.9 -->
| Girişler | Denenen sıralama | Eşik kurulun yarısını aşmıyor | Eşik kurulun yarısını aşıyor |
|---|---|---|---|
| Her üye bir giriş yapar | 258 | 6 ikilinin 6’sı | 9 ikilinin hiçbiri |
| Bir üye girişini düzeltir | 1.605 | 6 ikilinin 6’sı | 9 ikilinin 2’si |
| İki üye ters yönde düzeltir | 10.032 | 6 ikilinin 6’sı | 8 ikilinin 4’ü |

Her üye bir giriş yaptığında, eşiğin kurulun yarısını aştığı ikililerin hiçbirinde sonuç sıraya bağlı değildir. Düzeltme yapıldığında bu durum değişmektedir. Bir üye girişini düzelttiğinde, üç üyeli ve eşiği iki olan kurul ile beş üyeli ve eşiği üç olan kurulda aynı girişler iki farklı sonuç vermiştir. İki üye ters yönde düzeltme yaptığında bunlara iki üyeli ve eşiği iki olan kurul ile dört üyeli ve eşiği üç olan kurul eklenmiştir. Düzeltme işlenmeden önce eşik dolarsa üyenin ilk girişi kesinleşir, sonraki düzeltme reddedilir. Eşiğin yarıyı aştığı diğer ikililerde iki farklı sonuç kesinleşmemiştir. Bunların birden çok üyeli olanlarında ise tutanağın kesinleşip kesinleşmemesi sıraya göre değişebilmiştir.

Her üyenin bir giriş yaptığı denemelerde bir sonuç, ancak onu giren üye sayısı eşiğe ulaştığında kesinleşmiştir. Üç üyeli bir kurulda iki üye yanlış, bir üye doğru sonuç girdiğinde sonuç eşiğe bağlıdır. Eşik iki iken yanlış sonuç kesinleşmiş, eşik üç iken tutanak kesinleşmemiştir.

## 5.2 Güvenlik Değerlendirmesi

OylamaPlatformu için hazırlanan listede 48 tehdit bulunmaktadır. Bunların 34’ü engellenir, altısı tespit edilir, sekizi kapsam dışı olarak değerlendirilmiştir. Engellenen tehditler Tablo 5.5’te, değerlendirmenin dayanağına göre üç sütuna ayrılmıştır.

Engellenen 34 tehdidin 29’u testlerle sınanmıştır. Bunların 26’sında test, saldırıyı doğrudan dener ve işlemin reddedildiğini gösterir. Başlamış seçimin değiştirilmesi, listede görünmeyen bir adrese oy hakkı verilmesi, aynı pusulada iki kez oy kullanılması ve zarfın başka bir seçenekle açılması bu gruptadır.

Tablo 5.5: OylamaPlatformu için değerlendirilen tehditler ve değerlendirmenin dayanağı

<!-- genislik: 2.6 2.4 2.4 2.6 1.7 1.9 1.9 -->
| Tehdidin kaynağı | Engellenir (doğrudan test) | Engellenir (kısmen test) | Engellenir (kod incelemesi) | Tespit edilir | Kapsam dışı | Toplam |
|---|---|---|---|---|---|---|
| Yönetici | 6 | – | 1 | 1 | – | 8 |
| Bölge görevlisi | 7 | – | – | 1 | 1 | 9 |
| Seçmen | 5 | 1 | – | – | – | 6 |
| Rolü olmayan kişi | 3 | 2 | – | 1 | – | 6 |
| Ağ ve sözleşme kodu | – | – | 3 | 1 | – | 4 |
| Kapalı zarfa özgü tehditler | 5 | – | 1 | 2 | 1 | 9 |
| Genel tehditler | – | – | – | – | 6 | 6 |
| Toplam | 26 | 3 | 5 | 6 | 8 | 48 |

Üç tehdit kısmen sınanmıştır. İkinci oyun başka bir bölgeden verilmesi ve başka bir seçmenin yerine oy verilmesi, sözleşmeye bu biçimde gönderilemez, çünkü *oyVer* işlevi bölge ya da seçmen adresi almaz. Testler yalnızca aynı pusulada ikinci oyu ve kayıtsız bir adresin oy vermesini dener. Sistemin çok büyük verilerle tıkanması tehdidinde ise bir seçimin içindeki sınırlar denenmiştir. Açılabilecek seçim sayısında sınır yoktur ve bunun etkisi ölçülmemiştir.

Kalan beş tehdit için test yoktur, değerlendirme kod incelemesine dayanır. Sözleşmede verilmiş bir oyu değiştiren ya da silen işlev bulunmaz. Sonradan arka kapı eklenmesi sözleşmenin güncellenememesiyle, sayaç taşması dilin taşma denetimiyle, yeniden giriş saldırısı dış çağrı bulunmamasıyla engellenir sayılmıştır. Zarf içeriğinin tahmin edilmesine karşı 32 baytlık rastgele şifreye güvenilmektedir. Bu beş değerlendirme deneyle gösterilmemiştir.

Testler yalnızca denenen senaryoları kapsar. Bir tehdidin engellenir sınıfında olması, her koşulda olanaksız olduğu anlamına gelmez. Listedeki bazı tehditler birbirine yakın olduğundan 48 sayısı da birbirinden bağımsız 48 saldırıyı göstermez.

Tespit edilir sınıfındaki altı tehdidin üçünde zincirdeki kayıt durumu görünür kılar ve bu, testlerle gösterilmiştir. Yönetici oylama başlamadan saatleri değiştirebilir, görevli listeyi yeniden yükleyerek bir seçmeni çıkarabilir. İki işlem de olay kaydı bırakır. Seçmenin zarfını bilerek açmaması da atılan ve açılan zarf sayılarından anlaşılabilir. Diğer üç tehditte kayıt tek başına yeterli değildir. Sahte bir web sitesinin oyu yanlış iletmesi, ancak seçmen kaydı başka bir araçla okursa fark edilir. Blok zamanının oynatılması ve açma kodunun çalınması ise zincirdeki kayıttan anlaşılamaz. Bu iki tehdit 3.7 başlığındaki tespit edilir tanımını tam olarak karşılamamaktadır.

Kapsam dışında kalan sekiz tehdit, sözleşmenin çözemediği sorunları gösterir. Bunlar listeye gerçek bir kişiye ait olmayan adres yazılması, cüzdanın kime ait olduğunun bilinmemesi, oy ile adres arasındaki bağ, açık oyda ara sonucun hesaplanabilmesi, baskı ve oy satın alma, özel anahtarın çalınması, açma kodunun kaybolması ve işlem ücretidir.

Listenin üç eksiği vardır. Birincisi, tek bir görevlinin bütün seçimi durdurabilmesi ayrı bir tehdit olarak yer almamaktadır. Bir bölgenin listesi eksik kaldığında seçimde kimse oy veremez. Yapılan denemede oylama başladıktan sonra listenin tamamlanması, saatlerin ertelenmesi ve seçimin iptal edilmesi reddedilmiştir. Yönetici bu duruma ancak oylama başlamadan önce müdahale edebilir. İkincisi, işlem sırasının etkisi listede bulunmamaktadır. Üçüncüsü, oy işlemlerinin blok üreticisi tarafından geciktirilmesi ya da bloğa alınmaması ele alınmamıştır. Bu durum tek düğümlü yerel ağda incelenemez.

Tehdit listesi hazırlanırken blok üreticisinin blok zamanını birkaç saniye değiştirebileceği varsayılmıştır. Güncel Ethereum belirtiminde blok zamanı zaman dilimine bağlı olduğundan (Ethereum Foundation, 2026) bu varsayım gereğinden temkinlidir. SandikPlatformu için böyle bir liste hazırlanmamıştır. Bu sözleşmeye ilişkin bulgular, 5.1 başlığındaki testler ve denemelerle sınırlıdır.

## 5.3 İşlem Maliyetleri

İki sözleşmenin işlem maliyetleri aynı yerel ağda ve aynı derleyici ayarlarıyla ölçülmüştür. Bu başlıkta ayrıca seçmen kaydının sözleşmede saklanmasının maliyeti, önceki sürümle karşılaştırılmıştır.

### 5.3.1 OylamaPlatformu

Ölçülen başlıca işlemler Tablo 5.6’da verilmiştir. Seçim, bölge ve pusula kurulumunda en çok gas harcayan işlem 50 seçenekli pusulanın eklenmesidir. Oy verme maliyeti, yazılan alanın daha önce kullanılıp kullanılmadığına göre değişir. Bir pusuladaki ilk oy dört sayacı da sıfırdan başlattığı için, aynı seçeneğe verilen sonraki oydan 68.400 gas daha fazla harcar.

Tablo 5.6: OylamaPlatformu’nda ölçülen işlem maliyetleri

<!-- genislik: 10.7 4.8 -->
| İşlem | Gas |
|---|---|
| Sözleşmenin yüklenmesi | 2.816.543 |
| Açık oylu seçim oluşturma | 116.014 |
| Kapalı zarflı seçim oluşturma | 145.062 |
| Bölge ekleme, seçimin ilk bölgesi | 141.203 |
| Pusula ekleme, 5 seçenek, sonraki pusula | 274.858 |
| Pusula ekleme, 50 seçenek, sonraki pusula | 1.647.419 |
| 500 adresin kaydedilmesi | 11.918.953 |
| Oy verme, pusuladaki ilk oy | 158.732 |
| Oy verme, aynı seçeneğe sonraki oy | 90.332 |
| Zarf atma, sonraki zarf | 122.404 |
| Zarf açma, aynı seçeneğe sonraki açılış | 84.743 |

Kapalı zarfta seçmen başına iki işlem gönderilir. Sonraki oylar için zarf atma ve açma toplamı 207.147 gas, açık oyun maliyeti ise 90.332 gas’tır. Buna göre kapalı zarf, açık oyun 2,29 katı gas harcar.

### 5.3.2 SandikPlatformu

SandikPlatformu’nun ölçüm sonuçları Tablo 5.7’de verilmiştir. Maliyet, işlemin seçimdeki ilk sandığa mı yoksa sonraki bir sandığa mı ait olduğuna göre değişir. İlk sandıkta sayaçlar ve pusulanın toplamları sıfırdan başladığı için daha çok gas harcanır. Üç üyeli ve onay eşiği iki olan bir kurulda, beş seçenekli bir pusulanın tutanağı iki girişle ilk sandıkta 628.158, sonraki sandıkta 491.358 gas harcayarak kesinleşmiştir. İlk giriş oy sayılarını sözleşmeye yazar. İkinci giriş sayıları yeniden yazmaz, buna karşılık tutanağı kesinleştirir ve pusulanın toplamlarını günceller.

Tablo 5.7: SandikPlatformu’nda ölçülen işlem maliyetleri

<!-- genislik: 10.7 4.8 -->
| İşlem | Gas |
|---|---|
| Sözleşmenin yüklenmesi | 2.437.183 |
| Seçim oluşturma | 117.194 |
| Sandık ekleme, 3 üyeli kurul, ilk sandık | 326.580 |
| Sandık ekleme, 3 üyeli kurul, sonraki sandık | 292.380 |
| Sandık ekleme, 5 üyeli kurul, sonraki sandık | 385.084 |
| Pusula ekleme, 5 seçenek, sonraki pusula | 263.223 |
| Tutanak, 5 seçenek, ilk üyenin girişi | 266.513 |
| Tutanak, 5 seçenek, kesinleştiren giriş, ilk sandık | 361.645 |
| Tutanak, 5 seçenek, kesinleştiren giriş, sonraki sandık | 224.845 |
| Tutanağın toplamı, 5 seçenek, ilk sandık | 628.158 |
| Tutanağın toplamı, 2 seçenek, sonraki sandık | 395.845 |
| Tutanağın toplamı, 5 seçenek, sonraki sandık | 491.358 |
| Tutanağın toplamı, 50 seçenek, sonraki sandık | 1.924.071 |

Sonraki sandıklarda kurul beş üyeli ve eşik üç olduğunda aynı tutanak 616.345 gas harcamıştır. Bu değer, üç üyeli ve eşiği iki olan kuruldakinin 1,25 katıdır. Kurul büyüklüğü ile eşik birlikte değiştirildiğinden ikisinin etkisi ayrı ayrı bilinmemektedir. Üç üyeli kurulda ikinci üye farklı sayı girip üçüncü üye uyuşmazlığı çözdüğünde toplam 751.275 gas olmuştur. Farklı her sonuç sözleşmeye ayrıca yazıldığından uyuşmazlık, harcanan gas’ı artırmıştır.

### 5.3.3 Seçmen Kaydının Sözleşmede Saklanması

Oy hakkının Merkle köküyle denetlendiği 0.2.0 sürümü, aynı araçlarla ve aynı derleyici ayarlarıyla yeniden ölçülmüştür. İki sürümün karşılaştırması Tablo 5.8’de verilmiştir.

Tablo 5.8: Merkle kökü kullanan sürüm ile seçmen kaydını saklayan sürümün maliyeti

<!-- genislik: 6.5 3.0 3.0 3.0 -->
| Ölçüm | 0.2.0 (Merkle kökü) | 0.3.1 (sözleşmede kayıt) | Değişim |
|---|---|---|---|
| 500 adresin tek işlemde yüklenmesi | 481.370 | 11.918.953 | 24,8 kat |
| 1.000 adreslik listenin toplamı | 1.063.065 | 23.906.116 | 22,5 kat |
| Sonraki oy, 1.000 adreslik liste | 98.810 | 90.332 | %8,6 azalma |

Adreslerin sözleşmede saklanması, 1.000 adreslik listenin yüklenmesinde harcanan gas’ı 22,5 katına çıkarmıştır. Buna karşılık oy verirken Merkle kanıtı doğrulanmadığından, bu listede bir oy 8.478 gas daha az harcamıştır. Kanıt liste büyüdükçe uzadığı için bu fark liste büyüklüğüne bağlıdır. Oy verme gas’ındaki azalma 1.000 adreslik listede %8,6, 100 adreslik listede %5,7, 10 adreslik listede %4,2 bulunmuştur.

Toplam etkiyi görmek için aynı seçim iki sürümde de kurulmuş, liste yükleme ile oyların gas’ı toplanmıştır. 1.000 seçmenin üç pusulada oy kullandığı seçimde toplam, yeni sürümde %0,9 daha düşük çıkmıştır. Bir ya da iki pusulada ve üç pusulalı 10 ve 100 seçmenlik seçimlerde ise yeni sürüm daha çok gas harcamıştır. Ayrıca iki maliyeti farklı kişiler üstlenir. Listeyi yetkili yükler, oy işlemini seçmen gönderir.

## 5.4 Ölçeklenebilirlik

Seçmen listesinin yüklenmesine ilişkin sonuçlar Tablo 5.9’da verilmiştir. Seçmen başına maliyet, liste büyüdükçe azalarak yaklaşık 24.000 gas düzeyinde sabitlenmiştir. Bunun nedeni, işlem başına bir kez ödenen sabit maliyetin daha çok adrese bölünmesidir. 1.000 adreslik liste tek işlemle yüklenememiş, 500 ve 250 adreslik parçalarla yüklenmiştir. Parça sayısının artması toplam maliyeti çok az değiştirmiştir.

Tablo 5.9: Seçmen listesinin yüklenme maliyeti

<!-- genislik: 2.4 4.2 2.2 3.5 3.2 -->
| Seçmen | Yükleme biçimi | İşlem | Toplam gas | Seçmen başına gas |
|---|---|---|---|---|
| 10 | Tek işlem | 2 | 396.651 | 39.665 |
| 100 | Tek işlem | 2 | 2.529.459 | 25.295 |
| 500 | Tek işlem | 2 | 12.011.758 | 24.024 |
| 500 | 250 adreslik parçalar | 3 | 12.051.550 | 24.103 |
| 1.000 | Tek işlem | – | Reddedildi | – |
| 1.000 | 500 adreslik parçalar | 3 | 23.906.116 | 23.906 |
| 1.000 | 250 adreslik parçalar | 5 | 23.986.120 | 23.986 |

Eşitlik 3 ile adres başına ek maliyet 23.708 gas, parça başına sabit maliyet yaklaşık 40.104 gas bulunmuştur. Eşitlik 4’e göre bir işleme en çok 705 adres sığar. 700 adreslik bir parça 16.637.515 gas ile kabul edilmiş, 805 adreslik bir işlem gas sınırı nedeniyle reddedilmiştir. Şekil 5.1’de daireler ölçülen değerleri, çizgi Eşitlik 3 ile hesaplanan doğruyu gösterir. Daireler, 3.8.3 başlığında verilen liste parçalarına ve 700 adreslik denemeye aittir. Reddedilen işlem tamamlanmadığından 805 adresi gösteren çarpı işaretinin yüksekliği ölçüm değil, hesaptır. Arayüzün kullandığı 500 adreslik parça, sınırın %71’i kadar gas harcar.

![Şekil 5.1: Tek işlemde kaydedilen adres sayısına göre harcanan gas](sekiller/sekil-5-1.png)

Oy verme maliyeti liste büyüklüğünden etkilenmemiştir. 10, 100, 500 ve 1.000 seçmenlik listelerin tamamında pusuladaki ilk oy 158.732, sonraki oy 90.332 gas harcamıştır. Oy hakkı tek bir kayıt okunarak denetlendiği için bu beklenen bir sonuçtur.

## 5.5 Yöntemlerin Karşılaştırılması

Üç yöntemin tasarım farkları Tablo 3.3’te verilmiştir. Bu başlıkta yöntemler harcanan gas bakımından karşılaştırılmaktadır. Bunun için üç yöntemle aynı büyüklükte seçimler kurulmuş, baştan sona tamamlanmış ve gönderilen bütün işlemlerin gas’ı toplanmıştır. Her seçimde beş seçenekli bir pusula ile tek bir bölge ya da sandık vardır. Kayıtlı seçmenlerin tamamı oy kullanmış, oylar seçeneklere eşit dağıtılmıştır. Sandık tutanağında kurul üç üyeli, onay eşiği ikidir. Geçersiz oy ve uyuşmazlık yoktur. Sözleşmenin yüklenmesi bir kez yapıldığı ve sonraki seçimlerde de kullanıldığı için toplama katılmamıştır.

500 seçmenli seçimin aşamaları Tablo 5.10’da verilmiştir. Kurulum, seçim için bir kez yapılan işlemleri içerir. Diğer aşamalar her seçmen ya da her tutanak girişi için tekrarlanır. Değerler, ilk kez yazılan alanlar, adların uzunluğu ve geçersiz oy sayısı farklı olduğundan Tablo 5.6 ve Tablo 5.7’deki tekil ölçümlerden bir miktar ayrılmaktadır.

Tablo 5.10: 500 seçmenli aynı seçimde üç yöntemin aşamalara göre harcadığı gas

<!-- genislik: 5.9 3.2 3.2 3.2 -->
| Aşama | Açık oy | Kapalı zarf | Sandık tutanağı |
|---|---|---|---|
| Seçim oluşturma | 115.978 | 162.198 | 117.158 |
| Bölge ya da sandık ekleme | 141.203 | 141.203 | 326.580 |
| Pusula ekleme | 308.950 | 308.950 | 297.315 |
| Kurulum (bir kez) | 566.131 | 612.351 | 741.053 |
| Seçmen listesinin yüklenmesi | 12.011.542 | 12.011.542 | – |
| Oy verme ya da zarf atma | 45.376.000 | 61.235.672 | – |
| Zarf açma | – | 42.580.156 | – |
| Kurulun iki tutanak girişi | – | – | 588.334 |
| Tekrarlanan işlemler | 57.387.542 | 115.827.370 | 588.334 |
| Seçimin toplamı | 57.953.673 | 116.439.721 | 1.329.387 |
| Gönderilen işlem sayısı | 505 | 1.005 | 5 |

Sandık tutanağında 1.329.387 gas’lık toplamın 414.473’ü seçimin oluşturulmasına ve pusulanın eklenmesine, 326.580’i sandığın eklenmesine, 588.334’ü iki tutanak girişine aittir. Yalnızca sandığa bağlı son iki kalem 914.914 gas eder. Bu değer seçimin ve pusulanın kurulmasını içermediğinden diğer yöntemlerin toplamıyla karşılaştırılamaz. Karşılaştırmada üç yöntem için de seçimin toplamı kullanılmıştır.

Toplam gas ve toplamın seçmen sayısına bölünmesiyle bulunan normalize edilmiş değer Tablo 5.11’de ayrı ayrı gösterilmiştir. Sandık sayısının etkisini görmek için aynı seçmenlerin beş sandığa dağıtıldığı seçimler de ölçülmüştür.

Tablo 5.11: Seçimin toplam gas’ı ve seçmen sayısına göre normalize edilmiş değeri

<!-- genislik: 5.3 2.6 3.8 3.8 -->
| Yöntem | Seçmen sayısı | Seçimin toplam gas’ı | Toplam gas / seçmen sayısı |
|---|---|---|---|
| Açık oy | 100 | 12.334.818 | 123.348 |
| Açık oy | 500 | 57.953.673 | 115.907 |
| Açık oy | 1.000 | 115.018.795 | 115.019 |
| Kapalı zarf | 100 | 24.096.342 | 240.963 |
| Kapalı zarf | 500 | 116.439.721 | 232.879 |
| Kapalı zarf | 1.000 | 231.910.243 | 231.910 |
| Sandık tutanağı, tek sandık | 100 | 1.329.375 | 13.294 |
| Sandık tutanağı, tek sandık | 500 | 1.329.387 | 2.659 |
| Sandık tutanağı, tek sandık | 1.000 | 1.329.387 | 1.329 |
| Sandık tutanağı, beş sandık | 100 | 4.373.383 | 43.734 |
| Sandık tutanağı, beş sandık | 500 | 4.373.383 | 8.747 |
| Sandık tutanağı, beş sandık | 1.000 | 4.373.383 | 4.373 |

Açık oyda her seçmen bir, kapalı zarfta iki işlem gönderdiği için bu yöntemlerde toplam gas seçmen sayısıyla birlikte artar. 500 seçmenden 1.000 seçmene çıkıldığında eklenen her seçmen toplamı açık oyda ortalama 114.130, kapalı zarfta 230.941 gas artırmıştır. 500 seçmenli seçimde kapalı zarf, açık oyun yaklaşık 2,01 katı gas harcamıştır.

Sandık tutanağında ise seçmen zincire doğrudan işlem göndermez. İşlemleri yönetici ve kurul üyeleri gönderir. Bu nedenle normalize edilmiş değer, bir seçmenin yol açtığı maliyet değildir. Seçmen sayısı değişince toplam neredeyse aynı kalır, yalnızca bölünen sayı değişir. Toplamı artıran, sandık sayısıdır. İkinci sandığın eklenmesi ve tutanağının kesinleşmesi toplamı 760.990 gas artırmıştır. 500 seçmen tek sandık yerine beş sandığa dağıtıldığında normalize edilmiş değer 2.659 gas’tan 8.747 gas’a çıkmaktadır. Toplam gas’ın seçmen ve sandık sayısına göre değişimi Şekil 5.2’de gösterilmiştir. Değerler arasındaki fark büyük olduğu için eksenler logaritmiktir.

![Şekil 5.2: Seçimin toplam gas’ının seçmen sayısına göre değişimi](sekiller/sekil-5-2.png)

Karşılaştırma seçimin büyüklüğü bakımından eşittir, zincirde yapılan iş bakımından ise eşdeğer değildir. Gas farkı, yöntemlerin aynı hizmeti daha az kaynakla verdiği anlamına gelmez. Sandık tutanağında oy verme, seçmen listesinin denetlenmesi ve sayım zincir dışında yapılır. Kâğıt pusulaların basılması, taşınması ve sayılması hesaba katılmamıştır. Tek tek oylar zincirde bulunmadığından seçmen oyunun sayıldığını zincirden doğrulayamaz, sonuç kurula duyulan güvene dayanır. Kapalı zarfın ek gas’ı ise ara sonucun oylama sürerken hesaplanmasını önlemenin karşılığıdır. Gas, ödenecek ücret değildir. Ücret, gas fiyatına bağlı olduğundan hesaplanmamıştır.

## 5.6 Tartışma

Bu başlıkta bulgular güven varsayımları, maliyet ve sonuçların geçerliliği bakımından değerlendirilmekte ve önceki çalışmalarla karşılaştırılmaktadır.

### 5.6.1 Güven Varsayımları

Testler, sözleşmede tanımlı kuralların ihlal edilemediğini denenen senaryolarda göstermiştir. Kapsam dışında kalan tehditler ise sözleşmenin yalnızca kendisine verilen kaydı koruyabildiğini ortaya koymaktadır. Listeye yazılan adresin gerçek bir seçmene ait olup olmadığı, seçmenin cihazının güvenliği ve oy verirken baskı altında olup olmadığı zincirden anlaşılamaz. Park vd. (2021, s. 1), internet üzerinden oylamanın güvenlik risklerinin blokzincir tabanlı sistemlerde de sürdüğünü ve blokzincirin yeni sorunlar ekleyebileceğini savunmaktadır. Bu çalışmanın bulguları bu görüşle çelişmemektedir. Benabdallah vd. (2022, s. 70756) tarafından belirtilen merkezî otorite gereksinimi de seçmen listesini yükleyen yetkilide görülmektedir.

Merkle kökünden vazgeçilmesiyle yetkili, yayımlanan listede görünmeyen bir adrese oy hakkı veremez duruma gelmiştir. Ancak listeye kimin yazılacağına yine kendisi karar verir. Bu nedenle değişiklik yetkiliye duyulan güveni kaldırmamış, yaptığı kaydı görünür kılmıştır. Onur ve Yurdakul (2023, bölüm 5.2) aynı sorunu kökün doğru hesaplandığını gösteren sıfır bilgi ispatıyla azaltmayı önermektedir. Bu çalışmadaki çözüm daha yalındır, buna karşılık listenin yüklenmesinde harcanan gas, ölçülen 1.000 adrese kadar seçmen sayısıyla yaklaşık doğrusal artmıştır.

Rivest (2008, s. 3759), yazılımdaki fark edilmeyen bir hatanın seçim sonucunda fark edilemeyen bir hataya yol açmadığı sistemleri yazılımdan bağımsız olarak tanımlamaktadır. Açık oyda ve kapalı zarfta seçmen oyunu bir web arayüzüyle verir. Arayüz seçimi yanlış iletirse seçmen bunu ancak kaydı başka bir araçla okuyarak fark edebilir. Sandık tutanağında ise kâğıt pusulalar ayrı bir kayıt olarak kalır. Yine de platform yeniden sayım süreci içermediğinden bu özelliğin sağlandığı söylenemez.

Sandık tutanağında güven, kurulun birden çok üyesine dağıtılmıştır. Lie vd. (2024, s. 325) Endonezya için geliştirdikleri sistemde her sandık için tek bir yetkili cüzdanın bir kez sonuç girmesine izin vermektedir. Bu çalışmada ise tutanak, belirlenen sayıda üye aynı sonucu girdiğinde kesinleşir, farklı girişler uyuşmazlık olarak görünür. Bu yapının yanlış girişlere karşı sağladığı koruma onay eşiğine bağlıdır. Üç üyeli kurulda iki üyenin yanlış girişi, eşik iki iken kesinleşmiş, eşik üç iken kesinleşmemiştir. Önlenemeyen durum, eşik sayısı kadar üyenin anlaşarak aynı yanlış sonucu girmesidir. Eşiğin kurulun tamamı olarak seçilmesi bu olasılığı azaltır, ancak tek bir üyenin farklı girişi ya da hiç giriş yapmaması tutanağın kesinleşmesini engeller.

Eşik, işlem sırasının etkisini de değiştirmektedir. Her üyenin bir giriş yaptığı denemelerde, eşik kurulun yarısını aştığında sonuç sıradan etkilenmemiştir. Üyeler girişlerini düzelttiğinde ise yarıyı aşan bazı eşiklerde de aynı girişler sıraya göre iki farklı sonuç vermiştir (Tablo 5.4). Bunlardan biri, arayüzdeki formun varsayılan eşiği olan iki onayla çalışan üç üyeli kuruldur. Kesinleşen sonucun işlemlerin sırasına göre değişmesi, Luu vd. (2016, bölüm 3.1) tarafından işlem sırasına bağımlılık olarak tanımlanmaktadır. Denenen senaryolara göre, girişlerin düzeltilebildiği mevcut tasarımda eşiğin kurulun yarısını aşması sıraya bağımlılığı tek başına gidermemektedir. Gerçek ağda işlemlerin hangi sırayla işleneceği incelenmemiştir.

### 5.6.2 Maliyet ve Sağlanan Özellikler

Karşılaştırılan iki çalışmada, seçmenin gönderdiği işlemler için daha yüksek gas değerleri bildirilmiştir. McCorry vd. (2017, Tablo 1), 40 katılımcılı bir oylamada seçmenin kayıt, taahhüt ve oy işlemlerinin toplam 3.323.642 gas harcadığını belirtmektedir. Onur ve Yurdakul (2023, bölüm 7), on adaylı bir oylamada taahhüt ve açma işlemleri için oy başına yaklaşık 420.000 gas bildirmektedir. Bu çalışmada seçmenin gönderdiği işlemler açık oyda 90.332, kapalı zarfta 207.147 gas harcamıştır. Bu iki değer sonraki oylara aittir ve yetkilinin yüklediği listeyi içermez.

Bu fark bir üstünlük olarak yorumlanmamalıdır. McCorry vd.’nin protokolü oyları sonradan da gizli tutar, Onur ve Yurdakul’un protokolü seçmenin kimliğini gizler. Bu platform iki özelliği de sağlamaz. Ölçümler ayrıca farklı yıllarda, farklı ağ kuralları ve pusula türleriyle yapılmıştır.

Kapalı zarfın gizliliği oylama süresiyle sınırlıdır ve seçmenin ikinci bir işlem göndermesini gerektirir. Li vd. (2022), oyunu tamamlamadan ayrılan seçmenlerin adillik sorunu doğurduğunu belirtmekte ve bu oylar için bir kurtarma aşaması önermektedir. Platformda böyle bir aşama yoktur, açılmayan zarf sayılmaz. Bu nedenle kapalı zarfta katılım, atılan zarfla değil açılan zarfla sonuca yansır.

Ölçülen seçimlerin tamamında en az gas harcayan yöntem sandık tutanağıdır. Farkın büyüklüğü, bir sandığa düşen seçmen sayısına bağlıdır. Bu sonuç yalnızca zincire yazılan işlemler için geçerlidir ve yöntemlerin toplam maliyetini göstermez.

### 5.6.3 Sonuçların Geçerliliği

Bulguların genellenmesini sınırlayan dört nokta vardır. Birincisi, testler yazılan senaryoları kapsar. SandikPlatformu’nda satır ve ifade kapsaması %100 olduğu hâlde iki sınırlılık, kapsama ölçümüyle değil, kodun incelenmesi ve ek testlerle belirlenmiştir. Bu durum, yüksek kapsamanın testlerin etkili olduğunu göstermediğini belirten Inozemtseva ve Holmes (2014, bölüm 8) ile uyumludur. Mutasyon testi ve statik çözümleme yapılmadığından benzer eksiklerin bulunmadığı söylenemez.

İkincisi, ölçümler yerel ağda yapılmıştır. Harcanan gas, aynı sözleşme kodu, başlangıç durumu, işlem verisi ve ağ kuralları için değişmez. SandikPlatformu ölçümü ve üç yöntemin baştan sona ölçümü ikişer kopyada yinelenmiş ve aynı sonuçları vermiştir. İşlem verisi değiştiğinde küçük farklar görülmüştür. Buna karşılık ödenecek ücret, işlemin bloğa girme süresi ve eşzamanlı kullanıcıların etkisi bilinmemektedir.

Üçüncüsü, ölçümler 1.000 seçmenle sınırlıdır. Daha büyük seçimlerde harcanan gas’ın aynı oranda artması beklenir, ancak bu denenmemiştir. Aynı artış sürerse 1.000.000 seçmenlik listenin yüklenmesi yaklaşık 24 milyar gas ve 500 adreslik parçalarla 2.000 işlem gerektirir. Tek pusulada verilecek 1.000.000 açık oy ise yaklaşık 90 milyar gas harcar. Bu değerler ölçüm değil, uzatmadır. Bu büyüklükte bir seçimin gerçek ağda yürütülüp yürütülemeyeceği bu çalışmanın ölçümlerinden çıkarılamaz.

Dördüncüsü, tehdit değerlendirmesi projeyi geliştiren tarafça yapılmış, bağımsız bir inceleme yapılmamıştır. SandikPlatformu için tehdit listesi de yoktur.

Bu sınırlarla birlikte çalışma, üç yöntemin harcadığı gas’ı aynı büyüklükteki seçimlerde ölçmüş ve seçmen kaydının sözleşmede saklanmasının maliyetini belirlemiştir. Yöntemler arasındaki gizlilik ve doğrulanabilirlik farkları ise ölçüme değil, tasarıma ve testlere dayanmaktadır.
