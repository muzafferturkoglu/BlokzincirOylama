# Bütün tezi tek Word belgesinde birleştirir.
# Kullanım (proje kökünden): python docs/tez/araclar/tez_birlestir.py docs/tez CIKTI.docx
# Kaynak: 90-on-bolumler.md, yedi bölümün .md dosyaları, 91-ekler.md, kaynaklar.json.
# Kenar yorumları (<!-- yorum -->) ve bölüm sonu kaynakçaları teslim belgesine girmez; tek kaynakça üretilir.
# Dizinler Word alanıdır. Alanları güncelleyip PDF üreten adım: araclar/tez_bitir.ps1
import ast, json, re, sys
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH as A, WD_TAB_ALIGNMENT, WD_TAB_LEADER, WD_BREAK
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT as V
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn
from PIL import Image, ImageFont
sys.stdout.reconfigure(encoding='utf-8')
Y, CIKTI = sys.argv[1:3]

# --- Öğrencinin dolduracağı bilgiler: kapak-bilgileri.json (3. değişken olarak başka bir dosya verilebilir). Boş alan belgede kırmızı yer tutucu olarak görünür. ---
BILGI = json.load(open(sys.argv[3] if len(sys.argv) > 3 else Y + '/kapak-bilgileri.json', encoding='utf-8'))
for k_, v_ in {'NO': '[ÖĞRENCİ NUMARASI]', 'AD': '[Adı SOYADI]', 'DAN': '[UNVANI Adı SOYADI]', 'YIL': '[YIL]'}.items(): BILGI[k_] = BILGI.get(k_, '').strip() or v_

BOLUM = [('1', '20-bolum1-giris'), ('2', '60-bolum2-literatur'), ('3', '30-bolum3-yontem'), ('4', '40-bolum4-uygulama'),
         ('5', '50-bolum5-bulgular'), ('6', '70-bolum6-sonuc'), ('7', '80-bolum7-ska')]
oku = lambda f: open(f'{Y}/{f}', encoding='utf-8').read()
bol = lambda t: {k: v.strip() for k, v in re.findall(r'^@@ (.+?)\n(.*?)(?=^@@ |\Z)', t, re.S | re.M)}
ON, EK = bol(oku('90-on-bolumler.md')), oku('91-ekler.md')
L = json.load(open(Y + '/kaynaklar.json', encoding='utf-8'))

d = Document(); s = d.sections[0]
def sayfa(s):
    s.page_width, s.page_height = Cm(21), Cm(29.7); s.left_margin = Cm(3); s.right_margin = s.top_margin = s.bottom_margin = Cm(2.5); s.footer_distance = Cm(1.5)
sayfa(s)
def st(n, sz=12, b=False, yeni=None):
    x = d.styles.add_style(n, WD_STYLE_TYPE.PARAGRAPH) if yeni else d.styles[n]
    if yeni:   # Word bu adları yerleşik biçim olarak tanısın; yoksa dizini güncellerken kendi biçimiyle değiştirir
        x.base_style = d.styles[yeni]; x.element.attrib.pop(qn('w:customStyle'), None)
    x.font.name = 'Times New Roman'; x.font.size = Pt(sz); x.font.bold = b; x.font.italic = False; x.font.color.rgb = RGBColor(0, 0, 0)
    rf = x.element.get_or_add_rPr().get_or_add_rFonts()
    for k in list(rf.attrib): del rf.attrib[k]
    for k in ('ascii', 'hAnsi', 'eastAsia', 'cs'): rf.set(qn('w:' + k), 'Times New Roman')
    p = x.paragraph_format; p.space_before = p.space_after = Pt(0); p.line_spacing = 1.5; return x
st('Normal'); st('Heading 1', 14, True).paragraph_format.alignment = A.CENTER
for h in ('Heading 2', 'Heading 3', 'Heading 4'):   # kılavuz s. 22, madde 4 ve 6
    p = st(h, 12, True).paragraph_format; p.alignment = A.JUSTIFY; p.left_indent = Cm(1.5); p.first_line_indent = Cm(-1.5)
lang = OxmlElement('w:lang'); lang.set(qn('w:val'), 'tr-TR'); d.styles['Normal'].element.get_or_add_rPr().append(lang)
for i, g in ((1, 0), (2, 1.0), (3, 1.5), (4, 2.0)):
    p = st(f'toc {i}', yeni='Normal').paragraph_format; p.left_indent = Cm(g); p.right_indent = Cm(.8); p.alignment = A.LEFT
    p.tab_stops.add_tab_stop(Cm(15.5), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
p = st('table of figures', yeni='Normal').paragraph_format; p.left_indent = Cm(1.5); p.first_line_indent = Cm(-1.5); p.right_indent = Cm(.8); p.alignment = A.LEFT
p.tab_stops.add_tab_stop(Cm(15.5), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)

def bos(ls=1.5, kn=False):
    p = d.add_paragraph(); p.paragraph_format.line_spacing = ls; p.paragraph_format.keep_with_next = kn; return p
KIRMIZI = RGBColor(0xC0, 0, 0); ALT = str.maketrans('₀₁₂₃₄₅₆₇₈₉', '0123456789')
def yaz(p, x, b=None, dil=None):   # *eğik*, [yer tutucu] kırmızı
    for i, q in enumerate(re.split(r'\*(.+?)\*', x)):
        for z in re.split(r'(\[[^\]]*[A-ZÇĞİÖŞÜa-zçğıöşü]{3}[^\]]*\])', q) if yaz.yer else [q]:
            if not z: continue
            for v in re.split(r'([₀-₉]+)', z):   # alt indis rakamları Times New Roman'da yok; gerçek alt simge olarak yazılır
                if not v: continue
                r = p.add_run(v.translate(ALT)); r.italic = True if i % 2 else None
                if v[0] in '₀₁₂₃₄₅₆₇₈₉': r.font.subscript = True
                if b: r.bold = True
                if yaz.yer and z.startswith('['): r.font.color.rgb = KIRMIZI
                if dil:
                    e = OxmlElement('w:lang'); e.set(qn('w:val'), dil); r._r.get_or_add_rPr().append(e)
    return p
yaz.yer = False
def par(x, al=A.JUSTIFY, ls=1.5, b=None, dil=None, kn=False):
    p = d.add_paragraph(); p.alignment = al; p.paragraph_format.line_spacing = ls; p.paragraph_format.keep_with_next = kn; return yaz(p, x, b, dil)
def alan(p, kod, sonuc='1', b=None):
    for typ, txt in (('begin', 0), (0, kod), ('separate', 0), (1, sonuc), ('end', 0)):
        r = p.add_run(); r.bold = b
        if isinstance(typ, str): e = OxmlElement('w:fldChar'); e.set(qn('w:fldCharType'), typ); r._r.append(e)
        elif typ == 0: e = OxmlElement('w:instrText'); e.set(qn('xml:space'), 'preserve'); e.text = f' {txt} '; r._r.append(e)
        else: r.text = txt
def baslik1(x, yeni=True):
    h = d.add_heading(x, 1); h.paragraph_format.keep_with_next = True; h.paragraph_format.page_break_before = yeni; bos(kn=True); return h

# ---------- metin blokları (bölüm betikleriyle aynı söz dizimi) ----------
M = 'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
def mr(x, duz=False, sz=24): return f'<m:r>{"<m:rPr><m:sty m:val=%sp%s/></m:rPr>" % (chr(34), chr(34)) if duz else ""}<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/><w:sz w:val="{sz}"/></w:rPr><m:t xml:space="preserve">{x}</m:t></m:r>'
def alt(a, b): return f'<m:sSub><m:e>{mr(a, False, 34)}</m:e><m:sub>{mr(b, True, 34)}</m:sub></m:sSub>'
def kes(a, b): return f'<m:f><m:num>{a}</m:num><m:den>{b}</m:den></m:f>'
E = {'1': mr('Z = ') + mr('Keccak256(abi.encode(', True) + mr('p, a, s, r') + mr('))', True),
     '2': mr('T = ') + mr('Keccak256(abi.encode(', True) + mr('o, g, b') + mr('))', True),
     '3': mr('m = ') + kes(alt('G', '500') + mr(' − ', False, 34) + alt('G', '250'), mr('250', True, 34)),
     '4': mr('N = ') + '<m:d><m:dPr><m:begChr m:val="⌊"/><m:endChr m:val="⌋"/></m:dPr><m:e>' + kes(mr('L − c', False, 34), mr('m', False, 34)) + '</m:e></m:d>'}
def esitlik(no):
    p = d.add_paragraph(); p.paragraph_format.tab_stops.add_tab_stop(Cm(15.5), WD_TAB_ALIGNMENT.RIGHT)
    p._p.append(parse_xml(f'<m:oMath {M}>{E[no]}</m:oMath>')); p.add_run(f'\t({no})')
YT = ImageFont.truetype('C:/Windows/Fonts/times.ttf', 120)
SIRA = {}   # (tür, bölüm) → son numara
def tanitim(x, kn):   # Şekil/Tablo tanıtım yazısı: numara SEQ alanıdır, dizinler bu alandan derlenir
    m = re.match(r'(Şekil|Tablo) (\d)\.(\d+): (.+)', x); tur, b, n, ad = m.groups()
    assert int(n) == SIRA.get((tur, b), 0) + 1, ('numara sırası bozuk', x); SIRA[tur, b] = int(n)
    p = d.add_paragraph(); p.paragraph_format.line_spacing = 1; p.paragraph_format.keep_with_next = kn
    if YT.getlength(x) / 10 / 72 * 2.54 <= 15.3: p.alignment = A.CENTER
    else: p.alignment = A.JUSTIFY; p.paragraph_format.left_indent = Cm(1.5); p.paragraph_format.first_line_indent = Cm(-1.5)
    p.add_run(f'{tur} {b}.'); alan(p, f'SEQ {tur} \\* ARABIC' + (' \\r 1' if n == '1' else ''), n); p.add_run(f': {ad}')
def gorsel(yol, w, ac):
    p = d.add_paragraph(); p.alignment = A.CENTER; p.paragraph_format.line_spacing = 1; p.paragraph_format.keep_with_next = True
    q = p.add_run().add_picture(f'{Y}/{yol}', width=Cm(w)); q._inline.docPr.set('descr', ac)
def sekil(cap, yol, gen=None):
    gorsel(yol, float(gen) if gen else min(15.5, Image.open(f'{Y}/{yol}').width / 300 * 2.54), cap); bos(1, True); tanitim(cap, False)
def izgara(gen, T, bosluk=2.5, tekrar=True, birlikte=True, sz=None):
    b = d.add_table(len(T), len(T[0])); b.style = 'Table Grid'; b.autofit = False; b.alignment = WD_TABLE_ALIGNMENT.CENTER
    for j, g in enumerate(gen): b.columns[j].width = Cm(g)
    for i, r in enumerate(T):
        tp = b.rows[i]._tr.get_or_add_trPr(); tp.append(OxmlElement('w:cantSplit'))
        if i == 0 and tekrar: tp.append(OxmlElement('w:tblHeader'))
        for j, x in enumerate(r):
            k = b.cell(i, j); k.width = Cm(gen[j]); k.vertical_alignment = V.CENTER; p = k.paragraphs[0]; p.alignment = A.CENTER; p.paragraph_format.line_spacing = 1
            p.paragraph_format.space_before = p.paragraph_format.space_after = Pt(bosluk); p.paragraph_format.keep_with_next = birlikte and i < len(T) - 1
            for z, q in enumerate(x.split('<br>')):
                u = p.add_run(q); u.bold = (i == 0)
                if sz: u.font.size = Pt(sz)
                if z < x.count('<br>'): u.add_break()
    return b
def coz(bl):
    s_ = bl.split('\n'); return [float(x) for x in re.findall(r'[\d.]+', s_[0].split('bolunur')[0])], [[h.strip() for h in x.strip('|').split('|')] for x in s_[1:] if not re.match(r'\|[-|]+$', x)]
T11 = ast.literal_eval(re.search(r'^T=(\[.+?\)\])', oku('araclar/giris_docx.py'), re.S | re.M)[1])
DUZ = []   # atıf denetimi için düz metin
def bolum(no, dosya):
    t = re.sub(r'<!-- yorum: .+? -->\n', '', oku(dosya + '.md')); DUZ.append(t); cap = None; ilk = True
    t = t.replace('[[TABLO]]', 'Tablo 1.1: Hedeflenen kullanım alanı ve doğrulanan kapasite\n\n[[T11]]')
    for bl in re.split(r'\n\s*\n', t.strip()):
        if re.match(rf'Tablo {no}\.\d+: ', bl): cap = bl; continue
        if not ilk: bos()
        if bl.startswith('#'):
            n = len(bl) - len(bl.lstrip('#')); h = d.add_heading(bl.lstrip('# '), n); h.paragraph_format.keep_with_next = True
            if n == 1: h.paragraph_format.page_break_before = not (no == '1')   # 1. bölüm, bölüm sonuyla zaten yeni sayfada
        elif bl.startswith('!['): sekil(*re.match(r'!\[(.+?)\]\((.+?)\)(?:\{([\d.]+)\})?', bl).groups())
        elif bl.startswith('$$'): esitlik(re.search(r'tag\{(\d)\}', bl)[1])
        elif bl == '[[T11]]': tanitim(cap, True); bos(1, True); izgara([3.3, 6.3, 5.9], T11, 3, False); cap = None
        elif bl.startswith('<!-- genislik'):
            g_, T_ = coz(bl); k = re.search(r'bolunur=(\d+)', bl); tanitim(cap, True); bos(1, True)
            if k:   # kılavuz s. 31, madde 12
                n_ = int(k[1]); izgara(g_, T_[:n_ + 1]); p = par(re.match(r'(Tablo \d+\.\d+:)', cap)[1] + ' (devam ediyor)', A.CENTER, 1, kn=True); p.paragraph_format.page_break_before = True
                bos(1, True); izgara(g_, [T_[0]] + T_[n_ + 1:])
            else: izgara(g_, T_)
            cap = None
        elif re.match(r'1\. ', bl):
            for x in bl.split('\n'):
                p = par(re.sub(r'^(\d+\.) ', r'\1\t', x)); p.paragraph_format.left_indent = Cm(2.25); p.paragraph_format.first_line_indent = Cm(-.75); p.paragraph_format.tab_stops.add_tab_stop(Cm(2.25))
        else: assert not bl.startswith('<!--'), bl[:60]; par(bl)
        ilk = False

# ---------- kapak ----------
yaz.yer = True
p = d.add_paragraph(); p.alignment = A.CENTER; p.paragraph_format.line_spacing = 1
q = p.add_run().add_picture(Y + '/sekiller/bartin-universitesi-logo.png', width=Cm(4)); q._inline.docPr.set('descr', 'Bartın Üniversitesi amblemi')
C = lambda x, b=True: par(x, A.CENTER, b=b)
for x in ('T.C.', 'BARTIN ÜNİVERSİTESİ', 'MÜHENDİSLİK, MİMARLIK VE TASARIM FAKÜLTESİ', 'BİLGİSAYAR MÜHENDİSLİĞİ BÖLÜMÜ', '', 'BİTİRME PROJESİ', ''): C(x)
buyuk = lambda x: x.replace('i', 'İ').replace('ı', 'I').upper()
C(buyuk(ON['BASLIK_TR']))
for x in ('', '', BILGI['NO'], BILGI['AD'], '', ''): C(x)
C('DANIŞMAN', None); C(BILGI['DAN'], None)
for x in ('', ''): C(x)
C('BARTIN-' + BILGI['YIL'], None)

# ---------- ön söz, özet, abstract ----------
baslik1('ÖN SÖZ')
for i, x in enumerate([q.replace('[UNVANI Adı SOYADI]', BILGI['DAN']) for q in ON['ON_SOZ'].split('\n\n')] + [BILGI[q] for q in ('TESEKKUR', 'DESTEK') if BILGI.get(q, '').strip()]):
    if i: bos()
    par(x)
bos(); par(BILGI['NO'], A.RIGHT); par(BILGI['AD'], A.RIGHT)
def ozet(bas, ad, kurum, dan, yil, metin, et, anahtar, dil=None):
    baslik1(bas); C(ad)
    for x in ('', BILGI['NO'], BILGI['AD'], '', *kurum, '', f'{dan}: {BILGI["DAN"]}'): C(x)
    p = C(yil); alan(p, 'PAGEREF son_sayfa', '000', True); bos()
    for x in metin.split('\n\n'): par(x, dil=dil); bos()
    p = d.add_paragraph(); p.alignment = A.JUSTIFY; yaz(p, et + ': ', True, dil); yaz(p, anahtar, None, dil)
ozet('ÖZET', buyuk(ON['BASLIK_TR']), ('Bartın Üniversitesi', 'Mühendislik, Mimarlık ve Tasarım Fakültesi', 'Bilgisayar Mühendisliği Bölümü'),
     'Proje Danışmanı', f'Bartın-{BILGI["YIL"]}, sayfa: ', ON['OZET'], 'Anahtar Kelimeler', ON['ANAHTAR'])
ozet('ABSTRACT', ON['BASLIK_EN'].upper(), ('Bartın University', 'Faculty of Engineering, Architecture and Design', 'Department of Computer Engineering'),
     'Project Advisor', f'Bartın-{BILGI["YIL"]}, pp: ', ON['ABSTRACT'], 'Keywords', ON['KEYWORDS'], 'en-US')
yaz.yer = False

# ---------- dizinler ----------
baslik1('İÇİNDEKİLER'); alan(d.add_paragraph(style='toc 1'), 'TOC \\o "1-4" \\h \\z', 'güncellenecek')
for ad, tur in (('ŞEKİLLER DİZİNİ', 'Şekil'), ('TABLOLAR DİZİNİ', 'Tablo'), ('EKLER DİZİNİ', 'EK')):
    baslik1(ad); alan(d.add_paragraph(style='table of figures'), f'TOC \\h \\z \\c "{tur}"', 'güncellenecek')
baslik1('SİMGELER VE KISALTMALAR DİZİNİ')
def liste(t, gen):
    for x in t.split('\n'):
        k, v = x.split(' : ', 1); p = d.add_paragraph(); p.paragraph_format.tab_stops.add_tab_stop(Cm(gen)); p.paragraph_format.left_indent = Cm(gen + .25); p.paragraph_format.first_line_indent = Cm(-gen - .25)
        for z in re.split(r'([₀-₉]+)', k):
            if not z: continue
            r = p.add_run(z.translate(ALT))
            if z[0] in '₀₁₂₃₄₅₆₇₈₉': r.font.subscript = True
            elif liste.egik: r.italic = z not in (', ',)
        p.add_run('\t: ' + v)
liste.egik = True; liste(ON['SIMGELER'], 2.5)
bos(); p = par('KISALTMALAR', A.LEFT, b=True, kn=True); liste.egik = False; liste(ON['KISALTMALAR'], 2.5)

# ---------- bölümler ----------
s2 = d.add_section(WD_SECTION.NEW_PAGE); sayfa(s2)
for no, f in BOLUM: bolum(no, f)

# ---------- kaynaklar ----------
t = '\n'.join(DUZ); HARF = {'K65': 'a', 'K66': 'b', 'K61': 'c'}; kul = []
for x in L:
    sur = x['yazar'].split(',')[0]
    if x['no'] == 'K56': ok = '298 sayılı Kanun, 1961' in t
    elif x['no'] in HARF: ok = 'Solidity Authors, 2024' + HARF[x['no']] in t
    else: ok = re.search(re.escape(sur) + r"[^\n;)]{0,45}?" + str(x['yil']), t)
    if ok: kul.append(x)
baslik1('KAYNAKLAR')
tr = str.maketrans('ÇĞİÖŞÜçğıöşü', 'CGIOSUcgiosu')
kul.sort(key=lambda x: ('298' if x['no'] == 'K56' else x['yazar'].translate(tr).lower(), str(x['yil']) + HARF.get(x['no'], '')))
for i, x in enumerate(kul):
    u = x['baglanti']; u = 'https://doi.org/' + u if u.startswith('10.') else u
    y = '298 sayılı Kanun' if x['no'] == 'K56' else x['yazar']; e = x['eser'].replace('298 sayılı ', '') if x['no'] == 'K56' else x['eser']
    nt = f" [İncelenen sürüm: {x['incelenen_surum_notu']}]" if x.get('incelenen_surum_notu') else ''
    er = '' if x['baglanti'].startswith('10.') else (' (22.12.2026)' if x['no'] in ('K56', 'K64', 'K65', 'K66', 'K69') else ' (21.12.2026)')
    if i: bos(1)
    e, yer = (re.sub(r"'([^']+ [^']+)'", '‘\\1’', z).replace("'", '’') for z in (e, x['yer']))   # metindeki kesme işaretiyle aynı biçim
    p = par(f"{y} ({x['yil']}{HARF.get(x['no'], '')}). {e}. *{yer}*. {u}{er}{nt}", A.LEFT, 1); p.paragraph_format.left_indent = Cm(1.5); p.paragraph_format.first_line_indent = Cm(-1.5)

# ---------- ekler ----------
baslik1('EKLER'); par(bol(EK)['GIRIS'])
for i, (ad, g) in enumerate(re.findall(r'^@@ EK (.+?)\n(.*?)(?=^@@ |\Z)', EK, re.S | re.M), 1):
    p = d.add_paragraph(); p.alignment = A.CENTER; p.paragraph_format.page_break_before = True; p.paragraph_format.keep_with_next = True
    p.add_run('EK ').bold = True; alan(p, 'SEQ EK \\* ARABIC', str(i), True); p.add_run('.').bold = True; p.add_run(' ' + ad); bos(kn=True)
    for bl in re.split(r'\n\s*\n', g.strip()):
        if bl.startswith('<!-- genislik'): izgara(*coz(bl), bosluk=1.5, birlikte=False); bos()
        elif bl.startswith('@sekil'):
            r = bl.split('\n'); _, yol, w = r[0].split(); c = r[1][5:] if len(r) > 1 else ad.capitalize(); gorsel(yol, float(w), c)
            if len(r) > 1: bos(1, True); par(c, A.CENTER, 1); bos()
        elif bl.startswith('@alt'):
            q = par(bl[5:], A.CENTER, 1, kn=True); q.paragraph_format.page_break_before = bl.startswith('@alt b)'); bos(1, True)   # EK 1'de ikinci sözleşme yeni sayfada
        else: par(bl); bos()
while not d.paragraphs[-1].text and not d.paragraphs[-1]._p.findall('.//' + qn('w:drawing')): d.paragraphs[-1]._p.getparent().remove(d.paragraphs[-1]._p)
p = d.paragraphs[-1]   # son sayfa imi (Özet ve Abstract'taki sayfa sayısı buradan okunur)
for tag, ek in (('w:bookmarkStart', {'w:id': '900', 'w:name': 'son_sayfa'}), ('w:bookmarkEnd', {'w:id': '900'})):
    e = OxmlElement(tag); [e.set(qn(k), v) for k, v in ek.items()]; p._p.append(e)

# ---------- başlıktan sonraki boş satır başlıkla kalsın ----------
P = d.paragraphs
for i, p in enumerate(P[:-1]):
    if p.style.name.startswith('Heading'): P[i + 1].paragraph_format.keep_with_next = True

# ---------- sayfa numaraları: 1. bölüme kadar i, ii, iii; sonra 1, 2, 3 (kılavuz s. 21) ----------
def numara(s, bicim, kapakli):
    e = OxmlElement('w:pgNumType'); e.set(qn('w:fmt'), bicim); e.set(qn('w:start'), '1'); s._sectPr.append(e)
    s.different_first_page_header_footer = kapakli; s.footer.is_linked_to_previous = False
    p = s.footer.paragraphs[0]; p.style = d.styles['Normal']; p.alignment = A.CENTER; p.paragraph_format.line_spacing = 1; alan(p, 'PAGE')
numara(d.sections[0], 'lowerRoman', True); numara(d.sections[1], 'decimal', False)
c = d.core_properties; c.title = ON['BASLIK_TR']; c.author = '' if BILGI['AD'].startswith('[') else BILGI['AD']; c.comments = ''; c.subject = 'Bitirme projesi'; c.language = 'tr-TR'
d.save(CIKTI)
print('kaynak', len(kul), '| tanıtım yazıları', {f'{k[0]} {k[1]}': v for k, v in SIRA.items()}, '| kelime', len(t.split()))
