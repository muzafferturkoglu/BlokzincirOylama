# Bölüm 5 grafikleri. Sayılar kanit/ klasöründen (hesap5.py aracılığıyla) okunur. Baskı için gri tonlu, etiketler doğrudan işaretlerin yanında.
# Kullanım (proje kökünden): python sekiller5.py docs/tez/sekiller
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from hesap5 import M, L, S, oku, say, b, oy, zat, zac, t5, sandik
plt.rcParams.update({'font.family': 'Times New Roman', 'font.size': 10, 'axes.spines.top': False, 'axes.spines.right': False, 'axes.linewidth': .7})
O = sys.argv[1]; K = '#1a1a1a'; ORTA = '#6b6b6b'; IZGARA = '#e2e2e2'
R = oku('05-rapor-03-olceklenebilirlik.md')
m = say(re.search(r'marjinal maliyet[^|]*\| ([\d.]+) gas', R)[1]); c = say(re.search(r'Parça başına sabit maliyet[^|]*\| ≈ ([\d.]+) gas', R)[1])
g700 = say(re.search(r'700 adreslik tek parça \| ([\d.]+) gas', R)[1]); SINIR = 16777216; N = int((SINIR-c)/m)

# 5.1 tek işlemdeki adres sayısı ve gas
f, a = plt.subplots(figsize=(15.5/2.54, 8.2/2.54)); my = 1e6
P = [(n, M[f'Adres kaydı – {n} adres tek işlemde']) for n in (10, 100, 389, 500)]+[(700, g700)]
a.set_axisbelow(True); a.grid(axis='y', color=IZGARA, lw=.6)
a.plot([0, N], [c/my, (c+m*N)/my], color=K, lw=1.4); a.plot([N, 850], [(c+m*N)/my, (c+m*850)/my], color=ORTA, lw=1.1, ls=(0, (4, 3)))
a.axhline(SINIR/my, color=K, lw=1.1, ls=(0, (1, 1.5))); a.text(4, SINIR/my+.35, f'İşlem başına gas sınırı: {b(SINIR)}', color=K, va='bottom')
a.plot(*zip(*[(x, y/my) for x, y in P]), ls='none', marker='o', ms=6.5, mfc=K, mec='white', mew=1)
for x, y in P[1:]: a.annotate(b(y), (x, y/my), xytext=(7, -4), textcoords='offset points', va='top', fontsize=9, color=K)
a.plot([805], [(c+m*805)/my], marker='x', ms=8, mew=1.8, color=K, ls='none'); a.annotate('805 adres: reddedildi', (805, (c+m*805)/my), xytext=(-5, 5), textcoords='offset points', ha='right', va='bottom', fontsize=9)
a.set_xlim(0, 850); a.set_ylim(0, 22); a.set_yticks([0, 5, 10, 15, 20]); a.set_xticks([0, 100, 250, 389, 500, 700, 805]); a.set_xlabel('Tek işlemde kaydedilen adres sayısı'); a.set_ylabel('Gas (milyon)'); a.tick_params(length=3, width=.6)
f.subplots_adjust(left=.075, right=.985, top=.985, bottom=.155); f.savefig(f'{O}/sekil-5-1.png', dpi=300, facecolor='white'); plt.close(f)

# 5.2 500 seçmende seçmen başına gas ve bileşenleri
f, a = plt.subplots(figsize=(15.5/2.54, 6.4/2.54)); kayit = L[(500, 'Tek işlem')]/500; san = (sandik+t5)/500
B = [('Sandık tutanağı', [(san, '', '#1a1a1a')]), ('Kapalı zarf', [(kayit, 'Liste kaydı', '#c9c9c9'), (zat, 'Zarf atma', '#ababab'), (zac, 'Zarf açma', '#4d4d4d')]), ('Açık oy', [(kayit, 'Liste kaydı', '#c9c9c9'), (oy, 'Oy verme', '#ababab')])]
for i, (ad, D) in enumerate(B):
    x = 0
    for v, t, r in D:
        a.barh(i, v/1000, left=x/1000, height=.5, color=r, edgecolor='white', lw=1.5)
        if t: a.text((x+v/2)/1000, i, f'{t}\n{b(v)}' if v > 40000 else b(v), ha='center', va='center', fontsize=9, color='white' if r == '#4d4d4d' else K, linespacing=1.15)
        if t == 'Liste kaydı': a.text(.8, i+.31, t, ha='left', va='bottom', fontsize=9, color=K)
        x += v
    a.text(x/1000+3, i, f'Toplam {b(x)}' if len(D) > 1 else f'{b(x)} (sandık ekleme ve tutanak)', va='center', fontsize=9.5, color=K, fontweight='bold')
a.set_yticks(range(3), [x[0] for x in B], fontsize=10.5); a.set_xlim(0, 285); a.set_ylim(-.5, 2.65); a.set_xlabel('Seçmen başına gas (bin)'); a.tick_params(length=3, width=.6); a.tick_params(axis='y', length=0)
a.set_axisbelow(True); a.grid(axis='x', color=IZGARA, lw=.6)
f.tight_layout(pad=.4); f.savefig(f'{O}/sekil-5-2.png', dpi=300, facecolor='white'); plt.close(f)
print('N', N, 'm', m, 'c', c, 'kayıt/seçmen', b(kayit), 'sandık', b(san), 'toplamlar', b(kayit+oy), b(kayit+zat+zac))
