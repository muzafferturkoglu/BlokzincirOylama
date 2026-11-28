// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @title Oylama Platformu
/// @notice Blokzincir tabanlı, genel amaçlı, şeffaf ve denetlenebilir oylama platformu.
/// @dev Yapı: SEÇİM (çatı) → BÖLGELER + PUSULALAR.
///      Bu sürümde: seçim oluşturma/güncelleme/iptal, bölgeler, pusulalar
///      (geçerli olduğu bölgelerle), bölge bazlı oy verme ve sonuçlar.
///      bölge görevlileri ve seçmen listesi.
///      Sürüm 0.3.0: seçmen yetkisinin TEK kaynağı sözleşmede saklanan adres kayıtlarıdır
///      (Merkle kökü ve kanıtı kaldırıldı). Yayınlanan her adres sözleşmeye kaydedilir; kaydı
///      olmayan adres oy veremez. Oy verenin bölgesi de kayıttan okunur (beyan edilmez).
///      Sürüm 0.2.0: isteğe bağlı GİZLİ OY (kapalı zarf / commit-reveal). Gizli seçimde
///      seçmen oylama sırasında yalnızca seçiminin parmak izini (zarf) yazar; oylama bitince
///      zarfı açar ve oy ancak o zaman sayılır. Böylece oylama sürerken ara sonucu kimse göremez.
contract OylamaPlatformu {
    // =====================================================================
    //  SÜRÜM
    // =====================================================================

    /// Sözleşmenin sürümü. Herkes okuyabilir, kimse değiştiremez.
    string public constant SURUM = "0.3.1";

    // =====================================================================
    //  VERİ YAPILARI
    // =====================================================================

    /// Bir seçimin (çatının) bilgileri.
    /// Örnek: "2028 Genel Seçimi", "Haziran Genel Kurulu", "Kulüp Başkanlık Seçimi"
    struct Secim {
        string ad;          // Seçimin adı
        address yonetici;   // Seçimi kuran kişi (cüzdan adresi). Seçimi o yönetir.
        uint64 baslangic;   // Oylamanın başlayacağı an (Unix zamanı, saniye)
        uint64 bitis;       // Oylamanın biteceği an (Unix zamanı, saniye)
        bool iptal;         // Seçim başlamadan önce iptal edildiyse true
    }

    /// Bir seçimin içindeki bölge (seçim çevresi).
    /// Örnek: "Ankara 1", "İzmir 1" — apartmanda tek bölge: "Apartman sakinleri"
    /// Seçmen listeleri bölgelere bağlı olacak (sonraki adımlarda).
    struct Bolge {
        uint256 secimId;    // Bölgenin ait olduğu seçim
        string ad;          // Bölgenin adı
        address gorevli;    // Bölge görevlisi (İSTEĞE BAĞLI). Atanmadıysa boş adres (0x000…).
                            // Görevli yalnızca kendi bölgesinin seçmen listesini yükleyebilir.
                            // Yönetici, görevli atasa da atamasa da her bölgede yetkilidir.

        // ---- Seçmen listesi ----
        uint256 secmenSayisi;       // Listedeki seçmen sayısı (yetkilinin beyanı; liste bu sayıya ulaşınca TAMAM olur)
        uint256 yayinlananSayisi;   // Sözleşmeye KAYDEDİLMİŞ adres sayısı (bu sürümde)
        uint256 listeSurumu;        // Liste her baştan yüklendiğinde 1 artar (0 = hiç yüklenmedi)
    }

    /// Pusulanın türü. İkisi de aynı şekilde çalışır; tür yalnızca
    /// web sitesinin pusulayı nasıl göstereceğini belirler.
    enum PusulaTuru {
        AdaySecimi,   // Örnek: Ali / Ayşe / Mehmet
        Referandum    // Örnek: Evet / Hayır (+ isteğe bağlı Çekimser)
    }

    /// Bir seçimin içindeki tek bir oylama (gerçek hayattaki oy pusulası).
    /// Örnek: "Cumhurbaşkanlığı" (tüm bölgeler), "Milletvekili – Ankara 1" (yalnızca Ankara 1)
    struct Pusula {
        uint256 secimId;        // Bu pusulanın ait olduğu seçim
        string baslik;          // Pusulanın başlığı
        PusulaTuru tur;         // Aday seçimi mi, referandum mu
        string[] secenekler;    // Adaylar veya Evet/Hayır seçenekleri
        uint256[] bolgeler;     // Geçerli olduğu bölgeler. BOŞ = seçimin TÜM bölgeleri
    }

    // =====================================================================
    //  SABİTLER
    // =====================================================================

    /// Bir pusulada en az ve en fazla kaç seçenek olabileceği.
    /// Üst sınır, çok büyük pusulaların sistemi tıkamasını önler.
    uint256 public constant EN_AZ_SECENEK = 2;
    uint256 public constant EN_FAZLA_SECENEK = 50;

    /// Bir seçimdeki en fazla bölge ve pusula sayısı. Site her yenilemede seçimin tüm bölge ve
    /// pusulalarını okur; sınırsız liste hem okumayı hem de pusula kurulumunu ağırlaştırır.
    /// 100, Türkiye'deki 87 milletvekili seçim çevresini ve her çevreye bir pusula + genel pusulaları karşılar.
    uint256 public constant EN_FAZLA_BOLGE = 100;
    uint256 public constant EN_FAZLA_PUSULA = 100;

    /// Seçim adı, bölge adı, pusula başlığı ve seçenek metni için en fazla uzunluk (UTF-8 bayt).
    /// Türkçe harflerin bir kısmı 2 bayt olduğu için bu, yaklaşık 100–200 karaktere karşılık gelir.
    uint256 public constant EN_FAZLA_METIN = 200;

    // =====================================================================
    //  DEPOLAMA (blokzincirde kalıcı olarak saklanan veriler)
    //  "public" olanları herkes okuyabilir (cüzdana gerek yok).
    // =====================================================================

    // ---- Seçimler ----

    /// Şimdiye kadar oluşturulan seçim sayısı. Numaralar 1'den başlar.
    uint256 public secimSayisi;

    /// Seçim numarası → seçim bilgileri.
    mapping(uint256 => Secim) public secimler;

    // ---- Bölgeler ----

    /// Şimdiye kadar oluşturulan bölge sayısı (tüm seçimler genelinde). 1'den başlar.
    uint256 public bolgeSayisi;

    /// Bölge numarası → bölge bilgileri.
    mapping(uint256 => Bolge) public bolgeler;

    /// Seçim numarası → o seçimdeki bölgelerin numaraları.
    mapping(uint256 => uint256[]) private _secimBolgeleri;

    // ---- Pusulalar ----

    /// Şimdiye kadar oluşturulan pusula sayısı (tüm seçimler genelinde). 1'den başlar.
    uint256 public pusulaSayisi;

    /// Pusula numarası → pusula bilgileri.
    /// Seçenekler için pusulaSecenekleri(), bölgeler için pusulaBolgeleri() kullanılır.
    mapping(uint256 => Pusula) public pusulalar;

    /// Seçim numarası → o seçimdeki pusulaların numaraları.
    mapping(uint256 => uint256[]) private _secimPusulalari;

    /// Pusula → bölge → pusula bu bölgede geçerli mi?
    /// (Yalnızca bölge listesi BOŞ OLMAYAN pusulalar için kullanılır.)
    /// Oy verirken uzun döngüye girmeden hızlıca kontrol etmek için tutulur.
    mapping(uint256 => mapping(uint256 => bool)) private _pusulaBolgedeGecerli;

    // ---- Seçmen kayıtları (oy hakkının TEK kaynağı) ----

    /// Bir adresin bir seçimdeki kaydı: hangi bölgenin, listenin hangi sürümünde.
    /// Kayıt yalnızca bölgenin GÜNCEL liste sürümüne aitse geçerlidir; liste baştan
    /// yüklenince eski kayıtlar kendiliğinden geçersiz olur (tek tek silmeye gerek kalmaz).
    struct SecmenKaydi {
        uint128 bolgeId;
        uint128 listeSurumu;
    }

    /// Seçim → adres → kayıt.
    mapping(uint256 => mapping(address => SecmenKaydi)) private _secmenKayitlari;

    /// Seçim → listesi TAMAM olan bölge sayısı. Tüm bölgeler tamam olmadan oy verilemez.
    mapping(uint256 => uint256) private _tamamBolgeSayisi;

    // ---- Oylar ----

    /// Pusula → adres → bu adres bu pusulada oy kullandı mı?
    /// (TEK OY KURALI bu kayıtla uygulanır. Bölgeden bağımsızdır:
    ///  bir adres bir pusulada, hangi bölgeden olursa olsun, yalnızca bir kez oy verir.)
    mapping(uint256 => mapping(address => bool)) public oyKullandi;

    /// Pusula → seçenek → toplam oy (tüm bölgeler).
    mapping(uint256 => mapping(uint256 => uint256)) private _toplamSecenekOyu;

    /// Pusula → bölge → seçenek → o bölgedeki oy.
    mapping(uint256 => mapping(uint256 => mapping(uint256 => uint256))) private _bolgeSecenekOyu;

    /// Pusula → toplam kullanılan oy (katılım, tüm bölgeler).
    mapping(uint256 => uint256) public toplamOy;

    /// Pusula → bölge → o bölgede kullanılan oy (bölge katılımı).
    mapping(uint256 => mapping(uint256 => uint256)) public bolgeToplamOy;

    // ---- Gizli oy (kapalı zarf) ----

    /// Zarf açma süresinin alt ve üst sınırı.
    uint64 public constant EN_AZ_ACMA_SURESI = 1 hours;
    uint64 public constant EN_FAZLA_ACMA_SURESI = 30 days;

    /// Seçim → gizli oylu mu? (false = açık oy, varsayılan)
    mapping(uint256 => bool) public gizliOy;

    /// Seçim → zarf açma süresi (saniye). Açma penceresi: [bitiş, bitiş + süre)
    mapping(uint256 => uint64) public acmaSuresi;

    /// Pusula → seçmen → zarf (seçimin parmak izi). 0 = zarf atılmamış.
    mapping(uint256 => mapping(address => bytes32)) public zarflar;

    /// Pusula → seçmen → zarfı attığı bölge (zarf açılınca oy bu bölgeye sayılır).
    mapping(uint256 => mapping(address => uint256)) private _zarfBolgesi;

    /// Pusula → seçmen → zarf açıldı mı?
    mapping(uint256 => mapping(address => bool)) public zarfAcildi;

    /// Pusula → atılan zarf sayısı (gizli seçimde katılım).
    mapping(uint256 => uint256) public toplamZarf;

    /// Pusula → bölge → o bölgede atılan zarf sayısı.
    mapping(uint256 => mapping(uint256 => uint256)) public bolgeToplamZarf;

    // =====================================================================
    //  OLAYLAR (event) — zincire düşülen, herkesin görebileceği "kayıt notları"
    // =====================================================================

    /// Yeni bir seçim oluşturulduğunda yayınlanır.
    event SecimOlusturuldu(
        uint256 indexed secimId,
        address indexed yonetici,
        string ad,
        uint64 baslangic,
        uint64 bitis
    );

    /// Yönetici seçimin saatlerini (başlamadan önce) değiştirdiğinde yayınlanır.
    event SecimSaatleriGuncellendi(uint256 indexed secimId, uint64 baslangic, uint64 bitis);

    /// Yönetici seçimi (başlamadan önce) iptal ettiğinde yayınlanır.
    event SecimIptalEdildi(uint256 indexed secimId);

    /// Bir seçime yeni bölge eklendiğinde yayınlanır.
    event BolgeEklendi(uint256 indexed bolgeId, uint256 indexed secimId, string ad);

    /// Bir bölgeye görevli atandığında (veya görevli kaldırıldığında) yayınlanır.
    /// Görevli kaldırılırsa "gorevli" boş adres (0x000…) olur.
    event GorevliAtandi(uint256 indexed bolgeId, uint256 indexed secimId, address indexed gorevli);

    /// Bir bölgenin seçmen listesi (baştan) yüklenmeye başlandığında yayınlanır.
    /// Önceki liste (varsa) geçersiz olur; yeni sürümün notları geçerlidir.
    event SecmenListesiBaslatildi(
        uint256 indexed bolgeId,
        uint256 indexed secimId,
        uint256 listeSurumu,
        uint256 secmenSayisi
    );

    /// Seçmen adresleri sözleşmeye kaydedildiğinde yayınlanır (parça parça olabilir).
    /// Not, kaydın birebir kopyasıdır: gözlemciler listeyi bu notlardan kurar.
    event SecmenlerYayinlandi(uint256 indexed bolgeId, uint256 indexed listeSurumu, address[] adresler);

    /// Bir seçime yeni pusula eklendiğinde yayınlanır.
    event PusulaEklendi(
        uint256 indexed pusulaId,
        uint256 indexed secimId,
        string baslik,
        PusulaTuru tur,
        string[] secenekler,
        uint256[] bolgeler
    );

    /// Bir pusula (başlamadan önce) değiştirildiğinde yayınlanır.
    event PusulaGuncellendi(
        uint256 indexed pusulaId,
        uint256 indexed secimId,
        string baslik,
        PusulaTuru tur,
        string[] secenekler,
        uint256[] bolgeler
    );

    /// Bir oy kullanıldığında yayınlanır.
    /// Seçmen bu notun bulunduğu işlemin kodunu (tx hash) "oy makbuzu" olarak saklar
    /// ve "Oyumu doğrula" sayfasında oyunun sayıldığını kontrol eder.
    event OyVerildi(
        uint256 indexed pusulaId,
        uint256 indexed secimId,
        address indexed secmen,
        uint256 bolgeId,
        uint256 secenekNo
    );

    /// Bir seçim gizli oylu olarak kurulduğunda yayınlanır.
    event GizliSecimAyarlandi(uint256 indexed secimId, uint64 acmaSuresi);

    /// Gizli seçimde bir zarf atıldığında yayınlanır. Seçim GÖRÜNMEZ; yalnızca parmak izi.
    event ZarfAtildi(
        uint256 indexed pusulaId,
        uint256 indexed secimId,
        address indexed secmen,
        uint256 bolgeId,
        bytes32 zarf
    );

    // =====================================================================
    //  HATALAR — bir kural çiğnenince işlem bu hatalarla reddedilir
    // =====================================================================

    // ---- Seçim ----
    error AdBosOlamaz();                    // Ad boş bırakılamaz
    error BaslangicGelecekteOlmali();       // Başlangıç gelecekte olmalı
    error BitisBaslangictanSonraOlmali();   // Bitiş başlangıçtan sonra olmalı
    error SecimBulunamadi();                // Bu numarada seçim yok
    error YalnizcaYonetici();               // Yalnızca seçimin yöneticisi yapabilir
    error SecimBasladi();                   // Seçim başladı; değişiklik yapılamaz (KİLİT)
    error SecimIptalEdilmis();              // Seçim iptal edilmiş

    // ---- Bölge ----
    error BolgeBulunamadi();                // Bu numarada bölge yok
    error BolgeBaskaSecimde();              // Bu bölge başka bir seçime ait
    error YalnizcaBolgeYetkilisi();         // Yalnızca yönetici veya bölgenin görevlisi yapabilir

    // ---- Seçmen listesi ----
    error SecmenSayisiSifirOlamaz();        // Listede en az bir seçmen olmalı
    error ListeBaslatilmadi();              // Önce liste başlatılmalı (parmak izi + sayı)
    error FazlaSecmenYayinlandi();          // Beyan edilen sayıdan fazla adres yayınlanamaz
    error GecersizSecmenAdresi();           // Boş adres (0x000…) seçmen olamaz
    error SecmenZatenKayitli();             // Adres bu bölgenin listesinde zaten var
    error SecmenBaskaBolgedeKayitli();      // Adres bu seçimin başka bir bölgesine kayıtlı

    // ---- Pusula ----
    error BaslikBosOlamaz();                // Pusula başlığı boş olamaz
    error GecersizSecenekSayisi();          // Seçenek sayısı 2–50 arasında olmalı
    error SecenekBosOlamaz();               // Boş seçenek olamaz
    error AyniSecenekIkiKez();              // Aynı isimli iki seçenek olamaz (büyük/küçük harf farkı sayılmaz)
    error MetinCokUzun();                   // Ad, başlık veya seçenek çok uzun
    error CokFazlaBolge();                  // Seçimde en fazla EN_FAZLA_BOLGE bölge olabilir
    error CokFazlaPusula();                 // Seçimde en fazla EN_FAZLA_PUSULA pusula olabilir
    error AyniBolgeIkiKez();                // Pusulanın bölge listesinde aynı bölge iki kez olamaz
    error GecersizBitisZamani();            // Bitiş zamanı, zarf açma süresi eklendiğinde taşacak kadar büyük
    error PusulaBulunamadi();               // Bu numarada pusula yok

    // ---- Oy ----
    error OylamaHenuzBaslamadi();           // Oylama henüz başlamadı
    error OylamaBitti();                    // Oylama süresi doldu
    error GecersizSecenek();                // Pusulada bu sırada seçenek yok
    error PusulaBuBolgedeGecersiz();        // Bu pusula bu bölgede geçerli değil
    error ListeTamamlanmamis();             // Seçimin tüm bölgelerinin listesi tamamlanmamış; oy kullanılamaz
    error ListedeYok();                     // Adres bu seçimin seçmen kayıtlarında yok
    error ZatenOyKullanildi();              // Bu adres bu pusulada zaten oy kullandı (TEK OY)

    // ---- Gizli oy (kapalı zarf) ----
    error GecersizAcmaSuresi();             // Zarf açma süresi 1 saat – 30 gün arasında olmalı
    error GizliSecimdeZarfKullanin();       // Gizli seçimde oy doğrudan verilmez; zarf atılır
    error AcikSecimdeZarfYok();             // Açık oylu seçimde zarf işlemi yapılmaz
    error ZarfBosOlamaz();                  // Zarf (parmak izi) boş olamaz
    error ZarfAcmaZamaniDegil();            // Zarflar yalnızca oylama bitince, açma süresi içinde açılır
    error ZarfYok();                        // Bu seçmenin bu pusulada zarfı yok
    error ZarfZatenAcildi();                // Bu zarf zaten açıldı
    error ZarfUyusmuyor();                  // Seçenek ve gizli şifre zarfla uyuşmuyor

    // =====================================================================
    //  SEÇİM İŞLEVLERİ
    // =====================================================================

    /// @notice Yeni bir seçim oluşturur. Bu işlemi yapan kişi seçimin yöneticisi olur.
    /// @param ad         Seçimin adı
    /// @param baslangic  Oylamanın başlayacağı an (Unix zamanı, saniye)
    /// @param bitis      Oylamanın biteceği an (Unix zamanı, saniye)
    /// @return secimId   Oluşturulan seçimin numarası
    function secimOlustur(
        string calldata ad,
        uint64 baslangic,
        uint64 bitis
    ) external returns (uint256 secimId) {
        secimId = _secimOlustur(ad, baslangic, bitis);
    }

    /// @notice GİZLİ OYLU (kapalı zarf) bir seçim oluşturur.
    /// @dev Oylama sırasında seçmenler zarf atar (zarfAt); oylama bitince
    ///      [bitiş, bitiş + acmaSuresi) aralığında zarflar açılır (zarfAc) ve oylar o zaman sayılır.
    /// @param acmaSuresi_  Oylama bittikten sonra zarfların açılabileceği süre (saniye)
    function gizliSecimOlustur(
        string calldata ad,
        uint64 baslangic,
        uint64 bitis,
        uint64 acmaSuresi_
    ) external returns (uint256 secimId) {
        if (acmaSuresi_ < EN_AZ_ACMA_SURESI || acmaSuresi_ > EN_FAZLA_ACMA_SURESI) revert GecersizAcmaSuresi();
        secimId = _secimOlustur(ad, baslangic, bitis);
        gizliOy[secimId] = true;
        acmaSuresi[secimId] = acmaSuresi_;
        emit GizliSecimAyarlandi(secimId, acmaSuresi_);
    }

    /// Seçimi kaydeder (açık ve gizli seçim için ortak).
    function _secimOlustur(
        string calldata ad,
        uint64 baslangic,
        uint64 bitis
    ) private returns (uint256 secimId) {
        if (bytes(ad).length == 0) revert AdBosOlamaz();
        if (bytes(ad).length > EN_FAZLA_METIN) revert MetinCokUzun();
        _saatleriKontrolEt(baslangic, bitis);

        secimSayisi += 1;
        secimId = secimSayisi;

        // msg.sender = bu işlemi gönderen cüzdan. Seçimin yöneticisi o olur.
        secimler[secimId] = Secim({
            ad: ad,
            yonetici: msg.sender,
            baslangic: baslangic,
            bitis: bitis,
            iptal: false
        });

        emit SecimOlusturuldu(secimId, msg.sender, ad, baslangic, bitis);
    }

    /// @notice Seçimin başlangıç ve bitiş saatlerini değiştirir.
    /// @dev Yalnızca yönetici, yalnızca seçim BAŞLAMADAN önce.
    function secimSaatleriniGuncelle(
        uint256 secimId,
        uint64 yeniBaslangic,
        uint64 yeniBitis
    ) external {
        Secim storage secim = _duzenlenebilirSecim(secimId);
        _saatleriKontrolEt(yeniBaslangic, yeniBitis);

        secim.baslangic = yeniBaslangic;
        secim.bitis = yeniBitis;

        emit SecimSaatleriGuncellendi(secimId, yeniBaslangic, yeniBitis);
    }

    /// @notice Seçimi iptal eder. İptal geri alınamaz.
    /// @dev Yalnızca yönetici, yalnızca seçim BAŞLAMADAN önce. Başlamış seçimi kimse durduramaz.
    function secimiIptalEt(uint256 secimId) external {
        Secim storage secim = _duzenlenebilirSecim(secimId);
        secim.iptal = true;
        emit SecimIptalEdildi(secimId);
    }

    // =====================================================================
    //  BÖLGE İŞLEVLERİ
    // =====================================================================

    /// @notice Seçime yeni bir bölge (seçim çevresi) ekler.
    /// @dev Yalnızca yönetici, yalnızca seçim BAŞLAMADAN önce.
    /// @return bolgeId Oluşturulan bölgenin numarası
    function bolgeEkle(uint256 secimId, string calldata ad) external returns (uint256 bolgeId) {
        _duzenlenebilirSecim(secimId);
        if (bytes(ad).length == 0) revert AdBosOlamaz();
        if (bytes(ad).length > EN_FAZLA_METIN) revert MetinCokUzun();
        if (_secimBolgeleri[secimId].length >= EN_FAZLA_BOLGE) revert CokFazlaBolge();

        bolgeSayisi += 1;
        bolgeId = bolgeSayisi;

        // Diğer alanlar (görevli, seçmen listesi) boş başlar.
        Bolge storage bolge = bolgeler[bolgeId];
        bolge.secimId = secimId;
        bolge.ad = ad;
        _secimBolgeleri[secimId].push(bolgeId);

        emit BolgeEklendi(bolgeId, secimId, ad);
    }

    /// @notice Bir bölgeye görevli atar, görevliyi değiştirir veya kaldırır.
    /// @dev Yalnızca yönetici, yalnızca seçim BAŞLAMADAN önce.
    ///      Görevliyi kaldırmak için boş adres (0x000…) gönderilir.
    ///      Apartman gibi küçük seçimlerde görevli atamaya gerek yoktur.
    function bolgeGorevlisiAta(uint256 bolgeId, address gorevli) external {
        uint256 secimId = bolgeler[bolgeId].secimId;
        if (secimId == 0) revert BolgeBulunamadi();
        _duzenlenebilirSecim(secimId);

        bolgeler[bolgeId].gorevli = gorevli;

        emit GorevliAtandi(bolgeId, secimId, gorevli);
    }

    // =====================================================================
    //  SEÇMEN LİSTESİ
    //  Akış: 1) secmenListesiBaslat (seçmen sayısı)
    //        2) secmenleriYayinla (adresler, gerekirse birkaç parça hâlinde) → her adres KAYDEDİLİR
    //        3) Kayıtlı sayı = beyan edilen sayı olunca liste TAMAM olur.
    //  Liste her zaman BÜTÜN hâlinde yüklenir: yeniden başlatılırsa eski kayıtlar geçersiz olur.
    //  Bir seçimin TÜM bölgelerinin listesi tamamlanmadan o seçimde oy verilemez.
    // =====================================================================

    /// @notice Bir bölgenin seçmen listesini (baştan) yüklemeye başlar.
    /// @dev Yalnızca yönetici veya bölgenin görevlisi, yalnızca seçim BAŞLAMADAN önce.
    ///      Yeni sürüm açılır: önceki sürümün kayıtları artık geçerli değildir.
    /// @param bolgeId       Listenin ait olduğu bölge
    /// @param secmenSayisi  Listedeki seçmen sayısı
    function secmenListesiBaslat(uint256 bolgeId, uint256 secmenSayisi) external {
        Bolge storage bolge = _listesiDuzenlenebilirBolge(bolgeId);
        if (secmenSayisi == 0) revert SecmenSayisiSifirOlamaz();

        // Tamam olan liste yeniden başlatılıyorsa seçimin "tamam bölge" sayısı bir azalır
        if (listeTamamMi(bolgeId)) _tamamBolgeSayisi[bolge.secimId] -= 1;

        bolge.listeSurumu += 1;
        bolge.secmenSayisi = secmenSayisi;
        bolge.yayinlananSayisi = 0;

        emit SecmenListesiBaslatildi(bolgeId, bolge.secimId, bolge.listeSurumu, secmenSayisi);
    }

    /// @notice Seçmen adreslerini sözleşmeye KAYDEDER. Büyük listeler parça parça gönderilir.
    /// @dev Yalnızca yönetici veya bölgenin görevlisi, yalnızca seçim BAŞLAMADAN önce.
    ///      Her adres kaydedilir; oy hakkı YALNIZCA bu kayıttan okunur. Aynı adres aynı listeye
    ///      iki kez ya da aynı seçimin iki bölgesine yazılamaz. Kaydın kopyası not olarak da yayınlanır.
    function secmenleriYayinla(uint256 bolgeId, address[] calldata adresler) external {
        Bolge storage bolge = _listesiDuzenlenebilirBolge(bolgeId);
        uint256 surum = bolge.listeSurumu;
        if (surum == 0) revert ListeBaslatilmadi();
        if (bolge.yayinlananSayisi + adresler.length > bolge.secmenSayisi) revert FazlaSecmenYayinlandi();

        uint256 secimId = bolge.secimId;
        mapping(address => SecmenKaydi) storage kayitlar = _secmenKayitlari[secimId];
        for (uint256 i = 0; i < adresler.length; i++) {
            address adres = adresler[i];
            if (adres == address(0)) revert GecersizSecmenAdresi();
            uint256 mevcutBolge = _gecerliBolge(kayitlar[adres]);
            if (mevcutBolge == bolgeId) revert SecmenZatenKayitli();
            if (mevcutBolge != 0) revert SecmenBaskaBolgedeKayitli();
            kayitlar[adres] = SecmenKaydi({bolgeId: uint128(bolgeId), listeSurumu: uint128(surum)});
        }

        bool oncedenTamam = listeTamamMi(bolgeId);
        bolge.yayinlananSayisi += adresler.length;
        if (!oncedenTamam && listeTamamMi(bolgeId)) _tamamBolgeSayisi[secimId] += 1; // bu parçayla tamamlandı

        emit SecmenlerYayinlandi(bolgeId, surum, adresler);
    }

    // =====================================================================
    //  PUSULA İŞLEVLERİ
    // =====================================================================

    /// @notice Seçime yeni bir pusula ekler.
    /// @dev Yalnızca yönetici, yalnızca seçim BAŞLAMADAN önce.
    /// @param secimId          Pusulanın ekleneceği seçim
    /// @param baslik           Pusula başlığı
    /// @param tur              AdaySecimi (0) veya Referandum (1)
    /// @param secenekler       Adaylar veya Evet/Hayır seçenekleri (2 ile 50 arası)
    /// @param gecerliBolgeler  Pusulanın geçerli olduğu bölgeler. BOŞ liste = TÜM bölgeler.
    /// @return pusulaId        Oluşturulan pusulanın numarası
    function pusulaEkle(
        uint256 secimId,
        string calldata baslik,
        PusulaTuru tur,
        string[] calldata secenekler,
        uint256[] calldata gecerliBolgeler
    ) external returns (uint256 pusulaId) {
        _duzenlenebilirSecim(secimId);
        _pusulaBilgileriniKontrolEt(baslik, secenekler);
        if (_secimPusulalari[secimId].length >= EN_FAZLA_PUSULA) revert CokFazlaPusula();

        pusulaSayisi += 1;
        pusulaId = pusulaSayisi;

        Pusula storage pusula = pusulalar[pusulaId];
        pusula.secimId = secimId;
        _pusulaBilgileriniYaz(pusulaId, pusula, baslik, tur, secenekler, gecerliBolgeler);

        _secimPusulalari[secimId].push(pusulaId);

        emit PusulaEklendi(pusulaId, secimId, baslik, tur, secenekler, gecerliBolgeler);
    }

    /// @notice Bir pusulanın başlığını, türünü, seçeneklerini ve bölgelerini baştan yazar.
    /// @dev Yalnızca yönetici, yalnızca seçim BAŞLAMADAN önce.
    function pusulayiGuncelle(
        uint256 pusulaId,
        string calldata baslik,
        PusulaTuru tur,
        string[] calldata secenekler,
        uint256[] calldata gecerliBolgeler
    ) external {
        Pusula storage pusula = pusulalar[pusulaId];
        if (pusula.secimId == 0) revert PusulaBulunamadi();
        _duzenlenebilirSecim(pusula.secimId);
        _pusulaBilgileriniKontrolEt(baslik, secenekler);

        _pusulaBilgileriniYaz(pusulaId, pusula, baslik, tur, secenekler, gecerliBolgeler);

        emit PusulaGuncellendi(pusulaId, pusula.secimId, baslik, tur, secenekler, gecerliBolgeler);
    }

    // =====================================================================
    //  OY VERME
    // =====================================================================

    /// @notice Bir pusulada oy kullanır. Seçmenin bölgesi sözleşmedeki kaydından okunur.
    /// @param pusulaId   Oy verilecek pusula
    /// @param secenekNo  Seçilen seçeneğin sırası (0'dan başlar)
    function oyVer(uint256 pusulaId, uint256 secenekNo) external {
        (uint256 secimId, uint256 bolgeId) = _oyHakkiniKontrolEt(pusulaId);
        if (gizliOy[secimId]) revert GizliSecimdeZarfKullanin();
        if (secenekNo >= pusulalar[pusulaId].secenekler.length) revert GecersizSecenek();

        // --- Oyu kaydet: önce "kullandı" işareti, sonra sayım ---
        oyKullandi[pusulaId][msg.sender] = true;
        _toplamSecenekOyu[pusulaId][secenekNo] += 1;
        _bolgeSecenekOyu[pusulaId][bolgeId][secenekNo] += 1;
        toplamOy[pusulaId] += 1;
        bolgeToplamOy[pusulaId][bolgeId] += 1;

        emit OyVerildi(pusulaId, secimId, msg.sender, bolgeId, secenekNo);
    }

    // =====================================================================
    //  GİZLİ OY (KAPALI ZARF)
    // =====================================================================

    /// @notice Gizli seçimde, kayıtlı olduğu bölgeden kapalı zarf atar.
    /// @dev Zarf = zarfKodu(pusulaId, seçmen, seçenekNo, gizliŞifre). Seçim zincirde GÖRÜNMEZ.
    ///      Açık oydaki tüm kurallar (zaman, liste, bölge, TEK OY) aynen uygulanır.
    /// @param zarf  Seçmenin tarayıcısında hesaplanan parmak izi
    function zarfAt(uint256 pusulaId, bytes32 zarf) external {
        (uint256 secimId, uint256 bolgeId) = _oyHakkiniKontrolEt(pusulaId);
        if (!gizliOy[secimId]) revert AcikSecimdeZarfYok();
        if (zarf == bytes32(0)) revert ZarfBosOlamaz();

        oyKullandi[pusulaId][msg.sender] = true;
        zarflar[pusulaId][msg.sender] = zarf;
        _zarfBolgesi[pusulaId][msg.sender] = bolgeId;
        toplamZarf[pusulaId] += 1;
        bolgeToplamZarf[pusulaId][bolgeId] += 1;

        emit ZarfAtildi(pusulaId, secimId, msg.sender, bolgeId, zarf);
    }

    /// @notice Oylama bittikten sonra bir zarfı açar; oy ancak bu anda sayılır.
    /// @dev Seçenek ve gizli şifreyi bilen HERKES açabilir (seçmen makbuzunu başkasına
    ///      verip açtırabilir). Yanlış seçenek söylenirse parmak izi tutmaz ve işlem reddedilir.
    ///      Açılınca açık oydakiyle aynı OyVerildi notu düşülür.
    function zarfAc(
        uint256 pusulaId,
        address secmen,
        uint256 secenekNo,
        bytes32 gizliSifre
    ) external {
        Pusula storage pusula = pusulalar[pusulaId];
        if (pusula.secimId == 0) revert PusulaBulunamadi();
        uint256 secimId = pusula.secimId;
        if (!gizliOy[secimId]) revert AcikSecimdeZarfYok();

        Secim storage secim = secimler[secimId];
        if (block.timestamp < secim.bitis || block.timestamp >= secim.bitis + acmaSuresi[secimId]) {
            revert ZarfAcmaZamaniDegil();
        }

        bytes32 zarf = zarflar[pusulaId][secmen];
        if (zarf == bytes32(0)) revert ZarfYok();
        if (zarfAcildi[pusulaId][secmen]) revert ZarfZatenAcildi();
        if (secenekNo >= pusula.secenekler.length) revert GecersizSecenek();
        if (zarfKodu(pusulaId, secmen, secenekNo, gizliSifre) != zarf) revert ZarfUyusmuyor();

        uint256 bolgeId = _zarfBolgesi[pusulaId][secmen];
        zarfAcildi[pusulaId][secmen] = true;
        _toplamSecenekOyu[pusulaId][secenekNo] += 1;
        _bolgeSecenekOyu[pusulaId][bolgeId][secenekNo] += 1;
        toplamOy[pusulaId] += 1;
        bolgeToplamOy[pusulaId][bolgeId] += 1;

        emit OyVerildi(pusulaId, secimId, secmen, bolgeId, secenekNo);
    }

    /// @notice Zarfın (parmak izinin) nasıl hesaplandığı. Web sitesi aynısını tarayıcıda hesaplar.
    /// @dev Pusula ve seçmen de içine katılır: başkasının zarfını kopyalayıp kullanmak işe yaramaz.
    function zarfKodu(
        uint256 pusulaId,
        address secmen,
        uint256 secenekNo,
        bytes32 gizliSifre
    ) public pure returns (bytes32) {
        return keccak256(abi.encode(pusulaId, secmen, secenekNo, gizliSifre));
    }

    // =====================================================================
    //  OKUMA İŞLEVLERİ (ücretsiz, cüzdan gerekmez)
    //  Not: Blokzincirdeki veri herkese açık; web sitesi sonuçları
    //  yalnızca seçim bitince gösterecek.
    // =====================================================================

    /// @notice Bir seçimdeki tüm bölgelerin numaraları.
    function secimBolgeleri(uint256 secimId) external view returns (uint256[] memory) {
        return _secimBolgeleri[secimId];
    }

    /// @notice Bu adres bu bölgede yetkili mi? (seçimin yöneticisi VEYA bölgenin görevlisi)
    /// @dev Web sitesi "Görevli paneli"ni kime göstereceğine buna bakarak karar verir.
    function bolgeYetkilisiMi(uint256 bolgeId, address adres) public view returns (bool) {
        Bolge storage bolge = bolgeler[bolgeId];
        if (bolge.secimId == 0) return false;
        if (adres == secimler[bolge.secimId].yonetici) return true;
        return bolge.gorevli != address(0) && adres == bolge.gorevli;
    }

    /// @notice Bir adres bu seçimde hangi bölgenin seçmeni? 0 = kayıtlı değil (oy hakkı yok).
    /// @dev Oy hakkının tek kaynağı budur; web sitesi ve gözlemciler de buna bakar.
    function secmenBolgesi(uint256 secimId, address adres) external view returns (uint256) {
        return _gecerliBolge(_secmenKayitlari[secimId][adres]);
    }

    /// @notice Seçimin TÜM bölgelerinin listesi tamam mı? (Değilse o seçimde oy verilemez.)
    function secimListeleriTamamMi(uint256 secimId) public view returns (bool) {
        uint256 bolgeAdedi = _secimBolgeleri[secimId].length;
        return bolgeAdedi > 0 && _tamamBolgeSayisi[secimId] == bolgeAdedi;
    }

    /// @notice Bölgenin seçmen listesi TAMAMEN yayınlandı mı?
    /// @dev Kural: Listesi tam yayınlanmamış bölgede oy kullanılamaz.
    function listeTamamMi(uint256 bolgeId) public view returns (bool) {
        Bolge storage bolge = bolgeler[bolgeId];
        return bolge.secmenSayisi > 0 && bolge.yayinlananSayisi == bolge.secmenSayisi;
    }

    /// @notice Bir seçimdeki tüm pusulaların numaraları.
    function secimPusulalari(uint256 secimId) external view returns (uint256[] memory) {
        return _secimPusulalari[secimId];
    }

    /// @notice Bir pusulanın seçenekleri.
    function pusulaSecenekleri(uint256 pusulaId) external view returns (string[] memory) {
        return pusulalar[pusulaId].secenekler;
    }

    /// @notice Bir pusulanın geçerli olduğu bölgeler. Boş liste = tüm bölgeler.
    function pusulaBolgeleri(uint256 pusulaId) external view returns (uint256[] memory) {
        return pusulalar[pusulaId].bolgeler;
    }

    /// @notice Bir pusulada her seçeneğin TOPLAM oyu (tüm bölgeler).
    function oySonuclari(uint256 pusulaId) external view returns (uint256[] memory sonuclar) {
        uint256 adet = pusulalar[pusulaId].secenekler.length;
        sonuclar = new uint256[](adet);
        for (uint256 i = 0; i < adet; i++) {
            sonuclar[i] = _toplamSecenekOyu[pusulaId][i];
        }
    }

    /// @notice Bir pusulada, TEK BİR BÖLGEDE her seçeneğin aldığı oy.
    function bolgeOySonuclari(
        uint256 pusulaId,
        uint256 bolgeId
    ) external view returns (uint256[] memory sonuclar) {
        uint256 adet = pusulalar[pusulaId].secenekler.length;
        sonuclar = new uint256[](adet);
        for (uint256 i = 0; i < adet; i++) {
            sonuclar[i] = _bolgeSecenekOyu[pusulaId][bolgeId][i];
        }
    }

    // =====================================================================
    //  İÇ YARDIMCILAR (yalnızca sözleşmenin kendisi kullanır)
    // =====================================================================

    /// Oy hakkını kontrol eder (açık oy ve zarf için ortak): pusula var, seçim iptal değil,
    /// oylama penceresi açık, seçimin tüm listeleri tam, seçmen SÖZLEŞMEDE KAYITLI, pusula
    /// seçmenin bölgesinde geçerli, daha önce oy/zarf kullanılmamış.
    /// Seçimin ve seçmenin (kayıttaki) bölgesinin numarasını döndürür.
    function _oyHakkiniKontrolEt(uint256 pusulaId) private view returns (uint256 secimId, uint256 bolgeId) {
        Pusula storage pusula = pusulalar[pusulaId];
        if (pusula.secimId == 0) revert PusulaBulunamadi();
        secimId = pusula.secimId;

        // --- Seçim ve zaman kontrolleri ---
        Secim storage secim = secimler[secimId];
        if (secim.iptal) revert SecimIptalEdilmis();
        // Oylama penceresi: başlangıç dahil, bitiş hariç → [başlangıç, bitiş)
        if (block.timestamp < secim.baslangic) revert OylamaHenuzBaslamadi();
        if (block.timestamp >= secim.bitis) revert OylamaBitti();

        // --- Seçmen listesi kontrolleri ---
        // Kural: Seçimin TÜM bölgelerinin listesi tamamlanmadan kimse oy kullanamaz.
        if (!secimListeleriTamamMi(secimId)) revert ListeTamamlanmamis();
        // Kural: Yalnızca sözleşmede kayıtlı seçmen oy verebilir; bölgesi kayıttan okunur.
        bolgeId = _gecerliBolge(_secmenKayitlari[secimId][msg.sender]);
        if (bolgeId == 0) revert ListedeYok();

        // --- Bölge kontrolü: pusula seçmenin bölgesinde geçerli mi? ---
        if (!_pusulaBolgedeGecerliMi(pusulaId, bolgeId)) revert PusulaBuBolgedeGecersiz();

        // --- Tek oy kontrolü (açık oy ya da zarf, fark etmez) ---
        if (oyKullandi[pusulaId][msg.sender]) revert ZatenOyKullanildi();
    }

    /// Saat kurallarını kontrol eder: başlangıç gelecekte, bitiş başlangıçtan sonra.
    function _saatleriKontrolEt(uint64 baslangic, uint64 bitis) private view {
        // block.timestamp = blokzincirin "şimdiki saati". Bilgisayarın saati değil!
        if (baslangic <= block.timestamp) revert BaslangicGelecekteOlmali();
        if (bitis <= baslangic) revert BitisBaslangictanSonraOlmali();
        // Gizli seçimde zarf açma süresi bitişe eklenir (bitis + acmaSuresi); toplam uint64'e sığmalı,
        // yoksa zarfAc'taki toplama taşar ve zarflar hiç açılamaz.
        if (bitis > type(uint64).max - EN_FAZLA_ACMA_SURESI) revert GecersizBitisZamani();
    }

    /// Bir seçimin şu an düzenlenebilir olduğunu doğrular ve seçimi döndürür.
    /// Düzenlenebilir = seçim var + işlemi yapan yönetici + iptal edilmemiş + henüz başlamamış.
    function _duzenlenebilirSecim(uint256 secimId) private view returns (Secim storage secim) {
        secim = secimler[secimId];
        if (secim.yonetici == address(0)) revert SecimBulunamadi();
        if (msg.sender != secim.yonetici) revert YalnizcaYonetici();
        if (secim.iptal) revert SecimIptalEdilmis();
        if (block.timestamp >= secim.baslangic) revert SecimBasladi();
    }

    /// Bölgenin seçmen listesinin şu an değiştirilebilir olduğunu doğrular ve bölgeyi döndürür.
    /// Değiştirilebilir = bölge var + işlemi yapan bölge yetkilisi + seçim iptal edilmemiş + henüz başlamamış.
    function _listesiDuzenlenebilirBolge(uint256 bolgeId) private view returns (Bolge storage bolge) {
        bolge = bolgeler[bolgeId];
        if (bolge.secimId == 0) revert BolgeBulunamadi();
        if (!bolgeYetkilisiMi(bolgeId, msg.sender)) revert YalnizcaBolgeYetkilisi();
        Secim storage secim = secimler[bolge.secimId];
        if (secim.iptal) revert SecimIptalEdilmis();
        if (block.timestamp >= secim.baslangic) revert SecimBasladi();
    }

    /// Bölgenin var olduğunu ve verilen seçime ait olduğunu doğrular.
    function _bolgeBuSecimdeMi(uint256 bolgeId, uint256 secimId) private view {
        uint256 bolgeninSecimi = bolgeler[bolgeId].secimId;
        if (bolgeninSecimi == 0) revert BolgeBulunamadi();
        if (bolgeninSecimi != secimId) revert BolgeBaskaSecimde();
    }

    /// Bir seçmen kaydı geçerli mi? Geçerliyse bölge numarasını, değilse 0 döndürür.
    /// Geçerli = kayıt var VE bölgenin güncel liste sürümüne ait (eski sürüm kayıtları sayılmaz).
    function _gecerliBolge(SecmenKaydi storage kayit) private view returns (uint256) {
        uint256 bolgeId = kayit.bolgeId;
        if (bolgeId == 0 || bolgeler[bolgeId].listeSurumu != kayit.listeSurumu) return 0;
        return bolgeId;
    }

    /// Pusula bu bölgede geçerli mi? Bölge listesi boşsa tüm bölgelerde geçerlidir.
    function _pusulaBolgedeGecerliMi(uint256 pusulaId, uint256 bolgeId) private view returns (bool) {
        return pusulalar[pusulaId].bolgeler.length == 0 || _pusulaBolgedeGecerli[pusulaId][bolgeId];
    }

    /// Pusula bilgilerinin kurallara uyduğunu kontrol eder:
    /// başlık dolu ve kısa, 2–50 seçenek, boş/uzun seçenek yok, aynı seçenek iki kez yok
    /// ("Evet" ile "evet" aynı sayılır; karşılaştırma İngilizce harflerde büyük/küçük harfe duyarsızdır).
    function _pusulaBilgileriniKontrolEt(
        string calldata baslik,
        string[] calldata secenekler
    ) private pure {
        if (bytes(baslik).length == 0) revert BaslikBosOlamaz();
        if (bytes(baslik).length > EN_FAZLA_METIN) revert MetinCokUzun();

        uint256 adet = secenekler.length;
        if (adet < EN_AZ_SECENEK || adet > EN_FAZLA_SECENEK) revert GecersizSecenekSayisi();

        bytes32[] memory ozetler = new bytes32[](adet);
        for (uint256 i = 0; i < adet; i++) {
            uint256 uzunluk = bytes(secenekler[i]).length;
            if (uzunluk == 0) revert SecenekBosOlamaz();
            if (uzunluk > EN_FAZLA_METIN) revert MetinCokUzun();
            // Bu seçeneği kendisinden önceki her seçenekle karşılaştır (harf büyüklüğü fark etmez).
            // (En fazla 50 seçenek olduğu için döngü kısa kalır.)
            bytes32 ozet = _kucukHarfOzeti(secenekler[i]);
            for (uint256 j = 0; j < i; j++) {
                if (ozetler[j] == ozet) revert AyniSecenekIkiKez();
            }
            ozetler[i] = ozet;
        }
    }

    /// Metnin İngilizce büyük harflerini (A–Z) küçültüp özetini alır. Türkçe İ/I/Ş… gibi çok baytlı
    /// harfler olduğu gibi kalır (onları site karşılaştırır); amaç "Evet"/"evet" gibi kopyaları yakalamaktır.
    function _kucukHarfOzeti(string calldata metin) private pure returns (bytes32) {
        bytes memory b = bytes(metin);
        for (uint256 i = 0; i < b.length; i++) {
            if (b[i] >= 0x41 && b[i] <= 0x5A) b[i] = bytes1(uint8(b[i]) + 32);
        }
        return keccak256(b);
    }

    /// Pusulanın başlığını, türünü, seçeneklerini ve bölgelerini depoya yazar (eskileri silerek).
    /// Bölgelerin bu seçime ait olduğu da burada kontrol edilir.
    function _pusulaBilgileriniYaz(
        uint256 pusulaId,
        Pusula storage pusula,
        string calldata baslik,
        PusulaTuru tur,
        string[] calldata secenekler,
        uint256[] calldata gecerliBolgeler
    ) private {
        pusula.baslik = baslik;
        pusula.tur = tur;

        // Seçenekleri baştan yaz
        delete pusula.secenekler;
        for (uint256 i = 0; i < secenekler.length; i++) {
            pusula.secenekler.push(secenekler[i]);
        }

        // Eski bölge işaretlerini temizle
        uint256[] storage eskiBolgeler = pusula.bolgeler;
        for (uint256 i = 0; i < eskiBolgeler.length; i++) {
            _pusulaBolgedeGecerli[pusulaId][eskiBolgeler[i]] = false;
        }
        delete pusula.bolgeler;

        // Yeni bölgeleri kontrol edip yaz (seçimin bölgesi olmalı, aynı bölge iki kez olmamalı).
        // Böylece liste, seçimin bölge sayısını (en fazla EN_FAZLA_BOLGE) aşamaz.
        for (uint256 i = 0; i < gecerliBolgeler.length; i++) {
            uint256 bolgeId = gecerliBolgeler[i];
            _bolgeBuSecimdeMi(bolgeId, pusula.secimId);
            if (_pusulaBolgedeGecerli[pusulaId][bolgeId]) revert AyniBolgeIkiKez();
            pusula.bolgeler.push(bolgeId);
            _pusulaBolgedeGecerli[pusulaId][bolgeId] = true;
        }
    }
}
