import json,re,sys
from docx import Document
from docx.shared import Pt,Cm,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH as A, WD_TAB_ALIGNMENT
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT as V
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
sys.stdout.reconfigure(encoding='utf-8')
# Kullanım: python bolum_docx.py docs/tez 40-bolum4-uygulama 4   (yontem_docx.py'nin genel biçimi)
Y,AD,NO=sys.argv[1:4]; t=open(f'{Y}/{AD}.md',encoding='utf-8').read()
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

from docx.oxml import parse_xml
M='xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
def mr(x,duz=False,sz=24): return f'<m:r>{"<m:rPr><m:sty m:val=%sp%s/></m:rPr>"%(chr(34),chr(34)) if duz else ""}<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/><w:sz w:val="{sz}"/></w:rPr><m:t xml:space="preserve">{x}</m:t></m:r>'
def alt(a,b): return f'<m:sSub><m:e>{mr(a,False,34)}</m:e><m:sub>{mr(b,True,34)}</m:sub></m:sSub>'
def kes(a,b): return f'<m:f><m:num>{a}</m:num><m:den>{b}</m:den></m:f>'
E={'1':mr('Z = ')+mr('Keccak256(abi.encode(',True)+mr('p, a, s, r')+mr('))',True),
   '2':mr('T = ')+mr('Keccak256(abi.encode(',True)+mr('o, g, b')+mr('))',True),
   '3':mr('m = ')+kes(alt('G','500')+mr(' − ',False,34)+alt('G','250'),mr('250',True,34)),
   '4':mr('N = ')+'<m:d><m:dPr><m:begChr m:val="⌊"/><m:endChr m:val="⌋"/></m:dPr><m:e>'+kes(mr('L − c',False,34),mr('m',False,34))+'</m:e></m:d>'}
def esitlik(no):
    p=d.add_paragraph(); p.paragraph_format.tab_stops.add_tab_stop(Cm(15.5),WD_TAB_ALIGNMENT.RIGHT)
    p._p.append(parse_xml(f'<m:oMath {M}>{E[no]}</m:oMath>')); p.add_run(f'\t({no})')
def baslik(x,son=False):
    c=par(x,A.CENTER,1); c.paragraph_format.keep_with_next=not son
def sekil(cap,yol,gen=None):
    p=d.add_paragraph(); p.alignment=A.CENTER; p.paragraph_format.line_spacing=1; p.paragraph_format.keep_with_next=True
    from PIL import Image
    w=float(gen) if gen else min(15.5,Image.open(Y+'/'+yol).width/300*2.54); q=p.add_run().add_picture(Y+'/'+yol,width=Cm(w)); q._inline.docPr.set('descr',cap)
    bos(1,True); baslik(cap,True)
def tablo(cap,gen,T):
    baslik(cap); bos(1,True); n=len(T[0]); b=d.add_table(len(T),n); b.style='Table Grid'; b.autofit=False; b.alignment=WD_TABLE_ALIGNMENT.CENTER
    for i,r in enumerate(T):
        tp=b.rows[i]._tr.get_or_add_trPr(); tp.append(OxmlElement('w:cantSplit'))
        if i==0: tp.append(OxmlElement('w:tblHeader'))
        for j,x in enumerate(r):
            k=b.cell(i,j); k.width=Cm(gen[j]); k.vertical_alignment=V.CENTER; p=k.paragraphs[0]; p.alignment=A.CENTER; p.paragraph_format.line_spacing=1
            p.paragraph_format.space_before=p.paragraph_format.space_after=Pt(2.5); p.paragraph_format.keep_with_next=i<len(T)-1; 
            for z,q in enumerate(x.split('<br>')):
                u=p.add_run(q); u.bold=(i==0)
                if z<x.count('<br>'): u.add_break()
first=True; cap=None
for bl in re.split(r'\n\s*\n',t.strip()):
    if re.match(rf'Tablo {NO}\.\d+: ',bl): cap=bl; continue
    if not first: bos(kn=False)
    yr=re.match(r'<!-- yorum: (.+?) -->\n',bl); bl=bl[yr.end():] if yr else bl   # öğrencinin değerlendireceği yer: Word kenar yorumu
    if bl.startswith('#'):
        n=len(bl)-len(bl.lstrip('#')); d.add_heading(bl.lstrip('# '),n)
        d.paragraphs[-1].paragraph_format.keep_with_next=True
    elif bl.startswith('!['): sekil(*re.match(r'!\[(.+?)\]\((.+?)\)(?:\{([\d.]+)\})?',bl).groups())
    elif bl.startswith('$$'): esitlik(re.search(r'tag\{(\d)\}',bl).group(1))
    elif bl.startswith('<!-- genislik'):
        s_=bl.split('\n'); g_=[float(x) for x in re.findall(r'[\d.]+',s_[0])]
        T_=[[h.strip() for h in x.strip('|').split('|')] for x in s_[1:] if not re.match(r'\|[-|]+$',x)]; bl_=re.search(r'bolunur=(\d+)',s_[0])
        if bl_:   # kılavuz s. 31, madde 12: sığmayan tablo sonraki sayfada "(devam ediyor)" başlığıyla sürer
            n_=int(bl_[1]); g_=g_[:-1]; tablo(cap,g_,T_[:n_+1]); k_=len(d.paragraphs); tablo(re.match(r'(Tablo \d+\.\d+:)',cap)[1]+' (devam ediyor)',g_,[T_[0]]+T_[n_+1:]); d.paragraphs[k_].paragraph_format.page_break_before=True
        else: tablo(cap,g_,T_)
        cap=None
    elif re.match(r'1\. ',bl):
        for x in bl.split('\n'):
            p=par(re.sub(r'^(\d+\.) ',r'\1\t',x)); p.paragraph_format.left_indent=Cm(2.25); p.paragraph_format.first_line_indent=Cm(-.75); p.paragraph_format.tab_stops.add_tab_stop(Cm(2.25))
    else:
        p=par(bl)
        if yr: d.add_comment(p.runs,text=yr[1],author='Taslak notu',initials='TN')
    first=False
# başlıktan sonraki boş satır da başlıkla birlikte kalsın
P=d.paragraphs
for i,p in enumerate(P[:-1]):
    if p.style.name.startswith('Heading'): P[i+1].paragraph_format.keep_with_next=True
# kaynaklar
HARF={'K65':'a','K66':'b','K61':'c'}; kul=[]
for x in L:
    sur=x['yazar'].split(',')[0]
    if x['no']=='K56': ok='298 sayılı Kanun, 1961' in t
    elif x['no'] in HARF: ok='Solidity Authors, 2024'+HARF[x['no']] in t
    else: ok=re.search(re.escape(sur)+r"[^\n;)]{0,45}?"+str(x['yil']),t)
    if ok: kul.append(x)
if kul: d.add_page_break(); d.add_heading(f'KAYNAKLAR (BÖLÜM {NO})',1); bos()
tr=str.maketrans('ÇĞİÖŞÜçğıöşü','CGIOSUcgiosu')
for x in sorted(kul,key=lambda x:('298' if x['no']=='K56' else x['yazar'].translate(tr).lower(),str(x['yil'])+HARF.get(x['no'],''))):
    u=x['baglanti']; u='https://doi.org/'+u if u.startswith('10.') else u
    y='298 sayılı Kanun' if x['no']=='K56' else x['yazar']
    e=x['eser'].replace('298 sayılı ','') if x['no']=='K56' else x['eser']
    nt=f" [İncelenen sürüm: {x['incelenen_surum_notu']}]" if x.get('incelenen_surum_notu') else ''
    er='' if x['baglanti'].startswith('10.') else (' (22.12.2026)' if x['no'] in('K56','K64','K65','K66','K69') else ' (21.12.2026)')
    p=par(f"{y} ({x['yil']}{HARF.get(x['no'],'')}). {e}. *{x['yer']}*. {u}{er}{nt}",A.LEFT,1); p.paragraph_format.left_indent=Cm(1.5); p.paragraph_format.first_line_indent=Cm(-1.5); bos(1)
d.save(f'{Y}/{AD}.docx')
print(len(kul),[x['no'] for x in kul],'kelime',len(t.split()))
