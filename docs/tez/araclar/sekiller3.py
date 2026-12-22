# Bölüm 3 şekilleri. Koordinatlar santimetredir: şekil Word'de gerçek boyutunda (en çok 15,5 cm) basılır.
import sys, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Circle
plt.rcParams.update({'font.family':'Times New Roman','mathtext.fontset':'stix'})
O=sys.argv[1]; K='#1a1a1a'; G='#f1f1f1'; G2='#dcdcdc'; ORTA='#6b6b6b'
def yeni(w,h):
    f=plt.figure(figsize=(w/2.54,h/2.54)); a=f.add_axes([0,0,1,1]); a.set_xlim(0,w); a.set_ylim(0,h); a.axis('off'); return f,a
def kutu(a,x,y,w,h,t='',fs=9,dolgu='white',b=False,ls='-',lw=.8,ha='center',va='center',r=.08):
    a.add_patch(FancyBboxPatch((x,y),w,h,boxstyle=f'round,pad=0,rounding_size={r}',fc=dolgu,ec=K,lw=lw,ls=ls))
    if t:
        X=x+w/2 if ha=='center' else x+.18; Y=y+h/2 if va=='center' else y+h-.15
        a.text(X,Y,t,ha=ha,va=va,fontsize=fs,fontweight='bold' if b else 'normal',color=K,linespacing=1.2)
def ok(a,p,q,t='',fs=8,xy=None,ls='-',iki=False,ha='center',va='center',rad=0,arka=True):
    a.annotate('',xy=q,xytext=p,arrowprops=dict(arrowstyle='<|-|>' if iki else '-|>',lw=.9,ls=ls,color=K,shrinkA=0,shrinkB=0,mutation_scale=8,connectionstyle=f'arc3,rad={rad}'))
    if t:
        X,Y=xy or ((p[0]+q[0])/2,(p[1]+q[1])/2)
        a.text(X,Y,t,fontsize=fs,ha=ha,va=va,color=K,linespacing=1.15,bbox=dict(fc='white',ec='none',pad=1.2) if arka else None)
def yaz(a,x,y,t,fs=9,**k): a.text(x,y,t,fontsize=fs,color=k.pop('color',K),**k)
def kaydet(f,n): f.savefig(f'{O}/{n}.png',dpi=300,facecolor='white'); plt.close(f)

# 4. bölüm için: sürümler (3. bölümden çıkarıldı)
f,a=yeni(15.5,6.0)
yaz(a,.1,5.7,'OylamaPlatformu',10,fontweight='bold',va='center')
S=[('0.1.0','21.11.2026','Seçim, bölge, pusula,\nseçmen listesi ve\naçık oy (Merkle kanıtı)'),('0.2.0','26.11.2026','İsteğe bağlı\nkapalı zarf'),('0.3.0','27.11.2026','Oy hakkı sözleşmedeki\nseçmen kaydından okunur;\nMerkle kanıtı kaldırılır'),('0.3.1','28.11.2026','Metin uzunluğu,\nsayı ve tarih\nsınırları')]
for i,(s,t,m) in enumerate(S):
    x=.1+i*3.93; kutu(a,x,4.45,3.5,.8,f'{s}  ·  {t}',9,G2,True); kutu(a,x,2.75,3.5,1.7,m,8.5)
    if i<3: ok(a,(x+3.5,4.85),(x+3.93,4.85))
yaz(a,.1,2.2,'SandikPlatformu',10,fontweight='bold',va='center')
x=.1+3*3.93; kutu(a,x,1.2,3.5,.8,'0.1.0  ·  16.12.2026',9,G2,True); kutu(a,x,.1,3.5,1.1,'Kurul onaylı\nsandık tutanağı',8.5)
yaz(a,.1,1.55,'Ayrı bir sözleşmedir. OylamaPlatformu’nun 0.3.1 sürümü\ndeğiştirilmeden eklenmiştir.',8.5,va='center',color=ORTA)
kaydet(f,'bolum4-surumler')

# 3.1 bileşenler
f,a=yeni(15.5,8.3)
kutu(a,.1,.1,6.1,5.7,dolgu=G); yaz(a,.3,5.5,'Kullanıcının tarayıcısı',9.5,fontweight='bold',va='center')
kutu(a,.6,3.5,5.1,1.5,'Web arayüzü\n(React, ethers)',9.5); kutu(a,.6,.5,5.1,1.4,'MetaMask cüzdanı\n(onay ve imza)',9.5)
kutu(a,10.0,.1,5.4,5.7,dolgu=G); yaz(a,10.2,5.5,'Yerel Hardhat ağı (tek düğüm)',9.5,fontweight='bold',va='center')
kutu(a,10.5,3.3,4.4,1.7,'OylamaPlatformu\naçık oy, kapalı zarf',9.5); kutu(a,10.5,.6,4.4,1.7,'SandikPlatformu\nsandık tutanağı',9.5)
ok(a,(5.7,4.25),(10.0,4.25),'okuma (JSON-RPC)',8.5,(8.1,4.55),iki=True,arka=False)
ok(a,(3.15,3.5),(3.15,1.9),'işlem isteği',8.5,(3.15,2.7))
ok(a,(5.7,1.2),(10.0,1.2),'imzalı işlem',8.5,(8.1,1.5),arka=False)
kutu(a,.6,6.9,5.1,1.2,'Bağlantı dosyaları\n(sözleşme adresi ve ABI)',9); kutu(a,10.5,6.9,4.4,1.2,'Kurulum betikleri',9)
ok(a,(10.5,7.5),(5.7,7.5),'yazar',8.5,(8.1,7.78),arka=False); ok(a,(12.7,6.9),(12.7,5.8),'yükler',8.5,(13.35,6.35),arka=False); ok(a,(4.9,6.9),(4.9,5.0),'okunur',8.5,(5.5,6.35),arka=False)
kaydet(f,'sekil-3-1')

# 3.2 okuma ve yazma
f,a=yeni(15.5,7.6)
yaz(a,.1,7.3,'Okuma yolu (cüzdan ve ücret gerekmez)',9.5,fontweight='bold',va='center')
for x,t in((.1,'Arayüz'),(5.75,'Ethereum düğümü'),(11.4,'Sözleşme verisi ve\nolay kayıtları')): kutu(a,x,5.6,4.0,1.2,t,9.5,G)
ok(a,(4.1,6.4),(5.75,6.4),'sorgu',8,(4.92,6.63),arka=False); ok(a,(5.75,5.95),(4.1,5.95),'yanıt',8,(4.92,5.72),arka=False)
ok(a,(9.75,6.4),(11.4,6.4),'okur',8,(10.57,6.63),arka=False); ok(a,(11.4,5.95),(9.75,5.95))
a.plot([.1,15.4],[5.0,5.0],color=ORTA,lw=.6,ls=(0,(4,3)))
yaz(a,.1,4.6,'Yazma yolu',9.5,fontweight='bold',va='center')
for x,t in((.1,'1. Arayüz işlemi\nhazırlar'),(4.0,'2. Kullanıcı cüzdanda\nonaylar ve imzalar'),(7.9,'3. Düğüm işlemi alır'),(11.8,'4. Sözleşme kuralları\ndenetler')): kutu(a,x,2.9,3.6,1.2,t,9,G)
for x in(3.7,7.6,11.5): ok(a,(x,3.5),(x+.3,3.5))
kutu(a,4.0,.3,3.6,1.3,'6. Arayüz makbuzu\nokur, sonucu gösterir',9,G); kutu(a,7.9,.3,3.6,1.3,'5. Kayıt değişir,\nolay kaydı oluşur',9); kutu(a,11.8,.3,3.6,1.3,'İşlem geri çevrilir,\nkayıt değişmez',9,ls='--')
ok(a,(12.6,2.9),(10.6,1.6),'sağlanıyor',8,(10.75,2.3),arka=False); ok(a,(14.2,2.9),(14.2,1.6),'sağlanmıyor',8,(14.2,2.3)); ok(a,(7.9,.95),(7.6,.95))
kaydet(f,'sekil-3-2')

# 3.3 veri modeli
f,a=yeni(15.5,9.6)
def varlik(x,y,w,h,b,s,fs=8):
    kutu(a,x,y,w,h); kutu(a,x,y+h-.55,w,.55,b,8.8,G2,True); yaz(a,x+.15,y+h-.68,s,fs,va='top',linespacing=1.25)
for x,ad in((.1,'OylamaPlatformu'),(7.95,'SandikPlatformu')): kutu(a,x,.1,7.45,9.4,dolgu=G); yaz(a,x+.2,9.15,ad,10,fontweight='bold',va='center')
varlik(1.9,6.75,3.9,2.1,'Seçim','ad, yönetici, başlangıç,\nbitiş, iptal,\noy türü, zarf açma süresi')
varlik(.35,3.5,3.35,2.35,'Bölge','ad, görevli,\nseçmen sayısı,\nkaydedilen adres sayısı,\nliste sürümü'); varlik(3.95,3.5,3.35,2.35,'Pusula','başlık, tür,\nseçenekler,\ngeçerli bölgeler')
varlik(.35,.35,3.35,2.2,'Seçmen kaydı','seçim ve adres →\nbölge, liste sürümü'); varlik(3.95,.35,3.35,2.2,'Oy kayıtları','adres → kullandı, zarf\nseçenek → toplam oy\nbölge, seçenek → oy')
varlik(9.75,6.75,3.9,2.1,'Seçim','ad, yönetici, başlangıç,\nbitiş, sayım süresi,\nonay eşiği, iptal')
varlik(8.2,3.5,3.35,2.35,'Sandık','ad,\nkayıtlı seçmen sayısı,\nkurul adresleri'); varlik(11.8,3.5,3.35,2.35,'Pusula','başlık, tür,\nseçenekler,\ngeçerli sandıklar')
varlik(8.2,.35,3.35,2.2,'Tutanak','pusula, sandık, üye →\ntutanak özeti\nözet → oy sayıları,\ngeçersiz oy, belge özeti'); varlik(11.8,.35,3.35,2.2,'Kesin sonuç','seçenek → toplam oy\ngeçerli ve geçersiz oy\nkesinleşen sandık sayısı')
def bag(x1,y1,x2,y2,n=True):
    a.plot([x1,x2],[y1,y2],color=K,lw=.9)
    if n: yaz(a,x1+.12,y1-.17,'1',8,va='center'); yaz(a,x2+.12,y2+.17,'n',8,va='center')
for d in(0,7.85):
    bag(2.9+d,6.75,2.9+d,5.85); bag(4.9+d,6.75,4.9+d,5.85); bag(5.6+d,3.5,5.6+d,2.55,False)
    bag(2.0+d,3.5,2.0+d,2.55)
    a.plot([3.7+d,3.95+d],[4.6,4.6],color=K,lw=.9)
a.plot([11.55,11.8],[1.4,1.4],color=K,lw=.9)
kaydet(f,'sekil-3-3')

# 3.4 oy hakkı denetimi
f,a=yeni(15.5,11.6)
D=[('Pusula kayıtlı mı?','PusulaBulunamadi'),('Seçim iptal edilmemiş mi?','SecimIptalEdilmis'),('Oylama başladı mı?','OylamaHenuzBaslamadi'),('Oylama hâlâ sürüyor mu?','OylamaBitti'),('Bütün bölgelerin seçmen listesi tamam mı?','ListeTamamlanmamis'),('Gönderen adres seçmen listesinde kayıtlı mı?','ListedeYok'),('Pusula, seçmenin bölgesinde geçerli mi?','PusulaBuBolgedeGecersiz'),('Bu pusulada daha önce oy kullanılmamış mı?','ZatenOyKullanildi')]
yaz(a,4.1,11.3,'Denetim',9.5,fontweight='bold',ha='center',va='center'); yaz(a,12.4,11.3,'Sağlanmazsa verilen hata',9.5,fontweight='bold',ha='center',va='center')
for i,(t,h) in enumerate(D):
    y=10.1-i*1.18; kutu(a,.3,y,7.6,.8,f'{i+1}. {t}',9.5,G); kutu(a,9.9,y,5.0,.8,h,9.5,ls='--')
    ok(a,(7.9,y+.4),(9.9,y+.4),'hayır',8,(8.9,y+.6),arka=False)
    ok(a,(4.1,y),(4.1,y-.38)); 
    if i<8: yaz(a,4.25,y-.2,'evet',8,va='center')
kutu(a,.3,.25,7.6,1.21-.0,'Açık oyda oy sayılır (oyVer),\nkapalı zarfta zarf kaydedilir (zarfAt)',9.5,G2,True)
kaydet(f,'sekil-3-4')

# 3.5 kapalı zarf
f,a=yeni(15.5,10.6)
X=(2.0,7.4,13.3)
for x,t in zip(X,('Seçmen','Arayüz ve cüzdan','OylamaPlatformu')):
    kutu(a,x-1.8,9.7,3.6,.8,t,9.5,G2,True); a.plot([x,x],[.2,9.7],color=ORTA,lw=.7,ls=(0,(4,3)),zorder=.5)
yaz(a,.1,9.35,'Oylama süresi',9,fontweight='bold',va='center',bbox=dict(fc='white',ec='none',pad=1))
def msj(y,i,j,t): ok(a,(X[i],y),(X[j],y),t,8.8,((X[i]+X[j])/2,y+.24),arka=False)
def is_(y,i,t,w,h): kutu(a,X[i]-w/2,y-h/2,w,h,t,8.8)
msj(8.75,0,1,'1. pusula ve seçenek')
is_(7.75,1,'2. Gizli şifreyi (r) üretir, Z’yi\nhesaplar, açma kodunu saklar',4.9,.95)
msj(6.75,1,2,'3. zarfAt(p, Z)')
is_(5.95,2,'4. Oy hakkını denetler,\nZ’yi kaydeder',3.9,.95)
msj(5.35,1,0,'5. açma kodunu gösterir')
a.plot([.1,15.4],[4.75,4.75],color=K,lw=1); yaz(a,.1,4.45,'Oylama bittikten sonra, açma süresi içinde',9,fontweight='bold',va='center',bbox=dict(fc='white',ec='none',pad=1))
msj(3.65,0,1,'6. açma kodu'); msj(2.95,1,2,'7. zarfAc(p, a, s, r)')
is_(1.95,2,'8. Z’yi yeniden hesaplar;\nkayıtlı zarfla aynıysa\noyu sayar',3.9,1.35)
yaz(a,.2,1.9,'6. ve 7. adımı, açma kodunu bilen\nbaşka biri de yapabilir.',8.8,va='center',color=ORTA,bbox=dict(fc='white',ec='none',pad=1))
kaydet(f,'sekil-3-5')

# 3.6 tutanak durumları
f,a=yeni(15.5,8.2)
kutu(a,.2,4.9,3.0,1.1,'Girilmedi',9.8,G,r=.5); kutu(a,6.2,4.9,3.3,1.1,'Onay bekliyor',9.8,G,r=.5); kutu(a,6.2,2.2,3.3,1.1,'Uyuşmazlık',9.8,G,r=.5)
kutu(a,12.2,3.5,3.1,1.2,'Kesinleşti',9.8,G2,True,r=.5,lw=1.4); kutu(a,4.9,.15,5.9,1.0,'Kesinleşmedi (sonuca eklenmez)',9.8,ls='--',r=.5)
ok(a,(3.2,5.45),(6.2,5.45),'ilk üye\ntutanak girer',8.5,(4.7,6.0),arka=False)
ok(a,(7.3,4.9),(7.3,3.3),'farklı özet\ngirilir',8.5,(6.35,4.1),arka=False); ok(a,(8.5,3.3),(8.5,4.9),'düzeltmeyle\nfark kalkar',8.5,(9.5,4.1),arka=False)
ok(a,(9.5,5.45),(12.6,4.7),'aynı özeti girenler\nonay eşiğine ulaşır',8.5,(11.9,5.75),arka=False); ok(a,(9.5,2.75),(12.6,3.5),'aynı özeti girenler\nonay eşiğine ulaşır',8.5,(12.0,2.45),arka=False)
a.plot([1.7,1.7,13.9],[6.0,7.3,7.3],color=K,lw=.9); ok(a,(13.9,7.3),(13.9,4.7)); yaz(a,7.8,7.55,'onay eşiği 1 ise ilk giriş yeterlidir',8.5,ha='center',va='center')
a.plot([1.7,1.7],[4.9,.65],color=K,lw=.9,ls='--'); ok(a,(1.7,.65),(4.9,.65),ls='--'); ok(a,(7.85,2.2),(7.85,1.15),ls='--')
a.plot([6.2,5.6],[5.2,5.2],color=K,lw=.9,ls='--'); a.plot([5.6,5.6],[5.2,1.7],color=K,lw=.9,ls='--'); ok(a,(5.6,1.7),(5.6,1.15),ls='--')
yaz(a,1.9,1.0,'sayım süresi dolar',8.5,va='center'); 
kaydet(f,'sekil-3-6')
