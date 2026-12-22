# Eklerin şekilleri. Koordinatlar santimetredir. Kullanım: python sekiller_ek.py docs/tez/sekiller  (proje kökünden)
# EK 2 adımları OylamaPlatformu.sol ve SandikPlatformu.sol'daki yazma işlevlerine göre çizilmiştir.
import sys, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Polygon
from PIL import Image, ImageOps
plt.rcParams.update({'font.family': 'Times New Roman'})
O = sys.argv[1]; K = '#1a1a1a'; G = '#f1f1f1'; G2 = '#dcdcdc'; ORTA = '#6b6b6b'
W, H = 15.5, 20.6
f = plt.figure(figsize=(W/2.54, H/2.54)); a = f.add_axes([0, 0, 1, 1]); a.set_xlim(0, W); a.set_ylim(0, H); a.axis('off')
def kutu(x, y, w, h, t, fs=8.5, d='white', b=False, ls='-'):
    a.add_patch(FancyBboxPatch((x-w/2, y-h/2), w, h, boxstyle='round,pad=0,rounding_size=0.08', fc=d, ec=K, lw=.8, ls=ls, zorder=3))
    a.text(x, y, t, ha='center', va='center', fontsize=fs, fontweight='bold' if b else 'normal', color=K, linespacing=1.2, zorder=4)
def karar(x, y, w, h, t, fs=8.3):
    a.add_patch(Polygon([(x-w/2, y), (x, y+h/2), (x+w/2, y), (x, y-h/2)], fc='white', ec=K, lw=.8, zorder=3)); a.text(x, y, t, ha='center', va='center', fontsize=fs, color=K, linespacing=1.15, zorder=4)
def ok(p, q, t='', xy=None, ls='-'):
    a.annotate('', xy=q, xytext=p, arrowprops=dict(arrowstyle='-|>', lw=.9, ls=ls, color=K, shrinkA=0, shrinkB=0, mutation_scale=8), zorder=2)
    if t: a.text(*xy, t, fontsize=8.3, ha='center', va='center', color=K, zorder=5, bbox=dict(fc='white', ec='none', pad=.8))
S = [3.05, 7.95, 12.95]; GEN = 4.35
# satır bantları
B = [(19.4, 13.3, 'Kurulum\n(başlangıçtan önce)'), (13.3, 6.95, 'Oylama'), (6.95, 1.75, 'Oylama bittikten sonra'), (1.75, 0.05, 'Sonuç')]
for i, (u, l, t) in enumerate(B):
    a.add_patch(plt.Rectangle((.05, l), W-.1, u-l, fc=G if i % 2 == 0 else 'white', ec='#b5b5b5', lw=.6, zorder=0))
    a.text(.4, (u+l)/2, t, rotation=90, ha='center', va='center', fontsize=9, fontweight='bold', color=K, linespacing=1.15)
for x, t in zip(S, ('Açık oy', 'Kapalı zarf', 'Sandık tutanağı')): kutu(x, 20.0, GEN, .8, t, 10, G2, True)
# kurulum
for x, il in ((S[0], 'secimOlustur'), (S[1], '(zarf açma süresi)\ngizliSecimOlustur')):
    kutu(x, 18.5, GEN, 1.1, 'Yönetici seçimi oluşturur\n'+il)
    kutu(x, 16.85, GEN, 1.25, 'Bölgeler ve pusulalar eklenir,\nistenirse görevli atanır\nbolgeEkle, pusulaEkle'); ok((x, 17.95), (x, 17.475))
    kutu(x, 14.75, GEN, 1.95, 'Yönetici ya da bölge görevlisi\nseçmen listesini yükler\nsecmenListesiBaslat,\nsecmenleriYayinla'); ok((x, 16.225), (x, 15.725))
x = S[2]
kutu(x, 18.5, GEN, 1.1, 'Yönetici seçimi oluşturur\n(sayım süresi, onay eşiği)\nsandikliSecimOlustur')
kutu(x, 16.85, GEN, 1.25, 'Sandıklar ve kurul üyeleri\neklenir\nsandikEkle'); ok((x, 17.95), (x, 17.475))
kutu(x, 14.75, GEN, 1.95, 'Pusulalar eklenir\npusulaEkle'); ok((x, 16.225), (x, 15.725))
# oylama
kutu(S[0], 12.3, GEN, 1.1, 'Seçmen seçeneğini onaylar\noyVer'); ok((S[0], 13.775), (S[0], 12.85))
kutu(S[1], 12.3, GEN, 1.1, 'Arayüz zarfı hesaplar,\nseçmen işlemi onaylar\nzarfAt'); ok((S[1], 13.775), (S[1], 12.85))
for x, t in ((S[0], 'Oy sayaçlara\neklenir'), (S[1], 'Zarf kaydedilir,\nseçenek görünmez')):
    karar(x, 10.3, 4.2, 1.9, 'Oy hakkı var ve ilk\nkez mi kullanıyor?'); ok((x, 11.75), (x, 11.25))
    kutu(x-1.0, 7.85, 2.35, 1.1, t, 8.3); ok((x-1.0, 9.8), (x-1.0, 8.4), 'evet', (x-1.0, 9.1))
    kutu(x+1.35, 7.85, 1.6, 1.1, 'İşlem\nreddedilir', 8.3, ls='--'); ok((x+1.35, 9.95), (x+1.35, 8.4), 'hayır', (x+1.35, 9.1), '--')
kutu(S[2], 10.3, GEN, 1.7, 'Seçmenler sandıkta\nkâğıt pusulayla oy verir\n(zincire işlem gönderilmez)'); ok((S[2], 13.775), (S[2], 11.15))
# oylama sonrası
kutu(S[0], 4.35, GEN, 1.1, 'Ayrı bir sayım işlemi yoktur'); ok((S[0]-1.0, 7.3), (S[0]-1.0, 4.9))
kutu(S[1], 5.95, GEN, 1.1, 'Açma süresinde zarf açılır\nzarfAc'); ok((S[1]-1.0, 7.3), (S[1]-1.0, 6.5))
karar(S[1], 4.05, 4.2, 1.7, 'Zarf kayıtla\neşleşiyor mu?'); ok((S[1], 5.4), (S[1], 4.9))
kutu(S[1]-1.0, 2.35, 2.35, .85, 'Oy sayaçlara\neklenir', 8.3); ok((S[1]-1.0, 3.6), (S[1]-1.0, 2.775), 'evet', (S[1]-1.0, 3.2))
kutu(S[1]+1.35, 2.35, 1.6, .85, 'İşlem\nreddedilir', 8.3, ls='--'); ok((S[1]+1.35, 3.75), (S[1]+1.35, 2.775), 'hayır', (S[1]+1.35, 3.25), '--')
kutu(S[2], 5.95, GEN, 1.1, 'Sayım süresinde kurul üyeleri\nsandık toplamlarını girer\ntutanakGir'); ok((S[2], 9.45), (S[2], 6.5))
karar(S[2], 4.05, 4.4, 1.7, 'Aynı girişi yapanlar\nonay eşiğine ulaştı mı?'); ok((S[2], 5.4), (S[2], 4.9))
kutu(S[2]-1.0, 2.35, 2.35, .85, 'Tutanak\nkesinleşir', 8.3); ok((S[2]-1.0, 3.6), (S[2]-1.0, 2.775), 'evet', (S[2]-1.0, 3.2))
kutu(S[2]+1.35, 2.35, 1.6, .85, 'Yeni giriş\nbeklenir', 8.3, ls='--'); ok((S[2]+1.35, 3.75), (S[2]+1.35, 2.775), 'hayır', (S[2]+1.35, 3.25), '--')
# sonuç
kutu(S[0], .9, GEN, 1.1, 'Sonuç sayaçlardan okunur'); ok((S[0], 3.8), (S[0], 1.45))
kutu(S[1], .9, GEN, 1.1, 'Sonuç açılan zarflardan oluşur,\naçılmayan zarf sayılmaz'); ok((S[1]-1.0, 1.925), (S[1]-1.0, 1.45))
kutu(S[2], .9, GEN, 1.1, 'Sonuç kesinleşen tutanaklardan\noluşur, kesinleşmeyen eklenmez'); ok((S[2]-1.0, 1.925), (S[2]-1.0, 1.45))
f.savefig(f'{O}/ek-2-is-akisi.png', dpi=300, facecolor='white')
# EK 3: ekran görüntülerinden kırpılır, ince çerçeve eklenir
def kirp(ad, n, kutu_):
    im = ImageOps.expand(Image.open(f'{O}/ekran/{ad}.png').convert('RGB').crop(kutu_), 3, '#9a9a9a'); im.save(f'{O}/{n}.png', dpi=(300, 300)); print(n, im.size)
kirp('secimler', 'ek-3-a', (0, 0, 1360, 945))
kirp('form-ust', 'ek-3-b', (0, 0, 1360, 1175))
kirp('gorevli-tam', 'ek-3-c', (20, 870, 1700, 1850))
kirp('sonuclar', 'ek-3-d', (10, 1150, 1400, 2600))
kirp('sandik-kur', 'ek-3-e', (10, 100, 1400, 1300))
kirp('dogrula-tam', 'ek-3-f', (20, 80, 1700, 1080))
