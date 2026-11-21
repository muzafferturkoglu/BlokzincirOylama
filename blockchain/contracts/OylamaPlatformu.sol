// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @title Oylama Platformu
/// @notice Blokzincir tabanlı, genel amaçlı, şeffaf ve denetlenebilir oylama platformu.
/// @dev Yapı: SEÇİM (çatı) → BÖLGELER + PUSULALAR.
///      Bu sürümde yalnızca "seçim oluşturma" var. Diğer parçalar sonraki adımlarda eklenecek.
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
    /// Web sitesi seçim listesini bu notlardan okuyacak.
    event SecimOlusturuldu(
        uint256 indexed secimId,
        address indexed yonetici,
        string ad,
        uint64 baslangic,
        uint64 bitis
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
        // --- Kural kontrolleri ---
        if (bytes(ad).length == 0) revert AdBosOlamaz();
        // block.timestamp = blokzincirin "şimdiki saati". Bilgisayarın saati değil!
        if (baslangic <= block.timestamp) revert BaslangicGelecekteOlmali();
        if (bitis <= baslangic) revert BitisBaslangictanSonraOlmali();

        // --- Yeni seçim numarasını belirle ---
        secimSayisi += 1;
        secimId = secimSayisi;

        // --- Seçimi kaydet ---
        // msg.sender = bu işlemi gönderen cüzdan. Seçimin yöneticisi o olur.
        secimler[secimId] = Secim({
            ad: ad,
            yonetici: msg.sender,
            baslangic: baslangic,
            bitis: bitis
        });

        // --- Herkesin görebileceği kayıt notunu düş ---
        emit SecimOlusturuldu(secimId, msg.sender, ad, baslangic, bitis);
    }
}
