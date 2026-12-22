# Bölüm 3 teknik iddia–kod kaydı. Satır numaraları koddan aranarak yazılır; bulunamayan desen hata verir.
import re,sys,subprocess
sys.stdout.reconfigure(encoding='utf-8')
O='blockchain/contracts/OylamaPlatformu.sol'; N='blockchain/contracts/SandikPlatformu.sol'; F='frontend/src/'; B='blockchain/scripts/'; T='blockchain/test/'
def git(k): return ('git',k)
R=[
('3.1',[
("Plan; roller, sözleşme kuralları, sayfalar, sınırlar ve aşamalar",[git('`docs/PLAN.md` §3–§12; ilk işleme `615e98c`')]),
("Sıra: sözleşme ve testler → ölçümler ve tehdit modeli → gösterim ağı → arayüz",[git('işlemeler `d926422`–`1b33a95` → `c19b8d7`, `77d4861`, `8a47293`, `79357d0` → `5298373` → `3f0ee33`')]),
("Ele alınan sürümler 0.3.1 ve 0.1.0; OylamaPlatformu dört sürümde geliştirildi",[(O,r'SURUM = "0\.3\.1"','SURUM'),(N,r'SURUM = "0\.1\.0"','SURUM')]),
("Her sürüm testleriyle birlikte kaydedildi",[git('`615e98c`–`1b33a95` (0.1.0), `04df77e` (0.2.0), `f34eda8` (0.3.0), `51e1c01` (0.3.1), `936c64f` (SandikPlatformu 0.1.0); her birinde `contracts/` ve `test/` birlikte değişmiş')]),
("Eski sürümde Merkle kökü ile yayımlanan adresler ayrı işlemlerle yazılıyor, eşleşme denetlenmiyordu",[git('`04df77e:OylamaPlatformu.sol`, `secmenListesiBaslat(bolgeId, merkleKoku, secmenSayisi)` ve `secmenleriYayinla` (yalnızca olay)')]),
("SandikPlatformu ayrı bir sözleşmedir; ana sözleşme değiştirilmemiştir",[(N,r'^contract SandikPlatformu','contract SandikPlatformu'),git('`git log -- OylamaPlatformu.sol`: `936c64f` bu dosyayı değiştirmiyor')]),
]),
('3.2',[
("Süreler blok zamanıyla denetlenir",[(O,r'block\.timestamp < secim\.baslangic','_oyHakkiniKontrolEt'),(N,r'block\.timestamp < secim\.bitis\) revert Sayim','_tutanakGirilebilirMi')]),
("Yetki ve oy hakkı `msg.sender` ile denetlenir",[(O,r'_secmenKayitlari\[secimId\]\[msg\.sender\]','_oyHakkiniKontrolEt'),(N,r'_kurulUyesi\[sandikId\]\[msg\.sender\]','_tutanakGirilebilirMi')]),
("Kural sağlanmazsa işlem adlandırılmış bir hatayla geri çevrilir",[git('41 (OylamaPlatformu) + 31 (SandikPlatformu) hata türü, P03')]),
("Her yazma işlemi olay kaydı bırakır",[git('`emit`: OylamaPlatformu’nda 13, SandikPlatformu’nda 7 yerde; 13 + 5 yazma işlevinin hepsi en az bir olay üretiyor')]),
]),
('3.3',[
("Sürümler paket dosyalarında sabit (aralık işareti yok)",[('blockchain/package.json',r'"hardhat": "3','hardhat'),('frontend/package.json',r'"react": "19','react')]),
("Solidity 0.8.28, iyileştirme açık, 200 çalıştırma",[('blockchain/hardhat.config.js',r'version: "0\.8\.28"','solidity'),('blockchain/hardhat.config.js',r'optimizer:','optimizer')]),
("Sözleşmelerde dış kitaplık ve `unchecked` yok",[git('`import` ve `unchecked` sözcükleri iki sözleşmede de aranıp bulunmadı')]),
("Türetilmiş adres = sabit metin ve sıra numarasının Keccak-256 özetinin ilk 20 baytı",[(B+'maliyet-olcumu.js',r'function sahteAdresler','sahteAdresler'),(B+'olceklenebilirlik.js',r'function sahteAdresler','sahteAdresler')]),
("Örnek seçimler: apartman, üç bölgeli genel seçim, kapalı zarflı kulüp, altı sandıklı öğrenci konseyi",[(B+'demo/kur.js',r'Çınar Apartmanı"','kur.js'),(B+'demo/kur.js',r'uy\.secimOlustur\("2028','kur.js'),(B+'demo/kur.js',r'gizliSecimOlustur\(','kur.js'),(B+'sandik/ornekler.js',r'const FAKULTELER','FAKULTELER')]),
("Zincire seçmen adı ya da kimlik numarası yazılmaz",[(O,r'struct SecmenKaydi','SecmenKaydi (yalnızca bölge ve liste sürümü)')]),
]),
('3.4',[
("Seçimi oluşturan adres yönetici olur; platformun sahibi yoktur",[(O,r'function _secimOlustur','_secimOlustur'),(O,r'secim\.yonetici = msg\.sender|yonetici: msg\.sender|yonetici = msg\.sender','yönetici ataması')]),
("Yönetici ya da görevli liste yükler; görevli isteğe bağlıdır",[(O,r'function _listesiDuzenlenebilirBolge','_listesiDuzenlenebilirBolge'),(O,r'function bolgeGorevlisiAta','bolgeGorevlisiAta')]),
("Kural 1: Başladıktan sonra değişiklik ve iptal yok",[(O,r'function _duzenlenebilirSecim','_duzenlenebilirSecim'),(N,r'function _duzenlenebilirSecim','_duzenlenebilirSecim')]),
("Kural 2–4: Kayıt, bölge, tek oy, bütün listeler",[(O,r'function _oyHakkiniKontrolEt','_oyHakkiniKontrolEt')]),
("Kural 5: Aynı adres iki kez ya da iki bölgeye yazılamaz",[(O,r'function secmenleriYayinla','secmenleriYayinla')]),
("Kural 6: Zarf açma koşulları",[(O,r'function zarfAc\(','zarfAc')]),
("Kural 7–8: Tutanak koşulları, kesin tutanak değişmez",[(N,r'function _tutanakGirilebilirMi','_tutanakGirilebilirMi'),(N,r'revert TutanakZatenKesin','TutanakZatenKesin'),(N,r'revert KayitliSecmendenFazlaOy','KayitliSecmendenFazlaOy')]),
]),
('3.5',[
("Arayüz adres ve ABI’yi iki dosyadan okur, düğüme doğrudan bağlanır",[(F+'veri/zincir.js',r'fetch\("/dagitim\.json"','dagitim.json'),(F+'veri/zincir.js',r'new JsonRpcProvider','JsonRpcProvider'),(F+'veri/sandik.js',r'fetch\("/sandik-dagitim\.json"','sandik-dagitim.json')]),
("Gösterim ağı tek düğümlü yerel Hardhat ağıdır",[('blockchain/hardhat.config.js',r'type: "edr-simulated"','demo ağı')]),
("İki sözleşme birbirini çağırmaz",[git('iki dosyada da `import`, `interface` ve dış çağrı yok')]),
("Yazma işlemi MetaMask ile imzalanır",[(F+'veri/cuzdan.js',r'new BrowserProvider\(window\.ethereum\)','BrowserProvider')]),
("Arayüz sonucu işlem makbuzundan okur",[(F+'veri/islem.js',r'export async function onayBekle','onayBekle'),(F+'veri/sandik.js',r'await islem\.wait\(\)','sandikIslemi')]),
("Veri modeli (Şekil 3.3)",[(O,r'struct Secim \{','Secim'),(O,r'struct Bolge \{','Bolge'),(O,r'struct Pusula \{','Pusula'),(O,r'struct SecmenKaydi','SecmenKaydi'),(N,r'struct Sandik \{','Sandik'),(N,r'struct TutanakIcerik','TutanakIcerik')]),
]),
('3.6',[
("Önce sayı bildirilir, sonra adresler kaydedilir; yeniden yükleme sürümü artırır",[(O,r'function secmenListesiBaslat','secmenListesiBaslat'),(O,r'function _gecerliBolge','_gecerliBolge')]),
("Arayüz işlem başına en çok 500 adres gönderir",[(F+'yardimcilar/secmenListesi.js',r'export const PARCA = 500','PARCA')]),
("Arayüz listeyi olaylardan kurup sözleşmedeki kayıtla karşılaştırabilir",[(F+'veri/kaynak.js',r'export async function bolgeListesiniOku','bolgeListesiniOku')]),
("Denetim sırası ve hata adları (Şekil 3.4)",[(O,r'function _oyHakkiniKontrolEt','_oyHakkiniKontrolEt')]),
("Açık oy: önce işaret, sonra sayaçlar, son olarak olay",[(O,r'function oyVer\(','oyVer')]),
("Sonuç sayfası dağılımı oylama bitince gösterir",[(F+'sayfalar/Sonuclar.jsx',r'const bitti = secim\.asama','bitti')]),
("Eşitlik 1",[(O,r'function zarfKodu\(','zarfKodu'),(F+'veri/zarf.js',r'AbiCoder\.defaultAbiCoder\(\)\.encode','zarfHesapla')]),
("Gizli şifre 32 rastgele bayttır; açma kodu göndermeden önce tarayıcıda saklanır",[(F+'veri/zarf.js',r'hexlify\(randomBytes\(32\)\)','zarfHazirla'),(F+'sayfalar/OyVer.jsx',r'await zarfiSakla\(','oy gönderimi')]),
("Açma kodu makbuzda metin ve karekod olarak bulunur",[(F+'bilesenler/OyMakbuzu.jsx',r'export function ZarfMakbuzu','ZarfMakbuzu')]),
("Zarfı, kodu bilen herkes açabilir; bir zarf bir kez açılır",[(O,r'function zarfAc\(','zarfAc (gönderen denetlenmez)'),(O,r'revert ZarfZatenAcildi','ZarfZatenAcildi')]),
("Eşitlik 2",[(N,r'function tutanakOzeti','tutanakOzeti')]),
("Arayüz belge özetini kullanmaz, sıfır gönderir",[(F+'sayfalar/SandikTutanak.jsx',r's\.tutanakGir\(','tutanakGir çağrısı'),(F+'veri/sandik.js',r'export const BOS_OZET','BOS_OZET')]),
("Eşiğe ilk ulaşan özet kesinleşir, sonraki girişler reddedilir",[(N,r'if \(onay >= secimler','tutanakGir'),(N,r'revert TutanakZatenKesin','_tutanakGirilebilirMi')]),
("Kesinleşme, uyuşmazlık kaydı ve düzeltme (Şekil 3.6)",[(N,r'function tutanakGir\(','tutanakGir'),(N,r'function _uyeTutanaginiKaydet','_uyeTutanaginiKaydet'),(N,r'function _uyusmazligiBildir','_uyusmazligiBildir'),(N,r'function _kesinlestir','_kesinlestir')]),
]),
('3.7',[
("Roller, varsayımlar ve sınıflar",[('docs/rapor/04-tehdit-modeli.md',r'^## Roller','Roller'),('docs/rapor/04-tehdit-modeli.md',r'\*\*Kapsam dışı\*\* \|','Özet tablosu')]),
("Ether kabul eden ya da gönderen işlev ve dış çağrı yok",[git('`payable`, `.call`, `.transfer(`, `.send(`, `delegatecall` iki sözleşmede de aranıp bulunmadı')]),
("Döngüler sabit sınırlarla ya da gönderilen liste uzunluğuyla sınırlı",[git('OylamaPlatformu’nda 9, SandikPlatformu’nda 9 `for` döngüsü incelendi; gönderenin belirlediği tek büyük liste `secmenleriYayinla` adresleridir')]),
]),
('3.8',[
("Beş test dosyası, her test yeni yüklenmiş sözleşmeyle başlar",[(T+'OylamaPlatformu.test.js',r'deployContract\("OylamaPlatformu"\)','kurulum'),(T+'SecmenKaydiGuvenlik.test.js',r'deployContract\("OylamaPlatformu"\)','kurulum'),(T+'SinirlarVeGirdiler.test.js',r'deployContract\("OylamaPlatformu"\)','kurulum'),(T+'SandikPlatformu.test.js',r'deployContract\("SandikPlatformu"\)','kurulum'),(T+'SandikSinirliliklari.test.js',r'deployContract\("SandikPlatformu"\)','secimKur')]),
("İşlemler arayüz kullanılmadan sözleşmenin adresine gönderildi",[(T+'SandikSinirliliklari.test.js',r'async function dogrudanGonder','dogrudanGonder')]),
("Dört üye, eşik iki: aynı başlangıçtan 24 sıra",[(T+'SandikSinirliliklari.test.js',r'24 sıralamanın 12',"24 sıralama testi")]),
("15 kurul büyüklüğü ve eşik ikilisi",[(T+'SandikSinirliliklari.test.js',r'izin verdiği 15 kurul','15 ikili testi')]),
("Merkle sorununun yeni sürümde oy hakkı vermediği sınanır",[(T+'SecmenKaydiGuvenlik.test.js',r'SALDIRI: parmak izine','SALDIRI testi')]),
("KlasikListe platformun parçası değildir, bir testte kullanılır",[('blockchain/contracts/olcum/KlasikListe.sol',r'^contract KlasikListe','KlasikListe'),(T+'OylamaPlatformu.test.js',r'deployContract\("KlasikListe"\)','tek kullanım')]),
("Özetler arayüz ve sözleşme testlerinde ayrıca hesaplanan değerle karşılaştırılır",[(F+'veri/zarf.test.js',r'zarfKodu ile aynı','zarf'),(F+'veri/sandik.test.js',r'tutanak özeti sözleşmedeki gibi','tutanak'),(T+'OylamaPlatformu.test.js',r'zarfKodu\(7,','zarfKodu'),(T+'SandikPlatformu.test.js',r'tutanakOzeti\(\[1, 2\], 3','tutanakOzeti')]),
("OylamaPlatformu seçim formunun denetimleri test edilir; sandıklı formunkiler edilmez",[(F+'yardimcilar/dogrulama.test.js',r'describe\("Seçim formu kuralları"','dogrulama.test.js'),(F+'sayfalar/SandikOlustur.jsx',r'const hatalar = \[\]','sayfa içinde, testi yok')]),
("Gas `gasUsed` değerinden okunur",[(B+'maliyet-olcumu.js',r'makbuz\.gasUsed','olc')]),
("Maliyet senaryosu: 2 bölge; 2, 5, 5 ve 50 seçenek; 1, 10, 100, 389, 500 adres; 3 zarf",[(B+'maliyet-olcumu.js',r'const parcalar = \[1, 10, 100, 389, 500\]','parcalar'),(B+'maliyet-olcumu.js',r'50 seçenek \(üst sınır\)','pusulalar'),(B+'maliyet-olcumu.js',r'for \(let i = 0; i < 3; i\+\+\)','zarflar')]),
("Ölçek senaryosu: 10, 100, 500, 1.000 adres; 500 ve 250’lik parçalar",[(B+'olceklenebilirlik.js',r'const BOYUTLAR','BOYUTLAR'),(B+'olceklenebilirlik.js',r'const PARCALAR','PARCALAR')]),
("SandikPlatformu ölçüm senaryosu ve sıfırdan farklı oy sayıları",[('docs/tez/araclar/sandik-maliyeti.js',r'const oylar = ','sandik-maliyeti.js (tez betiği, projenin parçası değil)'),git('çıktı: `kanit/08-sandik-maliyeti.txt`')]),
("0.2.0 sürümünün yeniden ölçülmesi",[git('`370ea37` kopyasında o sürümün `maliyet-olcumu.js` ve `olceklenebilirlik.js` betikleri; çıktı: `kanit/09-eski-surum-0.2.0-olcumu.txt`')]),
("Eşitlik 3 ve 4; N − 5 ve N + 100 denemeleri",[(B+'olceklenebilirlik.js',r'const marjinal =','marjinal'),(B+'olceklenebilirlik.js',r'const azami =','azami'),(B+'olceklenebilirlik.js',r'azami - 5, ','kabul denemesi'),(B+'olceklenebilirlik.js',r'azami \+ 100, "asim"','ret denemesi')]),
("Varsayılan ağ kuralları Osaka",[git('Hardhat 3.22.0 paketi: `edr/types/hardfork.js`, `L1_LATEST_STABLE_HARDFORK`; `hardhat.config.js` içinde `hardfork` ayarı yok')]),
]),
('3.9',[
("Tablo 3.5’teki sınırlar",[(O,r'EN_AZ_SECENEK = 2','OylamaPlatformu sabitleri'),(O,r'EN_FAZLA_METIN = 200','metin'),(O,r'EN_AZ_ACMA_SURESI = 1 hours','açma süresi'),(N,r'EN_AZ_SECENEK = 2','SandikPlatformu sabitleri'),(N,r'EN_FAZLA_KURUL = 5','kurul'),(N,r'revert KurulEsiktenKucuk','eşik–kurul')]),
("Kurul, sandık, pusula ve saat sonradan düzenlenemez; başkan ve yedek rolü yok",[git('SandikPlatformu’nun 5 yazma işlevi: `sandikliSecimOlustur`, `secimiIptalEt`, `sandikEkle`, `pusulaEkle`, `tutanakGir`')]),
("Eşiğin yarıdan fazla olması zorunlu değil",[(N,r'if \(onayEsigi == 0','sandikliSecimOlustur'),(N,r'if \(kurul\.length < secim\.onayEsigi\)','sandikEkle'),(F+'sayfalar/SandikOlustur.jsx',r'Onay eşiği 1 ile 5','form denetimi')]),
("Eşik iki, dört üye: sonuç işlem sırasına bağlı",[(T+'SandikSinirliliklari.test.js',r'aynı dört giriş iki farklı sonuç','sıra testi'),git('çıktı: `kanit/06-sandik-sinirliliklari.txt`')]),
("Kesinleşince diğer üyeler giremez, uyuşmazlık kaydı kalır",[(T+'SandikSinirliliklari.test.js',r'kesinleştikten sonra diğer üyeler','itiraz testi')]),
("Eşik yarıdan fazlaysa iki farklı tutanak aynı anda eşiğe ulaşamaz; anlaşma yoksa kesinleşmez; düzeltme olunca sıra yine etkili olabilir (`kanit/12-esik-senaryolari.txt`)",[(T+'SandikSinirliliklari.test.js',r'karşılaştırma: eşik üç olursa','eşik 3 testi'),(T+'SandikSinirliliklari.test.js',r'izin verdiği 15 kurul','15 ikili testi')]),
("OylamaPlatformu aynı seçeneği sözleşmede reddeder",[(O,r'revert AyniSecenekIkiKez','_pusulaBilgileriniKontrolEt'),(T+'SandikSinirliliklari.test.js',r'karşılaştırma: OylamaPlatformu aynı listeyi','karşılaştırma testi')]),
("Seçenek tekrarı sandıklı seçimde yalnızca formda denetlenir",[(N,r'function pusulaEkle\(','pusulaEkle (denetim yok)'),(F+'sayfalar/SandikOlustur.jsx',r'aynı seçenek iki kez yazılmış','form denetimi')]),
("Arayüz dışından gönderilen kopya seçenekli işlem kabul edilir; oylar ayrı toplanır; üyeler farklı satıra yazabilir",[(T+'SandikSinirliliklari.test.js',r'doğrudan gönderilen işlem kabul','kabul testi'),(T+'SandikSinirliliklari.test.js',r'sonuçta ayrı sayılır','sonuç testi'),(T+'SandikSinirliliklari.test.js',r'iki satıra farklı bölen','uyuşmazlık testi')]),
("Sözleşmeler güncellenemez",[git('vekil (proxy) yapısı, sahip hesabı ya da `delegatecall` yok; `docs/PLAN.md` §5 madde 8')]),
]),
('3.10',[
("İşlem sayacı uyumsuzluğu ve sayaç yükseltme",[(B+'demo/sayac-esitle.js',r'hardhat_setNonce','sayac-esitle.js'),git('işleme `138cc43`')]),
("Ağa göre değişen izin; izin yeniden istenir, işlem bir kez daha denenir",[(F+'veri/CuzdanBaglami.jsx',r'eth_requestAccounts','baglan'),(F+'veri/cuzdan.js',r'export async function cuzdanlaCalistir','cuzdanlaCalistir'),git('işleme `bb8d3dc`')]),
]),
]
eksik=0; out=[]; say=0
def kisa(p): return p.split('/')[-1]
for b,L in R:
    out.append(f'\n### {b}\n\n| Metindeki teknik bilgi | Dosya ve satır | İşlev ya da yer |\n|---|---|---|')
    for iddia,D in L:
        say+=1; y=[]; i=[]
        for x in D:
            if x[0]=='git': y.append('–'); i.append(x[1]); continue
            p,des,ad=x; S=open(p,encoding='utf-8').read().split('\n'); n=[k+1 for k,s in enumerate(S) if re.search(des,s)]
            if not n: print('BULUNAMADI',p,des); eksik+=1; continue
            y.append(f'[{kisa(p)}:{n[0]}](../../{p}#L{n[0]})'); i.append(f'`{ad}`' if re.fullmatch(r'[\w.]+',ad) else ad)
        y=[k for k in y if k!='–'] or ['–']
        out.append(f"| {iddia} | {'<br>'.join(y)} | {'<br>'.join(i)} |".replace('\\|','\\\\|') if False else f"| {iddia} | {'<br>'.join(y)} | {'<br>'.join(k.replace('|','&#124;') for k in i)} |")
print('iddia',say,'eksik',eksik)
if not eksik: open(sys.argv[1],'w',encoding='utf-8',newline='\n').write('\n'.join(out)+'\n')
