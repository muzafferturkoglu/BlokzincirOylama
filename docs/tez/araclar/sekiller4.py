# Bölüm 4 şekilleri. Koordinatlar santimetredir. Kullanım: python sekiller4.py docs/tez/sekiller  (proje kökünden)
# Ekran görüntüleri sekiller/ekran klasöründedir; burada kırpılır ve ince çerçeve eklenir.
import re, sys, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
from PIL import Image, ImageOps
plt.rcParams.update({'font.family': 'Times New Roman'})
O = sys.argv[1]; K = '#1a1a1a'; G = '#f1f1f1'; G2 = '#dcdcdc'; ORTA = '#6b6b6b'
def yeni(w, h):
    f = plt.figure(figsize=(w/2.54, h/2.54)); a = f.add_axes([0, 0, 1, 1]); a.set_xlim(0, w); a.set_ylim(0, h); a.axis('off'); return f, a
def kutu(a, x, y, w, h, t='', fs=9, dolgu='white', b=False, ls='-', lw=.8):
    a.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0,rounding_size=0.08', fc=dolgu, ec=K, lw=lw, ls=ls))
    if t: a.text(x+w/2, y+h/2, t, ha='center', va='center', fontsize=fs, fontweight='bold' if b else 'normal', color=K, linespacing=1.25)
def ok(a, p, q, t='', xy=None, fs=8, iki=False, ls='-'):
    a.annotate('', xy=q, xytext=p, arrowprops=dict(arrowstyle='<|-|>' if iki else '-|>', lw=.9, ls=ls, color=K, shrinkA=0, shrinkB=0, mutation_scale=8))
    if t: a.text(*(xy or ((p[0]+q[0])/2, (p[1]+q[1])/2)), t, fontsize=fs, ha='center', va='center', color=K, linespacing=1.15, bbox=dict(fc='white', ec='none', pad=1))
def yaz(a, x, y, t, fs=9, **k): a.text(x, y, t, fontsize=fs, color=k.pop('color', K), **k)
def kaydet(f, n): f.savefig(f'{O}/{n}.png', dpi=300, facecolor='white'); plt.close(f)

# 4.2 aşamalar ve izin verilen yazma işlevleri
f, a = yeni(15.5, 9.4)
def satir(y, ad, A, iptal_x):
    yaz(a, .1, y+3.85, ad, 10, fontweight='bold', va='center')
    w = 3.5; ara = .43
    for i, (b, z, t, ls) in enumerate(A):
        x = .1+i*(w+ara); kutu(a, x, y+2.75, w, .8, b, 9.5, G2, True, ls); kutu(a, x, y+.55, w, 2.2, t, 8.3, ls=ls); yaz(a, x+w/2, y+.28, z, 8, ha='center', va='center', color=ORTA)
        if i < 3: ok(a, (x+w, y+3.15), (x+w+ara, y+3.15))
satir(5.05, 'OylamaPlatformu', [
    ('Hazırlık', 'başlangıç zamanına kadar', 'saat, bölge, görevli,\npusula ve seçmen listesi\nişlemleri; iptal', '-'),
    ('Oylama', '[başlangıç, bitiş)', 'oyVer\nya da\nzarfAt', '-'),
    ('Zarf açma', '[bitiş, bitiş + açma süresi)', 'zarfAc\n(yalnızca kapalı zarflı\nseçimde)', '--'),
    ('Bitti', 'süre dolduktan sonra', 'yazma işlemi yok', '-')], 0)
satir(.5, 'SandikPlatformu', [
    ('Hazırlık', 'başlangıç zamanına kadar', 'sandikEkle,\npusulaEkle,\nsecimiIptalEt', '-'),
    ('Oylama', '[başlangıç, bitiş)', 'yazma işlemi yok\n(oylar kâğıtla verilir)', '-'),
    ('Sayım', '[bitiş, bitiş + sayım süresi)', 'tutanakGir', '-'),
    ('Bitti', 'süre dolduktan sonra', 'yazma işlemi yok', '-')], 0)
yaz(a, .1, .22, 'Hazırlık aşamasında iptal edilen seçim hiçbir yazma işlemi kabul etmez.', 8.3, va='center', color=ORTA)
kaydet(f, 'sekil-4-2')

# 4.3 oyVer işlevi: satırlar doğrudan sözleşmeden okunur
L = open('blockchain/contracts/OylamaPlatformu.sol', encoding='utf-8').read().split('\n')
b = next(i for i, s in enumerate(L) if s.startswith('    function oyVer(')); s = next(i for i in range(b, len(L)) if L[i] == '    }')
P = [(i+1, L[i][4:]) for i in range(b, s+1)]; h = .42*len(P)+.35
f, a = yeni(15.5, h); a.add_patch(FancyBboxPatch((.05, .05), 15.4, h-.1, boxstyle='square,pad=0', fc='#fafafa', ec=K, lw=.7))
for k, (n, t) in enumerate(P):
    y = h-.38-.42*k; yaz(a, .85, y, str(n), 7.6, family='Consolas', ha='right', va='center', color='#8a8a8a')
    yaz(a, 1.1, y, t, 8.3, family='Consolas', va='center', color='#5f6b5f' if t.strip().startswith('//') else K)
kaydet(f, 'sekil-4-3')

# 4.4 arayüzün katmanları
f, a = yeni(15.5, 10.2)
def kat(y, h, ad): kutu(a, .1, y, 15.3, h, dolgu=G); yaz(a, .3, y+h-.32, ad, 9.5, fontweight='bold', va='center')
kat(8.45, 1.65, 'Sayfalar'); kutu(a, .4, 8.6, 14.7, .85, 'AnaSayfa, SecimOlustur, OyVer, Sonuclar, SeffaflikPaneli, SandikSecim, SandikTutanak ve diğerleri', 9)
kat(6.35, 1.65, 'Bileşenler'); kutu(a, .4, 6.5, 14.7, .85, 'Duzen, SecimSayfasi, OyMakbuzu, ZarfAcma, SandikOrtak, YoneticiAyarlari ve diğerleri', 9)
kat(3.1, 2.8, 'Veri katmanı')
kutu(a, .4, 4.4, 3.6, .95, 'kaynak.js\nokuma', 8.8); kutu(a, 4.25, 4.4, 3.0, .95, 'islem.js\ngönderme, onay', 8.8); kutu(a, 7.5, 4.4, 2.6, .95, 'zarf.js\nkapalı zarf', 8.8); kutu(a, 10.7, 3.25, 4.4, 2.1, 'sandik.js\nSandikPlatformu için\nokuma ve gönderme', 8.8)
kutu(a, .4, 3.25, 3.6, .75, 'zincir.js, bağlantı', 8.8); kutu(a, 4.25, 3.25, 5.85, .75, 'cuzdan.js, ağ seçimi ve izin', 8.8)
ok(a, (2.2, 4.4), (2.2, 4.0)); ok(a, (5.75, 4.4), (5.75, 4.0))
kutu(a, .1, .2, 5.0, 1.2, 'Ethereum düğümü\n(JSON-RPC)', 9.5, G2, True); kutu(a, 5.6, .2, 4.5, 1.2, 'MetaMask', 9.5, G2, True)
kutu(a, 10.7, .2, 4.7, 1.2, 'Yardımcılar\nform denetimi, hata iletileri,\nbiçimlendirme, CSV okuma', 8.5, ls='--')
ok(a, (7.75, 8.45), (7.75, 8.0)); ok(a, (7.75, 6.35), (7.75, 5.9))
ok(a, (2.2, 3.25), (2.2, 1.4), 'okuma', (2.2, 2.3)); ok(a, (7.2, 3.25), (7.2, 1.4), 'işlem isteği', (7.2, 2.3))
a.plot([11.2, 11.2, 3.9], [3.25, 1.95, 1.95], color=K, lw=.9); ok(a, (3.9, 1.95), (3.9, 1.4)); ok(a, (9.4, 1.95), (9.4, 1.4)); ok(a, (5.1, .8), (5.6, .8), iki=True)
kaydet(f, 'sekil-4-4')

# Ekran görüntüleri: (şekil adı, dosya, üstten ve alttan kırpma oranı)
for n, d, u, l in (('sekil-4-5', 'oy-onay', 0, 0), ('sekil-4-6', 'zarf-makbuz', 0, .088), ('sekil-4-7', 'seffaflik-liste', 0, 0), ('sekil-4-8', 'sandik-pusula', 0, 0), ('sekil-4-9', 'tutanak-form', 0, 0), ('sekil-4-10', 'yarim-kurulum', 0, 0)):
    im = Image.open(f'{O}/ekran/{d}.png').convert('RGB'); w, h = im.size
    k = 20; ImageOps.expand(im.crop((k, int(h*u)+k, w-k, h-int(h*l)-(k if not l else 0))), 2, '#9a9a9a').save(f'{O}/{n}.png', dpi=(300, 300))
Image.open(f'{O}/bolum4-surumler.png').save(f'{O}/sekil-4-1.png', dpi=(300, 300))
