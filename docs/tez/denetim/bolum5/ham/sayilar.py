# Bölüm 5'teki sayıların BAĞIMSIZ denetimi: yalnızca bugün yeniden üretilen ham çıktılar okunur (docs/tez/kanit ve hesap5.py KULLANILMAZ).
import re,json,sys
sys.stdout.reconfigure(encoding='utf-8'); T=sys.argv[1]; oku=lambda p:open(f'{T}/{p}',encoding='utf-8').read(); say=lambda s:int(s.replace('.',''))
b=lambda n,d=0:f'{n:,.{d}f}'.replace(',','_').replace('.',',').replace('_','.')
M={a.strip():say(c) for a,c in re.findall(r'^\| ([^|]+?) \| ([\d.]+) \|',oku('gas/docs/rapor/02-islem-maliyetleri.md'),re.M)}
E={a.strip():say(c) for a,c in re.findall(r'^\| ([^|]+?) \| ([\d.]+) \|',oku('eski/docs/rapor/02-islem-maliyetleri.md'),re.M)}
R=oku('gas/docs/rapor/03-olceklenebilirlik.md'); L={(say(a),y.strip()):(int(i),say(t),say(e.split()[0]),say(s)) for a,y,i,t,e,s in re.findall(r"^\| ([\d.]+) \| ([^|]+?) \| (\d+) \| ([\d.]+) \| ([^|]+?) \| ([\d.]+) \|",R,re.M)}
P=json.loads(re.search(r'^JSON (.+)$',oku('sandik.txt'),re.M)[1]); U=json.loads(oku('uu.json')); K=json.loads(oku('merkle.json')); txt=oku('olcek.txt')
C=open('docs/tez/50-bolum5-bulgular.md',encoding='utf-8').read(); O=[]
def ek(yer,ad,bil,yeni,kay,tol=0,birim='gas',not_=''):
    if isinstance(bil,str): d='DOĞRU' if bil==str(yeni) else 'YANLIŞ'; B,Y=bil,str(yeni)
    else: f=yeni-bil; d='DOĞRU' if f==0 else (f'DOĞRU (fark {b(f)})' if abs(f)<=tol else 'YANLIŞ'); B,Y=(b(bil) if isinstance(bil,int) else b(bil,2 if bil<10 and round(bil,1)!=bil else 1)),(b(yeni) if isinstance(yeni,int) else b(yeni,2 if bil<10 and round(bil,1)!=bil else 1))
    if B.replace('%','') not in C.replace('\u2009',''): d+=' · METİNDE BULUNAMADI'
    O.append((yer,ad,B,Y,birim,d,kay,not_))
# testler
J=json.loads(oku('testler.json')); F={}
for x in J: F.setdefault(x['dosya'].split('.')[0],[0,0]); F[x['dosya'].split('.')[0]][0]+=1; F[x['dosya'].split('.')[0]][1]+=bool(x['hatalar'])
gec=int(re.search(r'(\d+) passing',oku('kapsama.txt'))[1]); v=json.loads(oku('vitest.json')); es=json.loads(oku('eslint.json'))
ek('5.1.1','Geçen sözleşme testi',167,gec,'hardhat test --coverage',birim='test'); ek('5.1.1','En az bir reddi sınayan test',109,sum(a[1] for a in F.values()),'sözdizim ağacı sayımı',birim='test')
for k,(t,r) in {'OylamaPlatformu':(96,64),'SecmenKaydiGuvenlik':(15,13),'SinirlarVeGirdiler':(11,8),'SandikPlatformu':(33,20),'SandikSinirliliklari':(12,4)}.items(): ek('Tablo 5.1',f'{k}: test',t,F[k][0],k+'.test.js',birim='test'); ek('Tablo 5.1',f'{k}: reddi sınayan',r,F[k][1],k+'.test.js',birim='test')
ek('5.1.1','Hata türü (41 + 31)',72,sum(len(re.findall(r'^\s*error \w+\(',open(f'blockchain/contracts/{c}.sol',encoding='utf-8').read(),re.M)) for c in('OylamaPlatformu','SandikPlatformu')),'iki .sol dosyası',birim='tür')
lc=oku('kapsama/blockchain/coverage/lcov.info'); da=[(int(a),int(c)) for bl in lc.split('end_of_record') if 'olcum' not in bl for a,c in re.findall(r'^DA:(\d+),(\d+)',bl,re.M)]
ek('5.1.1','Satır kapsaması, iki sözleşme','%100','%'+b(100*sum(c>0 for _,c in da)/len(da)),f'lcov.info: {sum(c>0 for _,c in da)}/{len(da)} satır',birim='')
ek('5.1.2','Arayüz testi',44,v['numPassedTests'],'vitest --reporter=json',birim='test'); ek('5.1.2','ESLint uyarısı','altı',{6:'altı'}.get(sum(f['warningCount'] for f in es),'?'),'eslint -f json',birim='')
# Tablo 5.5
for ad,bil,k in [('Sözleşmenin yüklenmesi',2816543,'Sözleşmenin yüklenmesi (bir kez)'),('Açık oylu seçim oluşturma',116014,'Seçim oluşturma'),('Kapalı zarflı seçim oluşturma',145062,'Gizli oylu seçim oluşturma'),('Bölge ekleme',141203,'Bölge ekleme'),('Pusula ekleme, 5 seçenek',274858,'Pusula ekleme – 5 seçenek, tüm bölgeler'),('Pusula ekleme, 50 seçenek',1647419,'Pusula ekleme – 50 seçenek (üst sınır)'),('500 adresin kaydedilmesi',11918953,'Adres kaydı – 500 adres tek işlemde'),('Oy verme, ilk oy',158732,'Oy verme – pusuladaki İLK oy'),('Oy verme, sonraki oy',90332,'Oy verme – aynı adaya sonraki oy'),('Zarf atma, sonraki',122404,'Zarf atma – sonraki zarf'),('Zarf açma, sonraki',84743,'Zarf açma – aynı adaya sonraki')]: ek('Tablo 5.5',ad,bil,M[k],'maliyet-olcumu.js',60)
oy,zt,za=M['Oy verme – aynı adaya sonraki oy'],M['Zarf atma – sonraki zarf'],M['Zarf açma – aynı adaya sonraki']
ek('5.3.1','İlk oy ile sonraki oy farkı',68400,M['Oy verme – pusuladaki İLK oy']-oy,'158.732 − 90.332'); ek('5.3.1','Zarf atma + açma',207147,zt+za,'122.404 + 84.743',60); ek('5.3.1','Kapalı zarf / açık oy',2.29,round((zt+za)/oy,2),'207.147 / 90.332',birim='kat')
t=lambda o,s,u:P[f'Tutanak, {o}, {s} sandık, {u}']; i1='1. üye'; i2='2. üye (kesinleştirir)'
for ad,bil,y in [('Sözleşmenin yüklenmesi',2437183,P['Sözleşmenin yüklenmesi']),('Seçim oluşturma',117194,P['Seçim oluşturma']),('Sandık ekleme, 3 üye (sonraki sandık)',292380,P['Sandık ekleme, 3 üye']),('Sandık ekleme, 5 üye (sonraki sandık)',385084,P['Sandık ekleme, 5 üye']),('Pusula ekleme, 5 seçenek',263223,P['Pusula ekleme, 5 seçenek']),('Tutanak, ilk üye',266513,t('5 seçenek','sonraki',i1)),('Tutanak, ikinci üye',224845,t('5 seçenek','sonraki',i2))]+[(f'Tutanak toplamı, {n} seçenek',z,t(f'{n} seçenek','sonraki',i1)+t(f'{n} seçenek','sonraki',i2)) for n,z in((2,395845),(5,491358),(50,1924071))]: ek('Tablo 5.6',ad,bil,y,'sandik-maliyeti.js',60)
e3=sum(x for k,x in P.items() if 'eşik 3' in k); uy=sum(x for k,x in P.items() if k.startswith('Uyuş')); t5=t('5 seçenek','sonraki',i1)+t('5 seçenek','sonraki',i2)
ek('5.3.2','Kurul 5, eşik 3 toplamı',616345,e3,'üç girişin toplamı',60); ek('5.3.2','Oranı',1.25,round(e3/t5,2),'616.345 / 491.358',birim='kat'); ek('5.3.2','Uyuşmazlıklı tutanak',751275,uy,'üç girişin toplamı',60)
# Merkle
e5,y5=E['Adres yayınlama – 500 adres tek işlemde'],M['Adres kaydı – 500 adres tek işlemde']; eo=E['Oy verme – aynı adaya sonraki oy']; k1=K['m-eski']['1000']; k2=K['m-yeni']['1000']
ek('Tablo 5.7','0.2.0: 500 adres',481370,e5,'370ea37 maliyet-olcumu.js',60); ek('Tablo 5.7','500 adres oranı',24.8,round(y5/e5,1),'11.918.953 / 481.370',birim='kat')
ek('Tablo 5.7','0.2.0: 1.000 adreslik liste',1063065,k1['liste'],'bağımsız betik merkle.js (farklı adresler)',1500); ek('Tablo 5.7','0.3.1: 1.000 adreslik liste',23906116,k2['liste'],'bağımsız betik merkle.js (farklı adresler)',1500); ek('Tablo 5.7','Liste oranı',22.5,round(k2['liste']/k1['liste'],1),'bağımsız ölçüm',birim='kat')
ek('Tablo 5.7','0.2.0: sonraki oy',98810,eo,'370ea37 maliyet-olcumu.js',60); ek('Tablo 5.7','Oy azalması',8.6,round(100*(eo-oy)/eo,1),'(98.810 − 90.332) / 98.810',birim='%'); ek('5.3.3','Oy başına fark',8478,eo-oy,'98.810 − 90.332',60)
u=lambda q:(k2['liste']+sum(k2['pus'][:q]))/(k1['liste']+sum(k1['pus'][:q])); ek('5.3.3','1.000 seçmende toplamın yeni sürümde düştüğü pusula sayısı','üç',{3:'üç'}.get(next(q for q in(1,2,3) if u(q)<1)),f'uçtan uca ölçüm: yeni/eski {b(u(1),3)} · {b(u(2),3)} · {b(u(3),3)}',birim='')
# Tablo 5.8
for n,y,i,to,s in [(10,'Tek işlem',2,396651,39665),(100,'Tek işlem',2,2529459,25295),(500,'Tek işlem',2,12011758,24024),(500,"250'lik parçalar",3,12051550,24103),(1000,"500'lik parçalar",3,23906116,23906),(1000,"250'lik parçalar",5,23986120,23986)]: x=L[(n,y)]; ek('Tablo 5.8',f'{b(n)} seçmen, {y}: toplam',to,x[1],'olceklenebilirlik.js',60); ek('Tablo 5.8',f'{b(n)} seçmen, {y}: seçmen başına',s,round(x[1]/n),f'{b(x[1])} / {b(n)}',1); ek('Tablo 5.8',f'{b(n)} seçmen, {y}: işlem',i,x[0],'olceklenebilirlik.js',birim='işlem')
ek('Tablo 5.8','1.000 seçmen, tek işlem','Reddedildi','Reddedildi' if '1000 seçmen, Tek işlem: SIĞMADI' in txt else '?','olceklenebilirlik.js',birim='')
m,c=[say(x) for x in re.search(r'Marjinal ≈ ([\d.]+) gas/adres · sabit ≈ ([\d.]+)',txt).groups()]; g7=say(re.search(r'700 adres\): ([\d.]+)',txt)[1])
ek('5.4','Adres başına ek maliyet (Eşitlik 3)',23708,m,'(G500 − G250) / 250',2); ek('5.4','Sabit maliyet',40104,c,'G500 − 500m',60); ek('5.4','Sığan adres (Eşitlik 4)',705,int((16777216-c)/m),f'(16.777.216 − {b(c)}) / {b(m)}',birim='adres'); ek('5.4, Şekil 5.1','700 adreslik parça',16637515,g7,'olceklenebilirlik.js',60); ek('5.4','500 adreslik parçanın sınıra oranı',71,round(100*y5/16777216),'11.918.953 / 16.777.216',birim='%')
ek('5.4','Oy maliyeti (10/100/500/1.000 listede)',90332,say(re.findall(r"'([\d.]+)' │\s*$",txt,re.M)[-1]),'olceklenebilirlik.js Soru 3'); 
san=P['Sandık ekleme, 3 üye']
for n,y,(a,z,s) in [(100,'Tek işlem',(115627,232442,7837)),(500,'Tek işlem',(114356,231171,1567)),(1000,"500'lik parçalar",(114238,231053,784))]:
    l=L[(n,y)][1]; w=U[f'sandik-{n}-1kutu']; A=U[f'acik-{n}']; Z=U[f'zarf-{n}']
    ek('Tablo 5.9',f'{b(n)}: açık oy',a,round((l+n*oy)/n),'liste + N × 90.332',2,not_=f"uçtan uca ölçüm {b((A['liste']+A['oy'])/n)}"); ek('Tablo 5.9',f'{b(n)}: kapalı zarf',z,round((l+n*(zt+za))/n),'liste + N × 207.147',2,not_=f"uçtan uca ölçüm {b((Z['liste']+Z['oy']+Z['ac'])/n)}"); ek('Tablo 5.9',f'{b(n)}: sandık',s,round((san+t5)/n),'(292.380 + 491.358) / N',2,not_=f"SENARYOYA UYMUYOR: uçtan uca ölçüm {b((w['sandikEkle']+w['tutanak'])/n)}")
ek('5.5','Sandık toplamı',783738,san+t5,'292.380 + 491.358',60,not_=f"tek sandıkta ölçülen {b(U['sandik-500-1kutu']['sandikEkle']+U['sandik-500-1kutu']['tutanak'])}"); ek('5.5','Tutanak / açık oy',5.4,round(t5/oy,1),'491.358 / 90.332',birim='kat'); ek('5.6.3','1.000.000 adres, milyar gas','24',b(round((1e6*m+2000*c)/1e9)),f'10^6 × {b(m)} + 2.000 × {b(c)} = {b((1e6*m+2000*c)/1e9,2)} milyar',birim='milyar gas')
json.dump(O,open(T+'/sayi-tablosu.json','w',encoding='utf-8'),ensure_ascii=False)
print(len(O),'değer;','yanlış:',[o for o in O if 'YANLIŞ' in o[5] or 'BULUNAMADI' in o[5]]); print('farklı ama toleransta:',[(o[1],o[5]) for o in O if 'fark' in o[5]]); print('notlu:',[(o[1],o[2],o[7]) for o in O if o[7]])
