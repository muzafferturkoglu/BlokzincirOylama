# Bölüm 5 grafikleri. Sayılar kanit/ klasöründen (hesap5.py aracılığıyla) okunur. Baskı için gri tonlu, etiketler doğrudan işaretlerin yanında.
# Kullanım (proje kökünden): python sekiller5.py docs/tez/sekiller
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from hesap5 import M, U, oku, say, b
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
from matplotlib.lines import Line2D
a.legend(handles=[Line2D([], [], ls='none', marker='o', ms=6, color=K, label='Ölçülen değer'), Line2D([], [], color=K, lw=1.4, label='Hesaplanan doğru'), Line2D([], [], ls='none', marker='x', ms=7, mew=1.8, color=K, label='Reddedilen işlem (yüksekliği hesaplanan)')], loc='lower right', fontsize=9, frameon=False, bbox_to_anchor=(1, .02))
a.set_xlim(0, 850); a.set_ylim(0, 22); a.set_yticks([0, 5, 10, 15, 20]); a.set_xticks([0, 100, 250, 389, 500, 700, 805]); a.set_xlabel('Tek işlemde kaydedilen adres sayısı'); a.set_ylabel('Gas (milyon)'); a.tick_params(length=3, width=.6)
f.subplots_adjust(left=.075, right=.985, top=.985, bottom=.155); f.savefig(f'{O}/sekil-5-1.png', dpi=300, facecolor='white'); plt.close(f)

# 5.2 seçimin toplam gas'ı (baştan sona ölçüm, kanit/11); iki eksen de logaritmik
f, a = plt.subplots(figsize=(15.5/2.54, 8.6/2.54)); X = [100, 500, 1000]
Y = [('Kapalı zarf', 'zarf-{}', 's', '-', K), ('Açık oy', 'acik-{}', 'o', '-', ORTA), ('Sandık tutanağı,\nbeş sandık', 'sandik-{}-5kutu', '^', (0, (5, 2)), K), ('Sandık tutanağı,\ntek sandık', 'sandik-{}-1kutu', 'D', (0, (1.5, 1.5)), K)]
a.set_xscale('log'); a.set_yscale('log'); a.set_axisbelow(True); a.grid(axis='y', color=IZGARA, lw=.6)
for ad, k, im, cz, r in Y:
    D = [U[k.format(n)]['toplam']/1e6 for n in X]; a.plot(X, D, color=r, lw=1.4, ls=cz, marker=im, ms=6.5, mfc=r, mec='white', mew=.9)
    for x, y in zip(X, D): a.annotate(b(y, 1), (x, y), xytext=(0, 7 if k not in ('acik-{}', 'sandik-{}-5kutu') else -8), textcoords='offset points', ha='center', va='bottom' if k not in ('acik-{}', 'sandik-{}-5kutu') else 'top', fontsize=9, color=K)
    a.annotate(ad, (1000, D[-1]), xytext=(18, 0), textcoords='offset points', ha='left', va='center', fontsize=9.5, color=K, linespacing=1.1)
a.set_xlim(82, 1160); a.set_ylim(.8, 480); a.set_xticks(X, [b(x) for x in X]); a.set_yticks([1, 10, 100], ['1', '10', '100']); a.minorticks_off()
a.set_xlabel('Seçmen sayısı (logaritmik)'); a.set_ylabel('Seçimin toplam gas’ı (milyon, logaritmik)'); a.tick_params(length=3, width=.6)
f.subplots_adjust(left=.09, right=.78, top=.985, bottom=.15); f.savefig(f'{O}/sekil-5-2.png', dpi=300, facecolor='white'); plt.close(f)
print('N', N, 'm', m, 'c', c)
