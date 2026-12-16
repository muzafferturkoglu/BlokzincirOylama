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

  networks: {
    // DEMO AĞI: bilgisayarda sürekli çalışan deneme blokzinciri (npm run demo:dugum).
    // - auto: işlem gelince hemen blok üretir (oy verince beklemezsin)
    // - interval: işlem olmasa bile 3 saniyede bir boş blok üretir, böylece
    //   blokzincirin saati DONMAZ ve site doğru aşamayı (hazırlık/oylama/bitti) gösterir.
    demo: {
      type: "edr-simulated",
      chainType: "l1",
      chainId: 31337,
      mining: { auto: true, interval: 3000 },
    },
    // Çalışan demo ağına bağlanmak için (kurulum ve saat betikleri bunu kullanır)
    localhost: {
      type: "http",
      chainType: "l1",
      url: "http://127.0.0.1:8545",
    },
    // SANDIK DENEME AĞI: sandık yöntemi geliştirilirken kullanılan AYRI deneme zinciri.
    // Asıl demo ağına (8545) dokunmamak için 8546'da çalışır:  npm run sandik:dugum
    sandikDeneme: {
      type: "http",
      chainType: "l1",
      url: "http://127.0.0.1:8546",
    },
  },

  solidity: {
    // Solidity derleyici sürümü (proje boyunca sabit kalacak)
    version: "0.8.28",
    settings: {
      // Optimizasyon: sözleşmeyi daha az işlem ücretiyle çalışacak şekilde derler
      optimizer: { enabled: true, runs: 200 },
    },
  },
};
