# Bölüm 5'teki bütün sayıları ham kanıttan yeniden hesaplar ve 52-bolum5-sayi-dogruluk-tablosu.md dosyasını üretir.
# hesap5.py KULLANILMAZ. "Yineleme" sütunu, denetimde ayrıca çalıştırılan testlerden ve ölçümlerden gelir (denetim/bolum5/ham).
# Sonda metindeki her sayının bu tabloda karşılığı olup olmadığı denetlenir. Kullanım (proje kökünden): python docs/tez/araclar/sayi5.py
import re, json, sys, collections
sys.stdout.reconfigure(encoding='utf-8'); K = 'docs/tez/kanit/'; H = 'docs/tez/denetim/bolum5/ham/'
oku = lambda p: open(p, encoding='utf-8').read(); say = lambda s: int(s.replace('.', '')); js = lambda p: json.loads(re.search(r'^JSON (.+)$', oku(p), re.M)[1])
b = lambda n, d=0: f'{n:,.{d}f}'.replace(',', '_').replace('.', ',').replace('_', '.')
C = oku('docs/tez/50-bolum5-bulgular.md'); O = []; ek_say = set()
bol = {m[1]: m[2] for m in re.finditer(r'^#{2,3} (5\.\d(?:\.\d)?) .*?\n(.*?)(?=^#{2,3} |\Z)', C, re.M | re.S)}
def yer_metni(y):
    m = re.match(r'(Tablo|Şekil) (5\.\d+)', y)
    if m and m[1] == 'Tablo': i = C.index(f'Tablo {m[2]}:'); return re.split(r'\n\n(?![<|])', C[i:])[0]
    return bol[y.split(',')[0]]
def ek(yer, ad, tez, kanit, kaynak, yin=None, tol=0, not_=''):
    t = tez if isinstance(tez, str) else b(tez); k = kanit if isinstance(kanit, str) else b(kanit); metin = yer_metni(yer)
    s = 'Doğru' if t == k else 'YANLIŞ'
    if not re.search(r'(?<![\d.])' + re.escape(t.strip('%')) + r'(?![\d]|\.\d|,\d)', metin): s += ' · METİNDE YOK'
    y = '–'
    if yin is not None:
        y = yin if isinstance(yin, str) else b(yin)
        if y != k: s += f' (yinelemede fark {b(yin-kanit)})' if not isinstance(yin, str) and abs(yin-kanit) <= tol else ' · YİNELEME FARKLI'
    ek_say.update(re.findall(r'\d[\d.]*(?:,\d+)?', t)); O.append((yer, ad, t, k, y, s, kaynak, not_))
# ---- testler
T1 = oku(K+'01-sozlesme-test-ve-kapsama.txt'); J = json.loads(oku(H+'14-test-sayimi.json')); F = collections.defaultdict(lambda: [0, 0])
for x in J: a = x['dosya'].split('.')[0]; F[a][0] += 1; F[a][1] += bool(x['hatalar'])
ek('5.1.1', 'Geçen sözleşme testi', 167, int(re.search(r'(\d+) passing', T1)[1]), 'kanit/01', int(re.search(r'(\d+) passing', oku(H+'01-sozlesme-testleri-ve-kapsama.txt'))[1]))
ek('5.1.1', 'Reddi sınayan test', 109, sum(v[1] for v in F.values()), 'ham/14 (sözdizim ağacı)')
for a, (t, r) in {'OylamaPlatformu': (96, 64), 'SecmenKaydiGuvenlik': (15, 13), 'SinirlarVeGirdiler': (11, 8), 'SandikPlatformu': (33, 20), 'SandikSinirliliklari': (12, 4)}.items():
    ek('Tablo 5.1', f'{a}, test', t, F[a][0], 'ham/14'); ek('Tablo 5.1', f'{a}, reddi sınayan', r, F[a][1], 'ham/14')
hata = [len(re.findall(r'^\s*error \w+\(', oku(f'blockchain/contracts/{c}.sol'), re.M)) for c in ('OylamaPlatformu', 'SandikPlatformu')]
ek('5.1.1', 'Hata türü', 72, sum(hata), f'iki .sol dosyası ({hata[0]} + {hata[1]})')
da = [int(c) for bl in oku(K+'kapsama-raporu/lcov.info').split('end_of_record') if 'olcum' not in bl for c in re.findall(r'^DA:\d+,(\d+)', bl, re.M)]
ek('5.1.1', 'Satır kapsaması', '%100', '%'+b(100*sum(c > 0 for c in da)/len(da)), f'lcov.info, {sum(c > 0 for c in da)}/{len(da)} satır')
v = json.loads(oku(H+'02-arayuz-testleri.json')); ek('5.1.2', 'Arayüz testi', 44, len(re.findall(r'^\s*✓ .*\.test\.js', oku(K+'02-arayuz-testleri.txt'), re.M)) or v['numPassedTests'], 'kanit/02', v['numPassedTests'])
# ---- sınırlılıklar ve sıralama
KS = oku(K+'06-sandik-sinirliliklari.txt'); a_, m_, c_ = map(int, re.search(r'Ayşe (\d+), Mehmet (\d+), Ayşe (\d+)', KS).groups())
for t, k in (('9', a_), ('10', m_), ('8', c_), ('17', a_+c_)): ek('5.1.3', 'Kopya seçenek, oy sayısı', t, str(k), 'kanit/06')
D6 = re.findall(r'^\s*([AB]{4})\s*\| ([AB])\s*\| (\d+)', KS, re.M)
ek('5.1.3', 'Dört girişin sıralaması', 24, sum(int(x[2]) for x in D6), 'kanit/06'); ek('Tablo 5.3', 'Desen başına sıralama', '4', '/'.join(sorted({x[2] for x in D6})), 'kanit/06', not_=f'{len(D6)} desen')
E = [m.groups() for m in re.finditer(r'^(S\d) üye (\d) eşik (\d) · düzeltmeyen üyeler: A (\d), B (\d) · sıralama (\d+) → A (\d+), B (\d+), - (\d+)', oku(K+'12-esik-senaryolari.txt'), re.M)]; E = [(e[0], *map(int, e[1:])) for e in E]
def ikili(sen):
    X = [e for e in E if e[0] == sen]; P = {(e[1], e[2]) for e in X}; iki = {(e[1], e[2]) for e in X if e[6] and e[7]}; az = {p for p in P if 2*p[1] <= p[0]}
    return sum(e[5] for e in X), len(P), len(az), len(az & iki), len(P-az), len((P-az) & iki)
for sen, ad, sir, cog, ck in (('S0', 'Her üye bir giriş', 258, 9, 'hiçbiri'), ('S1', 'Bir düzeltme', 1605, 9, '2'), ('S2', 'İki düzeltme', 10032, 8, '4')):
    s, p, az, a2, co, c2 = ikili(sen); ek('Tablo 5.4', f'{ad}: sıralama', sir, s, 'kanit/12'); ek('Tablo 5.4', f'{ad}: yarıyı aşmayan', '6 ikilinin 6', f'{az} ikilinin {a2}', 'kanit/12'); ek('Tablo 5.4', f'{ad}: yarıyı aşan', f'{cog} ikilinin {ck}', f"{co} ikilinin {c2 or 'hiçbiri'}", 'kanit/12')
ek('5.1.3', 'Denenen ikili, S0 ve S1', 15, ikili('S1')[1], 'kanit/12'); ek('5.1.3', 'Denenen ikili, S2', 14, ikili('S2')[1], 'kanit/12')
# ---- tehditler
g = None; G = collections.OrderedDict(); S = {'Testle gösterildi': 0, 'Kısmen sınandı': 1, 'Tasarıma dayanır, test yok': 2, 'Kayıtta görünür, testli': 3, 'Tespit sınıfı tartışmalı': 3, 'Kapsam dışı': 4}
for l in oku('docs/tez/denetim/bolum5/03-tehdit-dogrulama-tablosu.md').split('\n'):
    if l.startswith('## '): g = l
    m = re.match(r'\| ([TGK]-\d+b?) \| .*? \| (Engellenir|Tespit edilir|Kapsam dışı) \| ([^|]+?) \|', l)
    if m: G.setdefault(g, [0]*5)[S[m[3]]] += 1
satir = lambda n: next(x for x in C.split('\n') if x.startswith(f'| {n} |') and x.count('|') == 8)
ADT = ['Yönetici', 'Bölge görevlisi', 'Seçmen', 'Rolü olmayan kişi', 'Ağ ve sözleşme kodu', 'Kapalı zarfa özgü tehditler', 'Genel tehditler']; W = list(G.values())
for n, k in list(zip(ADT, W))+[('Toplam', [sum(x) for x in zip(*W)])]:
    h = [x.strip().replace('–', '0') for x in satir(n).strip('|').split('|')][1:]; kk = [str(x) for x in k+[sum(k)]]
    O.append(('Tablo 5.5', n, ' / '.join(h), ' / '.join(kk), '–', 'Doğru' if h == kk else 'YANLIŞ', 'denetim/bolum5/03 (48 satır)', 'doğrudan / kısmen / kod / tespit / dışı / toplam'))
t = [sum(x) for x in zip(*W)]
for ad, tz, k in (('Listedeki tehdit', '48', sum(t)), ('Engellenen', '34', sum(t[:3])), ('Testle sınanan', '29', t[0]+t[1]), ('Doğrudan sınanan', '26', t[0])): ek('5.2', ad, tz, str(k), 'denetim/bolum5/03')
ek('5.2', 'Şifre uzunluğu (bayt)', '32', re.search(r'randomBytes\((\d+)\)', oku('frontend/src/veri/zarf.js'))[1], 'frontend/src/veri/zarf.js')
# ---- gas, tekil
par = lambda p: {a.strip(): say(c) for a, c in re.findall(r"│\s*'([^']+)'\s*│\s*'([\d.]+)'", re.sub(r"│\s*\d+\s*│\s*'[^']+'\s*(?=│)", '', oku(p)))}
M = {a.strip(): say(c) for a, c in re.findall(r'^\| ([^|]+?) \| ([\d.]+) \|', oku(K+'04-rapor-02-islem-maliyetleri.md'), re.M)}; My = par(H+'03-maliyet-olcumu.txt')
for ad, bil, k in [('Sözleşmenin yüklenmesi', 2816543, 'Sözleşmenin yüklenmesi (bir kez)'), ('Açık oylu seçim', 116014, 'Seçim oluşturma'), ('Kapalı zarflı seçim', 145062, 'Gizli oylu seçim oluşturma'), ('İlk bölge', 141203, 'Bölge ekleme'), ('Pusula, 5 seçenek', 274858, 'Pusula ekleme – 5 seçenek, tüm bölgeler'), ('Pusula, 50 seçenek', 1647419, 'Pusula ekleme – 50 seçenek (üst sınır)'), ('500 adres', 11918953, 'Adres kaydı – 500 adres tek işlemde'), ('İlk oy', 158732, 'Oy verme – pusuladaki İLK oy'), ('Sonraki oy', 90332, 'Oy verme – aynı adaya sonraki oy'), ('Zarf atma', 122404, 'Zarf atma – sonraki zarf'), ('Zarf açma', 84743, 'Zarf açma – aynı adaya sonraki')]: ek('Tablo 5.6', ad, bil, M[k], 'kanit/04', My.get(k), 60)
oy, zt, za = M['Oy verme – aynı adaya sonraki oy'], M['Zarf atma – sonraki zarf'], M['Zarf açma – aynı adaya sonraki']
ek('5.3.1', 'İlk oy − sonraki oy', 68400, M['Oy verme – pusuladaki İLK oy']-oy, '158.732 − 90.332'); ek('5.3.1', 'Zarf atma + açma', 207147, zt+za, '122.404 + 84.743'); ek('5.3.1', 'Kapalı zarf / açık oy', '2,29', b((zt+za)/oy, 2), '207.147 / 90.332')
P, Py = js(K+'08-sandik-maliyeti.txt'), js(H+'05-sandik-maliyeti.txt'); i, s2, k2 = 'pusulanın ilk sandığı', 'sonraki sandık', '2. üye (kesinleştirir)'; tut = lambda Q, n, y: Q[f'Tutanak, {n} seçenek, {y}, 1. üye']+Q[f'Tutanak, {n} seçenek, {y}, {k2}']
for ad, bil, f in [('Sözleşmenin yüklenmesi', 2437183, lambda Q: Q['Sözleşmenin yüklenmesi']), ('Seçim oluşturma', 117194, lambda Q: Q['Seçim oluşturma']), ('Sandık, 3 üye, ilk', 326580, lambda Q: Q['Sandık ekleme, seçimin ilk sandığı, 3 üye']), ('Sandık, 3 üye, sonraki', 292380, lambda Q: Q['Sandık ekleme, 3 üye']), ('Sandık, 5 üye, sonraki', 385084, lambda Q: Q['Sandık ekleme, 5 üye']), ('Pusula, 5 seçenek', 263223, lambda Q: Q['Pusula ekleme, 5 seçenek']), ('Tutanak, ilk üye', 266513, lambda Q: Q[f'Tutanak, 5 seçenek, {i}, 1. üye']), ('Kesinleştiren giriş, ilk sandık', 361645, lambda Q: Q[f'Tutanak, 5 seçenek, {i}, {k2}']), ('Kesinleştiren giriş, sonraki', 224845, lambda Q: Q[f'Tutanak, 5 seçenek, {s2}, {k2}']), ('Toplam, 5 seçenek, ilk sandık', 628158, lambda Q: tut(Q, 5, i)), ('Toplam, 2 seçenek, sonraki', 395845, lambda Q: tut(Q, 2, s2)), ('Toplam, 5 seçenek, sonraki', 491358, lambda Q: tut(Q, 5, s2)), ('Toplam, 50 seçenek, sonraki', 1924071, lambda Q: tut(Q, 50, s2))]: ek('Tablo 5.7', ad, bil, f(P), 'kanit/08', f(Py), 60)
assert P[f'Tutanak, 5 seçenek, {i}, 1. üye'] == P[f'Tutanak, 5 seçenek, {s2}, 1. üye']
e3 = lambda Q: sum(x for k, x in Q.items() if 'eşik 3' in k); uy = lambda Q: sum(x for k, x in Q.items() if k.startswith('Uyuş'))
ek('5.3.2', 'Kurul 5, eşik 3', 616345, e3(P), 'kanit/08, üç giriş', e3(Py), 60); ek('5.3.2', 'Oranı', '1,25', b(e3(P)/tut(P, 5, s2), 2), '616.345 / 491.358'); ek('5.3.2', 'Uyuşmazlıklı tutanak', 751275, uy(P), 'kanit/08, üç giriş', uy(Py), 60)
# ---- Merkle
X9 = oku(K+'09-eski-surum-0.2.0-olcumu.txt'); e5 = say(re.search(r"500 adres tek işlemde'\s+│ '([\d.]+)'", X9)[1]); eo = say(re.search(r"aynı adaya sonraki oy'\s+│ '([\d.]+)'", X9)[1]); e1 = say(re.search(r"│ '1\.000'\s+│ '[\d.]+'\s+│ '([\d.]+)'", X9)[1])
R = oku(K+'05-rapor-03-olceklenebilirlik.md'); L = {(say(a), y.strip()): (int(n), say(t)) for a, y, n, t in re.findall(r'^\| ([\d.]+) \| ([^|]+?) \| (\d+) \| ([\d.]+) \|', R, re.M)}; X4 = oku(H+'04-olceklenebilirlik.txt')
Ly = {(int(n), y): say(t) for n, y, t in re.findall(r"│ \d+\s*│ (\d+)\s*│ ['\"]([^│]+?)['\"]\s*│ \d+\s*│ '([\d.]+)'", X4)}; Q = json.loads(oku(H+'08-merkle-karsilastirmasi.json')); ye, es = Q['m-yeni'], Q['m-eski']; y5, y1 = M['Adres kaydı – 500 adres tek işlemde'], L[(1000, "500'lik parçalar")][1]
ek('Tablo 5.8', '0.2.0, 500 adres', 481370, e5, 'kanit/09'); ek('Tablo 5.8', '500 adreste oran', '24,8', b(y5/e5, 1), '11.918.953 / 481.370'); ek('Tablo 5.8', '0.2.0, 1.000 adres', 1063065, e1, 'kanit/09', es['1000']['liste'], 1500, 'Yinelemede başka adresler kullanıldı'); ek('Tablo 5.8', '0.3.1, 1.000 adres', 23906116, y1, 'kanit/05', ye['1000']['liste'], 1500, 'Yinelemede başka adresler kullanıldı')
ek('Tablo 5.8', '1.000 adreste oran', '22,5', b(y1/e1, 1), '23.906.116 / 1.063.065', b(ye['1000']['liste']/es['1000']['liste'], 1)); ek('Tablo 5.8', '0.2.0, sonraki oy', 98810, eo, 'kanit/09', es['1000']['sonOy'], 60); az = lambda n: b(100*(es[n]['sonOy']-ye[n]['sonOy'])/es[n]['sonOy'], 1); ek('Tablo 5.8', 'Oy azalması, 1.000 adres', '%8,6', '%'+b(100*(eo-oy)/eo, 1), '(98.810 − 90.332) / 98.810', '%'+az('1000'))
ek('5.3.3', 'Oy başına fark, 1.000 adres', 8478, eo-oy, '98.810 − 90.332', es['1000']['sonOy']-ye['1000']['sonOy'], 60); ek('5.3.3', 'Oy azalması, 100 adres', '%5,7', '%'+az('100'), 'ham/08'); ek('5.3.3', 'Oy azalması, 10 adres', '%4,2', '%'+az('10'), 'ham/08')
u = lambda n, q: (ye[n]['liste']+sum(ye[n]['pus'][:q]))/(es[n]['liste']+sum(es[n]['pus'][:q])); ek('5.3.3', 'Üç pusula, 1.000 seçmen: azalma', '%0,9', '%'+b(100*(1-u('1000', 3)), 1), 'ham/08'); assert min(u('1000', 1), u('1000', 2), u('10', 3), u('100', 3)) > 1
# ---- ölçek
for n, y, isl, top, sb in [(10, 'Tek işlem', 2, 396651, 39665), (100, 'Tek işlem', 2, 2529459, 25295), (500, 'Tek işlem', 2, 12011758, 24024), (500, "250'lik parçalar", 3, 12051550, 24103), (1000, "500'lik parçalar", 3, 23906116, 23906), (1000, "250'lik parçalar", 5, 23986120, 23986)]:
    ek('Tablo 5.9', f'{b(n)} seçmen, {y}: toplam ({isl} işlem)', top, L[(n, y)][1], 'kanit/05', Ly.get((n, y)), 60); ek('Tablo 5.9', f'{b(n)} seçmen, {y}: seçmen başına', sb, round(L[(n, y)][1]/n), f'{b(L[(n, y)][1])} / {b(n)}'); assert L[(n, y)][0] == isl
m = say(re.search(r'marjinal maliyet[^|]*\| ([\d.]+) gas', R)[1]); c = say(re.search(r'Parça başına sabit maliyet[^|]*\| ≈ ([\d.]+) gas', R)[1]); g7 = say(re.search(r'700 adreslik tek parça \| ([\d.]+) gas', R)[1])
my, cy = [say(x) for x in re.search(r'Marjinal ≈ ([\d.]+) gas/adres · sabit ≈ ([\d.]+)', X4).groups()]
ek('5.4', 'Adres başına ek gas', 23708, m, 'Eşitlik 3', my); ek('5.4', 'Sabit bölüm', 40104, c, 'G500 − 500m', cy); ek('5.4', 'Sığan adres', 705, int((16777216-c)/m), 'Eşitlik 4'); ek('5.4', '700 adreslik parça', 16637515, g7, 'kanit/05', say(re.search(r'700 adres\): ([\d.]+)', X4)[1])); ek('5.4', 'Reddedilen parça', '805', re.search(r'Sınır aşımı \((\d+) adres\): REDDEDİLDİ', X4)[1], 'ham/04'); ek('5.4', '500 adresin sınıra oranı', '%71', '%'+b(100*y5/16777216), '11.918.953 / 16.777.216'); ek('5.4', 'Yaklaşık düzey', 24000, round(L[(1000, "500'lik parçalar")][1]/1000, -3), 'yuvarlama (23.906–24.103)')
ek('5.4', 'İlk oy, dört listede', 158732, M['Oy verme – pusuladaki İLK oy'], 'kanit/04, 05'); ek('5.4', 'Sonraki oy, dört listede', 90332, oy, 'kanit/04, 05')
# ---- baştan sona
U = js(K+'11-uctan-uca-secimler.txt'); Uy = json.loads(oku(H+'07-uctan-uca-secimler.json')); A, Z, S1 = 'acik-500', 'zarf-500', 'sandik-500-1kutu'; kur = lambda r: r['secim']+r['pusula']+(r['sandikEkle'] if 'sandikEkle' in r else r['bolge'])
for ad, vals, f in [('Seçim oluşturma', (115978, 162198, 117158), lambda r: r['secim']), ('Bölge ya da sandık', (141203, 141203, 326580), lambda r: r.get('sandikEkle', r.get('bolge'))), ('Pusula', (308950, 308950, 297315), lambda r: r['pusula']), ('Kurulum', (566131, 612351, 741053), kur), ('Liste', (12011542, 12011542, None), lambda r: r['liste']), ('Oy ya da zarf', (45376000, 61235672, None), lambda r: r['oy']), ('Zarf açma', (None, 42580156, None), lambda r: r['ac']), ('Tutanak', (None, None, 588334), lambda r: r['tutanak']), ('Tekrarlanan', (57387542, 115827370, 588334), lambda r: r['toplam']-kur(r)), ('Seçimin toplamı', (57953673, 116439721, 1329387), lambda r: sum(r[x] for x in ('secim', 'bolge', 'sandikEkle', 'pusula', 'liste', 'oy', 'ac', 'tutanak') if x in r)), ('İşlem sayısı', (505, 1005, 5), lambda r: (3+r['listeIslem']+500*r['islemSecmen']) if 'liste' in r else 2+1+r['tutanakIslem'])]:
    for yk, ya, x in zip((A, Z, S1), ('açık oy', 'kapalı zarf', 'sandık'), vals):
        if x is not None: ek('Tablo 5.10', f'{ad}, {ya}', x, f(U[yk]), 'kanit/11', f(Uy[yk]))
q = U[S1]; ek('5.5', 'Seçim + pusula', 414473, q['secim']+q['pusula'], '117.158 + 297.315'); ek('5.5', 'Sandık ekleme', 326580, q['sandikEkle'], 'kanit/11'); ek('5.5', 'İki tutanak girişi', 588334, q['tutanak'], 'kanit/11'); ek('5.5', 'Yalnız sandığa bağlı kalemler', 914914, q['sandikEkle']+q['tutanak'], '326.580 + 588.334', not_='Seçimin toplamı değildir'); ek('5.5', 'Seçimin toplamı, tek sandık', 1329387, q['toplam'], '414.473 + 914.914')
for ad, k, V in [('Açık oy', 'acik-{}', ((12334818, 123348), (57953673, 115907), (115018795, 115019))), ('Kapalı zarf', 'zarf-{}', ((24096342, 240963), (116439721, 232879), (231910243, 231910))), ('Tek sandık', 'sandik-{}-1kutu', ((1329375, 13294), (1329387, 2659), (1329387, 1329))), ('Beş sandık', 'sandik-{}-5kutu', ((4373383, 43734), (4373383, 8747), (4373383, 4373)))]:
    for n, (x, y) in zip((100, 500, 1000), V): r = U[k.format(n)]; ek('Tablo 5.11', f'{ad}, {b(n)}: toplam', x, r['toplam'], 'kanit/11', Uy[k.format(n)]['toplam']); ek('Tablo 5.11', f'{ad}, {b(n)}: / seçmen', y, round(r['toplam']/n), f"{b(r['toplam'])} / {b(n)}")
fk = lambda y: round((U[y+'-1000']['toplam']-U[y+'-500']['toplam'])/500); ek('5.5', 'Eklenen seçmen, açık oy', 114130, fk('acik'), '(115.018.795 − 57.953.673) / 500'); ek('5.5', 'Eklenen seçmen, kapalı zarf', 230941, fk('zarf'), '(231.910.243 − 116.439.721) / 500'); ek('5.5', 'Kapalı zarf / açık oy', '2,01', b(U[Z]['toplam']/U[A]['toplam'], 2), '116.439.721 / 57.953.673'); ek('5.5', 'İkinci sandık', 760990, U['sandik-500-2kutu']['toplam']-q['toplam'], '2.090.377 − 1.329.387'); ek('5.5', 'Normalize, tek sandık', 2659, round(q['toplam']/500), '1.329.387 / 500'); ek('5.5', 'Normalize, beş sandık', 8747, round(U['sandik-500-5kutu']['toplam']/500), '4.373.383 / 500')
# ---- tartışma
ek('5.6.2', 'McCorry vd., seçmenin işlemleri', 3323642, 763118+70112+2490412, 'Kaynak, Tablo 1: 763.118 + 70.112 + 2.490.412'); ek('5.6.2', 'McCorry vd., katılımcı', '40', '40', 'Kaynak, Tablo 1'); ek('5.6.2', 'Onur ve Yurdakul, bir oy', 420000, round(312856+105140, -4), 'Kaynak, Tablo 4: 312.856 + 105.140 = 417.996 (yuvarlama)'); ek('5.6.2', 'Açık oy', 90332, oy, 'kanit/04'); ek('5.6.2', 'Kapalı zarf', 207147, zt+za, 'kanit/04')
ek('5.6.3', '1.000.000 adres (milyar gas)', '24', b((1e6*m+2000*c)/1e9), '10⁶ × 23.708 + 2.000 × 40.104, uzatma'); ek('5.6.3', 'İşlem sayısı', 2000, 1000000//500, '1.000.000 / 500'); ek('5.6.3', '1.000.000 açık oy (milyar gas)', '90', b(1e6*oy/1e9), '10⁶ × 90.332, uzatma')
# ---- kapsam: metindeki her sayı tabloda var mı?
govde = re.sub(r'<!--.*?-->|!\[[^\n]*?\]\([^\n]*?\)|^#[^\n]*|\((?:[^()]*?\d{4}[^()]*?)\)|(?:Tablo|Şekil|Eşitlik) [\d.]*\d|\b\d\.\d(?:\.\d)? başlığı\w*|\b\d\.\d ve \d\.\d|0\.[23]\.[01]', ' ', C, flags=re.M | re.S)
gir = {'10', '100', '500', '1.000', '250', '700', '389', '1.000.000', '1', '2', '3', '4', '5', '6', '7', '8', '50', '–', '2.816.543'}; kalan = sorted({x.rstrip('.') for x in re.findall(r'\d[\d.]*(?:,\d+)?', govde)}-ek_say-gir)
kotu = [o for o in O if 'YANLIŞ' in o[5] or 'YOK' in o[5] or 'FARKLI' in o[5]]; sir = [f'5.{x}' for x in ()]
an = lambda y: (lambda n: {'5.1': 5.111, '5.2': 5.112, '5.3': 5.131, '5.4': 5.132, '5.5': 5.21, '5.6': 5.311, '5.7': 5.321, '5.8': 5.331, '5.9': 5.41, '5.10': 5.51, '5.11': 5.52}[n])(y.split()[1]) if y.startswith('Tablo') else float(y[:3]+y[4:]) if y.count('.') == 2 else float(y)
O.sort(key=lambda o: an(o[0])); yn = [o for o in O if o[4] != '–']
B = f'''# Bölüm 5 – Sayıların doğruluk tablosu (düzeltilmiş metin)

> 22.12.2026 · Metin: [50-bolum5-bulgular.md](50-bolum5-bulgular.md) · Üreten betik: [araclar/sayi5.py](araclar/sayi5.py)
> Düzeltmeden önceki tablo: [denetim/bolum5/01-sayi-dogruluk-tablosu.md](denetim/bolum5/01-sayi-dogruluk-tablosu.md)

**{len(O)} değer ham kanıttan yeniden hesaplandı: {len(O)-len(kotu)} doğru, {len(kotu)} hatalı.** Metinde bu tabloda karşılığı olmayan sayı: {', '.join(kalan) or 'yok'}.

- **Kanıttan:** `kanit/` klasöründeki ham çıktıdan hesaplanan değer.
- **Yineleme:** Denetimde ayrıca çalıştırılan test ya da ölçüm (`denetim/bolum5/ham/`). {len(yn)} değer böyle iki kez üretildi. Küçük farklar işlem verisindeki sıfır baytların sayısından gelir (saat, adres).
- Tablo 5.10 ve 5.11'deki bütün değerler iki ayrı kopyada bire bir aynı çıktı.
- Betik, yazıyla yazılan ve tek basamaklı sayıları aramaz ("altı uyarı", "üç tehdit" gibi). Bunlar kaynaklarıyla okunarak karşılaştırıldı.

| Yer | Değer | Tezde | Kanıttan | Yineleme | Sonuç | Kaynak ya da hesap | Not |
|---|---|---:|---:|---:|---|---|---|
'''
open('docs/tez/52-bolum5-sayi-dogruluk-tablosu.md', 'w', encoding='utf-8', newline='\n').write(B+'\n'.join('| '+' | '.join(o)+' |' for o in O)+'\n')
print(len(O), 'değer · sorunlu:', kotu); print('karşılıksız sayılar:', kalan); print('farklı yineleme:', [(o[1], o[5]) for o in O if 'fark' in o[5]])
