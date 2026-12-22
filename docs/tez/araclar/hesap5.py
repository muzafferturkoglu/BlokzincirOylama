# Bölüm 5'te kullanılan türetilmiş sayılar. Girdiler yalnızca kanit/ klasöründeki ham çıktılardan okunur.
# Kullanım (proje kökünden): python hesap5.py > docs/tez/kanit/10-bolum5-hesaplari.txt
import re, json, sys
sys.stdout.reconfigure(encoding='utf-8')
E = 'docs/tez/kanit/'
oku = lambda p: open(E+p, encoding='utf-8').read()
say = lambda s: int(s.replace('.', ''))
b = lambda n, d=0: f'{n:,.{d}f}'.replace(',', '_').replace('.', ',').replace('_', '.')
M = {m[0].strip(): say(m[1]) for m in re.findall(r'^\| ([^|]+?) \| ([\d.]+) \|', oku('04-rapor-02-islem-maliyetleri.md'), re.M)}
S = json.loads(re.search(r'^JSON (.+)$', oku('08-sandik-maliyeti.txt'), re.M)[1])
R = oku('05-rapor-03-olceklenebilirlik.md')
L = {(say(m[0]), m[1].strip()): say(m[2]) for m in re.findall(r"^\| ([\d.]+) \| ([^|]+?) \| \d+ \| ([\d.]+) \|", R, re.M)}
U = json.loads(re.search(r'^JSON (.+)$', oku('11-uctan-uca-secimler.txt'), re.M)[1])
ESKI = oku('09-eski-surum-0.2.0-olcumu.txt')
eski_oy = say(re.search(r"aynı adaya sonraki oy'\s+│ '([\d.]+)'", ESKI)[1]); eski_500 = say(re.search(r"500 adres tek işlemde'\s+│ '([\d.]+)'", ESKI)[1])
eski_1000 = say(re.search(r"│ '1\.000'\s+│ '[\d.]+'\s+│ '([\d.]+)'", ESKI)[1])
M1 = say(re.search(r'marjinal maliyet[^|]*\| ([\d.]+) gas', R)[1]); C1 = say(re.search(r'Parça başına sabit maliyet[^|]*\| ≈ ([\d.]+) gas', R)[1])
oy = M['Oy verme – aynı adaya sonraki oy']; zat = M['Zarf atma – sonraki zarf']; zac = M['Zarf açma – aynı adaya sonraki']; zarf = zat+zac
s = lambda on: S[f'Tutanak, {on}, sonraki sandık, 1. üye']+S[f'Tutanak, {on}, sonraki sandık, 2. üye (kesinleştirir)']
t5 = s('5 seçenek'); sandik = S['Sandık ekleme, 3 üye']
e3 = sum(v for k, v in S.items() if 'eşik 3' in k)
uy = sum(v for k, v in S.items() if k.startswith('Uyuşmazlık'))
def hepsi():
    print('# Bölüm 5 hesapları (hesap5.py tarafından üretildi; girdiler: kanit/04, 05, 08, 09, 11)\n')
    print('Açık oy (tipik)                 ', b(oy)); print('Zarf atma + açma (tipik)        ', b(zat), '+', b(zac), '=', b(zarf), '· açık oyun', b(zarf/oy, 2), 'katı')
    print('İlk oy / tipik oy farkı         ', b(M['Oy verme – pusuladaki İLK oy']-oy))
    for o in ('2 seçenek', '5 seçenek', '50 seçenek'): print(f'Tutanak toplamı, {o:<11}    ', b(s(o)))
    print('Tutanak, 5 seçenek, eşik 3      ', b(e3), '· eşik 2 toplamının', b(e3/t5, 2), 'katı')
    print('Uyuşmazlıklı tutanak, 3 giriş   ', b(uy), '· uyuşmazlıksızın', b(uy/t5, 2), 'katı')
    print('\nBaştan sona ölçülen seçimler (kanit/11): 1 pusula, 5 seçenek, 1 bölge ya da k sandık; sözleşmenin yüklenmesi hariç')
    print('  yöntem                      N        kurulum   tekrarlanan   seçimin toplamı   toplam/seçmen')
    for k, r in U.items():
        y, N = k.split('-')[:2]; N = int(N)
        if '2kutu' in k: continue
        ad = {'acik': 'Açık oy', 'zarf': 'Kapalı zarf'}.get(y) or 'Sandık tutanağı, ' + k.split('-')[2].replace('kutu', ' sandık')
        kur = r['secim']+r['pusula']+(r['sandikEkle'] if y == 'sandik' else r['bolge'])
        print(f"  {ad:<25} {b(N):>5}  {b(kur):>9}  {b(r['toplam']-kur):>12}  {b(r['toplam']):>16}  {b(r['toplam']/N):>13}")
    a5, z5, s1, s2 = U['acik-500'], U['zarf-500'], U['sandik-500-1kutu'], U['sandik-500-2kutu']
    print('  500 → 1.000 arasında ek seçmen: açık', b((U['acik-1000']['toplam']-a5['toplam'])/500), '· zarf', b((U['zarf-1000']['toplam']-z5['toplam'])/500))
    print('  ikinci sandığın eklediği:', b(s2['toplam']-s1['toplam']), '· zarf / açık (500):', b(z5['toplam']/a5['toplam'], 2), 'kat')
    print('  Sandıkta iki toplam: seçim + pusula', b(s1['secim']+s1['pusula']), '+ sandık ekleme', b(s1['sandikEkle']), '+ iki giriş', b(s1['tutanak']), '=', b(s1['toplam']), '(seçimin toplamı)')
    print('                       yalnızca sandığa bağlı iki kalem:', b(s1['sandikEkle']+s1['tutanak']), '(karşılaştırmada KULLANILMAZ)')
    print('\nSeçmen listesi: 0.2.0 (Merkle) ile 0.3.1 (sözleşmede kayıt)')
    y1000 = L[(1000, "500'lik parçalar")]; y500 = M['Adres kaydı – 500 adres tek işlemde']
    print('  500 adreslik parça:', b(eski_500), '→', b(y500), '·', b(y500/500), 'ile', b(eski_500/500), 'gas/adres ·', b(y500/eski_500, 1), 'kat')
    print('  1.000 adreslik liste:', b(eski_1000), '→', b(y1000), '·', b(y1000/eski_1000, 1), 'kat')
    print('  tipik oy (1.000 adreslik liste):', b(eski_oy), '→', b(oy), '· fark', b(eski_oy-oy), '· %', b(100*(eski_oy-oy)/eski_oy, 1))
    print('  1.000.000 adres (uzatma, ölçüm değil):', b((1e6*M1+2000*C1)/1e9, 1), 'milyar gas liste ·', b(1e6*oy/1e9, 1), 'milyar gas açık oy')
    print('  fazladan liste maliyetini oy tasarrufuyla karşılamak için gereken oy (seçmen başına):', b((y1000-eski_1000)/1000/(eski_oy-oy), 1))
if __name__ == '__main__': hepsi()
