// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @title Sandık Platformu (sandık tutanağı yöntemi)
/// @notice Seçmenler sandığa KÂĞITLA oy atar; oylama bitince her sandığın kurulu oyları sayar ve
///         sonucu (tutanağı) zincire yazar. Tutanak, kurulun en az "onay eşiği" kadar üyesi BİREBİR
///         AYNI sayıları girince kesinleşir ve sonuca eklenir. Kesinleşen tutanak bir daha değiştirilemez.
/// @dev OylamaPlatformu'ndan tamamen AYRI bir sözleşmedir; onunla hiçbir bağı yoktur.
///      Zincirde tek tek oy yoktur, yalnızca sandık toplamları vardır. Bu yüzden:
///        + seçmenin cüzdanı gerekmez, oy gizliliği kâğıt sandıktaki gibidir,
///        - seçmen kendi oyunu zincirde doğrulayamaz; güven, kurulun çoklu imzasına dayanır.
///      Yapı: SEÇİM (çatı) → SANDIKLAR (kayıtlı seçmen sayısı + kurul) + PUSULALAR → TUTANAKLAR.
contract SandikPlatformu {
    // =====================================================================
    //  SÜRÜM ve SABİTLER
    // =====================================================================

    string public constant SURUM = "0.1.0";

    uint256 public constant EN_AZ_SECENEK = 2;
    uint256 public constant EN_FAZLA_SECENEK = 50;
    uint256 public constant EN_FAZLA_SANDIK = 100;
    uint256 public constant EN_FAZLA_PUSULA = 100;
    uint256 public constant EN_FAZLA_METIN = 200;

    /// Bir sandık kurulunda en fazla kaç üye olabilir (tutanak kontrolleri üyeler üzerinde döner).
    uint256 public constant EN_FAZLA_KURUL = 5;

    /// Sayım süresi: oylama bittikten sonra tutanakların girilebileceği süre.
    uint64 public constant EN_AZ_SAYIM_SURESI = 1 hours;
    uint64 public constant EN_FAZLA_SAYIM_SURESI = 30 days;

    // =====================================================================
    //  VERİ YAPILARI
    // =====================================================================

    struct Secim {
        string ad;
        address yonetici;     // Seçimi kuran kişi
        uint64 baslangic;     // Kâğıtla oylamanın başladığı an
        uint64 bitis;         // Oylamanın bittiği an = sayımın başladığı an
        uint64 sayimSuresi;   // Bitişten sonra tutanak girme süresi (saniye)
        uint8 onayEsigi;      // Tutanağın kesinleşmesi için aynı sayıyı giren en az üye sayısı
        bool iptal;
    }

    struct Sandik {
        uint256 secimId;
        string ad;            // Örnek: "9-A sınıfı", "1042 numaralı sandık"
        uint256 kayitliSecmen; // Sandığa kayıtlı seçmen sayısı (kontrol sınırı)
        address[] kurul;      // Tutanağı girebilecek kurul üyeleri
    }

    enum PusulaTuru {
        AdaySecimi,
        Referandum
    }

    struct Pusula {
        uint256 secimId;
        string baslik;
        PusulaTuru tur;
        string[] secenekler;
        uint256[] sandiklar;  // Geçerli olduğu sandıklar. BOŞ = seçimin TÜM sandıkları
    }

    /// Bir üyenin girdiği (ya da kesinleşmiş) tutanağın içeriği.
    struct TutanakIcerik {
        uint256[] oylar;      // Her seçeneğin oyu (pusuladaki sırayla)
        uint256 gecersiz;     // Geçersiz oy sayısı
        bytes32 belgeOzeti;   // İsteğe bağlı: kâğıt tutanağın fotoğrafının parmak izi
    }

    // =====================================================================
    //  DEPOLAMA
    // =====================================================================

    uint256 public secimSayisi;
    mapping(uint256 => Secim) public secimler;

    uint256 public sandikSayisi;
    mapping(uint256 => Sandik) private _sandiklar;
    mapping(uint256 => uint256[]) private _secimSandiklari;
    /// Sandık → adres → kurul üyesi mi?
    mapping(uint256 => mapping(address => bool)) private _kurulUyesi;

    uint256 public pusulaSayisi;
    mapping(uint256 => Pusula) private _pusulalar;
    mapping(uint256 => uint256[]) private _secimPusulalari;
    /// Pusula → sandık → geçerli mi? (yalnızca sandık listesi BOŞ OLMAYAN pusulalar için)
    mapping(uint256 => mapping(uint256 => bool)) private _pusulaSandiktaGecerli;

    // ---- Tutanaklar ----

    /// Pusula → sandık → üye → üyenin girdiği tutanağın özeti (0 = girmedi)
    mapping(uint256 => mapping(uint256 => mapping(address => bytes32))) private _uyeOzeti;
    /// Pusula → sandık → özet → bu özeti giren üye sayısı
    mapping(uint256 => mapping(uint256 => mapping(bytes32 => uint256))) private _ozetOnaySayisi;
    /// Pusula → sandık → özet → o özetin içeriği (ilk giren üye kaydeder)
    mapping(uint256 => mapping(uint256 => mapping(bytes32 => TutanakIcerik))) private _taslaklar;

    /// Pusula → sandık → kesinleşti mi?
    mapping(uint256 => mapping(uint256 => bool)) public tutanakKesin;
    /// Pusula → sandık → kesinleşen tutanağın özeti
    mapping(uint256 => mapping(uint256 => bytes32)) public kesinOzet;
    /// Pusula → sandık → kesinleştiği an
    mapping(uint256 => mapping(uint256 => uint64)) public kesinlesmeZamani;

    // ---- Sonuçlar (yalnızca kesinleşen tutanaklardan) ----

    mapping(uint256 => mapping(uint256 => uint256)) private _toplamSecenekOyu;
    /// Pusula → geçerli oy toplamı
    mapping(uint256 => uint256) public toplamGecerliOy;
    /// Pusula → geçersiz oy toplamı
    mapping(uint256 => uint256) public toplamGecersizOy;
    /// Pusula → tutanağı kesinleşen sandık sayısı
    mapping(uint256 => uint256) public kesinSandikSayisi;

    // =====================================================================
    //  OLAYLAR
    // =====================================================================

    event SandikliSecimOlusturuldu(
        uint256 indexed secimId,
        address indexed yonetici,
        string ad,
        uint64 baslangic,
        uint64 bitis,
        uint64 sayimSuresi,
        uint8 onayEsigi
    );
    event SecimIptalEdildi(uint256 indexed secimId);
    event SandikEklendi(
        uint256 indexed sandikId,
        uint256 indexed secimId,
        string ad,
        uint256 kayitliSecmen,
        address[] kurul
    );
    event PusulaEklendi(
        uint256 indexed pusulaId,
        uint256 indexed secimId,
        string baslik,
        PusulaTuru tur,
        string[] secenekler,
        uint256[] sandiklar
    );
    /// Bir kurul üyesi tutanak girdi ya da girdiği tutanağı düzeltti.
    event TutanakGirildi(
        uint256 indexed pusulaId,
        uint256 indexed sandikId,
        address indexed uye,
        bytes32 ozet,
        uint256[] oylar,
        uint256 gecersiz,
        bytes32 belgeOzeti
    );
    /// Aynı sandıkta kurul üyeleri FARKLI sayılar girdi.
    event TutanakUyusmazligi(uint256 indexed pusulaId, uint256 indexed sandikId, address indexed uye);
    /// Onay eşiğine ulaşıldı: tutanak kesinleşti ve sonuca eklendi.
    event TutanakKesinlesti(
        uint256 indexed pusulaId,
        uint256 indexed sandikId,
        uint256 indexed secimId,
        bytes32 ozet,
        uint256[] oylar,
        uint256 gecersiz,
        bytes32 belgeOzeti
    );

    // =====================================================================
    //  HATALAR
    // =====================================================================

    error AdBosOlamaz();
    error MetinCokUzun();
    error BaslangicGelecekteOlmali();
    error BitisBaslangictanSonraOlmali();
    error GecersizSayimSuresi();
    error GecersizOnayEsigi();
    error SecimBulunamadi();
    error YalnizcaYonetici();
    error SecimIptalEdilmis();
    error SecimBasladi();
    error CokFazlaSandik();
    error CokFazlaPusula();
    error SecmenSayisiSifirOlamaz();
    error KurulEsiktenKucuk();
    error KurulCokBuyuk();
    error GecersizKurulUyesi();
    error KurulUyesiTekrarlandi();
    error GecersizSecenekSayisi();
    error SecenekBosOlamaz();
    error SandikBulunamadi();
    error SandikBaskaSecimde();
    error SandikTekrarlandi();
    error PusulaBulunamadi();
    error PusulaBuSandiktaGecersiz();
    error YalnizcaKurulUyesi();
    error SayimHenuzBaslamadi();
    error SayimSuresiDoldu();
    error OySayisiUyusmuyor();
    error KayitliSecmendenFazlaOy();
    error TutanakZatenKesin();
    error AyniTutanakZatenGirildi();

    // =====================================================================
    //  SEÇİM
    // =====================================================================

    /// @notice Sandık tutanağı yöntemiyle bir seçim oluşturur. İşlemi yapan kişi yönetici olur.
    /// @param sayimSuresi  Oylama bittikten sonra tutanakların girilebileceği süre (saniye)
    /// @param onayEsigi    Bir tutanağın kesinleşmesi için aynı sayıları girmesi gereken en az kurul üyesi
    function sandikliSecimOlustur(
        string calldata ad,
        uint64 baslangic,
        uint64 bitis,
        uint64 sayimSuresi,
        uint8 onayEsigi
    ) external returns (uint256 secimId) {
        _metinKontrolEt(ad);
        if (baslangic <= block.timestamp) revert BaslangicGelecekteOlmali();
        if (bitis <= baslangic) revert BitisBaslangictanSonraOlmali();
        if (sayimSuresi < EN_AZ_SAYIM_SURESI || sayimSuresi > EN_FAZLA_SAYIM_SURESI) revert GecersizSayimSuresi();
        if (onayEsigi == 0 || onayEsigi > EN_FAZLA_KURUL) revert GecersizOnayEsigi();

        secimSayisi += 1;
        secimId = secimSayisi;
        secimler[secimId] = Secim({
            ad: ad,
            yonetici: msg.sender,
            baslangic: baslangic,
            bitis: bitis,
            sayimSuresi: sayimSuresi,
            onayEsigi: onayEsigi,
            iptal: false
        });
        emit SandikliSecimOlusturuldu(secimId, msg.sender, ad, baslangic, bitis, sayimSuresi, onayEsigi);
    }

    /// @notice Seçimi iptal eder. Yalnızca yönetici, yalnızca oylama başlamadan önce. Geri alınamaz.
    function secimiIptalEt(uint256 secimId) external {
        Secim storage secim = _duzenlenebilirSecim(secimId);
        secim.iptal = true;
        emit SecimIptalEdildi(secimId);
    }

    // =====================================================================
    //  SANDIKLAR
    // =====================================================================

    /// @notice Seçime bir sandık ekler: kayıtlı seçmen sayısı ve tutanağı girecek kurul üyeleri.
    /// @dev Yalnızca yönetici, yalnızca oylama başlamadan önce. Kurul en az onay eşiği kadar üye içermeli.
    function sandikEkle(
        uint256 secimId,
        string calldata ad,
        uint256 kayitliSecmen,
        address[] calldata kurul
    ) external returns (uint256 sandikId) {
        Secim storage secim = _duzenlenebilirSecim(secimId);
        _metinKontrolEt(ad);
        if (_secimSandiklari[secimId].length >= EN_FAZLA_SANDIK) revert CokFazlaSandik();
        if (kayitliSecmen == 0) revert SecmenSayisiSifirOlamaz();
        if (kurul.length < secim.onayEsigi) revert KurulEsiktenKucuk();
        if (kurul.length > EN_FAZLA_KURUL) revert KurulCokBuyuk();

        sandikSayisi += 1;
        sandikId = sandikSayisi;
        for (uint256 i = 0; i < kurul.length; i++) {
            if (kurul[i] == address(0)) revert GecersizKurulUyesi();
            if (_kurulUyesi[sandikId][kurul[i]]) revert KurulUyesiTekrarlandi();
            _kurulUyesi[sandikId][kurul[i]] = true;
        }
        Sandik storage sandik = _sandiklar[sandikId];
        sandik.secimId = secimId;
        sandik.ad = ad;
        sandik.kayitliSecmen = kayitliSecmen;
        sandik.kurul = kurul;
        _secimSandiklari[secimId].push(sandikId);

        emit SandikEklendi(sandikId, secimId, ad, kayitliSecmen, kurul);
    }

    // =====================================================================
    //  PUSULALAR
    // =====================================================================

    /// @notice Seçime bir pusula ekler.
    /// @param sandiklar  Pusulanın geçerli olduğu sandıklar. BOŞ liste = seçimin TÜM sandıkları.
    function pusulaEkle(
        uint256 secimId,
        string calldata baslik,
        PusulaTuru tur,
        string[] calldata secenekler,
        uint256[] calldata sandiklar
    ) external returns (uint256 pusulaId) {
        _duzenlenebilirSecim(secimId);
        _metinKontrolEt(baslik);
        if (_secimPusulalari[secimId].length >= EN_FAZLA_PUSULA) revert CokFazlaPusula();
        if (secenekler.length < EN_AZ_SECENEK || secenekler.length > EN_FAZLA_SECENEK) revert GecersizSecenekSayisi();
        for (uint256 i = 0; i < secenekler.length; i++) {
            if (bytes(secenekler[i]).length == 0) revert SecenekBosOlamaz();
            if (bytes(secenekler[i]).length > EN_FAZLA_METIN) revert MetinCokUzun();
        }

        pusulaSayisi += 1;
        pusulaId = pusulaSayisi;
        for (uint256 i = 0; i < sandiklar.length; i++) {
            uint256 s = sandiklar[i];
            if (_sandiklar[s].secimId == 0) revert SandikBulunamadi();
            if (_sandiklar[s].secimId != secimId) revert SandikBaskaSecimde();
            if (_pusulaSandiktaGecerli[pusulaId][s]) revert SandikTekrarlandi();
            _pusulaSandiktaGecerli[pusulaId][s] = true;
        }
        Pusula storage pusula = _pusulalar[pusulaId];
        pusula.secimId = secimId;
        pusula.baslik = baslik;
        pusula.tur = tur;
        for (uint256 i = 0; i < secenekler.length; i++) pusula.secenekler.push(secenekler[i]);
        pusula.sandiklar = sandiklar;
        _secimPusulalari[secimId].push(pusulaId);

        emit PusulaEklendi(pusulaId, secimId, baslik, tur, secenekler, sandiklar);
    }

    // =====================================================================
    //  TUTANAK
    // =====================================================================

    /// @notice Kurul üyesi, bir pusulanın bu sandıktaki sayım sonucunu (tutanağı) girer.
    /// @dev Yalnızca sayım döneminde: [bitiş, bitiş + sayım süresi). Üye, tutanak kesinleşmeden
    ///      girdiğini düzeltebilir. Onay eşiği kadar üye AYNI sayıları girince tutanak kesinleşir.
    /// @param oylar       Her seçeneğin oyu (pusuladaki sırayla)
    /// @param gecersiz    Geçersiz oy sayısı
    /// @param belgeOzeti  İsteğe bağlı: kâğıt tutanağın fotoğrafının parmak izi (yoksa 0)
    function tutanakGir(
        uint256 pusulaId,
        uint256 sandikId,
        uint256[] calldata oylar,
        uint256 gecersiz,
        bytes32 belgeOzeti
    ) external {
        uint256 secimId = _tutanakGirilebilirMi(pusulaId, sandikId, oylar, gecersiz);
        bytes32 ozet = tutanakOzeti(oylar, gecersiz, belgeOzeti);
        uint256 onay = _uyeTutanaginiKaydet(pusulaId, sandikId, ozet, oylar, gecersiz, belgeOzeti);
        emit TutanakGirildi(pusulaId, sandikId, msg.sender, ozet, oylar, gecersiz, belgeOzeti);
        _uyusmazligiBildir(pusulaId, sandikId, ozet);
        if (onay >= secimler[secimId].onayEsigi) _kesinlestir(pusulaId, sandikId, secimId, ozet);
    }

    /// Tutanak girilebilir mi: pusula ve sandık aynı seçimde, pusula bu sandıkta geçerli, işlemi yapan
    /// kurul üyesi, sayım dönemi, tutanak kesinleşmemiş, oy sayıları kayıtlı seçmeni aşmıyor. Seçimi döndürür.
    function _tutanakGirilebilirMi(
        uint256 pusulaId,
        uint256 sandikId,
        uint256[] calldata oylar,
        uint256 gecersiz
    ) private view returns (uint256 secimId) {
        Pusula storage p = _pusulalar[pusulaId];
        if (p.secimId == 0) revert PusulaBulunamadi();
        Sandik storage s = _sandiklar[sandikId];
        if (s.secimId == 0) revert SandikBulunamadi();
        if (s.secimId != p.secimId) revert SandikBaskaSecimde();
        if (!pusulaSandiktaGecerliMi(pusulaId, sandikId)) revert PusulaBuSandiktaGecersiz();
        if (!_kurulUyesi[sandikId][msg.sender]) revert YalnizcaKurulUyesi();

        secimId = p.secimId;
        Secim storage secim = secimler[secimId];
        if (secim.iptal) revert SecimIptalEdilmis();
        if (block.timestamp < secim.bitis) revert SayimHenuzBaslamadi();
        if (block.timestamp >= uint256(secim.bitis) + secim.sayimSuresi) revert SayimSuresiDoldu();
        if (tutanakKesin[pusulaId][sandikId]) revert TutanakZatenKesin();

        if (oylar.length != p.secenekler.length) revert OySayisiUyusmuyor();
        uint256 toplam = gecersiz;
        for (uint256 i = 0; i < oylar.length; i++) toplam += oylar[i];
        if (toplam > s.kayitliSecmen) revert KayitliSecmendenFazlaOy();
    }

    /// Üyenin tutanağını kaydeder (düzeltmeyse eski onayını geri alır). Bu özetin onay sayısını döndürür.
    function _uyeTutanaginiKaydet(
        uint256 pusulaId,
        uint256 sandikId,
        bytes32 ozet,
        uint256[] calldata oylar,
        uint256 gecersiz,
        bytes32 belgeOzeti
    ) private returns (uint256 onay) {
        bytes32 onceki = _uyeOzeti[pusulaId][sandikId][msg.sender];
        if (onceki == ozet) revert AyniTutanakZatenGirildi();
        if (onceki != bytes32(0)) _ozetOnaySayisi[pusulaId][sandikId][onceki] -= 1; // düzeltme

        _uyeOzeti[pusulaId][sandikId][msg.sender] = ozet;
        onay = ++_ozetOnaySayisi[pusulaId][sandikId][ozet];

        TutanakIcerik storage taslak = _taslaklar[pusulaId][sandikId][ozet];
        if (taslak.oylar.length == 0) {
            taslak.oylar = oylar;
            taslak.gecersiz = gecersiz;
            taslak.belgeOzeti = belgeOzeti;
        }
    }

    /// Kuruldan başka bir üye FARKLI sayılar girdiyse uyuşmazlık notu düşer.
    function _uyusmazligiBildir(uint256 pusulaId, uint256 sandikId, bytes32 ozet) private {
        address[] storage kurul = _sandiklar[sandikId].kurul;
        for (uint256 i = 0; i < kurul.length; i++) {
            if (kurul[i] == msg.sender) continue;
            bytes32 diger = _uyeOzeti[pusulaId][sandikId][kurul[i]];
            if (diger != bytes32(0) && diger != ozet) {
                emit TutanakUyusmazligi(pusulaId, sandikId, msg.sender);
                return;
            }
        }
    }

    /// Tutanağı kesinleştirir ve sayıları sonuca ekler.
    function _kesinlestir(uint256 pusulaId, uint256 sandikId, uint256 secimId, bytes32 ozet) private {
        TutanakIcerik storage t = _taslaklar[pusulaId][sandikId][ozet];
        tutanakKesin[pusulaId][sandikId] = true;
        kesinOzet[pusulaId][sandikId] = ozet;
        kesinlesmeZamani[pusulaId][sandikId] = uint64(block.timestamp);

        uint256 gecerli = 0;
        for (uint256 i = 0; i < t.oylar.length; i++) {
            _toplamSecenekOyu[pusulaId][i] += t.oylar[i];
            gecerli += t.oylar[i];
        }
        toplamGecerliOy[pusulaId] += gecerli;
        toplamGecersizOy[pusulaId] += t.gecersiz;
        kesinSandikSayisi[pusulaId] += 1;

        emit TutanakKesinlesti(pusulaId, sandikId, secimId, ozet, t.oylar, t.gecersiz, t.belgeOzeti);
    }

    /// @notice Tutanağın parmak izinin nasıl hesaplandığı (site de aynısını hesaplar).
    function tutanakOzeti(uint256[] calldata oylar, uint256 gecersiz, bytes32 belgeOzeti) public pure returns (bytes32) {
        return keccak256(abi.encode(oylar, gecersiz, belgeOzeti));
    }

    // =====================================================================
    //  OKUMA İŞLEVLERİ
    // =====================================================================

    function secimSandiklari(uint256 secimId) external view returns (uint256[] memory) {
        return _secimSandiklari[secimId];
    }

    function secimPusulalari(uint256 secimId) external view returns (uint256[] memory) {
        return _secimPusulalari[secimId];
    }

    function sandikBilgisi(uint256 sandikId)
        external
        view
        returns (uint256 secimId, string memory ad, uint256 kayitliSecmen, address[] memory kurul)
    {
        Sandik storage s = _sandiklar[sandikId];
        return (s.secimId, s.ad, s.kayitliSecmen, s.kurul);
    }

    function pusulaBilgisi(uint256 pusulaId)
        external
        view
        returns (uint256 secimId, string memory baslik, PusulaTuru tur, string[] memory secenekler, uint256[] memory sandiklar)
    {
        Pusula storage p = _pusulalar[pusulaId];
        return (p.secimId, p.baslik, p.tur, p.secenekler, p.sandiklar);
    }

    function kurulUyesiMi(uint256 sandikId, address adres) external view returns (bool) {
        return _kurulUyesi[sandikId][adres];
    }

    /// @notice Pusula bu sandıkta geçerli mi? (sandık listesi boşsa seçimin tüm sandıklarında geçerlidir)
    function pusulaSandiktaGecerliMi(uint256 pusulaId, uint256 sandikId) public view returns (bool) {
        Pusula storage p = _pusulalar[pusulaId];
        if (p.secimId == 0 || _sandiklar[sandikId].secimId != p.secimId) return false;
        return p.sandiklar.length == 0 || _pusulaSandiktaGecerli[pusulaId][sandikId];
    }

    /// @notice Pusulanın kesinleşen tutanaklardan toplanan sonucu (her seçeneğin oyu).
    function oySonuclari(uint256 pusulaId) external view returns (uint256[] memory sonuclar) {
        uint256 adet = _pusulalar[pusulaId].secenekler.length;
        sonuclar = new uint256[](adet);
        for (uint256 i = 0; i < adet; i++) sonuclar[i] = _toplamSecenekOyu[pusulaId][i];
    }

    /// @notice Bir sandığın kesinleşen tutanağı (kesinleşmediyse boş döner).
    function kesinTutanak(uint256 pusulaId, uint256 sandikId)
        external
        view
        returns (bool kesin, uint256[] memory oylar, uint256 gecersiz, bytes32 belgeOzeti, uint64 zaman)
    {
        kesin = tutanakKesin[pusulaId][sandikId];
        if (!kesin) return (false, new uint256[](0), 0, bytes32(0), 0);
        TutanakIcerik storage t = _taslaklar[pusulaId][sandikId][kesinOzet[pusulaId][sandikId]];
        return (true, t.oylar, t.gecersiz, t.belgeOzeti, kesinlesmeZamani[pusulaId][sandikId]);
    }

    /// @notice Bir kurul üyesinin bu pusula/sandık için girdiği tutanağın özeti (0 = girmedi).
    function uyeTutanakOzeti(uint256 pusulaId, uint256 sandikId, address uye) external view returns (bytes32) {
        return _uyeOzeti[pusulaId][sandikId][uye];
    }

    /// @notice Bir sandığın tutanak durumu: kaç üye girdi, en çok kaç üye aynı sayıda birleşti,
    ///         farklı sayılar var mı (uyuşmazlık), kesinleşti mi.
    function tutanakDurumu(uint256 pusulaId, uint256 sandikId)
        external
        view
        returns (uint256 girenUye, uint256 enCokOnay, bool uyusmazlik, bool kesin)
    {
        address[] storage kurul = _sandiklar[sandikId].kurul;
        bytes32 ilk;
        for (uint256 i = 0; i < kurul.length; i++) {
            bytes32 o = _uyeOzeti[pusulaId][sandikId][kurul[i]];
            if (o == bytes32(0)) continue;
            girenUye += 1;
            uint256 n = _ozetOnaySayisi[pusulaId][sandikId][o];
            if (n > enCokOnay) enCokOnay = n;
            if (ilk == bytes32(0)) ilk = o;
            else if (o != ilk) uyusmazlik = true;
        }
        kesin = tutanakKesin[pusulaId][sandikId];
    }

    // =====================================================================
    //  İÇ YARDIMCILAR
    // =====================================================================

    function _metinKontrolEt(string calldata metin) private pure {
        if (bytes(metin).length == 0) revert AdBosOlamaz();
        if (bytes(metin).length > EN_FAZLA_METIN) revert MetinCokUzun();
    }

    /// Seçim var + işlemi yapan yönetici + iptal değil + oylama henüz başlamadı.
    function _duzenlenebilirSecim(uint256 secimId) private view returns (Secim storage secim) {
        secim = secimler[secimId];
        if (secim.yonetici == address(0)) revert SecimBulunamadi();
        if (msg.sender != secim.yonetici) revert YalnizcaYonetici();
        if (secim.iptal) revert SecimIptalEdilmis();
        if (block.timestamp >= secim.baslangic) revert SecimBasladi();
    }
}
