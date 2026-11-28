# -*- coding: utf-8 -*-
# Projeyi hiç bilmeyen birine anlatan basit PDF.
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
                                PageBreak, KeepTogether)
from reportlab.pdfbase import pdfmetrics
from reportlab.platypus import Flowable


class Logo(Flowable):
    """AçıkSandık logosu: bir köşesi açık kare + açık köşeden giren kırmızı oy."""
    def __init__(self, boy=2.4 * cm):
        super().__init__()
        self.boy = boy
        self.width = A4[0] - 4.6 * cm
        self.height = boy

    def draw(self):
        c = self.canv
        b = self.boy / 48.0
        x0 = (self.width - self.boy) / 2
        y = lambda v: self.boy - v * b  # SVG y ekseni aşağı doğru
        c.setStrokeColor(colors.HexColor("#0a0a0a"))
        c.setLineWidth(6 * b)
        c.setLineCap(2)
        p = c.beginPath()
        p.moveTo(x0 + 30 * b, y(8)); p.lineTo(x0 + 8 * b, y(8)); p.lineTo(x0 + 8 * b, y(40))
        p.lineTo(x0 + 40 * b, y(40)); p.lineTo(x0 + 40 * b, y(18))
        c.drawPath(p, stroke=1, fill=0)
        c.setFillColor(colors.HexColor("#e4002b"))
        c.roundRect(x0 + 31 * b, y(17), 12 * b, 12 * b, 2 * b, stroke=0, fill=1)
from reportlab.pdfbase.ttfonts import TTFont

pdfmetrics.registerFont(TTFont("Arial", r"C:\Windows\Fonts\arial.ttf"))
pdfmetrics.registerFont(TTFont("Arial-B", r"C:\Windows\Fonts\arialbd.ttf"))
pdfmetrics.registerFont(TTFont("Arial-I", r"C:\Windows\Fonts\ariali.ttf"))
pdfmetrics.registerFontFamily("Arial", normal="Arial", bold="Arial-B", italic="Arial-I", boldItalic="Arial-B")

MAVI = colors.HexColor("#e4002b")   # sitenin vurgu rengi (adı eski kaldı)
MAVI_ACIK = colors.HexColor("#fdeef0")
YESIL_ACIK = colors.HexColor("#e5f5ec")
SARI_ACIK = colors.HexColor("#fdf3e1")
GRI = colors.HexColor("#5c5c57")
CIZGI = colors.HexColor("#e6e1d6")
SIYAH = colors.HexColor("#0a0a0a")

baslik = ParagraphStyle("baslik", fontName="Arial-B", fontSize=28, leading=34, textColor=SIYAH, alignment=TA_CENTER, spaceAfter=6)
altbaslik = ParagraphStyle("alt", fontName="Arial", fontSize=12, leading=16, textColor=GRI, alignment=TA_CENTER)
h1 = ParagraphStyle("h1", fontName="Arial-B", fontSize=16, leading=21, textColor=SIYAH, spaceBefore=6, spaceAfter=8)
h2 = ParagraphStyle("h2", fontName="Arial-B", fontSize=12.5, leading=17, spaceBefore=8, spaceAfter=4)
metin = ParagraphStyle("m", fontName="Arial", fontSize=11, leading=16, spaceAfter=7)
madde = ParagraphStyle("madde", parent=metin, leftIndent=14, bulletIndent=2, spaceAfter=4)
kucuk = ParagraphStyle("k", fontName="Arial", fontSize=9.5, leading=13, textColor=GRI)
hucre = ParagraphStyle("h", fontName="Arial", fontSize=10, leading=13.5)
hucre_b = ParagraphStyle("hb", parent=hucre, fontName="Arial-B")
kutu_m = ParagraphStyle("km", parent=metin, spaceAfter=0)

def P(t, s=metin): return Paragraph(t, s)
def maddeler(liste): return [Paragraph(x, madde, bulletText="•") for x in liste]

def kutu(icerik, renk=MAVI_ACIK, kenar=MAVI):
    """Renkli kutu içinde paragraf(lar)."""
    if isinstance(icerik, str): icerik = [P(icerik, kutu_m)]
    t = Table([[icerik]], colWidths=[16.4 * cm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), renk),
        ("LINEBEFORE", (0, 0), (0, -1), 3, kenar),
        ("LEFTPADDING", (0, 0), (-1, -1), 10), ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    return KeepTogether([t, Spacer(1, 8)])

def tablo(satirlar, genislikler, baslikli=True):
    veri = [[Paragraph(str(h), hucre_b if (baslikli and i == 0) else hucre) for h in s] for i, s in enumerate(satirlar)]
    t = Table(veri, colWidths=[g * cm for g in genislikler], repeatRows=1 if baslikli else 0)
    stil = [("GRID", (0, 0), (-1, -1), 0.5, CIZGI), ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 6), ("RIGHTPADDING", (0, 0), (-1, -1), 6),
            ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]
    if baslikli: stil.append(("BACKGROUND", (0, 0), (-1, 0), MAVI_ACIK))
    t.setStyle(TableStyle(stil))
    return KeepTogether([t, Spacer(1, 10)])

def akis(adimlar):
    """Numaralı kutulardan oluşan basit akış (yukarıdan aşağı)."""
    satirlar = []
    for i, (bas, acik) in enumerate(adimlar, 1):
        satirlar.append([Paragraph(f"<b>{i}</b>", ParagraphStyle("n", parent=hucre_b, alignment=TA_CENTER, textColor=colors.white, fontSize=12)),
                         Paragraph(f"<b>{bas}</b><br/>{acik}", hucre)])
    t = Table(satirlar, colWidths=[1.0 * cm, 15.4 * cm])
    stil = [("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("BACKGROUND", (0, 0), (0, -1), MAVI),
            ("BOX", (1, 0), (1, -1), 0.5, CIZGI), ("LINEBELOW", (1, 0), (1, -2), 0.5, CIZGI),
            ("LEFTPADDING", (1, 0), (1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("LINEBELOW", (0, 0), (0, -2), 2, colors.white)]
    t.setStyle(TableStyle(stil))
    return KeepTogether([t, Spacer(1, 10)])

def sayfa_alti(c, d):
    c.saveState()
    c.setFont("Arial", 8.5); c.setFillColor(GRI)
    c.setFillColor(colors.HexColor("#e4002b")); c.rect(0, A4[1] - 0.35 * cm, A4[0], 0.35 * cm, stroke=0, fill=1)
    c.setFillColor(GRI)
    c.drawString(2 * cm, 1.2 * cm, "AçıkSandık · Blokzincir tabanlı oylama platformu · Projeyi anlatan belge (sürüm 0.3.1)")
    c.drawRightString(A4[0] - 2 * cm, 1.2 * cm, f"Sayfa {d.page}")
    c.restoreState()

h = []

# ---------------- KAPAK ----------------
h += [Spacer(1, 2.6 * cm), Logo(), Spacer(1, 0.6 * cm), P("AçıkSandık", baslik),
      P("Blokzincir Tabanlı, Şeffaf ve Denetlenebilir Oylama Platformu", altbaslik), Spacer(1, 1.2 * cm),
      P("Bu belge projeyi <b>hiçbir ön bilgisi olmayan</b> birine, en basit hâliyle anlatır. "
        "Teknik terimler ilk geçtikleri yerde açıklanır; en sondaki <b>Sözlük</b> bölümünde hepsi bir arada bulunur.",
        ParagraphStyle("c", parent=metin, alignment=TA_CENTER)), Spacer(1, 1 * cm),
      tablo([["Bölüm", "Ne anlatıyor?"],
             ["1. Sorun", "Seçimlerde neden güven sorunu var?"],
             ["2. Blokzincir nedir?", "Projenin temelindeki teknoloji, günlük hayattan örneklerle"],
             ["3. Proje ne yapıyor?", "AçıkSandık'ın kısaca tanıtımı"],
             ["4. Bir seçim nasıl kurulur?", "Seçim, bölge, pusula; kim ne yapar"],
             ["5. Oy nasıl verilir?", "Bir oyun baştan sona yolculuğu"],
             ["5b. Gizli oy", "Kapalı zarf: oylama sürerken kimse sonucu göremez"],
             ["6. Neden güvenilir?", "Kurallar, hileler ve sistemin cevabı"],
             ["7. Herkes nasıl denetleyebilir?", "Şeffaflık özellikleri"],
             ["8. Projede neler yapıldı?", "Parçalar, testler ve ölçümler"],
             ["9. Sınırlar", "Projenin bilerek yapmadığı şeyler"],
             ["10. Sözlük", "Tüm terimler tek yerde"]], [5.5, 10.9]),
      PageBreak()]

# ---------------- 1. SORUN ----------------
h += [P("1. Sorun: Seçimlerde güven", h1),
      P("Bir seçimde oy veren kişi oyunu verir ve gider. Sonra oylar <b>birileri tarafından</b> saklanır, sayılır ve açıklanır. "
        "Seçmen şu soruların cevabını kendisi göremez:"),
      *maddeler(["Benim oyum gerçekten sayıldı mı, başka bir adaya mı yazıldı?",
                 "Sayım sırasında oylar değiştirildi mi?",
                 "Seçmen listesine sahte kişiler eklendi mi?",
                 "Seçimi yöneten kişi sonuç işine gelmeyince seçimi iptal edebilir mi?"]),
      Spacer(1, 4),
      P("Bilgisayarla yapılan seçimlerde de durum aynıdır: Oylar bir şirketin veya kurumun bilgisayarındaki bir "
        "<b>veritabanında</b> (bilgilerin saklandığı dijital dosya) durur. O bilgisayarı yöneten kişi isterse kayıtları "
        "değiştirebilir. Seçmenin elinde <b>güvenmekten başka</b> bir seçenek yoktur."),
      kutu("<b>Projenin amacı:</b> Seçmenin \"güvenmek zorunda\" kalmadığı, herkesin sonuçları <b>kendisi kontrol edebildiği</b> "
           "bir oylama sistemi yapmak. Bunun için <b>blokzincir</b> denen teknoloji kullanılıyor."),
      PageBreak()]

# ---------------- 2. BLOKZİNCİR ----------------
h += [P("2. Blokzincir nedir?", h1),
      P("Blokzinciri anlamak için bir <b>köy defteri</b> düşünün:"),
      *maddeler(["Köyde önemli kararların yazıldığı bir defter var. Ama bu defter tek bir kişide değil: "
                 "<b>köydeki herkesin elinde aynı defterin bir kopyası</b> var.",
                 "Deftere yeni bir şey yazılacağı zaman herkes kendi kopyasına aynı şeyi yazıyor.",
                 "Biri gizlice kendi defterindeki bir satırı değiştirse, diğer yüzlerce defterle uyuşmayacağı için hemen anlaşılır.",
                 "Defterde <b>silme yoktur</b>. Yazılan sonsuza kadar kalır; düzeltme bile yeni bir satır olarak eklenir."]),
      Spacer(1, 4),
      P("Blokzincir bu defterin bilgisayardaki hâlidir. Dünyanın her yerindeki binlerce bilgisayar aynı kayıtların bir kopyasını tutar. "
        "Kayıtlar <b>bloklar</b> hâlinde eklenir ve her blok bir öncekine matematiksel olarak bağlanır (zincir adı buradan gelir). "
        "Eski bir kaydı değiştirmek, sonraki tüm blokları ve dünyadaki kopyaların çoğunu aynı anda değiştirmeyi gerektirir; bu pratikte imkânsızdır."),
      tablo([["Özellik", "Ne demek?", "Oylama için anlamı"],
             ["Değiştirilemez", "Yazılan kayıt silinemez, değiştirilemez", "Verilen oy sonradan değiştirilemez"],
             ["Herkese açık", "Kayıtları herkes okuyabilir", "Sonuçları herkes kendisi sayabilir"],
             ["Tek sahibi yok", "Kimse tek başına kontrol edemez", "Seçimi yöneten kişi bile kurallara uymak zorunda"]], [3.4, 6.2, 6.8]),
      P("Akıllı sözleşme", h2),
      P("Blokzincire sadece kayıt yazılmaz, <b>küçük programlar</b> da yerleştirilebilir. Bunlara <b>akıllı sözleşme</b> denir. "
        "Akıllı sözleşme, kuralları önceden yazılmış bir otomat gibidir: Örneğin bir içecek otomatına para atınca içecek verir, "
        "para yetmezse vermez; kimseye sormaz, kimse araya giremez."),
      P("Bu projede akıllı sözleşme seçimin <b>kurallarını</b> tutar: \"Herkes bir kez oy verir\", \"Seçim saati gelmeden oy verilmez\", "
        "\"Seçim başladıktan sonra adaylar değiştirilemez\" gibi. Sözleşme blokzincire bir kez yüklendikten sonra "
        "<b>kimse değiştiremez</b>, projeyi yapan biz bile."),
      P("Cüzdan ve MetaMask", h2),
      P("Blokzincirde herkesin bir <b>cüzdanı</b> vardır. Cüzdan, kişinin blokzincirdeki kimliğidir; <b>adres</b> denen uzun bir numarası olur "
        "(örneğin <font face='Arial'>0x1CBd3b27…C9Ec</font>). Bir işlem yapılacağı zaman (örneğin oy vermek) kişi bunu cüzdanıyla "
        "<b>imzalar</b>, tıpkı ıslak imza gibi. <b>MetaMask</b>, internet tarayıcısına eklenen ve bu işi yapan ücretsiz bir cüzdan programıdır."),
      kutu("<b>Ücret hakkında:</b> Gerçek blokzincirlerde her işlem için küçük bir ücret ödenir. Bu projede tüm denemeler "
           "<b>kendi bilgisayarımızda çalışan bir deneme blokzincirinde</b> yapılıyor; oradaki para sahte, gerçek para hiç kullanılmıyor.",
           SARI_ACIK, colors.HexColor("#b7791f")),
      PageBreak()]

# ---------------- 3. PROJE ----------------
h += [P("3. AçıkSandık ne yapıyor?", h1),
      P("AçıkSandık, <b>her türlü seçimi</b> blokzincir üzerinde yapmayı sağlayan bir <b>web sitesi</b> ve onun arkasındaki akıllı sözleşmedir."),
      tablo([["Örnek kullanım", "Nasıl görünür?"],
             ["Apartman toplantısı", "\"Asansör yapılsın mı?\" → Evet / Hayır / Çekimser"],
             ["Okul kulübü", "\"Kulüp başkanı\" → Zeynep / Emre"],
             ["Dernek, şirket, sendika", "Yönetim kurulu seçimi, karar oylamaları"],
             ["Ülke seçimi (küçük ölçekli model)", "Cumhurbaşkanlığı (her yerde aynı adaylar) + her ilin kendi milletvekili oylaması"]], [5.5, 10.9]),
      P("Sistem kimseye bağlı değildir: <b>Herkes kendi seçimini kurabilir</b> ve seçimi kuran kişi o seçimin yöneticisi olur."),
      P("Sitede neler var?", h2),
      tablo([["Sayfa", "Ne işe yarar?", "Cüzdan gerekir mi?"],
             ["Seçimler", "Tüm seçimlerin listesi; cüzdan bağlıysa oy verebileceğiniz seçimler en üstte", "Hayır"],
             ["Seçim oluştur", "Yeni seçim kurma formu", "Evet"],
             ["Görevli paneli", "Seçmen listesini yükleme", "Evet"],
             ["Oy ver", "Oy kullanma", "Evet"],
             ["Sonuçlar", "Seçim bitince sonuçlar ve grafikler", "Hayır"],
             ["Şeffaflık paneli", "Seçimi denetleme araçları", "Hayır"],
             ["Oyumu doğrula", "Oyun doğru kaydedildiğini kontrol etme", "Hayır"],
             ["Nasıl çalışır", "Bir oyun yolculuğunu anlatan animasyonlu sayfa", "Hayır"]], [3.6, 9.4, 3.4]),
      P("Ayrıca: canlı blok şeridi ve <b>blok gezgini</b> (bir bloğa tıklayınca içindeki işlemler), canlı oy akışı, geri sayımlar, "
        "katılım halkaları, bölge haritası, seçim afişi ve QR kodu, hazır seçim şablonları ve gece/gündüz teması.", kucuk),
      P("Sadece bakmak ve denetlemek için cüzdan gerekmez; böylece <b>herkes</b> seçimi izleyebilir.", kucuk),
      PageBreak()]

# ---------------- 4. SEÇİM KURMA ----------------
h += [P("4. Bir seçim nasıl kurulur?", h1),
      P("Her seçim üç parçadan oluşur:"),
      tablo([["Parça", "Ne demek?", "Örnek"],
             ["Seçim", "Çatı. Adı, başlangıç ve bitiş saati, yöneticisi vardır.", "\"2028 Genel Seçimi\", \"Haziran Genel Kurulu\""],
             ["Bölge", "Seçmenlerin kayıtlı olduğu yer. Her bölgenin kendi seçmen listesi vardır.", "\"Ankara 1\", \"İzmir 1\" veya tek bölge: \"Apartman Sakinleri\""],
             ["Pusula", "Ayrı bir oylama. Seçmen, bölgesinde geçerli her pusulaya birer oy verir.", "\"Cumhurbaşkanlığı\" (tüm bölgeler), \"Milletvekili – Ankara 1\" (sadece Ankara 1)"]], [2.4, 7.0, 7.0]),
      P("Kim ne yapar?", h2),
      tablo([["Rol", "Ne yapabilir?"],
             ["Yönetici", "Seçimi kuran kişi. Bölge ve pusula ekler, isterse bölgelere görevli atar. Sadece seçim başlamadan önce."],
             ["Bölge görevlisi (isteğe bağlı)", "Sadece kendi bölgesinin seçmen listesini yükler. Küçük seçimlerde gerekmez, yönetici yapar."],
             ["Seçmen", "Listedeyse, bölgesindeki her pusulaya bir kez oy verir."],
             ["Gözlemci", "Herkes. Cüzdan olmadan sonuçları ve kayıtları denetler."]], [4.6, 11.8]),
      P("Seçmen listesi", h2),
      P("Görevli, seçmenlerin <b>cüzdan adreslerini</b> bir dosyadan (CSV, yani satır satır yazılmış basit bir liste) siteye yükler. "
        "İsim veya kimlik numarası gibi kişisel bilgiler blokzincire <b>yazılmaz</b>, çünkü blokzincire yazılan bir daha silinemez. "
        "Kimin hangi adrese sahip olduğunu sadece görevli bilir."),
      P("Her adres, bölgesiyle birlikte doğrudan <b>akıllı sözleşmeye kaydedilir</b> ve aynı işlemde herkesin görebileceği bir "
        "<b>not</b> olarak da yayınlanır (bkz. 5. bölüm). Aynı adres iki kez ya da iki bölgeye kaydedilemez. "
        "Seçimin tüm bölgelerinin listesi tamamlanmadan seçimde kimse oy veremez."),
      kutu("<b>Kilit kuralı:</b> Seçimin başlangıç saati geldiği anda her şey <b>kilitlenir</b>. Artık saatler, adaylar, bölgeler ve seçmen "
           "listeleri değiştirilemez, seçim iptal edilemez. <b>Yönetici bile</b> dokunamaz. Bu kuralı akıllı sözleşme uygular.",
           YESIL_ACIK, colors.HexColor("#1f9d55")),
      PageBreak()]

# ---------------- 5. OY VERME ----------------
h += [P("5. Bir oyun yolculuğu", h1),
      P("Bir seçmenin oy vermesi sitede birkaç tıklamadır. Arkada olanlar şöyle:"),
      akis([("Cüzdanı bağlama", "Seçmen sitede \"Cüzdan bağla\"ya basar, MetaMask'te onaylar."),
            ("Site seçmeni listede bulur", "Site, akıllı sözleşmedeki seçmen kaydından seçmenin hangi bölgede kayıtlı olduğunu okur. "
                                            "Seçmen hiçbir şey yazmaz."),
            ("Seçmen adayını seçer", "Pusulada bir seçenek işaretler, onay ekranında \"Onayla ve gönder\"e basar."),
            ("Cüzdanla imzalar", "MetaMask açılır, seçmen işlemi onaylar."),
            ("Akıllı sözleşme kontrol eder", "Seçim saati geldi mi? Seçmen listede mi? Bu pusula onun bölgesinde geçerli mi? "
                                              "Daha önce bu pusulaya oy verdi mi? Hepsi uygunsa oy sayılır, biri bile uymazsa reddedilir."),
            ("Oy makbuzu", "Oy blokzincire yazılır. Seçmene bir <b>işlem kodu</b> verilir; bu onun oy makbuzudur.")]),
      P("Seçmen listesi nasıl korunur? – basitçe", h2),
      *maddeler(["Görevli önce seçmen sayısını beyan eder, sonra adresleri 500'lük parçalar hâlinde gönderir.",
                 "Her adres, bölgesiyle birlikte akıllı sözleşmenin <b>kayıt defterine</b> yazılır. Oy hakkının tek kaynağı bu kayıttır.",
                 "Aynı işlemde adresler herkese açık bir <b>not</b> olarak da yayınlanır. Böylece notlarda görünmeyen bir adres oy hakkı alamaz.",
                 "Oy verirken seçmen bölge seçmez, kanıt göndermez: sözleşme işlemi gönderen cüzdanın kaydına bakar."]),
      kutu("İlk sürümde sözleşmeye yalnızca listenin \"parmak izi\" (Merkle kökü) yazılıyordu. Bu daha ucuzdu, ama görevli listede "
           "görünmeyen bir adrese de oy hakkı verebiliyordu. Sürüm 0.3.0'da adresler doğrudan sözleşmeye yazılır: liste yüklemek adres başına "
           "yaklaşık 23.700 gas tutar (yaklaşık 24 kat pahalı), oy vermenin maliyeti ise liste büyüklüğünden bağımsızdır."),
      PageBreak()]

# ---------------- 5b. GİZLİ OY ----------------
h += [P("5b. Gizli oy: kapalı zarf", h1),
      P("Normal (açık) oyda oy verildiği anda sayılır ve blokzincirde görünür. Site sonuçları seçim bitene kadar göstermese de, "
        "blokzinciri doğrudan okuyan biri ara sonucu hesaplayabilir. Bunu önlemek için seçimi kuran kişi <b>\"gizli oy\"</b> seçebilir."),
      P("Gerçek hayattaki kapalı zarf gibi çalışır:"),
      akis([("Zarfı atmak (oylama sırasında)", "Seçmen seçimini yapar. Tarayıcısı rastgele bir <b>gizli şifre</b> üretir. Blokzincire seçim değil, "
                                                  "\"seçim + şifre\"nin <b>parmak izi</b> yazılır (anlamsız bir kod). Kimse, yönetici bile, ne seçildiğini göremez."),
            ("Açma kodu", "Seçmene bir <b>açma kodu</b> verilir: makbuzda yazı ve QR kodu olarak, ayrıca tarayıcısında saklanır."),
            ("Zarfı açmak (oylama bitince)", "Seçmen \"Zarfı aç\" der (ya da QR'ı okutur). Akıllı sözleşme parmak izini yeniden hesaplar; "
                                              "tutarsa oy <b>o anda</b> sayılır. Başka bir seçenek söylenirse tutmaz, işlem reddedilir."),
            ("Sonuç", "Zarf açma süresi (ör. 1 gün) bitince sonuçlar kesinleşir. Açılmayan zarf sayılmaz.")]),
      tablo([["Soru", "Cevap"],
             ["Oylama sürerken ara sonuç görülebilir mi?", "Hayır. Sözleşmede oylama sırasında hiç sayım yapılmaz."],
             ["Seçmen zarfı açarken fikrini değiştirebilir mi?", "Hayır. Zarf yalnızca ilk seçilen seçenekle açılır."],
             ["Başkasının zarfı kopyalanabilir mi?", "Hayır. Zarfın içinde seçmenin adresi de vardır; kopya açılamaz."],
             ["Açma kodu kaybolursa?", "O oy sayılamaz. Bu yüzden kod hem tarayıcıda hem makbuzda saklanır."],
             ["Zarf açılınca oy gizli kalır mı?", "Hayır; açıldıktan sonra o cüzdanın oyu görünür. Gizlilik oylama süresincedir."],
             ["Bedeli ne?", "Seçmen başına yaklaşık 2,2 kat işlem ücreti ve oylama bitince zarfı açma zorunluluğu."]], [6.4, 10.0]),
      kutu("Bu yönteme bilgisayar biliminde <b>taahhüt-açıklama (commit-reveal)</b> denir. Projede 17 ayrı otomatik testle "
           "hileye karşı denenmiştir. Demoda <b>Satranç Kulübü Başkanlığı</b> seçimi gizli oyludur.",
           YESIL_ACIK, colors.HexColor("#1f9d55")),
      PageBreak()]

# ---------------- 6. GÜVENLİK ----------------
h += [P("6. Neden güvenilir? Hileler ve sistemin cevabı", h1),
      P("Projede şu varsayım yapıldı: <b>Kimseye güvenilmez.</b> Yönetici, görevli ve seçmen hile yapmaya çalışabilir. "
        "Aşağıda bazı hileler ve sistemin cevabı var:"),
      tablo([["Kim?", "Hile denemesi", "Sonuç"],
             ["Yönetici", "Sonuç işine gelmeyince seçimi iptal etmek", "Engellenir: Başlamış seçim iptal edilemez"],
             ["Yönetici", "Oylama sırasında adayı listeden çıkarmak", "Engellenir: Seçim kilitli"],
             ["Yönetici", "Verilen oyları değiştirmek veya silmek", "Engellenir: Böyle bir işlem yok"],
             ["Görevli", "Başka bir bölgenin listesini değiştirmek", "Engellenir: Sadece kendi bölgesi"],
             ["Görevli", "Listenin bir kısmını gizlemek", "O bölgede hiç kimse oy veremez; hile işe yaramaz"],
             ["Görevli", "Aynı kişiyi iki bölgeye kaydetmek", "Engellenir: sözleşme ikinci kaydı reddeder"],
             ["Görevli", "Listede görünmeyen gizli bir adrese oy hakkı vermek", "Engellenir: oy hakkı yalnızca herkese açık kayıttan gelir"],
             ["Seçmen", "İki kez oy vermek", "Engellenir: Pusula başına tek oy"],
             ["Seçmen", "Kayıtlı olmadığı bölgeden oy vermek", "Engellenir: bölge sözleşmedeki kayıttan okunur"],
             ["Dışarıdan biri", "Listede olmadan veya başkasının yerine oy vermek", "Engellenir"],
             ["Dışarıdan biri", "Sahte site kurup yanlış aday göstermek", "\"Oyumu doğrula\" sayfası gerçek kaydı gösterir"],
             ["Seçmen (gizli oy)", "Zarfı başka bir seçenekle açıp oyunu değiştirmek", "Engellenir: Parmak izi tutmaz"]], [2.8, 7.0, 6.6]),
      P("Projenin tehdit analizinde (gizli oy dahil) toplam <b>48 tehdit</b> incelendi: <b>34'ü</b> sözleşme tarafından engelleniyor, <b>6'sı</b> şeffaflık sayesinde "
        "tespit edilebiliyor, <b>8 madde</b> ise projenin bilerek dışında bıraktığı konular (9. bölüm).", kucuk),
      P("\"Saati ileri sarmak\" hakkında", h2),
      P("Sunumda bir günlük seçimi beklememek için deneme blokzincirinde saat ileri sarılabiliyor. Bu sadece <b>bilgisayardaki deneme ağında</b> "
        "mümkündür. Gerçek bir blokzincirde saati kimse değiştiremez; sistemin \"başlamış seçime kimse dokunamaz\" güvencesi buna dayanır."),
      PageBreak()]

# ---------------- 7. ŞEFFAFLIK ----------------
h += [P("7. Herkes nasıl denetleyebilir?", h1),
      P("AçıkSandık'taki her bilgi <b>doğrudan blokzincirden</b> okunur. Bu yüzden herhangi biri, cüzdanı bile olmadan, şunları yapabilir:"),
      tablo([["Özellik", "Ne yapar?"],
             ["Oyumu doğrula", "Oy makbuzundaki işlem kodu girilince oyun hangi seçeneğe kaydedildiği gösterilir. "
                               "Seçmen sahte bir sitede oy vermiş olsa bile gerçek kaydı görür."],
             ["Seçmen listesi doğrulama", "Site, blokzincirdeki seçmen notlarından listeyi <b>kendisi</b> yeniden kurar ve her adresin sözleşmede "
                                          "gerçekten o bölgeye kayıtlı olduğunu kontrol eder."],
             ["Çift kayıt kontrolü", "Aynı adresin birden fazla bölgenin listesinde olup olmadığını tarar (sözleşme bunu zaten reddeder; tarama bağımsız doğrulamadır)."],
             ["Bölge bölge katılım", "Her bölgede kaç seçmenden kaçının oy kullandığı."],
             ["Oylar zaman içinde", "Oyların zamana göre birikimini gösteren grafik. Bir anda gelen olağandışı oy yığılmaları görülebilir."],
             ["Kayıt notları", "Seçimle ilgili her işlem (kurulma, değişiklikler, oylar) kimin yaptığıyla birlikte zaman sırasıyla listelenir."],
             ["Sayımı kendin yap", "Tarayıcı, zincirdeki bütün oy kayıtlarını tek tek okuyup <b>kendisi sayar</b> ve sözleşmenin sonucuyla karşılaştırır: \"Birebir aynı\"."],
             ["Veriyi indir", "Sonuçlar ve tüm oy kayıtları CSV dosyası olarak indirilir; denetçi kendi bilgisayarında kontrol eder."],
             ["Blok gezgini", "Herhangi bir bloğun içindeki işlemler ve bir önceki bloğa nasıl bağlandığı görülür."]], [4.4, 12.0]),
      kutu("<b>Sonuçlar ne zaman görünür?</b> Oylama sürerken sadece <b>katılım</b> gösterilir; kimin kaç oy aldığı seçim bitince gösterilir. "
           "Böylece ara sonuçlar seçmenleri etkilemez."),
      PageBreak()]

# ---------------- 8. NE YAPILDI ----------------
h += [P("8. Projede neler yapıldı?", h1),
      P("Proje üç ana parçadan oluşuyor:"),
      tablo([["Parça", "Ne?", "Kullanılan araçlar (hepsi ücretsiz)"],
             ["Akıllı sözleşme", "Seçimin tüm kuralları", "Solidity (sözleşme dili), OpenZeppelin (güvenliği denetlenmiş hazır kod)"],
             ["Web sitesi", "Kullanıcının gördüğü 9 sayfa", "React (site yapımı), ethers.js (blokzincirle konuşma), Chart.js (grafikler), qrcode (QR kodları)"],
             ["Demo ortamı", "Sunum için deneme blokzinciri ve hazır örnek seçimler", "Hardhat (bilgisayarda deneme blokzinciri)"]], [3.2, 5.0, 8.2]),
      P("Demo seçimleri", h2),
      *maddeler(["<b>Çınar Apartmanı Genel Kurulu:</b> 1 bölge, 5 seçmen, yönetici seçimi ve iki karar oylaması.",
                 "<b>2028 Genel Seçimi (Demo):</b> 3 bölge (Ankara, İzmir, İstanbul), her bölgenin görevlisi, Cumhurbaşkanlığı ve bölgeye özel milletvekili oylamaları.",
                 "<b>Satranç Kulübü Başkanlığı (gizli oy):</b> Kapalı zarf yöntemiyle; zarf atma, zarf açma ve kesin sonuç gösterilebilir.",
                 "<b>Çift kayıt örneği:</b> Bir seçmeni iki bölgeye kaydetme denemesi; sözleşmenin bunu reddettiğini göstermek için."]),
      P("Testler ve ölçümler", h2),
      tablo([["Ne ölçüldü?", "Sonuç", "Ne anlama geliyor?"],
             ["Otomatik testler", "122 sözleşme + 24 web sitesi testi, hepsi başarılı", "Sözleşmenin her kuralı bilgisayar tarafından tek tek denendi"],
             ["Hile denemesi testleri", "85 test", "Kuralı çiğneyen her işlemin reddedildiği kanıtlandı (41 hata türünün hepsi)"],
             ["Test kapsamı", "%100", "Sözleşmenin her satırı en az bir testte çalıştı"],
             ["Seçmen listesi maliyeti", "Adres başına ≈ 23.700 gas (1.000 kişi ≈ 24 milyon gas, 3 işlem)", "Güvenliğin bedeli: oy hakkı yalnızca sözleşmedeki kayıttan gelir"],
             ["Bir oyun maliyeti", "≈ 90.300 gas; liste büyüklüğünden bağımsız", "Seçmen sayısı artsa da oy vermek pahalılaşmıyor"],
             ["Gizli oyun maliyeti", "Açık oyun yaklaşık 2,3 katı", "Gizliliğin bedeli; küçük ve önemli seçimlerde kabul edilebilir"]], [4.2, 5.2, 7.0]),
      P("<b>Maliyet</b> burada blokzincirdeki işlem ücretinin ölçüsü olan <b>gas</b> ile ölçüldü; gas, bir işlemin ne kadar hesaplama ve kayıt yaptığını gösterir.", kucuk),
      PageBreak()]

# ---------------- 9. SINIRLAR ----------------
h += [P("9. Sınırlar: Projenin bilerek yapmadığı şeyler", h1),
      P("AçıkSandık, gerçek bir seçimin yapısını blokzincir üzerinde modelleyen bir <b>prototiptir</b> (deneme sürümü). "
        "Gerçek bir ülke seçiminde kullanılabilmesi için şu sorunların çözülmesi gerekir. Bunlar blokzincirle oylamanın genel sorunlarıdır:"),
      tablo([["Sınır", "Açıklama"],
             ["Oylar sonsuza kadar gizli değil", "Gizli oy, oylama <b>süresince</b> gizlilik sağlar; zarf açılınca o cüzdanın oyu görülebilir. Kalıcı gizlilik ileri düzey kriptografi (sıfır bilgi ispatı) gerektirir."],
             ["Kimlik doğrulama", "Blokzincir \"bu cüzdan gerçekten bu kişinin mi?\" sorusunu cevaplayamaz. e-Devlet gibi resmi bir sistem gerekir."],
             ["Baskı ve oy satın alma", "Seçmen oyunu (açma kodu veya makbuzla) başkasına kanıtlayabilir; sandık kabininin koruması yoktur."],
             ["Açma kodunun kaybı", "Gizli oyda açma kodu kaybolursa oy sayılamaz."],
             ["İşlem ücreti", "Gerçek ağda seçmenin oy için küçük bir ücret ödemesi gerekir."],
             ["Erişilebilirlik", "Herkesin bilgisayarı, interneti ve cüzdanı olmayabilir."],
             ["Hukuk", "Seçim kanununun bu yönteme izin vermesi gerekir."]], [4.2, 12.2]),
      kutu("Dünyada hiçbir ülke genel seçimini tamamen blokzincirle yapmıyor. Projenin amacı bunu iddia etmek değil; "
           "seçim yapısını doğru modellemek, güvenliğini ölçmek ve <b>sınırlarını dürüstçe</b> ortaya koymaktır.",
           SARI_ACIK, colors.HexColor("#b7791f")),
      PageBreak()]

# ---------------- 10. SÖZLÜK ----------------
h += [P("10. Sözlük", h1),
      tablo([["Terim", "Basit anlamı"],
             ["Blokzincir", "Herkesin aynı kopyasını tuttuğu, silinemeyen ortak dijital defter."],
             ["Blok", "Deftere aynı anda eklenen kayıtlar grubu. Her blok bir öncekine bağlıdır."],
             ["Akıllı sözleşme", "Blokzincire yerleştirilmiş, kuralları değiştirilemeyen küçük program."],
             ["Ethereum", "Akıllı sözleşmelerin çalıştığı en yaygın blokzincir. Projede onun deneme sürümü kullanıldı."],
             ["Cüzdan", "Kişinin blokzincirdeki kimliği. İşlemleri imzalamaya yarar."],
             ["Adres", "Cüzdanın 0x ile başlayan uzun numarası (ör. 0x1CBd…C9Ec)."],
             ["MetaMask", "Tarayıcıya eklenen ücretsiz cüzdan programı."],
             ["İşlem", "Blokzincire bir şey yazma isteği (oy vermek, seçim kurmak gibi)."],
             ["İşlem kodu / oy makbuzu", "Her işlemin kendine özel kodu. Oyun doğru kaydedildiğini kontrol etmeye yarar."],
             ["Gas", "Bir işlemin ne kadar hesaplama ve kayıt yaptığının ölçüsü. Ücret buna göre hesaplanır."],
             ["Deneme ağı (demo ağı)", "Bilgisayarda çalışan, sahte paralı deneme blokzinciri. Kapanınca kayıtları silinir."],
             ["Seçim / Bölge / Pusula", "Çatı / seçmenlerin kayıtlı olduğu yer / ayrı bir oylama (bkz. 4. bölüm)."],
             ["Seçmen listesi", "Bir bölgede oy verebilecek cüzdan adreslerinin listesi."],
             ["CSV", "Satır satır yazılmış basit liste dosyası. Seçmen listesi bu biçimde yüklenir."],
             ["Seçmen kaydı", "Bir adresin hangi bölgede oy verebileceğini gösteren, akıllı sözleşmede saklanan kayıt."],
             ["Parmak izi", "Bir verinin tamamından üretilen kısa kod. Veri değişirse o da değişir."],
             ["Kilit kuralı", "Seçim başlayınca ayarların artık değiştirilememesi."],
             ["Çift kayıt", "Aynı kişinin birden fazla bölgenin listesine eklenmesi."],
             ["Test", "Bilgisayarın programı otomatik olarak deneyip doğru çalıştığını kontrol etmesi."],
             ["Gizli oy (kapalı zarf)", "Oyun oylama bitene kadar kapalı bir zarfta (parmak izi olarak) durduğu, sonra açılıp sayıldığı yöntem."],
             ["Zarf", "Gizli oyda seçimin ve gizli şifrenin parmak izi. İçeriği görülemez, değiştirilemez."],
             ["Açma kodu", "Zarfı açmak için gereken seçim + gizli şifre. Makbuzda ve QR kodunda verilir."],
             ["Prototip", "Fikrin çalıştığını gösteren deneme sürümü; günlük kullanıma hazır ürün değildir."]], [4.6, 11.8])]

cikti = sys.argv[1]
doc = SimpleDocTemplate(cikti, pagesize=A4, leftMargin=2.3 * cm, rightMargin=2.3 * cm, topMargin=2 * cm, bottomMargin=2 * cm,
                        title="AçıkSandık – Projeyi Anlatan Belge (sürüm 0.3.1)", author="AçıkSandık Bitirme Projesi")
doc.build(h, onFirstPage=sayfa_alti, onLaterPages=sayfa_alti)
print("tamam:", cikti)
