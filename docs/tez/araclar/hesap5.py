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
ESKI = oku('09-eski-surum-0.2.0-olcumu.txt')
eski_oy = say(re.search(r"aynı adaya sonraki oy'\s+│ '([\d.]+)'", ESKI)[1]); eski_500 = say(re.search(r"500 adres tek işlemde'\s+│ '([\d.]+)'", ESKI)[1])
eski_1000 = say(re.search(r"│ '1\.000'\s+│ '[\d.]+'\s+│ '([\d.]+)'", ESKI)[1])
oy = M['Oy verme – aynı adaya sonraki oy']; zat = M['Zarf atma – sonraki zarf']; zac = M['Zarf açma – aynı adaya sonraki']; zarf = zat+zac
s = lambda on: S[f'Tutanak, {on}, sonraki sandık, 1. üye']+S[f'Tutanak, {on}, sonraki sandık, 2. üye (kesinleştirir)']
t5 = s('5 seçenek'); sandik = S['Sandık ekleme, 3 üye']
e3 = sum(v for k, v in S.items() if 'eşik 3' in k)
uy = sum(v for k, v in S.items() if k.startswith('Uyuşmazlık'))
def hepsi():
    print('# Bölüm 5 hesapları (hesap5.py tarafından üretildi; girdiler: kanit/04, 05, 08, 09)\n')
    print('Açık oy (tipik)                 ', b(oy)); print('Zarf atma + açma (tipik)        ', b(zat), '+', b(zac), '=', b(zarf), '· açık oyun', b(zarf/oy, 2), 'katı')
    print('İlk oy / tipik oy farkı         ', b(M['Oy verme – pusuladaki İLK oy']-oy))
    for o in ('2 seçenek', '5 seçenek', '50 seçenek'): print(f'Tutanak toplamı, {o:<11}    ', b(s(o)))
    print('Tutanak, 5 seçenek, eşik 3      ', b(e3), '· eşik 2 toplamının', b(e3/t5, 2), 'katı')
    print('Uyuşmazlıklı tutanak, 3 giriş   ', b(uy), '· uyuşmazlıksızın', b(uy/t5, 2), 'katı')
    print('Tutanak / tipik açık oy         ', b(t5/oy, 1), '· tutanak / kapalı zarflı oy', b(t5/zarf, 1))
    print('\nSeçmen başına gas: tek pusula (5 seçenek), tek bölge ya da tek sandık; seçim, bölge ve pusula kurulumu hariç')
    print('  N      liste kaydı     açık oy     kapalı zarf     sandık (sandık ekleme + tutanak)')
    for N, k in ((100, 'Tek işlem'), (500, 'Tek işlem'), (1000, "500'lik parçalar")):
        l = L[(N, k)]; print(f'  {b(N):>5}  {b(l):>11}  {b((l+N*oy)/N):>9}  {b((l+N*zarf)/N):>11}  {b((sandik+t5)/N):>9}')
    print('  sandık toplamı (N’den bağımsız):', b(sandik), '+', b(t5), '=', b(sandik+t5))
    print('\nSeçmen listesi: 0.2.0 (Merkle) ile 0.3.1 (sözleşmede kayıt)')
    y1000 = L[(1000, "500'lik parçalar")]; y500 = M['Adres kaydı – 500 adres tek işlemde']
    print('  500 adreslik parça:', b(eski_500), '→', b(y500), '·', b(y500/500), 'ile', b(eski_500/500), 'gas/adres ·', b(y500/eski_500, 1), 'kat')
    print('  1.000 adreslik liste:', b(eski_1000), '→', b(y1000), '·', b(y1000/eski_1000, 1), 'kat')
    print('  tipik oy (1.000 adreslik liste):', b(eski_oy), '→', b(oy), '· fark', b(eski_oy-oy), '· %', b(100*(eski_oy-oy)/eski_oy, 1))
    print('  fazladan liste maliyetini oy tasarrufuyla karşılamak için gereken oy (seçmen başına):', b((y1000-eski_1000)/1000/(eski_oy-oy), 1))
if __name__ == '__main__': hepsi()
