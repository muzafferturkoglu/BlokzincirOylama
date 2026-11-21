// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @title Oylama Platformu
/// @notice Blokzincir tabanlı, genel amaçlı, şeffaf ve denetlenebilir oylama platformu.
/// @dev Yapı: SEÇİM (çatı) → BÖLGELER + PUSULALAR.
///      Bu sürümde: seçim oluşturma, başlamadan önce saat güncelleme ve iptal.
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

    // =====================================================================
    //  DEPOLAMA (blokzincirde kalıcı olarak saklanan veriler)
    // =====================================================================

    /// Şimdiye kadar oluşturulan seçim sayısı.
    /// Seçim numaraları 1'den başlar: ilk seçim 1, ikincisi 2, ...
    uint256 public secimSayisi;

    /// Seçim numarası → seçim bilgileri.
    /// "public" olduğu için herkes okuyabilir (cüzdana gerek yok).
    mapping(uint256 => Secim) public secimler;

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
}
