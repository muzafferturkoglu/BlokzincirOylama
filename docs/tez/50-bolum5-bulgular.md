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

3.4.2 başlığında verilen sekiz kuralın her biri, kuralı ihlal eden işlemlerle denenmiştir. Bu denemelerden örnekler Tablo 5.2’de gösterilmiştir. Tablodaki bütün işlemler sözleşme tarafından reddedilmiştir.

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

İki sözleşmede de satır ve ifade kapsaması %100’dür. Kodun her satırı testlerde en az bir kez çalışmıştır. Dal kapsaması ölçülmediğinden, koşulların bütün sonuçlarının denendiği söylenemez.

### 5.1.2 Arayüz Testleri ve Kod Denetimi

Altı dosyadaki 44 arayüz testinin tamamı geçmiştir. Testler yardımcı işlevlerle sınırlıdır, sayfaların görünümünü ve cüzdan akışını kapsamaz. Testlerin beşi, tutanak girişlerinden sonucu yeniden hesaplayan ve güncel sayfalarda kullanılmayan bir işlevi sınar. ESLint taramasında hata bulunmamış, altı uyarı verilmiştir. Uyarıların tamamı, geliştirme sırasında sayfanın hızlı yenilenmesiyle ilgilidir.

### 5.1.3 SandikPlatformu’nda Belirlenen İki Sınırlılık

İlk denemede SandikPlatformu’na içinde aynı ad iki kez geçen Ayşe, Mehmet, Ayşe seçenekleriyle bir pusula gönderilmiştir. İşlem kabul edilmiş ve üç seçenek saklanmıştır. Aynı liste OylamaPlatformu’nda *AyniSecenekIkiKez* hatasıyla reddedilmiştir. SandikPlatformu’ndaki pusulada 9, 10 ve 8 oyluk bir tutanak kesinleştirildiğinde en yüksek oy Mehmet’in satırında kalmıştır. Oysa Ayşe adının iki satırdaki toplamı 17’dir. Aynı sayımı satırlara farklı bölen iki üyenin tutanakları ise uyuşmazlık oluşturmuş ve kesinleşmemiştir.

İkinci denemede dört üyeli ve onay eşiği iki olan bir kurul kullanılmıştır. İki üye A, diğer iki üye B sonucunu girmiştir. Dört giriş 24 farklı sırayla gönderilmiş, sonuçlar Tablo 5.3’te verilmiştir. Girişler değişmediği hâlde sıralamaların yarısında A, yarısında B kesinleşmiştir. Belirleyici olan, eşiğe önce hangi sonucun ulaştığıdır.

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

Eşik üçe çıkarıldığında aynı girişlerle 24 sıralamanın hiçbirinde tutanak kesinleşmemiştir. Bir üye girişini düzelttiğinde tutanak üç onayla kesinleşmiştir. Sözleşmenin izin verdiği 15 kurul büyüklüğü ve eşik ikilisinin altısında sonuç işlem sırasına bağlıdır. Bu altı durumun tamamında eşik, kurulun yarısını aşmamaktadır.

## 5.2 Güvenlik Değerlendirmesi

OylamaPlatformu için 48 tehdit değerlendirilmiştir. Tehditlerin gruplara ve sonuçlara dağılımı Tablo 5.4’te verilmiştir.

Tablo 5.4: OylamaPlatformu için değerlendirilen tehditler ve sonuçları

<!-- genislik: 6.1 2.4 2.7 2.5 1.8 -->
| Tehdidin kaynağı | Engellenir | Tespit edilir | Kapsam dışı | Toplam |
|---|---|---|---|---|
| Yönetici | 7 | 1 | – | 8 |
| Bölge görevlisi | 7 | 1 | 1 | 9 |
| Seçmen | 6 | – | – | 6 |
| Rolü olmayan kişi | 5 | 1 | – | 6 |
| Ağ ve sözleşme kodu | 3 | 1 | – | 4 |
| Kapalı zarfa özgü tehditler | 6 | 2 | 1 | 9 |
| Tasarımın kapsamadığı genel tehditler | – | – | 6 | 6 |
| Toplam | 34 | 6 | 8 | 48 |

Engellenen 34 tehdidin 30’u testlerle sınanmıştır. Bunlar arasında başlamış seçimin değiştirilmesi, listede görünmeyen bir adrese oy hakkı verilmesi, iki kez oy kullanılması ve zarfın başka bir seçenekle açılması bulunur. Kalan dört tehdit için test yoktur, değerlendirme tasarım özelliklerine dayanır. Bu özellikler sözleşmenin güncellenememesi, dilin taşma denetimi, dış çağrı bulunmaması ve zarftaki 32 baytlık rastgele şifredir.

Tespit edilebilen altı tehditte sözleşme işlemi engelleyemez, ancak zincirdeki kayıt durumu görünür kılar. Örneğin yönetici oylama başlamadan saatleri değiştirebilir, görevli listeyi yeniden yükleyerek bir seçmeni çıkarabilir. İki işlem de olay kaydı bırakır. Seçmenin zarfını bilerek açmaması da bu gruptadır, çünkü atılan ve açılan zarf sayıları karşılaştırılabilir.

Kapsam dışında kalan sekiz tehdit, sözleşmenin çözemediği sorunları gösterir. Bunlar listeye gerçek bir kişiye ait olmayan adres yazılması, cüzdanın kime ait olduğunun bilinmemesi, oy ile adres arasındaki bağ, açık oyda ara sonucun hesaplanabilmesi, baskı ve oy satın alma, özel anahtarın çalınması, açma kodunun kaybolması ve işlem ücretidir.

Tehdit listesi hazırlanırken blok üreticisinin blok zamanını birkaç saniye değiştirebileceği varsayılmıştır. Güncel Ethereum belirtiminde blok zamanı zaman dilimine bağlı olduğundan (Ethereum Foundation, 2026) bu varsayım gereğinden temkinlidir. SandikPlatformu için böyle bir liste hazırlanmamıştır. Bu sözleşmeye ilişkin bulgular, 5.1 başlığındaki testlerle sınırlıdır.

## 5.3 İşlem Maliyetleri

İki sözleşmenin işlem maliyetleri aynı yerel ağda ve aynı derleyici ayarlarıyla ölçülmüştür. Bu başlıkta ayrıca seçmen kaydının sözleşmede saklanmasının maliyeti, önceki sürümle karşılaştırılmıştır.

### 5.3.1 OylamaPlatformu

Ölçülen başlıca işlemler Tablo 5.5’te verilmiştir. Seçim, bölge ve pusula kurulumunda en pahalı işlem 50 seçenekli pusulanın eklenmesidir. Oy verme maliyeti, yazılan alanın daha önce kullanılıp kullanılmadığına göre değişir. Bir pusuladaki ilk oy dört sayacı da sıfırdan başlattığı için, aynı seçeneğe verilen sonraki oydan 68.400 gas daha fazla harcar.

Tablo 5.5: OylamaPlatformu’nda ölçülen işlem maliyetleri

<!-- genislik: 10.7 4.8 -->
| İşlem | Gas |
|---|---|
| Sözleşmenin yüklenmesi | 2.816.543 |
| Açık oylu seçim oluşturma | 116.014 |
| Kapalı zarflı seçim oluşturma | 145.062 |
| Bölge ekleme | 141.203 |
| Pusula ekleme, 5 seçenek | 274.858 |
| Pusula ekleme, 50 seçenek | 1.647.419 |
| 500 adresin kaydedilmesi | 11.918.953 |
| Oy verme, pusuladaki ilk oy | 158.732 |
| Oy verme, aynı seçeneğe sonraki oy | 90.332 |
| Zarf atma, sonraki zarf | 122.404 |
| Zarf açma, aynı seçeneğe sonraki açılış | 84.743 |

Kapalı zarfta seçmen başına iki işlem gönderilir. Sonraki oylar için zarf atma ve açma toplamı 207.147 gas, açık oyun maliyeti ise 90.332 gas’tır. Buna göre kapalı zarf, açık oyun 2,29 katı gas harcar.

### 5.3.2 SandikPlatformu

SandikPlatformu’nun ölçüm sonuçları Tablo 5.6’da verilmiştir. Üç üyeli ve onay eşiği iki olan bir kurulda, beş seçenekli bir pusulanın tutanağı iki girişle toplam 491.358 gas harcayarak kesinleşmiştir. İlk giriş oy sayılarını sözleşmeye yazdığı için daha pahalıdır. İkinci giriş sayıları yeniden yazmaz, buna karşılık tutanağı kesinleştirir ve pusulanın toplamlarını günceller.

Tablo 5.6: SandikPlatformu’nda ölçülen işlem maliyetleri

<!-- genislik: 10.7 4.8 -->
| İşlem | Gas |
|---|---|
| Sözleşmenin yüklenmesi | 2.437.183 |
| Seçim oluşturma | 117.194 |
| Sandık ekleme, 3 üyeli kurul | 292.380 |
| Sandık ekleme, 5 üyeli kurul | 385.084 |
| Pusula ekleme, 5 seçenek | 263.223 |
| Tutanak, 5 seçenek, ilk üyenin girişi | 266.513 |
| Tutanak, 5 seçenek, ikinci üyenin kesinleştiren girişi | 224.845 |
| Tutanağın toplamı, 2 seçenek | 395.845 |
| Tutanağın toplamı, 5 seçenek | 491.358 |
| Tutanağın toplamı, 50 seçenek | 1.924.071 |

Kurul beş üyeli, eşik üç olduğunda aynı tutanağın toplam maliyeti 616.345 gas’a, yani 1,25 katına çıkmıştır. Üç üyeli kurulda ikinci üye farklı sayı girip üçüncü üye uyuşmazlığı çözdüğünde ise toplam 751.275 gas olmuştur. Farklı her sonuç sözleşmeye ayrıca yazıldığından uyuşmazlık, maliyeti eşiğin yükselmesinden daha çok artırmıştır.

### 5.3.3 Seçmen Kaydının Sözleşmede Saklanması

Oy hakkının Merkle köküyle denetlendiği 0.2.0 sürümü, aynı araçlarla yeniden ölçülmüştür. İki sürümün karşılaştırması Tablo 5.7’de verilmiştir.

Tablo 5.7: Merkle kökü kullanan sürüm ile seçmen kaydını saklayan sürümün maliyeti

<!-- genislik: 6.5 3.0 3.0 3.0 -->
| Ölçüm | 0.2.0 (Merkle kökü) | 0.3.1 (sözleşmede kayıt) | Değişim |
|---|---|---|---|
| 500 adresin tek işlemde yüklenmesi | 481.370 | 11.918.953 | 24,8 kat |
| 1.000 adreslik listenin toplamı | 1.063.065 | 23.906.116 | 22,5 kat |
| Oy verme, sonraki oy | 98.810 | 90.332 | %8,6 azalma |

Adreslerin sözleşmede saklanması liste yüklemeyi 22,5 kat pahalılaştırmıştır. Buna karşılık oy verirken Merkle kanıtı doğrulanmadığından her oy 8.478 gas daha ucuzdur. Bu iki değere göre, seçmen başına üç ya da daha çok pusulada oy kullanılan 1.000 seçmenlik bir seçimde toplam maliyet yeni sürümde daha düşük olur. Bu sonuç ölçülen değerlerden hesaplanmıştır. Ayrıca iki maliyeti farklı kişiler öder. Listeyi yetkili yükler, oy işlemini seçmen gönderir.

## 5.4 Ölçeklenebilirlik

Seçmen listesinin yüklenmesine ilişkin sonuçlar Tablo 5.8’de verilmiştir. Seçmen başına maliyet, liste büyüdükçe azalarak yaklaşık 24.000 gas düzeyinde sabitlenmiştir. Bunun nedeni, işlem başına bir kez ödenen sabit maliyetin daha çok adrese bölünmesidir. 1.000 adreslik liste tek işlemle yüklenememiş, 500 ve 250 adreslik parçalarla yüklenmiştir. Parça sayısının artması toplam maliyeti çok az değiştirmiştir.

Tablo 5.8: Seçmen listesinin yüklenme maliyeti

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

Eşitlik 3 ile adres başına ek maliyet 23.708 gas, parça başına sabit maliyet yaklaşık 40.104 gas bulunmuştur. Eşitlik 4’e göre bir işleme en çok 705 adres sığar. 700 adreslik bir parça 16.637.515 gas ile kabul edilmiş, 805 adreslik bir işlem gas sınırı nedeniyle reddedilmiştir. Şekil 5.1’de ölçülen değerler ile hesaplanan doğru birlikte gösterilmiştir. Arayüzün kullandığı 500 adreslik parça, sınırın %71’i kadar gas harcar.

![Şekil 5.1: Tek işlemde kaydedilen adres sayısına göre harcanan gas](sekiller/sekil-5-1.png)

Oy verme maliyeti liste büyüklüğünden etkilenmemiştir. 10, 100, 500 ve 1.000 seçmenlik listelerin tamamında pusuladaki ilk oy 158.732, sonraki oy 90.332 gas harcamıştır. Oy hakkı tek bir kayıt okunarak denetlendiği için bu beklenen bir sonuçtur.

## 5.5 Yöntemlerin Karşılaştırılması

Üç yöntemin tasarım farkları Tablo 3.3’te verilmiştir. Bu başlıkta yöntemler maliyet bakımından karşılaştırılmaktadır. Karşılaştırmada beş seçenekli tek bir pusula ile tek bir bölge ya da sandık ele alınmıştır. Seçimin ve pusulanın kurulması üç yöntemde de gerektiğinden hesaba katılmamıştır. Açık oyda ve kapalı zarfta seçmen listesinin yüklenmesi ile sonraki oyların maliyeti, sandık tutanağında ise üç üyeli kurulu olan bir sandığın eklenmesi ile tutanağın iki girişi toplanmıştır. Tablo 5.9’daki değerler ölçüm değil, ölçülen işlem maliyetlerinden yapılan hesaptır.

Tablo 5.9: Üç yöntemde seçmen başına gas (ölçülen değerlerden hesap)

<!-- genislik: 3.5 4.0 4.0 4.0 -->
| Seçmen sayısı | Açık oy | Kapalı zarf | Sandık tutanağı |
|---|---|---|---|
| 100 | 115.627 | 232.442 | 7.837 |
| 500 | 114.356 | 231.171 | 1.567 |
| 1.000 | 114.238 | 231.053 | 784 |

Açık oyda ve kapalı zarfta her seçmen ayrı işlem gönderdiği için seçmen başına maliyet neredeyse sabittir. Sandık tutanağında zincire yalnızca sandığın toplamı yazıldığından toplam maliyet 783.738 gas’tır ve seçmen sayısıyla değişmez. Bir tutanağın maliyeti yaklaşık 5,4 açık oyun maliyetine eşittir. 500 seçmenli durum için maliyetin bileşenleri Şekil 5.2’de gösterilmiştir.

![Şekil 5.2: 500 seçmenli bir seçimde seçmen başına gas ve bileşenleri](sekiller/sekil-5-2.png)

Maliyet farkı, yöntemlerin aynı hizmeti daha ucuza verdiği anlamına gelmez. Sandık tutanağında tek tek oylar zincirde bulunmadığından seçmen oyunun sayıldığını zincirden doğrulayamaz, sonuç kurula duyulan güvene dayanır. Kapalı zarf ise ek maliyetinin karşılığında ara sonucun oylama sürerken hesaplanmasını önler.

## 5.6 Tartışma

Bu başlıkta bulgular güven varsayımları, maliyet ve sonuçların geçerliliği bakımından değerlendirilmekte ve önceki çalışmalarla karşılaştırılmaktadır.

### 5.6.1 Güven Varsayımları

Testler, sözleşmede tanımlı kuralların ihlal edilemediğini denenen senaryolarda göstermiştir. Kapsam dışında kalan tehditler ise sözleşmenin yalnızca kendisine verilen kaydı koruyabildiğini ortaya koymaktadır. Listeye yazılan adresin gerçek bir seçmene ait olup olmadığı, seçmenin cihazının güvenliği ve oy verirken baskı altında olup olmadığı zincirden anlaşılamaz. Park vd. (2021), internet üzerinden oylamanın güvenlik risklerinin blokzincir tabanlı sistemlerde de sürdüğünü ve blokzincirin yeni sorunlar ekleyebileceğini savunmaktadır. Bu çalışmanın bulguları bu görüşle çelişmemektedir. Benabdallah vd. (2022, s. 70756) tarafından belirtilen merkezî otorite gereksinimi de seçmen listesini yükleyen yetkilide görülmektedir.

Merkle kökünden vazgeçilmesi, güven sorununun bir bölümünü çözmüştür. Yetkili, yayımlanan listede görünmeyen bir adrese artık oy hakkı veremez. Ancak listeye kimin yazılacağına yine kendisi karar verir. Değişiklik yetkiliye duyulan güveni kaldırmamış, yaptığı kaydı eksiksiz görünür kılmıştır. Onur ve Yurdakul (2023, bölüm 5.2) aynı sorunu kökün doğru hesaplandığını gösteren sıfır bilgi ispatıyla azaltmayı önermektedir. Bu çalışmadaki çözüm daha yalındır, buna karşılık liste yükleme maliyeti seçmen sayısıyla doğru orantılı artar.

Rivest (2008, s. 3759), yazılımdaki fark edilmeyen bir hatanın seçim sonucunda fark edilemeyen bir hataya yol açmadığı sistemleri yazılımdan bağımsız olarak tanımlamaktadır. Açık oyda ve kapalı zarfta seçmen oyunu bir web arayüzüyle verir. Arayüz seçimi yanlış iletirse seçmen bunu ancak kaydı başka bir araçla okuyarak fark edebilir. Sandık tutanağında ise kâğıt pusulalar ayrı bir kayıt olarak kalır. Yine de platform yeniden sayım süreci içermediğinden bu özelliğin sağlandığı söylenemez.

Sandık tutanağında güven, kurulun birden çok üyesine dağıtılmıştır. Lie vd. (2024, s. 325) Endonezya için geliştirdikleri sistemde her sandık için tek bir yetkili cüzdanın bir kez sonuç girmesine izin vermektedir. Bu çalışmada ise tutanak, belirlenen sayıda üye aynı sonucu girdiğinde kesinleşir, farklı girişler uyuşmazlık olarak görünür. Denemeler, bu yapının ancak eşik kurulun yarısını aştığında işlem sırasından bağımsız olduğunu göstermiştir. Eşik daha düşük seçilirse kesinleşen sonucu, Luu vd. (2016, bölüm 3.1) tarafından tanımlanan işlem sırasına bağımlılık belirler. Eşik yükseltildiğinde bu sorun ortadan kalkar, fakat üyeler anlaşamazsa tutanak kesinleşmez. Çoğunluğun anlaşarak yanlış sonuç girmesi ise hiçbir eşikle önlenemez.

### 5.6.2 Maliyet ve Sağlanan Özellikler

Literatürde seçmen başına daha yüksek maliyetler bildirilmiştir. McCorry vd. (2017, Tablo 1), 40 katılımcılı bir oylamada seçmenin işlemlerinin toplam 3.323.642 gas harcadığını belirtmektedir. Onur ve Yurdakul (2023, bölüm 7) bir oy için yaklaşık 420.000 gas bildirmektedir. Bu çalışmada açık oy 90.332, kapalı zarf 207.147 gas harcamıştır. Bu fark bir üstünlük olarak yorumlanmamalıdır. McCorry vd.’nin protokolü oyları sonradan da gizli tutar, Onur ve Yurdakul’un protokolü seçmenin kimliğini gizler. Bu platform iki özelliği de sağlamaz. Ölçümler ayrıca farklı yıllarda, farklı ağ kuralları ve pusula türleriyle yapılmıştır.

Kapalı zarfın gizliliği oylama süresiyle sınırlıdır ve seçmenin ikinci bir işlem göndermesini gerektirir. Li vd. (2022), oyunu tamamlamadan ayrılan seçmenlerin adillik sorunu doğurduğunu belirtmekte ve bu oylar için bir kurtarma aşaması önermektedir. Platformda böyle bir aşama yoktur, açılmayan zarf sayılmaz. Bu nedenle kapalı zarfta katılım, atılan zarfla değil açılan zarfla sonuca yansır.

Sandık tutanağının maliyeti seçmen sayısından bağımsız olduğu için seçmen sayısı arttıkça en az gas harcayan yöntem budur. Bu değerlendirme yalnızca zincire yazma maliyeti içindir. Kâğıt pusulaların basılması, taşınması ve sayılması hesaba katılmamıştır.

### 5.6.3 Sonuçların Geçerliliği

Bulguların genellenmesini sınırlayan dört nokta vardır. Birincisi, testler yazılan senaryoları kapsar. SandikPlatformu’nda satır ve ifade kapsaması %100 olduğu hâlde iki sınırlılık, kapsama ölçümüyle değil, kodun incelenmesi ve ek testlerle belirlenmiştir. Bu durum, yüksek kapsamanın testlerin etkili olduğunu göstermediğini belirten Inozemtseva ve Holmes (2014, bölüm 8) ile uyumludur. Mutasyon testi ve statik çözümleme yapılmadığından benzer eksiklerin bulunmadığı söylenemez.

İkincisi, ölçümler yerel ağda yapılmıştır. Harcanan gas, aynı sözleşme kodu, başlangıç durumu ve ağ kuralları için değişmez. SandikPlatformu ölçümü iki ayrı kopyada yinelenmiş ve aynı sonuçları vermiştir. Buna karşılık ödenecek ücret, işlemin bloğa girme süresi ve eşzamanlı kullanıcıların etkisi bilinmemektedir.

Üçüncüsü, seçmen listesi ölçümleri 1.000 adresle sınırlıdır. Daha büyük listelerde maliyetin aynı oranda artması beklenir, ancak bu denenmemiştir. Adres başına 23.708 gas ile 1.000.000 seçmenlik bir listenin yaklaşık 24 milyar gas ve 500 adreslik parçalarla 2.000 işlem gerektireceği hesaplanır. Bu nedenle açık oy ve kapalı zarfın ülke ölçeğindeki bir seçimde bu tasarımla uygulanması, liste yükleme maliyeti yüzünden güç görünmektedir.

Dördüncüsü, tehdit değerlendirmesi projeyi geliştiren tarafça yapılmış, bağımsız bir inceleme yapılmamıştır. SandikPlatformu için kapsamlı bir tehdit listesi de yoktur.

Bu sınırlarla birlikte çalışma, farklı güven varsayımlarına dayanan üç yöntemi aynı ölçüm düzeninde karşılaştırmış ve seçmen kaydının sözleşmede saklanmasının maliyetini ölçmüştür. Sonuçlar, bir seçim için yöntem belirlenirken gizlilik, doğrulanabilirlik ve maliyet arasındaki dengenin nasıl değiştiğini göstermektedir.
