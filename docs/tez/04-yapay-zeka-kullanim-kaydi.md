# Üretken Yapay Zekâ Kullanım Kaydı

> Başlangıç 22.12.2026 · Bu kayıt, tezin 3.10 alt başlığındaki beyanın dayanağıdır. Her oturumdan sonra güncellenir. Beyanın son metnini öğrenci yazar.
> Dayanak: Yükseköğretim Kurulu (2024), *Yükseköğretim Kurumları Bilimsel Araştırma ve Yayın Faaliyetlerinde Üretken Yapay Zekâ Kullanımına Dair Etik Rehber* [K62]. Bu belgede sayfa numaraları rehberin 8 sayfalık resmî ekine göredir.

## 1. Rehberin bu çalışmayı ilgilendiren hükümleri

| Hüküm | Rehberde | Bu çalışmada nasıl karşılanıyor |
|---|---|---|
| Yapay zekâya yaptırılan işler araştırmacı tarafından özenle gözden geçirilmeli; ortaya çıkan ürünün (metin, kod, sonuç vb.) yasal ve etik sorumluluğu alınmalı | s. 1 | Öğrenci her çıktıyı denetler; kayıtta "öğrencinin denetimi" sütunu |
| Kullanım kapsamı "hipotez geliştirme, tartışma, yorumlama ve uygulama gibi" üst düzey aşamaları içermemeli; kullanımın araştırmacının katkısını ortadan kaldırıp kaldırmadığı incelenmeli | s. 1 | Tartışma, yorum ve sonuç öğrencinin; **yazılımın yapay zekâ desteğiyle yazılması danışmanla görüşülecek (§3)** |
| Şeffaflık: yapay zekânın hangi işlevlerinin, araştırmanın hangi aşamalarında ve ne boyutta kullanıldığı açıkça ilan edilmeli | s. 3 | Bu kayıt ve 3.10 |
| Yapay zekâ kullanılan bölümler yöntem kısmında açıklanmalı | s. 3–4 | 3.10 |
| Yapay zekâ yazar olamaz; çalışma yazarın özgün görüş ve bulgularından oluşmalı | s. 6 | Yazar yalnızca öğrenci |
| Literatür taramasında kullanılabilir, ancak uydurma kaynak, kalite değerlendirmesi eksikliği ve taraflılık riskine karşı dikkatli olunmalı | s. 6 | Her künye Crossref ve doi.org ile denetlendi; tam metni okunmayan kaynaklar sınırlı kullanımda (literatür değerlendirmesi §1–2) |
| Hangi aracın, ne zaman, çalışmanın hangi aşamasında kullanıldığı ve aracın sürümü belirtilmeli; içerik gözden geçirilmeli | s. 7 (Sıkça Sorulan Sorular 9) | §2'deki tablo |
| İçeriğin doğruluğu kullanıcının sorumluluğundadır; sonuç ve argümanların sorumluluğu araştırmacıya aittir | s. 8 | 3.10'daki sorumluluk cümlesi |

## 2. Kullanım kaydı

**Araç:** Claude Opus 5.5 (model kimliği `claude-opus-5-5`), Anthropic. Claude masaüstü uygulamasının Claude Code bölümü üzerinden. Uygulama sürümleri oturum kayıtlarına göre 2.1.326–2.1.354.
**Dayanak:** Bilgisayardaki yerel oturum kayıtları (10 oturum; bütün yanıtlarda aynı model). Oturum kayıtları silinmemeli; danışman isterse gösterilebilir.

| Dönem | Aşama | Yapay zekânın yaptığı | Öğrencinin rolü ve denetimi |
|---|---|---|---|
| 21.11.2026 – 28.11.2026 | Planlama, ana sözleşme (OylamaPlatformu 0.1.0–0.3.1) ve web arayüzü (ilk arayüz işlemesi `3f0ee33`, 21.11.2026) | Plan taslağı; sözleşme kodu, testler, arayüz kodu, demo ve ölçüm betikleri, belgeler (`docs/PLAN.md` §2: "Kodu Claude yazar") | *Öğrenci dolduracak:* özellik kararları, plan onayı, değişiklik kararları, testlerin çalıştırılması |
| 16.12.2026 – 19.12.2026 | Sandık yöntemi (SandikPlatformu 0.1.0 `936c64f`; sitedeki Sandık bölümü `42e866b`) ve arayüz tasarım yenilemesi | Sözleşme ve arayüz kodu, testler, belgeler | *Öğrenci dolduracak:* istenen özellikler, deneme ve geri bildirim |
| 19.12.2026 sonrası | Arayüz düzeltmeleri, eğitim amaçlı anlatımlar | Kod değişiklikleri; projenin öğrenciye anlatılması | *Öğrenci dolduracak* |
| 21.12.2026 | Tez Aşama 1: plan | Yazım kılavuzunun incelenmesi, bölüm planı | Planın incelenmesi |
| 21.12.2026 | Tez Aşama 2: literatür | Kaynak arama, künye denetimi, ilgili bölümlerin okunması, karşılaştırma taslağı, literatür matrisi | Denetim isteği (7 madde); koşullu onay |
| 22.12.2026 | Tez Aşama 2 denetimi | DOI yeniden denetimi, tam metin arama ve okuma, 298 sayılı Kanun ve YÖK rehberi doğrulaması, test kanıtının yeniden üretilmesi | Sonuçların incelenmesi; koşullu onay |
| 22.12.2026 | Tez Aşama 3: Bölüm 1 ve 3 taslak planları | Alt başlık planı, kaynak ve proje verisi eşlemesi, eksiklerin listelenmesi; **paragraf metni yazılmadı** | *Öğrenci dolduracak* |
| 22.12.2026 | Tez Aşama 3: Bölüm 1 GİRİŞ metni (model: Claude Opus 5.6, `claude-opus-5-6`) | **Bölümün tam metnini yazdı:** problem, amaç, önem, kapsam, sınırlılıklar; Word biçimlendirmesi ve dayanak listesi | Metnin yazılmasını istedi; inceleme ve düzeltmeler: *öğrenci dolduracak* |
| 22.12.2026 | Bölüm 1, sürüm 2 (Claude Opus 5.6) | Atıfların kaynak metinlerinde denetimi, metnin düzeltilmesi; beyanın Giriş'ten ayrılması | Sekiz maddelik düzeltme isteği; kapsam kararı |
| 22.12.2026 | Tez Aşama 3: Bölüm 3 MATERYAL VE YÖNTEM metni (Claude Opus 5.6) | **Bölümün tam metnini yazdı;** yedi şekli çizdi, dört eşitliği ve beş tabloyu hazırladı; kodu satır satır okuyup iddia–kod kaydını çıkardı; gas ölçümlerini yeniden çalıştırdı; kaynak yerlerini denetledi | Giriş'i onayladı; projeye sadakat kuralını koydu. İnceleme: *öğrenci dolduracak* |
| 22.12.2026 | Bölüm 3, sürüm 2 (Claude Opus 5.6) | SandikPlatformu'ndaki iki sınırlılık için 12 test yazdı ve çalıştırdı; bütün testleri, kapsamayı ve ölçümleri yineledi; bölümü yedi soruyla denetledi, metni kısalttı ve düzeltti; değerlendirme ve denetim raporunu yazdı. Sözleşme kodunu değiştirmedi | İki sınırlılığın kanıtlanmasını ve yedi soruluk denetimi istedi; kod değişikliğini kendi kararına bıraktı. İnceleme: *öğrenci dolduracak* |
| 22.12.2026 | Bölüm 4 UYGULAMA VE GERÇEKLEŞTİRİM metni (Claude Opus 5.6) | **Bölümün tam metnini yazdı;** kodu okuyup iddia–kod kaydını çıkardı; dört şekil ve dört tablo hazırladı; geçici kopyada demoyu çalıştırıp ekran görüntülerini aldı. Proje kodunu değiştirmedi | Bölüm 3'ü onayladı; proje kodunun değişmemesine karar verdi; demo için izin verdi. İnceleme: *öğrenci dolduracak* |
| 22.12.2026 | Bölüm 5 BULGULAR VE TARTIŞMA metni (Claude Opus 5.6) | **Bölümün tam metnini yazdı.** Geçici kopyalarda SandikPlatformu'nun ve eski 0.2.0 sürümünün gas ölçümünü yaptı; hesapları ve iki grafiği üretti; kaynak yerlerini denetledi. **5.6 Tartışma'yı taslak olarak yazdı.** 1., 3. ve 4. bölümlerde küçük düzeltmeler yaptı | Bölüm 4'ü onayladı; sandık ölçümünü istedi; Tartışma'nın taslak olarak yazılmasını, yorumları kendisinin düzeltmesini seçti. İnceleme ve kendi yorumu: *öğrenci dolduracak* |
| 22.12.2026 | Bölüm 5 denetimi ve düzeltmesi (Claude Opus 5.6) | Kendi yazdığı bölümü denetledi, testleri ve ölçümleri yineledi, üç yöntemi baştan sona ölçtü, onay eşiğini 11.895 sıralamayla denedi. **Önceki metindeki dört önemli hatayı kendisi yapmıştı;** denetim bunları buldu. Onaydan sonra Bölüm 5'i ve Bölüm 3'ün ilgili yerlerini düzeltti. Proje kodunu değiştirmedi | Bölümü onaylamayıp bağımsız denetim istedi, düzeltmelerin kapsamını belirledi. Tartışma'daki yedi konuda kendi görüşü: *öğrenci dolduracak* |
| 22.12.2026 | Bölüm 2 LİTERATÜR ÖZETİ metni (Claude Opus 5.6) | **Bölümün tam metnini ve iki karşılaştırma tablosunu yazdı.** Her iddiayı kaynağın metninde yeniden buldu; tam metni okunamayan beş kaynağı öğrencinin isteğiyle çıkardı, tam metni açık iki kaynak ekledi | Bölüm 5'i onayladı, Bölüm 2'ye geçilmesini istedi; tam metni okunmayan kaynakların çözülmesini istedi. İnceleme: *öğrenci dolduracak* |
| 22.12.2026 | Bölüm 6 SONUÇ VE ÖNERİLER ve Bölüm 7 metinleri (Claude Opus 5.6) | **İki bölümün tam metnini yazdı.** Sayıları önceki bölümlerle karşılaştırdı, öğrencinin değerlendirmesi gereken altı yeri Word'de kenar yorumuyla işaretledi. Kaynakçalara incelenen sürüm bilgisini ekledi | Bölüm 2'yi onayladı; iki bölümün bulgulara dayanarak yazılmasını, kişisel görüş uydurulmamasını istedi. Değerlendirmeleri: *öğrenci dolduracak* |
| 22.12.2026 | Ön bölümler, ekler ve birleştirme (Claude Opus 5.6) | **Ön Söz’ün genel cümlelerini, Özet ve Abstract’ı, simgeler ve kısaltmalar dizinini yazdı;** üç eki hazırladı, iş akış şemasını çizdi; bölümleri kılavuza göre tek Word ve PDF dosyasında birleştirdi, biçim denetimini yaptı. Onaylı bölümlerde küçük ifade değişiklikleri yaptı ([kayıt](92-birlestirme-kaydi.md)) | Bölüm 6 ve 7’yi onayladı; ön bölümleri ve birleştirmeyi istedi, beş dikkat noktası verdi. İnceleme: *öğrenci dolduracak* |
| 22.12.2026 | Teslim hazırlığı ve nihai denetim (Claude Opus 5.6) | Ön Söz’deki teşekkürü yazdı; tezi kod, testler, ham ölçümler ve kaynaklarla karşılaştırdı; testleri yeniden çalıştırdı; altı noktada metni düzeltti ([rapor](93-nihai-denetim-raporu.md)). Denetlediği metnin çoğunu da kendisi yazdığından bu, bağımsız bir denetim değildir. Proje kodunu değiştirmedi | Nihai denetimi ve kapsamını istedi; teşekkürün yalnızca danışmana yönelik olmasını istedi. İnceleme: *öğrenci dolduracak* |

**Tarih notu:** Git kaydındaki tarihler 19.12.2026 sonrasında bilgisayar saati nedeniyle sıralı değil ([03-proje-verileri.md](03-proje-verileri.md) tarih uyarısı). Yukarıdaki dönemler oturum kayıtlarının ilk ve son zaman damgalarından alınmıştır; kesin dönem için oturum kayıtları esas alınmalıdır.

## 3. Danışmanla görüşülmesi gereken konu

Rehber, yapay zekânın kullanım kapsamının "uygulama" gibi üst düzey aşamaları içermemesini ister (s. 1). Bu projede **kod, testler ve belgeler yapay zekâ desteğiyle yazıldı.** Bir bitirme projesinde uygulama dosyaları da değerlendirmeye girdiği için (BSM421 akış şeması) bunun nasıl beyan edileceği ve değerlendirileceği danışmanın kararıdır. Önerilen sorular:

1. Yazılımın yapay zekâ desteğiyle geliştirilmesi bu dersin kurallarına uygun mu, hangi koşulla?
2. Beyan yalnızca 3.10'da mı olsun, önsözde ya da ayrı bir beyan sayfasında da mı?
3. Öğrencinin katkısı (özellik kararları, tasarım tercihleri, test ve denetim, tez metni) nasıl gösterilmeli?
4. Oturum kayıtlarının bir kısmının ek olarak verilmesi istenir mi?

Bu görüşme yapılmadan 3.10'un son metni yazılmamalı. Görüşmenin sonucu bu bölüme tarihiyle eklenmeli.

## 4. Tez metninde yapay zekânın kullanılmayacağı yerler

Rehberin s. 1 hükmüne ve öğrencinin talimatına (22.12.2026) göre:

- ~~Problem cümlesi, ana fikir ve amaçlar~~ 22.12.2026'da öğrencinin isteğiyle değişti: bu metinleri yapay zekâ yazdı, öğrenci inceleyecek. Beyan buna göre yazılmalı
- 5.6 Tartışma: ~~yapay zekâ yazmayacak~~ 22.12.2026'da öğrencinin seçimiyle değişti: taslağı yapay zekâ yazdı, öğrenci okuyup kendi yorumuyla düzeltecek. Beyan buna göre yazılmalı
- 6. Sonuç ve Öneriler: ~~ulaşılan sonuçlar ve öneriler~~ 22.12.2026'da öğrencinin isteğiyle değişti: metni yapay zekâ önceki bölümlerin bulgularından yazdı, öğrenci kendi değerlendirmesini ekleyecek. Beyan buna göre yazılmalı
- Önsöz

Bu bölümlerde yapay zekâ yalnızca öğrencinin yazdığı metnin dil denetimi ve kaynak–iddia tutarlılığı kontrolü için kullanılabilir; bu kullanım da kayda geçirilir.

## 5. 3.10 için beyan iskeleti (öğrenci yazacak)

1. Kullanılan araç, sürüm ve tarih aralığı (§2'deki ilk satırlar).
2. Kullanıldığı aşamalar: yazılım geliştirme, literatür tarama ve künye denetimi, bölüm planlaması, dil düzenlemesi. Her biri için bir cümle.
3. Öğrencinin denetimi: testlerin çalıştırılması, kaynakların okunması ("Okudum mu?" sütunu), kodun incelenmesi.
4. Kullanılmayan aşamalar (§4).
5. Sorumluluk cümlesi: "Tezde yer alan bilgilerin doğruluğu ve sonuçların sorumluluğu yazara aittir."
