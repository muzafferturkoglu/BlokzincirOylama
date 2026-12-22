# Word ve PDF aynı içeriği taşıyor mu? Kullanım: python word_pdf_esit.py Tez.docx Tez.pdf
# Word'deki her paragraf ve tablo hücresi, belge sırasıyla PDF metninden düşülür; geriye yalnızca sayfa numaraları ve eşitlikler kalmalıdır.
import re, sys, unicodedata
from docx import Document
from docx.oxml.ns import qn
import pypdf
sys.stdout.reconfigure(encoding='utf-8')
W, P = sys.argv[1:3]; duz = lambda s: re.sub(r'\.{4,}', '', re.sub(r'[\s\u00a0\u00ad]+', '', unicodedata.normalize('NFKC', s)))   # dizinlerdeki noktalı çizgi de atılır
d = Document(W); B = []
for p in d.element.body.iter(qn('w:p')):
    x = ''.join(t.text or '' for t in p.iter(qn('w:t')))
    if p.findall('.//' + '{http://schemas.openxmlformats.org/officeDocument/2006/math}oMath'): B.append(('esitlik', x)); continue
    if duz(x): B.append(('metin', x))
r = pypdf.PdfReader(P); S = []
for i, g in enumerate(r.pages):
    s = duz(g.extract_text()); no = '' if i == 0 else duz(g.extract_text().strip().split('\n')[-1]); no2 = '' if i == 0 else duz(g.extract_text().strip().split('\n')[0]); S.append((i + 1, s))
T = ''; sinir = []
for i, s in S: sinir.append((len(T), i)); T += s
sayfa = lambda k: max(i for b, i in sinir if b <= k)
k = 0; yok = []; ara = []; rom = re.compile(r'(?:[ivx]{1,5}|\d{1,3}|\(\d\))*')
for tur, x in B:
    if tur == 'esitlik': continue
    u = duz(x); m = T.find(u, k, k + len(u) + 400)
    if m < 0:   # sayfa sonunda bölünen paragraf: araya sayfa numarası girer
        q = k; j = 0; tam = True; bas = None
        while j < len(u):
            n = 0
            while j + n < len(u) and q + n < len(T) and u[j + n] == T[q + n]: n += 1
            if n and bas is None: bas = q
            j += n; q += n
            if j < len(u):
                y = next((z for z in range(1, 90) if T.startswith(u[j:j + 12], q + z)), None)
                if y is None: tam = False; break
                ara.append((sayfa(q), T[q:q + y])); q += y
        if tam: k = q
        else: yok.append((sayfa(k), x[:90]))
    else:
        if m > k: ara.append((sayfa(k), T[k:m]))
        k = m + len(u)
if k < len(T): ara.append((sayfa(k), T[k:]))
fazla = [(s, a) for s, a in ara if not re.fullmatch(r'(?:[ivx]{1,5}|\d{1,3})', a)]
print(f'Word: {len(B)} paragraf ve hücre | PDF: {len(S)} sayfa, {len(T)} karakter'); print('PDF’te bulunamayan Word metni:', yok or 'yok'); print('Word’de bulunmayan PDF metni (sayfa numaraları dışında):', fazla or 'yok')
wi = sum(1 for _ in d.element.body.iter(qn('w:drawing'))); pi = sum(len(g.images) for g in r.pages); print('görsel: Word', wi, '| PDF', pi)
sys.exit(bool(yok))
