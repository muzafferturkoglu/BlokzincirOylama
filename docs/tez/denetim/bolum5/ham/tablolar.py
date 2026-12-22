# Sayı ve tehdit tablolarını üretir. Girdi: sayi-tablosu.json, testler.json, tehdit modeli. Kullanım (proje kökü): python tablolar.py <ham klasör> <çıktı klasörü>
import json,re,sys,collections
sys.stdout.reconfigure(encoding='utf-8'); T,D=sys.argv[1:3]
J=json.load(open(T+'/testler.json',encoding='utf-8')); KIS={'OylamaPlatformu.test.js':'OP','SecmenKaydiGuvenlik.test.js':'SKG','SinirlarVeGirdiler.test.js':'SVG','SandikPlatformu.test.js':'SP','SandikSinirliliklari.test.js':'SS'}
def test(bas,dos=None):
    x=[t for t in J if t['ad'].startswith(bas) and (dos is None or KIS[t['dosya']]==dos)]; assert len(x)>=1,(bas,dos); return f"{KIS[x[0]['dosya']]}:{x[0]['satir']}"
# ---------- 1. sayılar
O=[list(o) for o in json.load(open(T+'/sayi-tablosu.json',encoding='utf-8'))]
def degis(yer,ad,d,n=None,y=None):
    k=[o for o in O if o[0]==yer and ad in o[1]]; assert k,(yer,ad)
    for o in k: o[5]=d; o[7]=n or o[7]; o[3]=y or o[3]
for a,b_ in(('100','9.149'),('500','1.830'),('1.000','915')): degis('Tablo 5.9',f'{a}: sandık','**HATALI**','Toplama işlemi doğru, ama metindeki tek sandık senaryosu yerine **sonraki** sandığın değerleri kullanılmış',b_)
degis('5.5','Sandık toplamı','**HATALI**','Aynı neden. Geçersiz oy sıfırdan farklıysa 954.738','914.914'); degis('5.5','Tutanak / açık oy','**HATALI**','Tek sandıkta 588.334 / 90.332','6,5')
degis('Tablo 5.7','Oy azalması','KOŞUL EKSİK','Yalnız 1.000 adreslik listede. 100 adreste %5,7; 10 adreste %4,2'); degis('5.3.3','Oy başına fark','KOŞUL EKSİK','“Her oy” yazılmış; 1.000 adreslik listeye özgü')
degis('5.6.3','1.000.000 adres','HESAP DOĞRU','Uzatma (extrapolation); ölçüm değil. Sonuca bağlanan neden desteklenmiyor (O1)')
for a in('açık oy','kapalı zarf'):
    for o in O:
        if o[0]=='Tablo 5.9' and a in o[1]: o[5]='DOĞRU (yaklaşık)'
def ek(*a): O.append(list(a)+['']*(8-len(a)))
G=collections.OrderedDict(); b=None
for l in open('docs/rapor/04-tehdit-modeli.md',encoding='utf-8'):
    if l.startswith('#'): b=l
    m=re.match(r'\| ([TGK]-\d+b?) \|',l)
    if m: G.setdefault(b,collections.Counter())['d' if m[1][0]=='K' or '⚠️' in l else 't' if '🔍' in l else 'e']+=1
for (n,bek),v in zip([('Yönetici','7/1/0'),('Bölge görevlisi','7/1/1'),('Seçmen','6/0/0'),('Rolü olmayan kişi','5/1/0'),('Ağ ve sözleşme kodu','3/1/0'),('Kapalı zarf','6/2/1'),('Genel','0/0/6')],G.values()):
    y=f"{v['e']}/{v['t']}/{v['d']}"; ek('Tablo 5.4',f'{n}: engellenir/tespit/kapsam dışı',bek,y,'tehdit','DOĞRU' if y==bek else 'YANLIŞ','04-tehdit-modeli.md satır sayımı')
tp=sum(G.values(),collections.Counter()); ek('Tablo 5.4','Toplam','34/6/8 = 48',f"{tp['e']}/{tp['t']}/{tp['d']} = {sum(tp.values())}",'tehdit','DOĞRU','aynı sayım','Sınıflar listenin kendi değerlendirmesidir')
ek('5.2','Testle sınanan engelleme','30','29','tehdit','**HATALI**','48 satırın testleri tek tek okundu','T-06’nın testi oyu değiştirmeyi denemiyor. 29’un 26’sı doğrudan, 3’ü kısmen'); ek('5.2','Tasarıma dayanan engelleme','dört','beş','tehdit','**HATALI**','aynı inceleme','T-06 eklenmeli')
ek('5.2','Zarf şifresi','32 bayt','32','bayt','DOĞRU','frontend/src/veri/zarf.js:26')
ek('5.1.1','Kural sayısı ve denemesi','sekiz','8','kural','DOĞRU','Bölüm 3 §3.4.2 ve 167 test','Başlamış sandıklı seçime pusula ekleme hazır testlerde yok; bugün ayrıca denendi, reddedildi (D9)')
ek('5.1.2','Test dosyası','Altı','6','dosya','DOĞRU','vitest.json'); ek('5.1.2','Sayfalarda kullanılmayan işlevi sınayan test','beşi','5','test','DOĞRU','sandik.test.js:115, 129, 134, 140, 147','İşlev: tutanaklariYenidenSay (sandik.js:262)')
ek('5.1.3','Kopya seçenekli tutanak','9, 10, 8; toplam 17','aynı','oy','DOĞRU',test('aynı adlı iki seçenek'))
ek('5.1.3, Tablo 5.3','24 sıralama: A / B','6 desen × 4','12 / 12','sıralama','DOĞRU',test("24 sıralamanın 12'sinde")); ek('5.1.3','Eşik üçte kesinleşen','0','0','sıralama','DOĞRU',test('karşılaştırma: eşik üç'))
ek('5.1.3','Sıraya bağlı ikili','15’te 6','15’te 6','ikili','KOŞUL EKSİK',test('sözleşmenin izin verdiği 15'),'Yalnız her üye bir kez giriş yaparsa. Düzeltme olunca 3/2 ve 4/3 kurulda da sıra belirliyor (Y3)')
ek('5.4','Reddedilen parça','805','reddedildi','adres','DOĞRU','olcek.txt:27'); ek('5.6.3','1.000.000 seçmende işlem','2.000','2.000','işlem','DOĞRU','1.000.000 / 500')
ek('5.6.2','McCorry vd., katılımcı','40','40','kişi','DOĞRU','Tablo 1, PDF s. 14'); ek('5.6.2','McCorry vd., seçmen toplamı','3.323.642','3.323.642','gas','DOĞRU','763.118 + 70.112 + 2.490.412','Kayıt + taahhüt + oy'); ek('5.6.2','Onur ve Yurdakul, bir oy','420.000','417.996','gas','DOĞRU (yaklaşık)','Tablo 4: 312.856 + 105.140','10 aday, taahhüt + açma')
ek('Tablo 5.1','Toplam satırı','167 / 109','167 / 109','test','DOĞRU','sözdizim ağacı sayımı')
say=collections.Counter('HATALI' if 'HATALI' in o[5] else 'KOŞUL' if 'KOŞUL' in o[5] else 'DOĞRU' for o in O)
sira=['5.1.1','Tablo 5.1','5.1.2','5.1.3','5.1.3, Tablo 5.3','5.2','Tablo 5.4','Tablo 5.5','5.3.1','Tablo 5.6','5.3.2','Tablo 5.7','5.3.3','Tablo 5.8','5.4','5.4, Şekil 5.1','Tablo 5.9','5.5','5.6.2','5.6.3']; O.sort(key=lambda o:sira.index(o[0]))
W=[f"""# Bölüm 5 – Sayıların doğruluk tablosu

> Denetim tarihi: 22.12.2026 · Metin: `50-bolum5-bulgular.md`, `1e51e20` · Üreten betik: [ham/tablolar.py](ham/tablolar.py), [ham/sayilar.py](ham/sayilar.py)

**{len(O)} değer** denetlendi: **{say['DOĞRU']} doğru, {say['KOŞUL']} koşulu eksik, {say['HATALI']} hatalı.**

- “Yeniden bulunan” sütunu bu denetimde sıfırdan çalıştırılan testlerden ve ölçümlerden gelir. Tezin `kanit/` klasörü ve `hesap5.py` kullanılmadı.
- Parantezdeki fark, işlem verisindeki sıfır baytların sayısı (zaman damgası, adres) değiştiği için oluşur. 12–360 gas düzeyindedir.
- Test kısaltmaları: OP = OylamaPlatformu, SKG = SecmenKaydiGuvenlik, SVG = SinirlarVeGirdiler, SP = SandikPlatformu, SS = SandikSinirliliklari (`blockchain/test/…test.js:satır`).

| Yer | Değer | Tezde | Yeniden bulunan | Birim | Sonuç | Ham kaynak ya da hesap | Not |
|---|---|---:|---:|---|---|---|---|"""]
W+=['| '+' | '.join(str(x).replace('|','/') for x in o)+' |' for o in O]; open(D+'/01-sayi-dogruluk-tablosu.md','w',encoding='utf-8',newline='\n').write('\n'.join(W)+'\n'); print(len(O),dict(say))
# ---------- 2. tehditler
E={'T-01':('D','secimiIptalEt 409 → 781','KİLİT: başlamış seçimi','Başlangıçtan sonra iptal reddedilir'),'T-02':('D','secimSaatleriniGuncelle 393 → 781','KİLİT: seçim başladıktan sonra saat','Saat değişikliği reddedilir'),
'T-03':('D','pusulaEkle 522, pusulayiGuncelle 547 → 781',['KİLİT: seçim başladıktan sonra adaylar','KİLİT: seçim başladıktan sonra pusula'],'Ekleme ve güncelleme ayrı ayrı denendi'),'T-04':('D','bolgeEkle 422, bolgeGorevlisiAta 444 → 781',['KİLİT: seçim başladıktan sonra bölge','KİLİT: seçim başladıktan sonra görevli'],'İki işlem de denendi'),
'T-05':('D','secmenListesiBaslat 468, secmenleriYayinla 486 → 792','KİLİT: seçim başladıktan sonra liste','İki işlem de denendi'),'T-06':('T','577–581, 635–639: sayaçlar yalnız artar','','**Listede gösterilen test oyların doğru sayıldığını sınar, değiştirmeyi denemez.** Engelleme, oy azaltan ya da silen işlev bulunmamasına dayanır'),
'T-07':('D','_duzenlenebilirSecim 779, 799',['yönetici olmayan kişinin değiştirmesini','yönetici olmayan kişinin pusula','pusula başka bir seçimin'],'Üç yol denendi'),'T-08':('S','olay 207',['yönetici başlamadan önce saatleri'],'Olay kaydı testle gösterildi. En az oylama süresi yok'),
'T-09':('D','789','görevli BAŞKA bölgenin','Reddedilir'),'T-10':('D','444 → 779','yönetici olmayan kişi görevli','Görevli ve yabancı ayrı denendi'),'T-11':('D','490','beyan edilen sayıdan fazla','Reddedilir'),
'T-12':('D','682, 752',['LİSTE: listesi tam','tüm bölgelerin listesi'],'Eksik listeyle oy verilemez. **Bedeli:** tek görevli seçimi kilitleyebilir; başlangıçtan sonra tamamlama, erteleme ve iptal de reddediliyor (ham/11-eksik-liste-kilidi.txt). Yönetici ancak başlangıçtan önce araya girebilir'),
'T-13':('D','677, 755',['SALDIRI: parmak izine','SALDIRI: görevli, kayıtlı'],'Eski sürümdeki saldırı yeniden kuruldu, reddedildi'),'T-14':('D','499',['aynı adres aynı seçimin iki','ÇİFT KAYIT'],'Reddedilir. Kişi değil **adres** için geçerlidir'),'T-14b':('D','498','aynı adres aynı listeye iki','Aynı ve ayrı parçada denendi'),
'T-15':('S','olay 221, 473',['liste baştan yüklenince eski liste','liste baştan yüklenince eski kayıtlar'],'Yeni sürüm ve olay kaydı görülür. Çıkarılan kişiye haber verilmez, kaydı kendisi izlemelidir'),'T-16':('X','–','','Adresin sahibi zincirden bilinemez. K-04 ile büyük ölçüde aynı konu'),
'T-17':('D','761','TEK OY: aynı pusulaya ikinci oy','Reddedilir'),'T-18':('K','571 (bölge parametresi yok), 499','seçmen aynı pusulada ikinci','Test aynı pusulada ikinci oyu dener. Başka bölgeden deneme biçimi yok, çünkü işlev bölge almaz'),'T-19':('D','755, 758',['BÖLGE: oy, seçmenin KAYITLI','farklı bölgelerin seçmenleri'],'Oy kayıtlı bölgeye yazılır'),
'T-20':('D','758','BÖLGE: Ankara milletvekili','Reddedilir'),'T-21':('D','747, 748',['oylama başlamadan oy','oylama bittikten sonra oy'],'İki yön de denendi'),'T-22':('D','574','var olmayan seçeneğe','Reddedilir'),
'T-23':('D','755',['LİSTE: listede olmayan kişi oy','LİSTE: başka bir seçimde'],'Reddedilir'),'T-24':('K','571, 577 (msg.sender)','KİMLİK: oy işlemi','Test yalnız kayıtsız kişiyi dener. Asıl engel, işlevin seçmen adresi almamasıdır'),'T-25':('D','789',['ilgisiz biri listeyi','yetkisiz kişiler'],'Reddedilir'),
'T-26':('K','426, 531, 826, 823',['50 seçeneğe izin','bir seçimde 100 bölge','bir seçimde 100 pusula','bölge adı, pusula başlığı'],'Seçim içi sınırlar denendi. **Açılabilecek seçim sayısında sınır yok** (341–377) ve site bütün seçimleri okur (kaynak.js:231–). En büyük pusulanın gas’ı ölçülmedi'),'T-26b':('D','837, 845',"'Evet' ile 'evet'",'Yalnız İngilizce harflerde. Türkçe harf farkını site yakalar'),
'T-27':('S?','olay 255','','Test yok. Kayıt vardır, ama seçmenin kaydı **başka bir araçla** okuması gerekir'),'T-28':('T','delegatecall, selfdestruct yok','','Kod taramasıyla doğrulandı'),'T-29':('S?','743–748','','**Kayıttan tespit edilemez.** Dayandığı “birkaç saniye” varsayımı da güncel değil (metinde yazılı)'),
'T-30':('T','unchecked, assembly yok; Solidity 0.8.28','','Kod taramasıyla doğrulandı'),'T-31':('T','dış çağrı, payable yok','','Kod taramasıyla doğrulandı'),
'G-01':('D','594, 625',['zarf atılınca seçim','zarflar oylama sürerken'],'Zarf açılamaz, sayaç sıfır kalır. Seçmen kendi seçimini isterse açıklayabilir'),'G-02':('D','632','HİLE: zarf başka bir','Yanlış seçenek ve yanlış şifre denendi'),'G-03':('D','632, 646','HİLE: başkasının zarfını','Kopya zarf açılamaz'),'G-04':('D','630','aynı zarf iki kez','Reddedilir'),
'G-05':('T','zarf.js:26, 32 bayt rastgele','','Hesaplama güçlüğüne dayanır, sınanmadı'),'G-06':('S','594–641',['açma süresi dolunca'],'Testte 3 zarf, 2 oy görülür. Sayı görünür, niyet görünmez'),'G-07':('X','–',['açma süresi dolunca'],'Kod kaybolursa oy sayılmaz, kurtarma yok'),
'G-08':('S?','612–632',['şifreyi bilen herkes','HİLE: zarf başka bir'],'**Kodun çalındığı zincirde görünmez.** Gösterilen şey, kodu çalanın oyu değiştiremediğidir'),'G-09':('D','771','bitiş, zarf açma süresi','Sınır ve sınırın bir fazlası denendi'),
'K-01':('X','olay 255','','Oy ile adres bağı açık'),'K-02':('X','710','','Açık oyda sayaç herkese açık. G-01 ile aynı konunun açık oy tarafı'),'K-03':('X','612',['şifreyi bilen herkes'],'Seçmen oyunu kanıtlayabilir'),'K-04':('X','–','','Kimlik zincir dışındadır'),'K-05':('X','–','','Anahtarı ele geçiren oy verebilir'),'K-06':('X','–','','Ücreti işlemi gönderen öder')}
AD={'D':'Testle gösterildi','K':'Kısmen sınandı','T':'Tasarıma dayanır, test yok','S':'Kayıtta görünür, testli','S?':'Tespit sınıfı tartışmalı','X':'Kapsam dışı'}; gr=None; W=[]; n=collections.Counter(); g2={}
for l in open('docs/rapor/04-tehdit-modeli.md',encoding='utf-8'):
    if l.startswith('#'): gr=l.strip('# \n')
    m=re.match(r'\| ([TGK]-\d+b?) \| (.+?) \|(.*)',l)
    if not m: continue
    k=m[1]; s,kod,t,ac=E[k]; n[s]+=1; lst='X' if k[0]=='K' or '⚠️' in l else 'S' if '🔍' in l else 'E'; assert {'D':'E','K':'E','T':'E','S':'S','S?':'S','X':'X'}[s]==lst,k
    if gr!=g2.get('s'): W+=[f'\n## {gr}\n','| No | Tehdit | Listede | Denetim sonucu | Sözleşme satırı | Test | Açıklama |','|---|---|---|---|---|---|---|']; g2['s']=gr
    t=[t] if isinstance(t,str) and t else t or []; W.append(f"| {k} | {re.sub('[*]','',m[2])} | {dict(E='Engellenir',S='Tespit edilir',X='Kapsam dışı')[lst]} | {AD[s]} | {kod} | {', '.join(test(x) for x in t) or '–'} | {ac} |")
assert sum(n.values())==48; print(dict(n))
B=f"""# Bölüm 5 – 48 tehdidin doğrulama tablosu

> Denetim tarihi: 22.12.2026 · Kaynak liste: `docs/rapor/04-tehdit-modeli.md` · Yalnızca **OylamaPlatformu** 0.3.1 için. SandikPlatformu için tehdit listesi yoktur.

| Denetim sonucu | Sayı | Anlamı |
|---|---:|---|
| Testle gösterildi | {n['D']} | Bir test saldırıyı doğrudan dener ve reddedildiğini görür |
| Kısmen sınandı | {n['K']} | Test saldırının bir bölümünü ya da benzerini dener |
| Tasarıma dayanır, test yok | {n['T']} | Kod incelenerek doğrulandı, deneyle gösterilmedi |
| **Engellenir, toplam** | **34** | |
| Kayıtta görünür, testli | {n['S']} | T-08, T-15, G-06 |
| Tespit sınıfı tartışmalı | {n['S?']} | T-27, T-29, G-08 |
| **Tespit edilir, toplam** | **6** | |
| **Kapsam dışı** | **{n['X']}** | |

- Sözleşme satırı: `blockchain/contracts/OylamaPlatformu.sol`. Test: OP = OylamaPlatformu, SKG = SecmenKaydiGuvenlik, SVG = SinirlarVeGirdiler (`blockchain/test/…test.js:satır`).
- “Testle gösterildi” yalnızca **denenen senaryoyu** kapsar. Satır ve ifade kapsamasının %100 olması güvenlik kanıtı değildir: dal kapsaması, mutasyon testi, statik çözümleme ve bağımsız inceleme yoktur.

## Listede olmayan tehditler

| Tehdit | Durum |
|---|---|
| İşlem sırasının etkisi | Listede ayrı satır yok. Bölüm 3 §3.7’de yazılı, 5.2’de yazılı değil |
| Oy işleminin blok üreticisince geciktirilmesi ya da alınmaması | Listede yok, tek düğümlü ağda ölçülemez. Süre sonuna yakın oylar etkilenebilir |
| Tek görevlinin seçimi kilitlemesi | T-12’nin notunda geçiyor, sonucu 5.2’de yazılı değil. Bu denetimde gösterildi |
| Çok sayıda seçim açılarak sitenin yavaşlatılması | T-26’nın dışında kalıyor. Kod okunarak belirlendi, ölçülmedi |"""
open(D+'/03-tehdit-dogrulama-tablosu.md','w',encoding='utf-8',newline='\n').write(B+'\n'+'\n'.join(W)+'\n')
