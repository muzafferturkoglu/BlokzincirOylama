# Tezi üretir ve denetler. Dosyalar ancak bütün denetimler geçerse yerine yazılır. Kullanım (proje kökünden):
#   python docs/tez/araclar/tez_uret.py            → yer tutucular kalabilir (inceleme sürümü)
#   python docs/tez/araclar/tez_uret.py --teslim   → tek bir yer tutucu bile kalmışsa durur
#   --bilgi DOSYA --cikti KLASOR                   → prova için başka bilgi dosyası ve klasör
import json, os, re, shutil, subprocess, sys, tempfile
from docx import Document
sys.stdout.reconfigure(encoding='utf-8'); a = sys.argv; al = lambda k, v: a[a.index(k) + 1] if k in a else v
Y = 'docs/tez'; A = Y + '/araclar/'; teslim = '--teslim' in a; bilgi = al('--bilgi', Y + '/kapak-bilgileri.json'); C = al('--cikti', Y + '/teslim'); AD = 'AcikSandik-Bitirme-Tezi'
if teslim:
    b = json.load(open(bilgi, encoding='utf-8')); eksik = [k for k in ('NO', 'AD', 'DAN', 'YIL') if not b.get(k, '').strip()]
    if eksik: sys.exit(f'DURDU: kapak bilgileri eksik {eksik}. Teslim sürümü üretilmedi.')
def dizin(f): return [p.text for p in Document(f).paragraphs if p.style.name.startswith(('toc', 'table of figures')) and '\t' in p.text]
G = tempfile.mkdtemp(prefix='tez-'); w, p = f'{G}\\{AD}.docx', f'{G}\\{AD}.pdf'; py = [sys.executable, '-X', 'utf8']
kos = lambda k: subprocess.run(k, capture_output=True, text=True, encoding='utf-8', errors='replace')
r = kos(py + [A + 'tez_birlestir.py', Y, f'{G}\\ham.docx', bilgi]); r.returncode and sys.exit(r.stderr)
r = kos(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', A + 'tez_bitir.ps1', '-giris', f'{G}\\ham.docx', '-word', w, '-pdf', p]); print(r.stdout.strip()); os.path.exists(p) or sys.exit(r.stderr)
D = [subprocess.Popen(k, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf-8') for k in (py + [A + 'tez_denetle.py', Y, w, p] + ['--teslim'] * teslim, py + [A + 'word_pdf_esit.py', w, p])]
kotu = 0
for q in D: o = q.communicate()[0]; print('\n'.join(x for x in o.split('\n') if not x.startswith('tamam')).strip()); kotu |= q.returncode
eski = f'{Y}/teslim/{AD}.docx'
if os.path.exists(eski): e, n = dizin(eski), dizin(w); f = [(x, y) for x, y in zip(e, n) if x != y]; print('dizinlerdeki sayfa numaraları önceki sürümle', 'aynı' if e == n else f'FARKLI: {f[:4]}', f'({len(n)} satır)')
if kotu: sys.exit(f'DURDU: denetim geçmedi, dosyalar değiştirilmedi. İnceleme: {G}')
os.makedirs(C, exist_ok=True)
for x in (w, p): shutil.copy(x, C)
shutil.rmtree(G); print('YAZILDI:', C)
