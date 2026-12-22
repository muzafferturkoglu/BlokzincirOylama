"""02-literatur-matrisi.xlsx dosyasını kaynaklar.json, doğrulama sonuçları ve eski sayfalardan yeniden üretir."""
import json, sys, collections
import xlsxwriter

sys.stdout.reconfigure(encoding="utf-8")
YOL, DOGRU, KULLANIM, ESKI = sys.argv[1:5]
L = json.load(open(YOL + "/kaynaklar.json", encoding="utf-8"))
R = {r["no"]: r for r in json.load(open(DOGRU, encoding="utf-8"))}
KUL = json.load(open(KULLANIM, encoding="utf-8"))
ES = json.load(open(ESKI, encoding="utf-8"))
TARIH = "22.12.2026"

wb = xlsxwriter.Workbook(YOL + "/02-literatur-matrisi.xlsx")
wb.set_properties({"title": "Literatür matrisi – AçıkSandık bitirme tezi", "comments": "Yapay zekâ desteğiyle (Claude Opus 5.5) hazırlandı"})
F = dict(font_name="Times New Roman", font_size=11, valign="top", text_wrap=True, border=1)
baslik = wb.add_format({**F, "bold": True, "bg_color": "#D9E2F3"})
hucre = wb.add_format(F)
orta = wb.add_format({**F, "align": "center"})
kalin = wb.add_format({**F, "bold": True})
buyuk = wb.add_format({"font_name": "Times New Roman", "font_size": 14, "bold": True})
duz = wb.add_format({"font_name": "Times New Roman", "font_size": 11, "text_wrap": True, "valign": "top"})
sari = wb.add_format({"bg_color": "#FFF2CC"})
gri = wb.add_format({"bg_color": "#E7E6E6", "font_color": "#595959"})
yesil = wb.add_format({"bg_color": "#E2EFDA"})


def tablo(ws, satir, basliklar, veriler, genislik=None):
    for j, b in enumerate(basliklar):
        ws.write(satir, j, b, baslik)
    for i, r in enumerate(veriler, 1):
        for j, v in enumerate(r):
            ws.write(satir + i, j, v, orta if isinstance(v, (int, float)) else hucre)
    if genislik:
        for j, g in enumerate(genislik):
            ws.set_column(j, j, g)
    return satir + len(veriler) + 1


# ---------------- 1. Özet ----------------
ws = wb.add_worksheet("Özet")
ws.write(0, 0, "Literatür matrisi – AçıkSandık bitirme tezi", buyuk)
ws.write(1, 0, f"Aşama 2 · ilk sürüm 21.12.2026 · denetim sürümü {TARIH} · Yapay zekâ desteğiyle (Claude Opus 5.5) hazırlandı; öğrenci denetimi ve danışman onayı bekliyor.", duz)
s = 3
sayi = lambda f, v: sum(1 for x in L if x[f] == v)
s = tablo(ws, s, ["İnceleme düzeyi", "Önceki sürüm (21.12)", f"Bu sürüm ({TARIH})"], [
    ["Tam metin (ilgili bölümler)", 43, sayi("durum", "Tam metin (ilgili bölümler)")],
    ["Yalnızca özet", 12, sayi("durum", "Yalnızca özet")],
    ["Resmî belge (ilgili hüküm)", 8, sayi("durum", "Resmî belge (ilgili hüküm)")],
    ["Toplam (benzersiz)", 63, len(L)]], [44, 22, 22, 50]) + 1
s = tablo(ws, s, ["Kullanım durumu", "Kaynak", "Kaynaklar"], [
    [k, len(v), ", ".join(v)] for k, v in [(k, [x["no"] for x in L if x["kullanim"] == k]) for k in ("Ana değerlendirme", "Sınırlı kullanım (yalnızca özet)", "Ana değerlendirmeden çıkarıldı")]
    if k != "Ana değerlendirme" or True]) + 1
dt = collections.Counter()
for x in L:
    d = x["doi_durumu"]
    dt["Geçerli DOI – Crossref" if "Crossref kaydı var" in d else "Geçerli DOI – DataCite (arXiv)" if "DataCite" in d else d] += 1
s = tablo(ws, s, ["DOI durumu", "Kaynak", "Açıklama"], [
    ["Benzersiz kaynak", len(L), "Aynı DOI, başlık ya da bağlantı iki kez geçmiyor; yinelenen kayıt yok"],
    ["Geçerli DOI – Crossref", dt["Geçerli DOI – Crossref"], "Crossref'te kayıtlı ve doi.org çözümlüyor (22.12.2026)"],
    ["Geçerli DOI – DataCite (arXiv)", dt["Geçerli DOI – DataCite (arXiv)"], "K37: 10.48550/arXiv.1801.08064"],
    ["Geçerli DOI toplamı", dt["Geçerli DOI – Crossref"] + dt["Geçerli DOI – DataCite (arXiv)"], ""],
    ["DOI yok", len(L) - dt["Geçerli DOI – Crossref"] - dt["Geçerli DOI – DataCite (arXiv)"], "K04, K10 (USENIX); K45, K46, K47 (teknik belge); K56–K64 (resmî belge)"],
    ["Not: 55 ile 49", "", "55 = akademik kaynak sayısı (önceki sürümde 43 tam metin + 12 özet). Bunların 49'unda Crossref DOI'si vardı. Bu sürümde K37'nin arXiv DOI'si eklendi: 50 DOI'li, 5 DOI'siz akademik kaynak"]]) + 1
grup = collections.OrderedDict()
for x in L:
    g = grup.setdefault(x["grup"], collections.Counter())
    g["toplam"] += 1; g[x["durum"]] += 1; g[x["kullanim"]] += 1
s = tablo(ws, s, ["Konu grubu", "Kaynak", "Tam metin", "Yalnızca özet", "Resmî belge", "Sınırlı kullanım", "Çıkarıldı"], [
    [g, c["toplam"], c["Tam metin (ilgili bölümler)"], c["Yalnızca özet"], c["Resmî belge (ilgili hüküm)"], c["Sınırlı kullanım (yalnızca özet)"], c["Ana değerlendirmeden çıkarıldı"]] for g, c in grup.items()]) + 1
ws.set_column(4, 6, 16)
notlar = [
    "Nasıl okunur?",
    "• 'Tam metin (ilgili bölümler)': metne ulaşıldı, 'İncelenen bölümler' sütunundaki yerler okundu. Yayının tamamı okunmuş sayılmaz.",
    "• 'Sınırlı kullanım (yalnızca özet)': tam metne ulaşılamadı. Yalnızca künye ve özetin açıkça söylediği bilgi için anılır; karşılaştırmada, özgünlük kararında ve eleştiride dayanak yapılmaz.",
    "• 'Ana değerlendirmeden çıkarıldı': tam metne ulaşılamadı ve konusu tam metni okunan başka kaynaklarla karşılanıyor. Numarası başka kaynağa verilmez.",
    "• 'Raporda geçtiği yer': 01-literatur-degerlendirmesi.md içinde kaynağın K numarasıyla anıldığı bölümler. Boşsa kaynak literatür değerlendirmesinde değil, tezin ilgili bölümünde ('Tezde yeri' sütunu) kullanılacak.",
    "• 'Okuma önceliği' 1 = öğrencinin mutlaka okuması gereken; 2 = ilgili bölümünü okuması yeterli; 3 = isteğe bağlı.",
    "• 'Okudum mu?' sütunu öğrenci içindir: tarih yazılınca satır yeşile döner. Kılavuz (s. 24, madde 3) kaynakçaya yalnızca yazarın bizzat okuyup yararlandığı eserlerin alınmasını ister.",
    "• Yıl: çevrim içi yayın yılı ile basılı sayı yılı farklıysa basılı sayı yılı esas alındı (K02, K22, K30, K34, K35, K51).",
]
for n in notlar:
    ws.write(s, 0, n, kalin if n.endswith("?") else duz); s += 1
ws.set_column(0, 0, 44); ws.set_column(1, 3, 22)

# ---------------- 2. Literatür Matrisi ----------------
ws = wb.add_worksheet("Literatür Matrisi")
bas = ["No", "Konu grubu", "Yazar", "Yıl", "Çalışmanın adı", "Dergi / konferans / yayımcı", "DOI", "Bağlantı",
       f"DOI durumu ({TARIH})", "Crossref tarihleri", "İnceleme düzeyi", "Kullanım durumu", "İncelenen bölümler", "İncelenen sürüm",
       "Tam metin bağlantısı (bu denetimde)", "Amaç", "Yöntem", "Önemli bulgular", "Projemizle ilişkisi", "Tezde yeri ve amacı",
       "Raporda geçtiği yer (01-literatur §)", "Okuma önceliği", "Erişim denemesi", f"Değişiklik ({TARIH})", "Okudum mu? (tarih)"]
gen = [6, 18, 26, 6, 40, 30, 24, 30, 26, 22, 18, 20, 28, 28, 30, 30, 30, 40, 40, 22, 16, 8, 36, 34, 14]
for j, b in enumerate(bas):
    ws.write(0, j, b, baslik); ws.set_column(j, j, gen[j])
for i, x in enumerate(L, 1):
    bag = x["baglanti"]
    if bag.startswith("10."): bag = "https://doi.org/" + bag
    elif bag.startswith("arXiv:"): bag = "https://doi.org/10.48550/" + bag
    deger = [x["no"], x["grup"], x["yazar"], x["yil"], x["eser"], x["yer"], x["doi"], bag, x["doi_durumu"], x["crossref_yil"],
             x["durum"], x["kullanim"], x["incelenen"], x["surum"], x["tam_metin_kaynagi"], x["amac"], x["yontem"], x["bulgu"],
             x["iliski"], x["bolum"], ", ".join("§" + b for b in KUL.get(x["no"], [])), x["oncelik"], x["erisim_denemesi"], x["degisiklik"], ""]
    for j, v in enumerate(deger):
        ws.write(i, j, v, orta if j in (0, 3, 21) else hucre)
son = len(L)
ws.freeze_panes(1, 2)
ws.autofilter(0, 0, son, len(bas) - 1)
ws.conditional_format(1, 0, son, len(bas) - 1, {"type": "formula", "criteria": '=LEN($Y2)>0', "format": yesil})
ws.conditional_format(1, 0, son, len(bas) - 1, {"type": "formula", "criteria": '=LEFT($L2,7)="Sınırlı"', "format": sari})
ws.conditional_format(1, 0, son, len(bas) - 1, {"type": "formula", "criteria": '=$L2="Ana değerlendirmeden çıkarıldı"', "format": gri})

# ---------------- 3. Doğrulama ----------------
ws = wb.add_worksheet("Doğrulama")
ws.write(0, 0, f"DOI denetimi – {TARIH}. Crossref REST API (api.crossref.org) ve doi.org tanıtıcı API'si (doi.org/api/handles) ile tek tek sorgulandı.", kalin)
rows = []
for x in L:
    r = R[x["no"]]
    if r["tur"] == "Crossref":
        yy = ", ".join(f"{ {'published-print': 'basılı', 'published-online': 'çevrim içi', 'issued': 'yayım'}[k]} {v}" for k, v in r["yillar"].items())
        sonuc = "Doğrulandı"
        if r["benzerlik"] < 0.9: sonuc += " (Crossref başlığı alt başlıksız ya da ek bilgisiz; künye doğru)"
        if x["degisiklik"].startswith("Yıl"): sonuc += " · " + x["degisiklik"]
        rows.append([x["no"], x["doi"], r["baslik"], yy, r.get("cilt", ""), r.get("sayi", ""), r.get("sayfa", ""), r["benzerlik"], "1 (bulundu)" if r["doi_org"] == 1 else str(r["doi_org"]), sonuc])
    else:
        rows.append([x["no"], x["doi"] or "–", "–", "–", "", "", "", "", "DataCite" if x["doi"] else "–", x["doi_durumu"]])
tablo(ws, 2, ["No", "DOI", "Crossref'teki başlık", "Crossref tarihleri", "Cilt", "Sayı", "Sayfa", "Başlık benzerliği (0–1)", "doi.org yanıtı", "Sonuç"],
      rows, [6, 30, 48, 34, 8, 8, 10, 12, 14, 60])

# ---------------- 4. Özet Düzeyindekiler ----------------
ws = wb.add_worksheet("Özet Düzeyindekiler")
ws.write(0, 0, f"Önceki sürümde yalnızca özeti incelenen 12 kaynak ve {TARIH} denetiminin sonucu", kalin)
ara = {
    "K01": "OpenAlex (ACM bronz: 403), web araması", "K06": "OpenAlex (HAL: bot denetimi), Birmingham kurum arşivi",
    "K11": "OpenAlex (IEEE açık erişim)", "K23": "OpenAlex (Hindawi: 403), Ankara Üniversitesi AVESİS",
    "K36": "OpenAlex, HAL API (bot denetimi), IEEE Access açık erişim", "K17": "OpenAlex, Semantic Scholar, Skemman (Cloudflare doğrulaması)",
    "K24": "OpenAlex (kapalı), web araması", "K25": "OpenAlex, Semantic Scholar (kapalı), web araması",
    "K27": "OpenAlex, Semantic Scholar (kapalı), web araması", "K31": "OpenAlex, Semantic Scholar (SSRN: 403), web araması",
    "K35": "OpenAlex, Semantic Scholar (kapalı), web araması", "K39": "OpenAlex, Semantic Scholar (kapalı), web araması"}
rows = []
for k in ["K01", "K06", "K11", "K23", "K36", "K17", "K24", "K25", "K27", "K31", "K35", "K39"]:
    x = next(y for y in L if y["no"] == k)
    rows.append([k, f"{x['yazar'].split(',')[0]} ({x['yil']})", ara[k],
                 "Tam metin okundu" if x["durum"].startswith("Tam") else "Ulaşılamadı",
                 x["kullanim"], x["incelenen"] if x["durum"].startswith("Tam") else "Özet",
                 x["surum"] if x["durum"].startswith("Tam") else "", x["tam_metin_kaynagi"] or x["erisim_denemesi"]])
tablo(ws, 2, ["No", "Kaynak", "Aranan yerler", "Sonuç", "Yeni kullanım durumu", "Okunan bölümler", "Okunan sürüm", "Bağlantı / not"],
      rows, [6, 22, 36, 18, 26, 40, 36, 60])

# ---------------- 5. Kurul ve Kanun ----------------
ws = wb.add_worksheet("Kurul ve Kanun")
ws.write(0, 0, "Sandık kurulu: 298 sayılı Kanun ile SandikPlatformu 0.1.0 karşılaştırması (Kanun metni: Mevzuat Bilgi Sistemi, erişim 22.12.2026)", kalin)
s = tablo(ws, 2, ["Konu", "298 sayılı Kanun", "Madde", "SandikPlatformu 0.1.0", "Fark"], [
    ["Kurulun yapısı", "Bir başkan ile altı asıl ve altı yedek üyeden kurulur; kurul asıl üyeleriyle toplanır (7 kişi)", "m. 21", "kurul adres dizisi; en fazla EN_FAZLA_KURUL = 5 adres", "7 kişilik kurulun tamamı temsil edilemez"],
    ["Başkan", "Kamu görevlileri arasından ad çekmeyle belirlenir; sayım sonucunu ilan eder; kurullar salt çoğunlukla karar verir, eşitlikte başkanın katıldığı taraf tercih edilir", "m. 22; m. 105 (bent 25); m. 113", "Ayrı başkan rolü yok; bütün adresler eşit. 5 sınırı başkanı da içine alır", "Başkanın ilan görevi ve eşitlikteki belirleyiciliği yok"],
    ["Asıl üyeler", "Beş siyasi partinin bildirdiği birer asıl ve yedek üye + bir kamu görevlisi asıl ve yedek üye", "m. 23", "Üyenin kimi temsil ettiği tutulmaz", "Parti temsili zincirden izlenemez"],
    ["Yedek üye", "Gelmeyen asıl üyenin yerine önce yedeği alınır; üye sayısı üçün altına düşerse başkan tamamlar", "m. 23; m. 73", "Yedek yok; sandık eklendikten sonra kurulu değiştiren işlev yok", "Gelmeyen ya da cüzdanını kaybeden üye değiştirilemez"],
    ["Tutanağın geçerliliği", "Başkan ve üyelerce ad-soyad yazılarak imzalanır ve mühürlenir", "m. 105", "Onay eşiği (1–5) kadar üye birebir aynı sayıları girince kesinleşir", "İmza yerine sayıların eşleşmesi"],
    ["Tutanak içeriği", "25 bent bilgi", "m. 105", "Seçenek oyları ve geçersiz oy", "Bkz. B-2"],
    ["Yurt dışı temsilcilikteki oy verme sandığının kurulu (yurt içi kuruldan AYRI)", "Bir başkan, bir kamu görevlisi üye ve üç partinin birer ismi; aynı usulle yedekler. Görevlileri Dışişleri'nin görüşüyle YSK belirler", "m. 94/C (ikinci fıkra)", "5 adres sınırına sayıca sığar", "Başkan rolü ve yedekler yok"],
    ["Mühürlü yurt dışı oy torbalarını yurt içinde sayan özel kurul (oy verilen sandığın kurulu DEĞİL)", "Yurt Dışı İlçe Seçim Kurulunca kurulur: bir başkan, bir kamu görevlisi üye ve üç partinin birer asıl ve yedek üyesi", "m. 20/A (bent 11)", "5 adres sınırına sayıca sığar", "Başkan rolü ve yedekler yok; sözleşme sandık başı sayımı örnekler"],
    ["Gümrük kapısı sandık kurulu", "Sayısını, üyelerini ve yedeklerini YSK önceden belirler", "m. 94/E", "–", "Kanunda sabit sayı yok"]],
    [24, 60, 22, 46, 40]) + 1
for n in ["Uygulamaya etkisi ve sınırlılığın kapsamı: 01-literatur-degerlendirmesi.md §6.1.",
          "Kurul sınırını 7'ye çıarmak ve yedek değiştirme işlevi eklemek SandikPlatformu'nun yeniden yüklenmesini gerektirir; OylamaPlatformu etkilenmez. Karar öğrencinindir."]:
    ws.write(s, 0, n.replace("çıarmak", "çıkarmak"), duz); s += 1

# ---------------- 6. Sistem Karşılaştırması ----------------
ws = wb.add_worksheet("Sistem Karşılaştırması")
eski = ES["sistem"]
no = {"McCorry vd. (2017)": "K14", "BroncoVote – Dagher vd. (2018)": "K16", "FASTEN – Damle vd. (2021)": "K19", "BBB-Voting – Homoliak vd. (2023)": "K20",
      "ElectAnon – Onur ve Yurdakul (2023)": "K21", "VOTEMAT – Birol vd. (2024)": "K43", "Lie vd. (2024)": "K26", "Rodríguez-Pérez vd. (2019)": "K25"}
rows = []
for r in eski[1:]:
    if len(r) < 9:
        continue
    r = list(r)
    if r[0] in no: r[0] = f"{r[0]} [{no[r[0]]}]"
    if r[0].startswith("Rodríguez"): r[8] = "Yalnızca özet – sınırlı kullanım; karşılaştırmada dayanak yapılamaz"
    rows.append(r)
    if r[0].startswith("ElectAnon"):
        rows.append(["Taş ve Tanrıöver (2021) [K23]", "Özel Ethereum ağı (benzetim)", "Homomorfik şifreli oy, Shamir paylarına bölünüp düğümlere dağıtılmış",
                     "Gizli (eşik sayıda düğüm bir araya gelmedikçe)", "Rastgele verilen hesapla oy verilir; kişiyle bağ kurulmadığı belirtilir",
                     "Biyometrik kaydı yapan otorite ve eşik sayıda düğüm", "1", "600 düğüm / 300 eşikte oyun ağa ulaşması ≈ 7 s; gas ölçümü yok",
                     f"Tam metin ({TARIH})"])
tablo(ws, 0, eski[0], rows, [30, 24, 30, 30, 28, 30, 18, 34, 24])
ws.write(len(rows) + 2, 0, eski[-1][0] if eski[-1] and len(eski[-1]) == 1 else "* İsteğe bağlı evre.", duz)

# ---------------- 7. Elenen Kaynaklar ----------------
ws = wb.add_worksheet("Elenen Kaynaklar")
rows = [list(r) for r in ES["elenen"][1:]]
rows.insert(0, ["K35 · Huang vd. (2022), ACM Computing Surveys", f"{TARIH}: ana değerlendirmeden çıkarıldı. Tam metne ulaşılamadı (kapalı erişim); konu tam metni okunan K32, K33, K34, K36 ile karşılanıyor. Numara korunur."])
rows.insert(0, ["K24 · S. vd. (2026), I2ITCON", f"{TARIH}: ana değerlendirmeden çıkarıldı. Tam metne ulaşılamadı (kapalı erişim, çok yeni); taahhüt-açıklamanın bilinen bir yöntem olduğu K02, K19, K21 ile gösteriliyor. Numara korunur."])
tablo(ws, 0, ["Kaynak", "Neden havuza alınmadı / çıkarıldı"], rows, [48, 110])

wb.close()
print("matris yazıldı")
