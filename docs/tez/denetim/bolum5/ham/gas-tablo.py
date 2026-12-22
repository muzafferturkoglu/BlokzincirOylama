# Uçtan uca ölçümden (uu.json) gas raporunun tablolarını üretir. Kullanım: python gas-tablo.py <ham klasör>
import json,sys
sys.stdout.reconfigure(encoding='utf-8'); U=json.load(open(sys.argv[1]+'/uu.json',encoding='utf-8')); b=lambda n:f'{round(n):,}'.replace(',','.')
print('| Yöntem | Seçmen | İşlem | Kurulum | Liste ya da sandık ekleme | Oy, zarf ya da tutanak | Zarf açma | **Toplam seçim gas’ı** | Toplam / seçmen | Kurulum hariç / seçmen |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
for ad,k in (('Açık oy','acik'),('Kapalı zarf','zarf')):
    for N in (100,500,1000): r=U[f'{k}-{N}']; print(f"| {ad} | {b(N)} | {b(3+r['listeIslem']+N*r['islemSecmen'])} | {b(r['kurulum'])} | {b(r['liste'])} | {b(r['oy'])} | {b(r['ac']) if r['ac'] else '–'} | **{b(r['toplam'])}** | {b(r['toplam']/N)} | {b((r['toplam']-r['kurulum'])/N)} |")
for k in (1,2,5):
    for N in (100,500,1000): r=U[f'sandik-{N}-{k}kutu']; print(f"| Sandık tutanağı, {k} sandık | {b(N)} | {2+k+r['tutanakIslem']} | {b(r['kurulum'])} | {b(r['sandikEkle'])} | {b(r['tutanak'])} | – | **{b(r['toplam'])}** | {b(r['toplam']/N)} | {b((r['toplam']-r['kurulum'])/N)} |")
A=(U['acik-1000']['toplam']-U['acik-500']['toplam'])/500; Z=(U['zarf-1000']['toplam']-U['zarf-500']['toplam'])/500; S=U['sandik-500-2kutu']['toplam']-U['sandik-500-1kutu']['toplam']
print('\nek seçmen: açık',b(A),'zarf',b(Z),'· ek sandık',b(S),'· sabit açık',b(U['acik-1000']['toplam']-1000*A),'zarf',b(U['zarf-1000']['toplam']-1000*Z),'· oranlar 500:',round(U['zarf-500']['toplam']/U['acik-500']['toplam'],2),round(U['acik-500']['toplam']/U['sandik-500-1kutu']['toplam'],1),round(U['zarf-500']['toplam']/U['sandik-500-1kutu']['toplam'],1))
