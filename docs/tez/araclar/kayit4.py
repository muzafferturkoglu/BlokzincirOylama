# Bölüm 4 teknik iddia–kod kaydı. Satır numaraları koddan aranarak yazılır; bulunamayan desen hata verir.
# Kullanım (proje kökünden): python kayit4.py cikti.md
import re,sys,subprocess
sys.stdout.reconfigure(encoding='utf-8')
O='blockchain/contracts/OylamaPlatformu.sol'; N='blockchain/contracts/SandikPlatformu.sol'; F='frontend/src/'; B='blockchain/scripts/'; T='blockchain/test/'; V=F+'veri/'; S=F+'sayfalar/'; Y=F+'yardimcilar/'; C=F+'bilesenler/'
def git(k): return ('git',k)
R=[
('4.1 Geliştirme süreci',[
("Sürümler ve içerikleri (Şekil 4.1)",[git('`615e98c`–`1b33a95` (0.1.0), `04df77e` (0.2.0), `f34eda8` (0.3.0), `51e1c01` (0.3.1), `936c64f` (SandikPlatformu 0.1.0)')]),
("0.3.1’de seçenek tekrarı denetimi harf büyüklüğünü gözetmez oldu",[(O,r'function _kucukHarfOzeti','_kucukHarfOzeti'),git('önceki hâli: `04df77e:OylamaPlatformu.sol` 789–791, doğrudan özet karşılaştırması')]),
("Test sayıları 78, 95, 111, 122, 155, 167",[git('ilgili işlemelerdeki `it(` sayısı: `a15e8b5`, `04df77e`, `f34eda8`, `51e1c01`, `a97fb12`, `7f96374`')]),
("Proje gözden geçirildi, sorunlar önem sırasına göre giderildi",[git('`c0b43f4`–`fd9a047` arasındaki işlemeler; açıklamalarda P1, P2, P3 öncelikleri')]),
]),
('4.2 Proje yapısı',[
("Klasörler ve dosya sayıları; 889 ve 544 satır",[git('`git ls-files`, `wc -l`: sayfalar 15, bileşenler 33, test 5')]),
("Bağlantı dosyalarını kurulum betikleri üretir",[(B+'demo/ortak.js',r'export function siteIcinYaz','siteIcinYaz'),(B+'sandik/kur.js',r'const siteDosyasi','kur.js')]),
]),
('4.3 OylamaPlatformu',[
("13 yazma işlevi; çağıran ve aşama (Tablo 4.2)",[(O,r'function secimOlustur\(','ilk yazma işlevi'),(O,r'function zarfAc\(','son yazma işlevi'),git('tam liste P04; diğer işlevler `view` ya da `pure`')]),
("Seçmen kaydı iki 128 bitlik alandır, tek depolama alanına sığar",[(O,r'struct SecmenKaydi','SecmenKaydi'),git('`solc 0.8.28 --storage-layout`: `SecmenKaydi` 32 bayt, iki alan da yuva 0’da')]),
("Seçenek denetimleri; A–Z küçültme; Türkçe karşılaştırma arayüzde",[(O,r'function _pusulaBilgileriniKontrolEt','_pusulaBilgileriniKontrolEt'),(O,r'function _kucukHarfOzeti','_kucukHarfOzeti'),(Y+'dogrulama.js',r'export function ayniSecenek','ayniSecenek')]),
("Aşama saklanmaz, blok zamanından belirlenir; başlangıç dahil, bitiş hariç (Şekil 4.2)",[(O,r'block\.timestamp < secim\.baslangic\) revert OylamaHenuz','_oyHakkiniKontrolEt'),(O,r'block\.timestamp >= secim\.bitis\) revert OylamaBitti','_oyHakkiniKontrolEt'),(N,r'revert SayimHenuzBaslamadi','_tutanakGirilebilirMi')]),
("Düzenleme denetimi tek işlevde",[(O,r'function _duzenlenebilirSecim','_duzenlenebilirSecim'),(O,r'function _listesiDuzenlenebilirBolge','_listesiDuzenlenebilirBolge')]),
("Liste başlatma: sürüm artar, sayı yazılır, sayaç sıfırlanır",[(O,r'bolge\.listeSurumu \+= 1','secmenListesiBaslat'),(O,r'bolge\.yayinlananSayisi = 0','secmenListesiBaslat')]),
("Adres başına üç denetim, kayıt ve olay",[(O,r'revert GecersizSecmenAdresi','secmenleriYayinla'),(O,r'revert SecmenZatenKayitli','secmenleriYayinla'),(O,r'revert SecmenBaskaBolgedeKayitli','secmenleriYayinla'),(O,r'emit SecmenlerYayinlandi','secmenleriYayinla')]),
("Eski sürümün kayıtları geçersiz sayılır",[(O,r'function _gecerliBolge','_gecerliBolge')]),
("Tamamlanan bölge sayısı sayaçta tutulur",[(O,r'mapping\(uint256 => uint256\) private _tamamBolgeSayisi','_tamamBolgeSayisi'),(O,r'function secimListeleriTamamMi','secimListeleriTamamMi')]),
("oyVer: denetim, işaret, dört sayaç, olay (Şekil 4.3)",[(O,r'function oyVer\(','oyVer'),(O,r'function _oyHakkiniKontrolEt','_oyHakkiniKontrolEt')]),
("zarfAt bölgeyi saklar, seçenek sayaçlarını değiştirmez",[(O,r'function zarfAt\(','zarfAt'),(O,r'_zarfBolgesi\[pusulaId\]\[msg\.sender\] = bolgeId','zarfAt')]),
("zarfAc denetimleri; aynı OyVerildi olayı",[(O,r'function zarfAc\(','zarfAc'),(O,r'emit OyVerildi\(pusulaId, secimId, secmen,','zarfAc')]),
("Bitiş zamanına üst sınır",[(O,r'revert GecersizBitisZamani','_saatleriKontrolEt')]),
]),
('4.4 SandikPlatformu',[
("Beş yazma işlevi",[(N,r'function sandikliSecimOlustur','sandikliSecimOlustur'),(N,r'function secimiIptalEt','secimiIptalEt'),(N,r'function sandikEkle','sandikEkle'),(N,r'function pusulaEkle','pusulaEkle'),(N,r'function tutanakGir\(','tutanakGir')]),
("Üye başına özet, özet başına bir kez içerik",[(N,r'private _uyeOzeti','_uyeOzeti'),(N,r'private _taslaklar','_taslaklar'),(N,r'if \(taslak\.oylar\.length == 0\)','_uyeTutanaginiKaydet')]),
("tutanakGir’in dört adımı",[(N,r'function _tutanakGirilebilirMi','_tutanakGirilebilirMi'),(N,r'function _uyeTutanaginiKaydet','_uyeTutanaginiKaydet'),(N,r'function _uyusmazligiBildir','_uyusmazligiBildir'),(N,r'function _kesinlestir','_kesinlestir')]),
("Durum tek okumada döner, sandık tablosu bunu kullanır",[(N,r'function tutanakDurumu','tutanakDurumu'),(V+'sandik.js',r'sozlesme\.tutanakDurumu','secimOku')]),
]),
('4.5 Web arayüzü',[
("Tek sayfalı uygulama, sayfalar gerektikçe yüklenir",[(F+'Uygulama.jsx',r'const AnaSayfa = lazy','lazy')]),
("Okuma işlevleri ve olay kayıtları",[(V+'kaynak.js',r'export async function kayitNotlariGetir','kayitNotlariGetir'),(V+'kaynak.js',r'export async function oyZamanSerisi','oyZamanSerisi'),(V+'kaynak.js',r'export async function bolgeListesiniOku','bolgeListesiniOku')]),
("Olaylar bellekte tutulur; son üç blok yeniden okunur; blok küçülürse baştan okunur",[(V+'kaynak.js',r'const ORTUSME = 3','ORTUSME'),(V+'kaynak.js',r'async function olaylariOku','olaylariOku')]),
("Sandık girişleri her yenilemede baştan okunur",[(V+'sandik.js',r'export async function secimTutanakNotlari','secimTutanakNotlari')]),
("Aşama zincir saatine göre hesaplanır",[(V+'kaynak.js',r'async function zincirSaatiniGuncelle','zincirSaatiniGuncelle'),(V+'kaynak.js',r'export function asamaHesapla','asamaHesapla')]),
("Sekiz saniyede bir yenileme; bağlantı kopunca uyarı",[(C+'SecimSayfasi.jsx',r'^    8000,','useVeri'),(S+'SandikSecim.jsx',r'sandikliSecimGetir\(secimId\), \[secimId, yenile\], 8000','useVeri'),(C+'ZincirDurumu.jsx',r'güncel olmayabilir','ZincirDurumu')]),
("Ağa geçiş ve ekleme",[(V+'cuzdan.js',r'export async function demoAginaGec','demoAginaGec')]),
("60 saniyelik sınır, durum sorgusu, yeniden denetleme",[(V+'islem.js',r'export const ONAY_ZAMAN_ASIMI','ONAY_ZAMAN_ASIMI'),(V+'islem.js',r'export async function onayBekle','onayBekle'),(S+'OyVer.jsx',r'const durumuKontrolEt','durumuKontrolEt')]),
("Sandık işlemlerinde süre sınırı yok, sözleşme kodu karşılaştırılır",[(V+'sandik.js',r'await islem\.wait\(\)','sandikIslemi'),(V+'sandik.js',r'if \(cuzdandaki !== beklenen\)','sandikCuzdanlaCalistir')]),
("Açma kodu göndermeden önce saklanır",[(S+'OyVer.jsx',r'await zarfiSakla\(','gonder')]),
("Sayfalar (Tablo 4.3)",[(F+'Uygulama.jsx',r'<Route index element','14 rota ve bulunamadı sayfası')]),
("Onay adımı ve açık oy uyarısı (Şekil 4.5)",[(S+'OyVer.jsx',r'Açık oy: seçiminiz cüzdan adresinizle','PusulaKarti')]),
("Zarf makbuzu ve zarf açma ekranı (Şekil 4.6)",[(C+'OyMakbuzu.jsx',r'export function ZarfMakbuzu','ZarfMakbuzu'),(S+'OyVer.jsx',r'secim\.asama === "acilis"\) return <ZarfAcma','OyVerIcerik'),(C+'ZarfAcma.jsx',r'export default function ZarfAcma','ZarfAcma')]),
("Seçmen listesi denetimi ve çift kayıt taraması (Şekil 4.7)",[(V+'kaynak.js',r'export async function ciftKayitlariBul','ciftKayitlariBul'),(S+'SeffaflikPaneli.jsx',r'Seçmen listesi doğrulama','SeffaflikPaneli')]),
("Tutanak formu: yalnızca üyesi olunan sandık, toplam denetimi (Şekil 4.9)",[(S+'SandikTutanak.jsx',r'const benimSandiklarim','benimSandiklarim'),(S+'SandikTutanak.jsx',r'const fazla = toplam','fazla')]),
("Beş işlem; taslağın saklanması; tamamlanan adımın atlanması (Şekil 4.10)",[(S+'SecimOlustur.jsx',r'const islemSayisi =','islemSayisi'),(S+'SecimOlustur.jsx',r'async function kurulumuKaydet','kurulumuKaydet'),(S+'SecimOlustur.jsx',r'const atla = \(\)','atla')]),
("Kalan her adım için bir dakika",[(S+'SecimOlustur.jsx',r'const ADIM_SURESI = 60','ADIM_SURESI'),(S+'SecimOlustur.jsx',r'const zamaniKontrolEt','zamaniKontrolEt')]),
("Sandıklı kurulum sayfada sürdürülür, taslak saklanmaz",[(S+'SandikOlustur.jsx',r'const kur = async \(onceki','kur'),git('dosyada `localStorage` kullanımı yok')]),
("Her sözleşme hatasının Türkçe açıklaması test edilir",[(Y+'hataMesajlari.test.js',r'sözleşmedeki her hatanın Türkçe karşılığı var','OylamaPlatformu'),(V+'sandik.test.js',r'sözleşmedeki her hatanın Türkçe karşılığı var','SandikPlatformu')]),
("Beklenmeyen hatada menü yerinde kalır",[(C+'HataSiniri.jsx',r'export default class HataSiniri','HataSiniri'),(C+'Duzen.jsx',r'<HataSiniri key','Duzen')]),
]),
('4.6 Gösterim ortamı',[
("Tek adımda kurulum ve adımların sırası",[('Demoyu-Baslat.cmd',r'\[1/4\] Demo zinciri baslatiliyor','1. adım'),('Demoyu-Baslat.cmd',r'\[2/4\]','2. adım')]),
("İşlem gelince ve üç saniyede bir blok",[('blockchain/hardhat.config.js',r'interval: 3000','mining')]),
("Saati ilerleten betikler",[(B+'demo/baslat.js',r'increaseTo','baslat.js'),(B+'demo/bitir.js',r'increaseTo','bitir.js'),(B+'demo/sonraki-asama.js',r'increaseTo','sonraki-asama.js')]),
("Zarfları açan ve çift kayıt deneyen betikler",[(B+'demo/zarflari-ac.js',r'zarfAc\(','zarflari-ac.js'),(B+'demo/cift-kayit-ornegi.js',r'ÇİFT KAYIT ÖRNEĞİ','cift-kayit-ornegi.js')]),
("Sandık betiği saati ilerletmez, 15 saniyelik oylamayı bekler",[(B+'sandik/kur.js',r'const okulBitis = okulBaslangic \+ 15','kur.js'),(B+'sandik/ornekler.js',r'export async function zincirSaatiniBekle','zincirSaatiniBekle')]),
("Kayıtların arayüzsüz okunması",[('blockchain/scripts/zinciri-goster.js',r'const SON_KAC = 10','zinciri-goster.js')]),
]),
('4.7 Sorunlar',[
("Merkle: eski işlevler ve kitaplık",[git('`04df77e:OylamaPlatformu.sol` 6 (`MerkleProof`), 527 (`oyVer`), 555 (`zarfAt`); kaldırıldığı işleme `f34eda8`')]),
("15 test; kaydedilmemiş adres oy kullanamaz",[(T+'SecmenKaydiGuvenlik.test.js',r'SALDIRI: parmak izine eklenmiş','SALDIRI testi')]),
("Yarım kurulum, süre denetimi, süreli bekleme, olay belleği",[git('işlemeler `456bdc6`, `26d2f8b`, `c638b9d`, `805c069`')]),
("Yetki hatası ve işlem sayacı",[(V+'CuzdanBaglami.jsx',r'eth_requestAccounts','bagla'),(B+'demo/sayac-esitle.js',r'hardhat_setNonce','sayac-esitle.js'),git('işlemeler `bb8d3dc`, `138cc43`')]),
("İki sınırlılık giderilmedi",[(T+'SandikSinirliliklari.test.js',r'^describe\(','SandikSinirliliklari'),git('sözleşmeler `55dae05`’ten beri değişmedi')]),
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
