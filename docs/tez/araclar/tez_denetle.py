# Teslim belgesinin son biçim denetimi. Kullanım: python tez_denetle.py docs/tez Tez.docx Tez.pdf
import json, re, sys, zipfile
from docx import Document
from docx.oxml.ns import qn
import pypdf
sys.stdout.reconfigure(encoding='utf-8'); Y, W, P = sys.argv[1:4]; TESLIM = '--teslim' in sys.argv
d = Document(W); H = 0
def bak(ad, sorun):
    global H; H += bool(sorun); print(('SORUN ' if sorun else 'tamam ') + ad + (f': {sorun}' if sorun else ''))
B = {'1': '20-bolum1-giris', '2': '60-bolum2-literatur', '3': '30-bolum3-yontem', '4': '40-bolum4-uygulama', '5': '50-bolum5-bulgular', '6': '70-bolum6-sonuc', '7': '80-bolum7-ska'}
MD = {k: re.sub(r'<!-- .+? -->\n?', '', open(f'{Y}/{v}.md', encoding='utf-8').read()) for k, v in B.items()}; TUM = '\n'.join(MD.values())
def metin(p):   # alan kodları hariç görünen metin
    o, ic = [], 0
    for r in p._p.iter(qn('w:t'), qn('w:instrText'), qn('w:tab')): o.append(r.text or '' if r.tag == qn('w:t') else ('\t' if r.tag == qn('w:tab') and r.getparent().tag == qn('w:r') else ''))
    return ''.join(o)
PR = [(p.style.name, metin(p)) for p in d.paragraphs]; govde = [i for i, (s, x) in enumerate(PR) if s == 'Heading 1' and x == '1. GİRİŞ'][0]; kay = [i for i, (s, x) in enumerate(PR) if s == 'Heading 1' and x == 'KAYNAKLAR'][0]; ek = [i for i, (s, x) in enumerate(PR) if s == 'Heading 1' and x == 'EKLER'][0]
# 1 taslak kalıntısı
z = zipfile.ZipFile(W); X = z.read('word/document.xml').decode('utf-8'); hepsi = '\n'.join(x for _, x in PR) + '\n'.join(c.text for t in d.tables for r in t.rows for c in r.cells)
bak('kenar yorumu, izlenen değişiklik', [n for n in z.namelist() if 'comment' in n.lower() and b'<w:comment ' in z.read(n)] + re.findall(r'<w:(?:ins|del|commentReference) ', X))
bak('taslak notu kalıntısı', re.findall(r'(?i)taslak notu|öğrencinin değerlend|yorum:|TODO|\[\[|\*\*|<!--|K\d\d\]|T-\d\d|güncellenecek|Hata! |Error!', hepsi))
yt = sorted(set(re.findall(r'\[[^\]]{3,}\]', '\n'.join(x for _, x in PR[:govde])))) + (['kırmızı yazı'] if 'w:val="C00000"' in X else [])
if TESLIM: bak('yer tutucu', yt)
else: print('   yer tutucular:', yt)
# 2 başlık numaraları
hs = [(int(s[-1]), x) for s, x in PR if s.startswith('Heading')]; say = [0] * 5; so = []
for n, x in hs:
    m = re.match(r'([\d.]+?)\.? ', x)
    if not m: continue
    say[n] += 1; say[n + 1:] = [0] * (4 - n)
    if m[1] != '.'.join(map(str, say[1:n + 1])): so.append(x)
bak(f'başlık numaraları ({sum(1 for _, x in hs if x[0].isdigit())} numaralı başlık)', so)
no = {re.match(r'([\d.]+?)\.? ', x)[1] for _, x in hs if x[0].isdigit()}
bak('metinde anılan başlıklar', sorted({x for x in re.findall(r'(?<![\d.%])(\d\.\d(?:\.\d)?) başlığ', TUM) + [y for g in re.findall(r'\(([1-9]\.\d(?:\.\d)?(?:[,–] ?\d\.\d(?:\.\d)?)*)\)', TUM) for y in re.split(r'[,–] ?', g)]} - no))
kisa = {}
for n in no:
    if '.' in n: kisa.setdefault(n.rsplit('.', 1)[0], []).append(n)
bak('bir düzeyde tek alt başlık', [k for k, v in kisa.items() if len(v) == 1])
# 3 tablo, şekil, eşitlik, ek
for tur in ('Tablo', 'Şekil'):
    c = [re.match(rf'{tur} (\d)\.(\d+): (.+)', x) for _, x in PR[govde:kay]]; c = [m for m in c if m and m[3] != '(devam ediyor)']; nn = [(m[1], int(m[2])) for m in c]
    bek = [(b, i) for b in '1234567' for i in range(1, sum(1 for q in nn if q[0] == b) + 1)]; bak(f'{tur} numaraları ({len(nn)})', nn != bek)
    T2 = re.sub(rf'^(Tablo \d\.\d+: .+|!\[.+)$', '', TUM, flags=re.M); an = set(re.findall(rf'{tur} (\d\.\d+)(?!\d)', T2))
    bak(f'{tur} metinde anılıyor', [f'{a}.{b}' for a, b in nn if f'{a}.{b}' not in an]); bak(f'anılan {tur} var', sorted(x for x in an if x not in {f'{a}.{b}' for a, b in nn} and not (tur == 'Tablo' and x == '1')))
    bak(f'{tur} tanıtım yazısı noktayla bitmiyor', [m[0] for m in c if m[0].endswith('.')])
eq = re.findall(r'\\tag\{(\d)\}', TUM); bak('eşitlik numaraları', eq != ['1', '2', '3', '4']); bak('eşitlikler anılıyor', [e for e in eq if not re.search(rf'Eşitlik {e}', TUM)])
eks = [x for _, x in PR[ek:] if re.match(r'EK \d\. ', x)]; an = re.findall(r'EK (\d)', TUM); bak(f'ekler {eks}', list(dict.fromkeys(an)) != [re.match(r'EK (\d)', x)[1] for x in eks])
# 4 atıf ve kaynakça
K = [x for _, x in PR[kay + 1:ek] if x.strip()]; norm = lambda s: s.replace('\u2019', "'")
A = []
for x in K:
    m = re.match(r"(.+?) \((\d{4}[a-c]?)\)\. ", x); y = m[1]; A.append((y, m[2], x))
def kisalt(y):
    if ', ' not in y: return [y]
    s = [q.strip() for q in re.findall(r"([^,]+), (?:[A-ZÇĞİÖŞÜ][\w.\-]*\.?[ ]?)+(?:,| ve |$)", y.replace(' ve ', ', ') + ',')] ; s = [q for q in s if q]
    return [s[0]] if len(s) == 1 else [f'{s[0]} ve {s[1]}'] if len(s) == 2 else [f'{s[0]} vd.']
AT = {(kisalt(y)[0], n): x for y, n, x in A}
bulunan = set(); bilinmeyen = []
D = re.sub(r'!\[.+?\]\(.+?\)(\{.+?\})?', '', TUM).replace('*', '')
for (a, n) in AT:
    if re.search(re.escape(a) + r"(?:['’]\w+)?,? \(?" + n, D) or re.search(re.escape(a) + r"['’]?\w*,? \((?:[^()]*; )?" + n, D): bulunan.add((a, n))
bak(f'kaynakçadaki her kaynak metinde anılıyor ({len(AT)})', sorted(set(AT) - bulunan))
AD = r"[A-ZÇĞİÖŞÜ][\w’'\-]+(?: (?:[A-ZÇĞİÖŞÜ][\w’'\-]+|of|sayılı|Kanun))*"
for m in re.finditer(rf"((?:298 sayılı Kanun|{AD})(?: ve {AD}| vd\.)?)(?:['’]\w+)?,? \(?((?:19|20)\d\d[a-c]?)(?=[,);])", D):
    a = re.sub(r"['’](?:in|ın|un|ün|nin|nın|nun|nün|e|a|ye|ya|de|da)$", '', m[1]); 
    if not any(a == k[0] or a.endswith(' ' + k[0]) for k in AT if k[1] == m[2]): bilinmeyen.append(m[0])
bak('metindeki her atıf kaynakçada', sorted(set(bilinmeyen)))
siz = str.maketrans('ÇĞİÖŞÜçğıöşü', 'CGIOSUcgiosu'); sr = [(y.translate(siz).lower(), n) for y, n, _ in A]; bak('kaynakça alfabetik', sr != sorted(sr)); bak('yinelenen kaynak', len(K) != len({x for x in K}))
esk = []
for g in re.findall(r'\(([^()]*\d{4}[a-c]?[^()]*; [^()]*\d{4}[^()]*)\)', D):
    yy = [int(q) for q in re.findall(r'\b((?:19|20)\d\d)', g)]
    if yy != sorted(yy): esk.append(g)
bak('çoklu atıflar eskiden yeniye', esk)
# 5 metin, onaylanmış bölümlerle aynı
sade = lambda s: re.sub(r'\s+', ' ', re.sub(r'\*(.+?)\*', r'\1', s)).strip().translate(str.maketrans('₀₁₂₃₄₅₆₇₈₉', '0123456789'))
gov = [sade(x) for _, x in PR[govde:kay] if x.strip()]; bek = []
for t in MD.values():
    for bl in re.split(r'\n\s*\n', t.strip()):
        if bl.startswith('#'): bek.append(sade(bl.lstrip('# ')))
        elif bl.startswith('!['): bek.append(sade(re.match(r'!\[(.+?)\]', bl)[1]))
        elif bl.startswith(('$$', '|')): pass
        elif bl == '[[TABLO]]': bek.append('Tablo 1.1: Hedeflenen kullanım alanı ve doğrulanan kapasite')
        elif re.match(r'1\. ', bl): bek += [sade(x) for x in bl.split('\n')]
        else: bek.append(sade(bl))
gov = [x for x in gov if x != 'Tablo 7.1: (devam ediyor)' and not re.fullmatch(r'\(\d\)', x)]
bak(f'gövde metni bölüm dosyalarıyla aynı ({len(gov)} blok)', [(a[:70], b[:70]) for a, b in zip(gov, bek) if a != b][:3] or (len(gov) != len(bek) and (len(gov), len(bek))))
hm = [[re.sub(r'\*', '', h.strip()) for h in s.strip('|').split('|')] for t in MD.values() for s in t.split('\n') if s.startswith('|') and not re.match(r'\|[-|]+$', s)]
ht = [[c.text.replace('\n', '<br>') for c in r.cells] for t in d.tables[1:] for r in t.rows]; eksik = [r for r in hm if r not in ht]; bak(f'tablo satırları aynı ({len(hm)})', eksik[:3])
# 6 dizinler ve sayfa numaraları (PDF üzerinden)
r = pypdf.PdfReader(P); S = [p.extract_text() for p in r.pages]; duz = lambda s: re.sub(r'[\s\u00a0]+', '', s)
rom = lambda n: ''.join(('', 'x', 'xx')[n // 10]) + ('', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix')[n % 10]
g1 = next(i for i, s in enumerate(S) if duz(s).startswith('1.GİRİŞ') or duz(s).startswith('11.GİRİŞ') or re.match(r'\s*1\. GİRİŞ', s)); et = [''] + [rom(i + 1) for i in range(1, g1)] + [str(i + 1) for i in range(len(S) - g1)]
son = [s.strip().split('\n')[-1].strip() for s in S]; ilk = [s.strip().split('\n')[0].strip() for s in S]
bak(f'sayfa altındaki numaralar (ön {g1} sayfa, metin {len(S) - g1} sayfa)', [(i + 1, son[i], et[i]) for i in range(1, len(S)) if et[i] not in (son[i], ilk[i])])
dz = [(s, x) for s, x in PR[:govde] if s in ('toc 1', 'toc 2', 'toc 3', 'toc 4', 'table of figures') and '\t' in x]; so = []
for s, x in dz:
    a, n = x.rsplit('\t', 1)
    if n.strip() not in et or duz(a) not in duz(S[et.index(n.strip())]): so.append(x)
bak(f'dizin satırları doğru sayfayı gösteriyor ({len(dz)})', so)
bas = [sade(x) for s, x in PR if s.startswith('Heading')]; bak('İçindekiler bütün başlıkları içeriyor', [b for b in bas if duz(b) not in {duz(x.rsplit('\t', 1)[0]) for s, x in dz if s.startswith('toc')}])
f = set()
for p in r.pages:
    for v in (p['/Resources'].get('/Font') or {}).values(): f.add(v.get_object()['/BaseFont'].split('+')[-1])
print('   yazı tipleri:', sorted(f)); m = r.pages[g1].mediabox; print('   sayfa boyutu cm:', round(float(m.width) / 72 * 2.54, 1), round(float(m.height) / 72 * 2.54, 1))
o = open(f'{Y}/90-on-bolumler.md', encoding='utf-8').read(); print('   Özet/Abstract kelime:', *[len(re.search(rf'@@ {k}\n(.*?)\n@@', o, re.S)[1].split()) for k in ('OZET', 'ABSTRACT')], '| Özet sayfasındaki sayı:', re.search(r'sayfa: ?(\d+)', S[2])[1])
print('SONUÇ:', 'sorun yok' if not H else f'{H} başlıkta sorun'); sys.exit(bool(H))
