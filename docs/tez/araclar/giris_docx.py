import json,re,sys
from docx import Document
from docx.shared import Pt,Cm,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH as A
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT as V
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
sys.stdout.reconfigure(encoding='utf-8')
Y=sys.argv[1]; t=open(Y+'/20-bolum1-giris.md',encoding='utf-8').read()
L=json.load(open(Y+'/kaynaklar.json',encoding='utf-8'))
d=Document(); s=d.sections[0]
s.page_width,s.page_height=Cm(21),Cm(29.7); s.left_margin=Cm(3); s.right_margin=s.top_margin=s.bottom_margin=Cm(2.5); s.footer_distance=Cm(1.5)
def st(n,sz,b=False):
    x=d.styles[n]; x.font.name='Times New Roman'; x.font.size=Pt(sz); x.font.bold=b; x.font.italic=False; x.font.color.rgb=RGBColor(0,0,0)
    rf=x.element.get_or_add_rPr().get_or_add_rFonts()
    for k in list(rf.attrib): del rf.attrib[k]
    for k in('ascii','hAnsi','eastAsia','cs'): rf.set(qn('w:'+k),'Times New Roman')
    p=x.paragraph_format; p.space_before=p.space_after=Pt(0); p.line_spacing=1.5; return x
st('Normal',12); st('Heading 1',14,True).paragraph_format.alignment=A.CENTER
for h in('Heading 2','Heading 3'): st(h,12,True).paragraph_format.alignment=A.JUSTIFY
lang=OxmlElement('w:lang'); lang.set(qn('w:val'),'tr-TR'); d.styles['Normal'].element.get_or_add_rPr().append(lang)
def bos(ls=1.5,kn=False):
    p=d.add_paragraph(); p.paragraph_format.line_spacing=ls; p.paragraph_format.keep_with_next=kn
def par(x,al=A.JUSTIFY,ls=1.5):
    p=d.add_paragraph(); p.alignment=al; p.paragraph_format.line_spacing=ls
    for i,q in enumerate(re.split(r'\*(.+?)\*',x)): p.add_run(q).italic=bool(i%2)
    return p
f=s.footer.paragraphs[0]; f.alignment=A.CENTER
for typ,txt in(('begin',0),(0,'PAGE'),('end',0)):
    r=f.add_run()
    if typ: e=OxmlElement('w:fldChar'); e.set(qn('w:fldCharType'),typ)
    else: e=OxmlElement('w:instrText'); e.text=txt
    r._r.append(e)
T=[("Özellik","Hedeflenen (tasarım)","Doğrulanan"),
("Seçim yapısı","Tek bölgeli apartman oylamasından çok bölgeli ülke seçimine kadar","Tek bölgeli ve üç bölgeli örnek seçimler kuruldu"),
("Bölge ve pusula sayısı","Seçim başına en çok 100 bölge ve 100 pusula","Üst sınırlar otomatik testlerle sınandı"),
("Seçmen sayısı","Sözleşmede sabit bir üst sınır yok","En çok 1.000 adreslik liste ile ölçüldü"),
("Sandık tutanağı","Seçim başına en çok 100 sandık, sandık başına en çok 5 kurul adresi","Üst sınırlar sınandı; altı sandıklı örnek seçim kuruldu"),
("Çalışma ortamı","Ethereum uyumlu ağ","Tek düğümlü yerel ağ")]
def tablo():
    c=d.add_paragraph('Tablo 1.1: Hedeflenen kullanım alanı ve doğrulanan kapasite'); c.alignment=A.CENTER; c.paragraph_format.line_spacing=1; c.paragraph_format.keep_with_next=True
    bos(1,True)
    b=d.add_table(len(T),3); b.style='Table Grid'; b.autofit=False; b.alignment=WD_TABLE_ALIGNMENT.CENTER
    for i,r in enumerate(T):
        cs=OxmlElement('w:cantSplit'); b.rows[i]._tr.get_or_add_trPr().append(cs)
        for j,x in enumerate(r):
            k=b.cell(i,j); k.width=Cm([3.3,6.3,5.9][j]); k.vertical_alignment=V.CENTER; p=k.paragraphs[0]; p.alignment=A.CENTER; p.paragraph_format.line_spacing=1
            p.paragraph_format.space_before=p.paragraph_format.space_after=Pt(3); p.paragraph_format.keep_with_next=i<len(T)-1; p.add_run(x).bold=(i==0)
first=True
for bl in re.split(r'\n\s*\n',t.strip()):
    if not first: bos(kn=False)
    if bl.startswith('#'):
        n=len(bl)-len(bl.lstrip('#')); d.add_heading(bl.lstrip('# '),n)
        d.paragraphs[-1].paragraph_format.keep_with_next=True
    elif bl=='[[TABLO]]': tablo()
    elif re.match(r'1\. ',bl):
        for x in bl.split('\n'):
            p=par(re.sub(r'^(\d+\.) ',r'\1\t',x)); p.paragraph_format.left_indent=Cm(2.25); p.paragraph_format.first_line_indent=Cm(-.75); p.paragraph_format.tab_stops.add_tab_stop(Cm(2.25))
    else: par(bl)
    first=False
# başlıktan sonraki boş satır da başlıkla birlikte kalsın
P=d.paragraphs
for i,p in enumerate(P[:-1]):
    if p.style.name.startswith('Heading'): P[i+1].paragraph_format.keep_with_next=True
# kaynaklar
kul=[]
for x in L:
    sur=x['yazar'].split(',')[0]
    if x['no']=='K56': ok='298 sayılı Kanun, 1961' in t
    else: ok=re.search(re.escape(sur)+r"[^\n;)]{0,45}?"+str(x['yil']),t)
    if ok: kul.append(x)
d.add_page_break(); d.add_heading('KAYNAKLAR (BÖLÜM 1)',1); bos()
tr=str.maketrans('ÇĞİÖŞÜçğıöşü','CGIOSUcgiosu')
for x in sorted(kul,key=lambda x:('298' if x['no']=='K56' else x['yazar'].translate(tr).lower(),x['yil'])):
    u=x['baglanti']; u='https://doi.org/'+u if u.startswith('10.') else u
    y='298 sayılı Kanun' if x['no']=='K56' else x['yazar']
    e=x['eser'].replace('298 sayılı ','') if x['no']=='K56' else x['eser']
    nt=f" [İncelenen sürüm: {x['incelenen_surum_notu']}]" if x.get('incelenen_surum_notu') else ''
    er='' if x['baglanti'].startswith('10.') else (' (22.12.2026)' if x['no'] in('K56','K64') else ' (21.12.2026)')
    p=par(f"{y} ({x['yil']}). {e}. *{x['yer']}*. {u}{er}{nt}",A.LEFT,1); p.paragraph_format.left_indent=Cm(1.5); p.paragraph_format.first_line_indent=Cm(-1.5); bos(1)
d.save(Y+'/20-bolum1-giris.docx')
print(len(kul),[x['no'] for x in kul],'kelime',len(t.split()))
