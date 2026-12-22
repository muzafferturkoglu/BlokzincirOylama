# 54-bolum5-tartisma-konulari.md → Word (öğrencinin doldurması için). Kullanım: python docs/tez/araclar/tartisma_docx.py docs/tez
import re, sys
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.oxml.ns import qn
Y = sys.argv[1]; t = open(f'{Y}/54-bolum5-tartisma-konulari.md', encoding='utf-8').read(); d = Document(); s = d.sections[0]
s.page_width, s.page_height = Cm(21), Cm(29.7); s.left_margin = s.right_margin = s.top_margin = s.bottom_margin = Cm(2.5)
for n, b, o, a in (('Normal', 11.5, 0, 5), ('Heading 1', 15, 0, 8), ('Heading 2', 12.5, 14, 4)):
    x = d.styles[n]; x.font.name = 'Times New Roman'; x.font.size = Pt(b); x.font.color.rgb = RGBColor(0, 0, 0); x.font.bold = n != 'Normal'; r = x.element.get_or_add_rPr().get_or_add_rFonts()
    for k in list(r.attrib): del r.attrib[k]
    for k in ('ascii', 'hAnsi', 'eastAsia', 'cs'): r.set(qn('w:'+k), 'Times New Roman')
    p = x.paragraph_format; p.space_before, p.space_after, p.line_spacing = Pt(o), Pt(a), 1.15; p.keep_with_next = n != 'Normal'
for bl in re.split(r'\n\s*\n', t.strip()):
    if bl.startswith('#'): d.add_heading(bl.lstrip('# '), 1 if bl.startswith('# ') else 2); continue
    p = d.add_paragraph()
    for i, q in enumerate(re.split(r'\*\*(.+?)\*\*', bl)): p.add_run(q).bold = bool(i % 2)
    if bl.startswith('**Görüşünüz'):
        k = d.add_table(1, 1); k.style = 'Table Grid'; k.rows[0].height = Cm(2.6); d.add_paragraph().paragraph_format.space_after = Pt(0)
    p.paragraph_format.keep_with_next = True
d.save(f'{Y}/54-bolum5-tartisma-konulari.docx')
