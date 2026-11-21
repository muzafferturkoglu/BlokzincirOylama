// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

/// @title Klasik Seçmen Listesi (YALNIZCA ÖLÇÜM AMAÇLI)
/// @notice Bu sözleşme platformun parçası DEĞİLDİR. Ölçeklenebilirlik analizinde
///         "klasik yöntem" ile karşılaştırma yapmak için yazılmıştır.
/// @dev Klasik yöntem: Her seçmen adresi sözleşmenin kalıcı deposuna (kasaya) tek tek yazılır.
///      Benzer projelerin çoğu seçmen listesini bu şekilde tutar.
///      Bizim yöntemimiz ise adresleri yalnızca not (event) olarak yayınlar ve
///      depoya tek bir parmak izi (Merkle kökü) yazar.
contract KlasikListe {
    /// Bölge → adres → listede mi?
    mapping(uint256 => mapping(address => bool)) public kayitli;

    /// Adresleri depoya tek tek yazar.
    function secmenleriEkle(uint256 bolgeId, address[] calldata adresler) external {
        for (uint256 i = 0; i < adresler.length; i++) {
            kayitli[bolgeId][adresler[i]] = true;
        }
    }
}
