// Hardhat ayar dosyası
// Hardhat: bilgisayarımızda sahte bir blokzincir çalıştıran, sözleşmeyi derleyen
// ve testleri çalıştıran geliştirme aracı.

import hardhatEthers from "@nomicfoundation/hardhat-ethers";
import hardhatMocha from "@nomicfoundation/hardhat-mocha";
import hardhatEthersChaiMatchers from "@nomicfoundation/hardhat-ethers-chai-matchers";
import hardhatNetworkHelpers from "@nomicfoundation/hardhat-network-helpers";

export default {
  // Eklentiler:
  // - hardhat-ethers: testlerde sözleşmeyle konuşmak için (ethers.js)
  // - hardhat-mocha: testleri çalıştırmak için
  // - hardhat-ethers-chai-matchers: "bu işlem reddedilmeli" gibi kontroller için
  // - hardhat-network-helpers: testte saati ileri sarmak gibi yardımcılar için
  plugins: [
    hardhatEthers,
    hardhatMocha,
    hardhatEthersChaiMatchers,
    hardhatNetworkHelpers,
  ],

  solidity: {
    // Solidity derleyici sürümü (proje boyunca sabit kalacak)
    version: "0.8.28",
    settings: {
      // Optimizasyon: sözleşmeyi daha az işlem ücretiyle çalışacak şekilde derler
      optimizer: { enabled: true, runs: 200 },
    },
  },
};
