// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @title Oylama Platformu
/// @notice Blokzincir tabanlı, genel amaçlı, şeffaf ve denetlenebilir oylama platformu.
/// @dev Yapı: SEÇİM (çatı) → BÖLGELER + PUSULALAR.
///      Bu sürümde: seçim oluşturma, başlamadan önce saat güncelleme ve iptal,
///      pusula ekleme ve güncelleme, oy verme ve sonuçlar.
///      Diğer parçalar sonraki adımlarda eklenecek.
contract OylamaPlatformu {
    // =====================================================================
    //  SÜRÜM
    // =====================================================================

    /// Sözleşmenin sürümü. Herkes okuyabilir, kimse değiştiremez.
    string public constant SURUM = "0.1.0";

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

    /// Pusulanın türü. İkisi de aynı şekilde çalışır; tür yalnızca
    /// web sitesinin pusulayı nasıl göstereceğini belirler.
    enum PusulaTuru {
        AdaySecimi,   // Örnek: Ali / Ayşe / Mehmet
        Referandum    // Örnek: Evet / Hayır (+ isteğe bağlı Çekimser)
    }

    /// Bir seçimin içindeki tek bir oylama (gerçek hayattaki oy pusulası).
    /// Örnek: "Cumhurbaşkanlığı", "Asansör yapılsın mı?"
    struct Pusula {
        uint256 secimId;        // Bu pusulanın ait olduğu seçim
        string baslik;          // Pusulanın başlığı
        PusulaTuru tur;         // Aday seçimi mi, referandum mu
        string[] secenekler;    // Adaylar veya Evet/Hayır seçenekleri
    }

    // =====================================================================
    //  DEPOLAMA (blokzincirde kalıcı olarak saklanan veriler)
    // =====================================================================

    /// Şimdiye kadar oluşturulan seçim sayısı.
    /// Seçim numaraları 1'den başlar: ilk seçim 1, ikincisi 2, ...
    uint256 public secimSayisi;

    /// Seçim numarası → seçim bilgileri.
    /// "public" olduğu için herkes okuyabilir (cüzdana gerek yok).
    mapping(uint256 => Secim) public secimler;

    /// Bir pusulada en az ve en fazla kaç seçenek olabileceği.
    /// Üst sınır, çok büyük pusulaların sistemi tıkamasını önler.
    uint256 public constant EN_AZ_SECENEK = 2;
    uint256 public constant EN_FAZLA_SECENEK = 50;

    /// Şimdiye kadar oluşturulan pusula sayısı (tüm seçimler genelinde).
    /// Pusula numaraları da 1'den başlar.
    uint256 public pusulaSayisi;

    /// Pusula numarası → pusula bilgileri.
    /// Seçenek listesini okumak için pusulaSecenekleri() işlevi kullanılır.
    mapping(uint256 => Pusula) public pusulalar;

    /// Seçim numarası → o seçimdeki pusulaların numaraları.
    mapping(uint256 => uint256[]) private _secimPusulalari;

    /// Pusula numarası → adres → bu adres bu pusulada oy kullandı mı?
    /// (TEK OY KURALI bu kayıtla uygulanır.)
    mapping(uint256 => mapping(address => bool)) public oyKullandi;

    /// Pusula numarası → seçenek sırası → aldığı oy sayısı.
    mapping(uint256 => mapping(uint256 => uint256)) private _oySayilari;

    /// Pusula numarası → toplam kullanılan oy (katılım).
    mapping(uint256 => uint256) public toplamOy;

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

    /// Bir seçime yeni pusula eklendiğinde yayınlanır.
    event PusulaEklendi(
        uint256 indexed pusulaId,
        uint256 indexed secimId,
        string baslik,
        PusulaTuru tur,
        string[] secenekler
    );

    /// Bir oy kullanıldığında yayınlanır.
    /// Seçmen bu notun bulunduğu işlemin kodunu (tx hash) "oy makbuzu" olarak saklar
    /// ve "Oyumu doğrula" sayfasında oyunun sayıldığını kontrol eder.
    event OyVerildi(
        uint256 indexed pusulaId,
        uint256 indexed secimId,
        address indexed secmen,
        uint256 secenekNo
    );

    /// Bir pusulanın başlığı/türü/seçenekleri (başlamadan önce) değiştirildiğinde yayınlanır.
    event PusulaGuncellendi(
        uint256 indexed pusulaId,
        uint256 indexed secimId,
        string baslik,
        PusulaTuru tur,
        string[] secenekler
    );

    // =====================================================================
    //  HATALAR — bir kural çiğnenince işlem bu hatalarla reddedilir
    // =====================================================================

    /// Seçim adı boş bırakılamaz.
    error AdBosOlamaz();

    /// Başlangıç zamanı gelecekte olmalı (geçmişte başlayan seçim kurulamaz).
    error BaslangicGelecekteOlmali();

    /// Bitiş zamanı başlangıçtan sonra olmalı.
    error BitisBaslangictanSonraOlmali();

    /// Bu numarada bir seçim yok.
    error SecimBulunamadi();

    /// Bu işlemi yalnızca seçimin yöneticisi yapabilir.
    error YalnizcaYonetici();

    /// Seçim başladı; artık değişiklik yapılamaz (KİLİT KURALI).
    error SecimBasladi();

    /// Seçim iptal edilmiş; üzerinde işlem yapılamaz.
    error SecimIptalEdilmis();

    /// Pusula başlığı boş bırakılamaz.
    error BaslikBosOlamaz();

    /// Seçenek sayısı 2 ile 50 arasında olmalı.
    error GecersizSecenekSayisi();

    /// Seçeneklerden biri boş bırakılmış.
    error SecenekBosOlamaz();

    /// Aynı pusulada aynı isimli iki seçenek olamaz.
    error AyniSecenekIkiKez();

    /// Bu numarada bir pusula yok.
    error PusulaBulunamadi();

    /// Oylama henüz başlamadı.
    error OylamaHenuzBaslamadi();

    /// Oylama süresi doldu.
    error OylamaBitti();

    /// Pusulada bu sırada bir seçenek yok.
    error GecersizSecenek();

    /// Bu adres bu pusulada zaten oy kullandı (TEK OY KURALI).
    error ZatenOyKullanildi();

    // =====================================================================
    //  İŞLEVLER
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
        if (bytes(ad).length == 0) revert AdBosOlamaz();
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
    /// @dev Yalnızca yönetici, yalnızca seçim BAŞLAMADAN önce yapabilir.
    ///      Seçim başladıktan sonra saatleri kimse değiştiremez.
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
    /// @dev Yalnızca yönetici, yalnızca seçim BAŞLAMADAN önce yapabilir.
    ///      Başlamış bir seçimi kimse durduramaz.
    function secimiIptalEt(uint256 secimId) external {
        Secim storage secim = _duzenlenebilirSecim(secimId);

        secim.iptal = true;

        emit SecimIptalEdildi(secimId);
    }

    /// @notice Seçime yeni bir pusula ekler.
    /// @dev Yalnızca yönetici, yalnızca seçim BAŞLAMADAN önce yapabilir.
    /// @param secimId     Pusulanın ekleneceği seçim
    /// @param baslik      Pusula başlığı (ör. "Cumhurbaşkanlığı", "Asansör yapılsın mı?")
    /// @param tur         AdaySecimi (0) veya Referandum (1)
    /// @param secenekler  Adaylar veya Evet/Hayır seçenekleri (2 ile 50 arası)
    /// @return pusulaId   Oluşturulan pusulanın numarası
    function pusulaEkle(
        uint256 secimId,
        string calldata baslik,
        PusulaTuru tur,
        string[] calldata secenekler
    ) external returns (uint256 pusulaId) {
        _duzenlenebilirSecim(secimId);
        _pusulaBilgileriniKontrolEt(baslik, secenekler);

        pusulaSayisi += 1;
        pusulaId = pusulaSayisi;

        Pusula storage pusula = pusulalar[pusulaId];
        pusula.secimId = secimId;
        _pusulaBilgileriniYaz(pusula, baslik, tur, secenekler);

        _secimPusulalari[secimId].push(pusulaId);

        emit PusulaEklendi(pusulaId, secimId, baslik, tur, secenekler);
    }

    /// @notice Bir pusulanın başlığını, türünü ve seçeneklerini baştan yazar.
    /// @dev Yalnızca yönetici, yalnızca seçim BAŞLAMADAN önce yapabilir.
    ///      Eski seçenekler tamamen silinir, yerine yenileri yazılır.
    function pusulayiGuncelle(
        uint256 pusulaId,
        string calldata baslik,
        PusulaTuru tur,
        string[] calldata secenekler
    ) external {
        Pusula storage pusula = pusulalar[pusulaId];
        if (pusula.secimId == 0) revert PusulaBulunamadi();
        _duzenlenebilirSecim(pusula.secimId);
        _pusulaBilgileriniKontrolEt(baslik, secenekler);

        _pusulaBilgileriniYaz(pusula, baslik, tur, secenekler);

        emit PusulaGuncellendi(pusulaId, pusula.secimId, baslik, tur, secenekler);
    }

    /// @notice Bir pusulada oy kullanır.
    /// @dev Kurallar: oylama saatleri içinde, seçim iptal edilmemiş, geçerli seçenek,
    ///      ve bu adres bu pusulada daha önce oy kullanmamış olmalı.
    ///      NOT: Seçmen listesi (Merkle) ve bölgeler Aşama 2'de eklenecek;
    ///      o zamana kadar her adres oy verebilir.
    /// @param pusulaId   Oy verilecek pusula
    /// @param secenekNo  Seçilen seçeneğin sırası (0'dan başlar: ilk seçenek 0)
    function oyVer(uint256 pusulaId, uint256 secenekNo) external {
        Pusula storage pusula = pusulalar[pusulaId];
        if (pusula.secimId == 0) revert PusulaBulunamadi();

        Secim storage secim = secimler[pusula.secimId];
        if (secim.iptal) revert SecimIptalEdilmis();
        // Oylama penceresi: başlangıç dahil, bitiş hariç → [başlangıç, bitiş)
        if (block.timestamp < secim.baslangic) revert OylamaHenuzBaslamadi();
        if (block.timestamp >= secim.bitis) revert OylamaBitti();

        if (secenekNo >= pusula.secenekler.length) revert GecersizSecenek();
        if (oyKullandi[pusulaId][msg.sender]) revert ZatenOyKullanildi();

        // Önce "oy kullandı" diye işaretle, sonra say.
        oyKullandi[pusulaId][msg.sender] = true;
        _oySayilari[pusulaId][secenekNo] += 1;
        toplamOy[pusulaId] += 1;

        emit OyVerildi(pusulaId, pusula.secimId, msg.sender, secenekNo);
    }

    // =====================================================================
    //  OKUMA İŞLEVLERİ (ücretsiz, cüzdan gerekmez)
    // =====================================================================

    /// @notice Bir pusuladaki her seçeneğin aldığı oy sayısını döndürür.
    /// @dev Sıra, pusulaSecenekleri() ile aynıdır.
    ///      Not: Blokzincirdeki veri herkese açık olduğu için bu işlev her an
    ///      çağrılabilir; web sitesi sonuçları yalnızca seçim bitince gösterecek.
    function oySonuclari(uint256 pusulaId) external view returns (uint256[] memory sonuclar) {
        uint256 adet = pusulalar[pusulaId].secenekler.length;
        sonuclar = new uint256[](adet);
        for (uint256 i = 0; i < adet; i++) {
            sonuclar[i] = _oySayilari[pusulaId][i];
        }
    }

    /// @notice Bir pusulanın seçeneklerini döndürür.
    function pusulaSecenekleri(uint256 pusulaId) external view returns (string[] memory) {
        return pusulalar[pusulaId].secenekler;
    }

    /// @notice Bir seçimdeki tüm pusulaların numaralarını döndürür.
    function secimPusulalari(uint256 secimId) external view returns (uint256[] memory) {
        return _secimPusulalari[secimId];
    }

    // =====================================================================
    //  İÇ YARDIMCILAR (yalnızca sözleşmenin kendisi kullanır)
    // =====================================================================

    /// Saat kurallarını kontrol eder: başlangıç gelecekte, bitiş başlangıçtan sonra.
    function _saatleriKontrolEt(uint64 baslangic, uint64 bitis) private view {
        // block.timestamp = blokzincirin "şimdiki saati". Bilgisayarın saati değil!
        if (baslangic <= block.timestamp) revert BaslangicGelecekteOlmali();
        if (bitis <= baslangic) revert BitisBaslangictanSonraOlmali();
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

    /// Pusula bilgilerinin kurallara uyduğunu kontrol eder:
    /// başlık dolu, 2–50 seçenek, boş seçenek yok, aynı seçenek iki kez yok.
    function _pusulaBilgileriniKontrolEt(
        string calldata baslik,
        string[] calldata secenekler
    ) private pure {
        if (bytes(baslik).length == 0) revert BaslikBosOlamaz();

        uint256 adet = secenekler.length;
        if (adet < EN_AZ_SECENEK || adet > EN_FAZLA_SECENEK) revert GecersizSecenekSayisi();

        for (uint256 i = 0; i < adet; i++) {
            if (bytes(secenekler[i]).length == 0) revert SecenekBosOlamaz();
            // Bu seçeneği kendisinden sonraki her seçenekle karşılaştır.
            // (En fazla 50 seçenek olduğu için döngü kısa kalır.)
            bytes32 ozet = keccak256(bytes(secenekler[i]));
            for (uint256 j = i + 1; j < adet; j++) {
                if (ozet == keccak256(bytes(secenekler[j]))) revert AyniSecenekIkiKez();
            }
        }
    }

    /// Pusulanın başlığını, türünü ve seçeneklerini depoya yazar (eskileri silerek).
    function _pusulaBilgileriniYaz(
        Pusula storage pusula,
        string calldata baslik,
        PusulaTuru tur,
        string[] calldata secenekler
    ) private {
        pusula.baslik = baslik;
        pusula.tur = tur;
        delete pusula.secenekler;
        for (uint256 i = 0; i < secenekler.length; i++) {
            pusula.secenekler.push(secenekler[i]);
        }
    }
}
