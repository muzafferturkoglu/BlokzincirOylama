# Bitirme Tezi – Aşama 2: Literatür Değerlendirmesi

> 21.12.2026 · Bu bir çalışma belgesidir, tezin Literatür Özeti metni değildir. Yapay zekâ desteğiyle (Claude Opus 5.5) hazırlandı; öğrenci denetimi ve danışman onayı bekliyor.
> Ayrıntılı matris: [02-literatur-matrisi.xlsx](02-literatur-matrisi.xlsx) · Test kanıtı: [kanit/README.md](kanit/README.md)

## 0. Öne çıkan sonuçlar

1. **Projenin bileşenleri tek tek yeni değil.** Blokzincirle oylama, taahhüt-açıklama (kapalı zarf) ve sandık tutanağını zincire yazma fikirlerinin üçünün de önceki örnekleri var.
2. **Merkle bulgusu da ilk değil.** Onur ve Yurdakul (2023) aynı güven sorununu daha önce yazmış ve farklı biçimde çözmüş. Bizim katkımız sorunun kendisi değil, seçilen başka çözüm ve bunun ölçülmüş bedelidir.
3. **Savunulabilir katkı iki yerde aranmalı:** sandık toplamının birden çok kurul üyesinin aynı sayıları girmesiyle kesinleşmesi ve üç oylama yönteminin aynı ölçüm düzeninde karşılaştırılması. İncelenen kaynaklarda ikisine de rastlanmadı. Bu, "literatürde yok" demek değildir (bkz. §4.3).
4. **Alanda güçlü bir karşı görüş var.** Güvenlik araştırmacıları blokzincirin seçimlerin temel sorunlarını çözmediğini savunuyor. Tez bu görüşü gizlemeden ele almalı.
5. **Projede düzeltilmesi ya da sınırlılık olarak yazılması gereken noktalar çıktı** (bkz. §6). En önemlisi: kanunda sandık kurulu 7 kişiyken sözleşme en fazla 5 üyeye izin veriyor.

## 1. Araştırma nasıl yapıldı?

- **Arama:** genel akademik web araması, Crossref, OpenAlex, arXiv, DergiPark, üniversite arşivleri; Türkçe ve İngilizce terimler.
- **Künye denetimi:** DOI'li 49 kayıtta başlık, yıl ve başlangıç sayfası Crossref kaydıyla otomatik karşılaştırıldı; DOI'lerin çözümlendiği doi.org üzerinden denetlendi. İki kayıtta çevrim içi yayın yılı ile basılı sayının yılı farklı; basılı sayı esas alındı.
- **İçerik denetimi:** indirilen her dosyanın başlığı kontrol edildi. "Tam metin" denilen kaynaklarda da yalnızca matriste yazan bölümler okundu.
- **Yakalanan hatalar:** hatırlanan bir DOI, tıbbi teknoloji üzerine ilgisiz bir makaleye gidiyordu, biri hiç yoktu, indirilen bir PDF başka bir makaleydi. Bir arama özeti de Gürfidan ve Akçay'ın (2020) modelini yanlışlıkla Ethereum tabanlı gösteriyordu; metin okununca düzeltildi.

**Sınır:** Bu, PRISMA gibi kurallı bir sistematik derleme değildir. IEEE Xplore, ACM, Scopus, Web of Science ve YÖK Ulusal Tez Merkezi'nde abonelikle ya da elle tarama yapılmadı. Bot denetimi isteyen siteler zorlanmadı.

## 2. Doğrulanmış kaynak havuzu

Toplam 63 kaynak: 43 tam metin (ilgili bölümler), 12 yalnızca özet, 8 resmî belge. Koyu yazılanlar öncelikli okuma.

**A. Elektronik oylama kuramı**

- K01 · Chaum, D. L. (1981). Untraceable electronic mail, return addresses, and digital pseudonyms. *Communications of the ACM, 24(2), 84–90*. [Bağlantı](https://doi.org/10.1145/358549.358563) · özet
- K02 · **Fujioka, A., Okamoto, T. ve Ohta, K. (1993)**. A practical secret voting scheme for large scale elections. *Advances in Cryptology – AUSCRYPT '92, LNCS 718, 244–251*. [Bağlantı](https://doi.org/10.1007/3-540-57220-1_66) · tam metin
- K03 · **Juels, A., Catalano, D. ve Jakobsson, M. (2005)**. Coercion-resistant electronic elections. *2005 ACM Workshop on Privacy in the Electronic Society (WPES), 61–70*. [Bağlantı](https://doi.org/10.1145/1102199.1102213) · tam metin
- K04 · **Adida, B. (2008)**. Helios: Web-based open-audit voting. *17th USENIX Security Symposium, 335–348*. [Bağlantı](https://www.usenix.org/legacy/event/sec08/tech/full_papers/adida/adida.pdf) · tam metin
- K05 · **Rivest, R. L. (2008)**. On the notion of 'software independence' in voting systems. *Philosophical Transactions of the Royal Society A, 366(1881), 3759–3767*. [Bağlantı](https://doi.org/10.1098/rsta.2008.0149) · tam metin
- K06 · Cortier, V., Galindo, D., Küsters, R., Müller, J. ve Truderung, T. (2016). SoK: Verifiability notions for e-voting protocols. *2016 IEEE Symposium on Security and Privacy, 779–798*. [Bağlantı](https://doi.org/10.1109/SP.2016.52) · özet
- K07 · **Bernhard, M., Benaloh, J., Halderman, J. A., Rivest, R. L., Ryan, P. Y. A., Stark, P. B., Teague, V., Vora, P. L. ve Wallach, D. S. (2017)**. Public evidence from secret ballots. *E-Vote-ID 2017, LNCS 10615, 84–109*. [Bağlantı](https://doi.org/10.1007/978-3-319-68687-5_6) · tam metin
- K08 · Lindeman, M. ve Stark, P. B. (2012). A gentle introduction to risk-limiting audits. *IEEE Security & Privacy, 10(5), 42–49*. [Bağlantı](https://doi.org/10.1109/MSP.2012.56) · tam metin

**B. İnternet üzerinden oylama**

- K09 · **Springall, D., Finkenauer, T., Durumeric, Z., Kitcat, J., Hursti, H., MacAlpine, M. ve Halderman, J. A. (2014)**. Security analysis of the Estonian Internet voting system. *ACM CCS 2014, 703–715*. [Bağlantı](https://doi.org/10.1145/2660267.2660315) · tam metin
- K10 · **Specter, M. A., Koppel, J. ve Weitzner, D. (2020)**. The ballot is busted before the blockchain: A security analysis of Voatz, the first Internet voting application used in U.S. federal elections. *29th USENIX Security Symposium*. [Bağlantı](https://www.usenix.org/system/files/sec20-specter.pdf) · tam metin
- K11 · Haines, T., Lewis, S. J., Pereira, O. ve Teague, V. (2020). How not to prove your election outcome. *2020 IEEE Symposium on Security and Privacy, 644–660*. [Bağlantı](https://doi.org/10.1109/SP40000.2020.00048) · özet
- K12 · **Gaudry, P. ve Golovnev, A. (2020)**. Breaking the encryption scheme of the Moscow Internet voting system. *Financial Cryptography and Data Security 2020, LNCS 12059, 32–49*. [Bağlantı](https://doi.org/10.1007/978-3-030-51280-4_3) · tam metin
- K13 · **Park, S., Specter, M., Narula, N. ve Rivest, R. L. (2021)**. Going from bad to worse: From Internet voting to blockchain voting. *Journal of Cybersecurity, 7(1), tyaa025*. [Bağlantı](https://doi.org/10.1093/cybsec/tyaa025) · tam metin

**C. Blokzincirle oylama**

- K14 · **McCorry, P., Shahandashti, S. F. ve Hao, F. (2017)**. A smart contract for boardroom voting with maximum voter privacy. *Financial Cryptography and Data Security 2017, LNCS 10322, 357–375*. [Bağlantı](https://doi.org/10.1007/978-3-319-70972-7_20) · tam metin
- K15 · **McCorry, P., Mehrnezhad, M., Toreini, E., Shahandashti, S. F. ve Hao, F. (2021)**. On secure e-voting over blockchain. *Digital Threats: Research and Practice, 2(4), 1–13*. [Bağlantı](https://doi.org/10.1145/3461461) · tam metin
- K16 · **Dagher, G. G., Marella, P. B., Milojkovic, M. ve Mohler, J. (2018)**. BroncoVote: Secure voting system using Ethereum's blockchain. *ICISSP 2018, 96–107*. [Bağlantı](https://doi.org/10.5220/0006609700960107) · tam metin
- K17 · Hjálmarsson, F. Þ., Hreiðarsson, G. K., Hamdaqa, M. ve Hjálmtýsson, G. (2018). Blockchain-based e-voting system. *2018 IEEE 11th International Conference on Cloud Computing, 983–986*. [Bağlantı](https://doi.org/10.1109/CLOUD.2018.00151) · özet
- K18 · Khan, K. M., Arshad, J. ve Khan, M. M. (2020). Investigating performance constraints for blockchain based secure e-voting system. *Future Generation Computer Systems, 105, 13–26*. [Bağlantı](https://doi.org/10.1016/j.future.2019.11.005) · tam metin
- K19 · **Damle, S., Gujar, S. ve Moti, M. H. (2021)**. FASTEN: Fair and secure distributed voting using smart contracts. *2021 IEEE International Conference on Blockchain and Cryptocurrency, 1–3*. [Bağlantı](https://doi.org/10.1109/ICBC51069.2021.9461060) · tam metin
- K20 · Homoliak, I., Li, Z. ve Szalachowski, P. (2023). BBB-Voting: Self-tallying end-to-end verifiable 1-out-of-k blockchain-based boardroom voting. *2023 IEEE International Conference on Blockchain, 297–306*. [Bağlantı](https://doi.org/10.1109/Blockchain60715.2023.00054) · tam metin
- K21 · **Onur, C. ve Yurdakul, A. (2023)**. ElectAnon: A blockchain-based, anonymous, robust, and scalable ranked-choice voting protocol. *Distributed Ledger Technologies: Research and Practice, 2(3), 1–25*. [Bağlantı](https://doi.org/10.1145/3598302) · tam metin
- K22 · **Li, Y., Susilo, W., Yang, G., Yu, Y., Liu, D., Du, X. ve Guizani, M. (2022)**. A blockchain-based self-tallying voting protocol in decentralized IoT. *IEEE Transactions on Dependable and Secure Computing, 19(1), 119–130*. [Bağlantı](https://doi.org/10.1109/TDSC.2020.2979856) · tam metin
- K23 · **Taş, R. ve Tanrıöver, Ö. Ö. (2021)**. A manipulation prevention model for blockchain-based e-voting systems. *Security and Communication Networks, 2021, 6673691*. [Bağlantı](https://doi.org/10.1155/2021/6673691) · özet
- K24 · S., A., Patturose, J. G. B. ve Kalyani, T. (2026). Election-grade decentralized voting on Ethereum: Vote concealment via commit-reveal and real-time audit dashboard. *2026 2nd International Conference on Information, Implementation… (I2ITCON), 1–6*. [Bağlantı](https://doi.org/10.1109/I2ITCON69735.2026.11747658) · özet

**D. Sandık sonuçlarının aktarımı**

- K25 · **Rodríguez-Pérez, A., Valletbó-Montfort, P. ve Cucurull, J. (2019)**. Bringing transparency and trust to elections: Using blockchains for the transmission and tabulation of results. *ICEGOV 2019, 46–55*. [Bağlantı](https://doi.org/10.1145/3326365.3326372) · özet
- K26 · **Lie, S., Wicaksana, A. ve Widjaja, M. (2024)**. A blockchain-based e-recapitulation system for Indonesia's presidential election. *Journal of Logistics, Informatics and Service Science, 11(4), 313–329*. [Bağlantı](https://doi.org/10.33168/JLISS.2024.0419) · tam metin
- K27 · Hanifatunnisa, R. ve Rahardjo, B. (2017). Blockchain based e-voting recording system design. *2017 11th International Conference on Telecommunication Systems Services and Applications (TSSA), 1–6*. [Bağlantı](https://doi.org/10.1109/TSSA.2017.8272896) · özet
- K28 · Tu, S.-F., Hsu, C.-S. ve You, B.-L. (2023). An on-site electronic voting system using blockchain and biometrics. *The International Arab Journal of Information Technology, 20(5), 808–818*. [Bağlantı](https://doi.org/10.34028/iajit/20/5/13) · tam metin
- K29 · **Callen, M. ve Long, J. D. (2015)**. Institutional corruption and election fraud: Evidence from a field experiment in Afghanistan. *American Economic Review, 105(1), 354–381*. [Bağlantı](https://doi.org/10.1257/aer.20120427) · tam metin
- K30 · Callen, M., Gibson, C. C., Jung, D. F. ve Long, J. D. (2016). Improving electoral integrity with information and communications technology. *Journal of Experimental Political Science, 3(1), 4–17*. [Bağlantı](https://doi.org/10.1017/XPS.2015.14) · tam metin
- K31 · **Challú, C., Seira, E. ve Simpser, A. (2020)**. The quality of vote tallies: Causes and consequences. *American Political Science Review, 114(4), 1071–1085*. [Bağlantı](https://doi.org/10.1017/S0003055420000398) · özet

**E. Derleme çalışmaları**

- K32 · **Taş, R. ve Tanrıöver, Ö. Ö. (2020)**. A systematic review of challenges and opportunities of blockchain for e-voting. *Symmetry, 12(8), 1328*. [Bağlantı](https://doi.org/10.3390/sym12081328) · tam metin
- K33 · Jafar, U., Ab Aziz, M. J. ve Shukur, Z. (2021). Blockchain for electronic voting system—Review and open research challenges. *Sensors, 21(17), 5874*. [Bağlantı](https://doi.org/10.3390/s21175874) · tam metin
- K34 · **Hajian Berenjestanaki, M., Barzegar, H. R., El Ioini, N. ve Pahl, C. (2024)**. Blockchain-based e-voting systems: A technology review. *Electronics, 13(1), 17*. [Bağlantı](https://doi.org/10.3390/electronics13010017) · tam metin
- K35 · Huang, J., He, D., Obaidat, M. S., Vijayakumar, P., Luo, M. ve Choo, K.-K. R. (2021). The application of the blockchain technology in voting systems: A review. *ACM Computing Surveys, 54(3), 1–28*. [Bağlantı](https://doi.org/10.1145/3439725) · özet
- K36 · Benabdallah, A., Audras, A., Coudert, L., El Madhoun, N. ve Badra, M. (2022). Analysis of blockchain solutions for e-voting: A systematic literature review. *IEEE Access, 10, 70746–70759*. [Bağlantı](https://doi.org/10.1109/ACCESS.2022.3187688) · özet
- K37 · Dricot, L. ve Pereira, O. (2018). SoK: Uncentralisable ledgers and their impact on voting systems. *arXiv ön baskısı (hakemli yayın değil)*. [Bağlantı](https://arxiv.org/abs/1801.08064) · tam metin

**F. Türkiye'deki çalışmalar**

- K38 · Çabuk, U. C., Adıgüzel, E. ve Karaarslan, E. (2018). A survey on feasibility and suitability of blockchain techniques for the e-voting systems. *International Journal of Advanced Research in Computer and Communication Engineering, 7(3), 124–134*. [Bağlantı](https://doi.org/10.17148/IJARCCE.2018.7324) · tam metin
- K39 · **Yavuz, E., Koç, A. K., Çabuk, U. C. ve Dalkılıç, G. (2018)**. Towards secure e-voting using Ethereum blockchain. *2018 6th International Symposium on Digital Forensic and Security (ISDFS), 1–7*. [Bağlantı](https://doi.org/10.1109/ISDFS.2018.8355340) · özet
- K40 · Gürfidan, R. ve Akçay, Z. (2020). Blok zincir temelli güvenli elektronik oylama modeli. *International Journal of Engineering and Innovative Research, 2(3), 148–155*. [Bağlantı](https://doi.org/10.47933/ijeir.746235) · tam metin
- K41 · Erol, V. (2021). Yönetim bilişim sisteminin bir örneği olarak Türkiye'de elektronik seçim sistemi. *BŞEÜ Sosyal Bilimler Dergisi, 6(2), 427–440*. [Bağlantı](https://doi.org/10.33905/bseusbed.1018151) · tam metin
- K42 · **Aydın, N. (2022)**. Klasik oylama yönteminin elektronik oylama yöntemlerine evrilmesi. *Akdeniz Üniversitesi Hukuk Fakültesi Dergisi, 12(2), 711–744*. [Bağlantı](https://doi.org/10.54704/akdhfd.1169372) · tam metin
- K43 · **Birol, E., İskender, K. T., Ozkul, T. ve Topallı, A. (2024)**. VOTEMAT: A blockchain based voting system. *Düzce Üniversitesi Bilim ve Teknoloji Dergisi, 12(4), 2016–2032*. [Bağlantı](https://doi.org/10.29130/dubited.1451841) · tam metin
- K44 · **Diri, N. ve Yalçınkaya, B. (2022)**. Blokzincir uygulamalarında kişisel veri problemi: Depolama riskleri ve öneriler. *Bilgi Yönetimi, 5(1), 47–67*. [Bağlantı](https://doi.org/10.33721/by.1000702) · tam metin

**G. Blokzincir ve sözleşme güvenliği**

- K45 · Nakamoto, S. (2008). Bitcoin: A peer-to-peer electronic cash system. *Teknik rapor*. [Bağlantı](https://bitcoin.org/bitcoin.pdf) · tam metin
- K46 · Buterin, V. (2014). Ethereum: A next-generation smart contract and decentralized application platform. *Tanıtım belgesi (white paper)*. [Bağlantı](https://ethereum.org/en/whitepaper/) · tam metin
- K47 · Wood, G. (2025). Ethereum: A secure decentralised generalised transaction ledger (Shanghai version efc5f9a). *Biçimsel belirtim (Yellow Paper), 4 Şubat 2025*. [Bağlantı](https://ethereum.github.io/yellowpaper/paper.pdf) · tam metin
- K48 · **Yaga, D., Mell, P., Roby, N. ve Scarfone, K. (2018)**. Blockchain technology overview (NISTIR 8202). *National Institute of Standards and Technology*. [Bağlantı](https://doi.org/10.6028/NIST.IR.8202) · tam metin
- K49 · Naor, M. (1991). Bit commitment using pseudorandomness. *Journal of Cryptology, 4(2), 151–158*. [Bağlantı](https://doi.org/10.1007/BF00196774) · tam metin
- K50 · **Luu, L., Chu, D.-H., Olickel, H., Saxena, P. ve Hobor, A. (2016)**. Making smart contracts smarter. *ACM CCS 2016, 254–269*. [Bağlantı](https://doi.org/10.1145/2976749.2978309) · tam metin
- K51 · **Chen, H., Pendleton, M., Njilla, L. ve Xu, S. (2020)**. A survey on Ethereum systems security: Vulnerabilities, attacks, and defenses. *ACM Computing Surveys, 53(3), 1–43*. [Bağlantı](https://doi.org/10.1145/3391195) · tam metin
- K52 · Feist, J., Grieco, G. ve Groce, A. (2019). Slither: A static analysis framework for smart contracts. *2019 IEEE/ACM 2nd WETSEB, 8–15*. [Bağlantı](https://doi.org/10.1109/WETSEB.2019.00008) · tam metin
- K53 · **Durieux, T., Ferreira, J. F., Abreu, R. ve Cruz, P. (2020)**. Empirical review of automated analysis tools on 47,587 Ethereum smart contracts. *ICSE 2020, 530–541*. [Bağlantı](https://doi.org/10.1145/3377811.3380364) · tam metin
- K54 · **Inozemtseva, L. ve Holmes, R. (2014)**. Coverage is not strongly correlated with test suite effectiveness. *ICSE 2014, 435–445*. [Bağlantı](https://doi.org/10.1145/2568225.2568271) · tam metin
- K55 · **Barboni, M., Morichetta, A. ve Polini, A. (2021)**. SuMo: A mutation testing strategy for Solidity smart contracts. *2021 IEEE/ACM AST, 50–59*. [Bağlantı](https://doi.org/10.1109/AST52587.2021.00014) · tam metin

**H. Resmî belge ve standartlar**

- K56 · **Türkiye Cumhuriyeti (1961)**. 298 sayılı Seçimlerin Temel Hükümleri ve Seçmen Kütükleri Hakkında Kanun. *Mevzuat Bilgi Sistemi*. [Bağlantı](https://www.mevzuat.gov.tr/mevzuatmetin/1.4.298.pdf) · resmî belge
- K57 · Rebuffo, G. ve Wahrstätter, T. (2024). EIP-7825: Transaction gas limit cap. *Ethereum Improvement Proposals (durum: Final)*. [Bağlantı](https://eips.ethereum.org/EIPS/eip-7825) · resmî belge
- K58 · Gold, S. vd. (2025). EIP-7935: Set default gas limit to 60M. *Ethereum Improvement Proposals (durum: Final)*. [Bağlantı](https://eips.ethereum.org/EIPS/eip-7935) · resmî belge
- K59 · Buterin, V. ve Swende, M. (2020). EIP-2929: Gas cost increases for state access opcodes. *Ethereum Improvement Proposals (durum: Final)*. [Bağlantı](https://eips.ethereum.org/EIPS/eip-2929) · resmî belge
- K60 · Ethereum Foundation (2026). Ethereum proof-of-stake consensus specifications (Bellatrix – beacon chain). *GitHub, ethereum/consensus-specs*. [Bağlantı](https://github.com/ethereum/consensus-specs/blob/master/specs/bellatrix/beacon-chain.md) · resmî belge
- K61 · Solidity Authors (2024). Security considerations (Solidity 0.8.28 documentation). *Solidity resmî belgeleri*. [Bağlantı](https://docs.soliditylang.org/en/v0.8.28/security-considerations.html) · resmî belge
- K62 · **Yükseköğretim Kurulu (2024)**. Yükseköğretim kurumları bilimsel araştırma ve yayın faaliyetlerinde üretken yapay zekâ kullanımına dair etik rehber. *Yükseköğretim Kurulu, Mayıs 2024*. [Bağlantı](https://iletisim.ege.edu.tr/files/iletisim/icerik/2026-04-03-Yuksekogretimde-Uretken-Yapay-Zeka-Kullanimi.pdf) · resmî belge
- K63 · United Nations (2026). Goal 16: Peace, justice and strong institutions – Targets and indicators. *UN Department of Economic and Social Affairs*. [Bağlantı](https://sdgs.un.org/goals/goal16) · resmî belge

Havuza alınmayanlar ve nedenleri matrisin "Elenen Kaynaklar" sayfasında.

## 3. Karşılaştırmalı değerlendirme

### 3.1 Merkezî ve merkeziyetsiz yaklaşım

| | Merkezî internet oylaması | Kriptografik, doğrulanabilir sistem | Akıllı sözleşme tabanlı sistem |
|---|---|---|---|
| Örnek | Estonya (Springall vd., 2014), Voatz (Specter vd., 2020) | Helios (Adida, 2008), DRE-ip (McCorry vd., 2021'de) | McCorry vd. (2017), ElectAnon, bu proje |
| Üstünlüğü | Kullanımı kolay, ücretsiz oy | Sunucu ele geçirilse bile sayım denetlenebilir | Kurallar herkesçe görülür; kayıt sonradan sessizce değiştirilemez |
| Zayıflığı | Sunucuya ve cihaza güven | Açık ilan panosu gerektirir; anlaşılması güç | İşlem ücreti, anahtar yönetimi, sınırlı kapasite; cihaz riski sürer |

- Specter vd. (2020) ve Gaudry ile Golovnev (2020) aynı noktada birleşiyor: **blokzincir kullanan gerçek sistemlerde de açık çıktı ve açıklar zincirin dışındaydı** (uygulama, şifreleme, süreç).
- McCorry vd. (2021), blokzincirin üstünlüğünü değişikliği *sonradan fark etmek* yerine *baştan önlemek* olarak tanımlıyor. Bernhard vd. (2017) ise aynı ilan panosunun daha basit yollarla kurulabileceğini savunuyor. Tezin 2.3 ve 2.4 bölümleri bu gerilim üzerine kurulmalı.
- **Proje için dürüst konum:** Demo tek düğümlü yerel ağda çalışıyor. Merkeziyetsizlik sözleşme tasarımının bir özelliği olarak anlatılabilir, *gösterilmiş bir sonuç olarak anlatılamaz*. Ayrıca seçmen listesini ve kurulu belirleyen yönetici merkezî bir güven noktasıdır.

### 3.2 Gizlilik: dört yol, dört bedel

| Yaklaşım | Örnek | Oylama sürerken gizli mi? | Sonunda gizli mi? | Bedeli |
|---|---|:---:|:---:|---|
| Açık oy | Bu projenin açık oy yöntemi | Hayır | Hayır | Ara sonuç etkisi, baskı riski |
| Taahhüt-açıklama | Fujioka vd. (1993, kör imzayla), ElectAnon (kimlik ispatıyla), bu projenin kapalı zarfı | Evet | Yalnızca ek kimlik gizleme varsa | Seçmen iki kez işlem yapar; açılmayan oy sorunu |
| Yetkililerin çözdüğü şifreli oy | BroncoVote, FASTEN | Evet, yetkili sızdırmazsa | Evet, yetkiliye güvenildikçe | Sunucuya ya da gözetmenlere güven |
| Kendi kendini sayan protokol | McCorry vd. (2017), BBB-Voting | Evet (ek evreyle) | Evet | Yüksek gas, az sayıda seçmen |

- **Kapalı zarfın yeri:** Fujioka vd. (1993) taahhüdü anonim kanal ve kör imzayla birlikte kullanıyor. ElectAnon sıfır bilgi ispatı ekliyor. Projede ikisi de yok; bu yüzden zarf açılınca oy adresle birlikte görünür. Tezde "gizli oy" ifadesi tek başına kullanılmamalı, **"oylama süresince gizli"** denmeli.
- **Açılmayan zarf:** Li vd. (2022), çekilen seçmenin sonucu beğenmediği için çekilmiş olabileceğini ve oyunu silmenin sonucu etkilediğini söylüyor. Damle vd. (2021) seçmenin ikinci kez gelmesini büyük seçimler için elverişsiz buluyor. BBB-Voting onarım turu, Li vd. kurtarma evresi öneriyor. Projede ikisi de yok; açılmayan zarf sayılmıyor.
- **Baskı:** Juels vd. (2005) ölçütüne göre proje baskıya dayanıklı değil. Adida'nın (2008) yaklaşımı izlenebilir: hedef, baskı riskinin düşük olduğu küçük topluluk seçimleridir.

### 3.3 Maliyet ve ölçek

| Çalışma | Raporlanan değer | Bu bedelle ne sağlanıyor? |
|---|---|---|
| McCorry vd. (2017) | Seçmen başına 3.323.642 gas; ≈ 50 seçmen | Otoritesiz, tam oy gizliliği |
| Homoliak vd. (2023) | 10 milyon gas blokta 135 katılımcı | Aynısı, çok seçenek ve onarım |
| Onur ve Yurdakul (2023) | Taahhüt ≈ 315.000 gas, seçmen sayısından bağımsız | Anonimlik ve ölçek |
| Bu proje, açık oy | 90.332 gas | Gizlilik **yok** |
| Bu proje, kapalı zarf | 122.404 + 84.743 = 207.147 gas | Yalnızca oylama süresince gizlilik |

- **"Bizimki daha ucuz" denemez.** Düşük maliyet, sağlanmayan gizliliğin karşılığıdır. Ölçümler farklı yıllarda ve farklı ağ kurallarıyla yapılmıştır.
- **FASTEN'in 1.432 gas/oy tahmini dikkatle ele alınmalı.** Ethereum'da her işlem en az 21.000 gas öder (Wood, 2025, Ek G); bu tahmin işlemin tamamının maliyeti olamaz.
- Khan vd. (2020) işlem hızını ve gecikmeyi de ölçüyor. Projede yalnızca gas ölçüldü; bu bir sınırlılıktır.

### 3.4 Doğrulanabilirlik ve denetlenebilirlik

- Rivest'in (2008) ölçütü iki yöntemi ayırıyor. **Açık oy ve kapalı zarf** seçmenin cihazındaki yazılıma bağlıdır: kötü niyetli bir site oyu değiştirebilir; seçmen bunu ancak başka bir araçla zincire bakarak fark edebilir. **Sandık yönteminde** kâğıt oylar bağımsız kanıt olarak kalır.
- Bu nedenle sandık yöntemi, literatürdeki kâğıt iz ve denetim önerilerine (Springall vd., 2014; Lindeman ve Stark, 2012) daha yakındır. Riski sınırlayan denetim projede uygulanmadı; gelecek çalışma olarak önerilebilir.
- Blokzincir, girilen sayının *doğru* olduğunu bilemez (Yaga vd., 2018). Tutanağı onaylayan üyeler anlaşırsa yanlış sayı kesinleşir.

### 3.5 Sandık sonuçlarının aktarımı

**Sorunun varlığı ölçülmüş:** Afganistan'da 2010 seçiminde gözlenen yerlerin %78'inde birleştirme öncesi ve sonrası sayılar farklıydı (Callen ve Long, 2015). Meksika'da tutanakların %40'tan fazlasında tutarsızlık vardı, fakat kanıt bunların taraflı olmadığını gösteriyor (Challú vd., 2020). Yani hem hileye hem insan hatasına karşı tasarım gerekir. Bu oranlar Türkiye'ye taşınamaz.

| | Rodríguez-Pérez vd. (2019) | Lie vd. (2024) | VOTEMAT (2024) | Bu proje |
|---|---|---|---|---|
| Zincire ne yazılır? | Sandık tutanağı | Sandık toplamı + form görüntüsü | Kâğıt oylar tek tek | Sandık toplamı |
| Kim girer? | Kayıtlı sandık adresi | Sandığın tek yetkili cüzdanı | Yetkili görevli | Kurulun her üyesi ayrı ayrı |
| Çoklu onay | Özetten anlaşılmıyor | Yok | Anlatılmıyor | Var (onay eşiği) |
| Düzeltme | Özetten anlaşılmıyor | Yok, tek giriş | Anlatılmıyor | Kesinleşene kadar var |
| Uyuşmazlık görünür mü? | Özetten anlaşılmıyor | Hayır | Anlatılmıyor | Evet |
| Belge görüntüsü | Özetten anlaşılmıyor | IPFS'te saklanır | Anlatılmıyor | Yok (siteden kaldırıldı) |

Belge görüntüsü konusunda **Lie vd. projeden ileride**. Bu da tabloda açıkça yazılmalı.

### 3.6 Akıllı sözleşme güvenliği ve testlerin anlamı

- Luu vd. (2016) ve Chen vd. (2020) açık türlerini sınıflıyor. Güvenlik bölümü bu listeye göre düzenlenebilir: yeniden giriş, erişim denetimi, sınırsız döngü, taşma, zaman bağımlılığı, işlem sırası.
- Durieux vd. (2020): dokuz araç birlikte bilinen açıkların yalnızca %42'sini buldu, gerçek sözleşmelerin %97'sini açıklı işaretledi. **Araç taraması da tek başına kanıt değildir.**
- Inozemtseva ve Holmes (2014) ile Barboni vd. (2021): yüksek kapsama, güçlü test anlamına gelmez. %100 kapsama tezde bu uyarıyla birlikte verilecek.

### 3.7 Literatürün kendi içinde ayrıştığı noktalar

| Soru | Bir görüş | Karşı görüş |
|---|---|---|
| Blokzincir oylamaya uygun mu? | Hjálmarsson vd. (2018), Birol vd. (2024): güvenliği ve saydamlığı artırır | Park vd. (2021), Bernhard vd. (2017): temel sorunları çözmez, yenilerini ekler |
| Zincir gerçekten değiştirilemez mi? | Uygulama makalelerinin çoğu "immutable" diyor | Yaga vd. (2018): kurcalamaya *dirençli*; Park vd. (2021): saldırıyla yeniden yazılan zincirler var |
| Açılmayan oy ne olmalı? | Yok sayılır (basit sözleşmeler, bu proje) | Kurtarılmalı (Li vd., 2022) ya da onarılmalı (Homoliak vd., 2023) |
| Kullanılabilirlik ve baskı | Az çalışılıyor: 252 makalenin %2,78'i ve %1,19'u (Hajian Berenjestanaki vd., 2024) | – |

## 4. Projenin literatürdeki yeri

### 4.1 Özgünlük iddialarının sınanması

| Olası iddia | Literatürdeki durum | Karar |
|---|---|---|
| Blokzincir tabanlı oylama sistemi geliştirildi | Çok sayıda örnek; derlemeler 63 ve 252 makale inceliyor | Yenilik olarak **yazılmaz** |
| Kapalı zarf ile ara sonuç gizlendi | Fujioka vd. (1993), ElectAnon (2023), S. vd. (2026); aynı hedefte Taş ve Tanrıöver (2021) | Yenilik olarak **yazılmaz**; bilinen yöntemin uygulaması |
| Merkle kökünün güven açığı bulundu | ElectAnon §5.2 bu güven varsayımını yazıyor ve ispatla azaltıyor | İlk olduğu **söylenemez** |
| Merkle kökü yerine sözleşmede kayıt seçildi ve bedeli ölçüldü | İki tasarımın seçmen kaydında yan yana ölçümüne incelenen kaynaklarda rastlanmadı | **Yazılabilir**, "bu projede ölçüldü" diye: 962 → 23.708 gas/adres |
| Tutanak zincire yazıldı | Rodríguez-Pérez vd. (2019), Lie vd. (2024) | Yenilik olarak **yazılmaz** |
| Tutanak çok üyeli eşikle kesinleşiyor, uyuşmazlık zincirde görünüyor | İncelenen tam metinlerde rastlanmadı; Rodríguez-Pérez vd.'nin tam metni okunmadı | **Koşullu** yazılabilir; önce o makale okunmalı |
| Açık oy, kapalı zarf ve sandık tutanağı tek platformda karşılaştırıldı | VOTEMAT elektronik ve kâğıdı birleştiriyor, ama bu üçünü ölçerek karşılaştırmıyor | **Koşullu** yazılabilir; sandık ölçümü henüz yok |

### 4.2 Hangi boşluğa karşılık geliyor?

Çalışmaların çoğu ya güçlü gizlilik sağlayan ama küçük gruplara sığan protokollere ya da uzaktan elektronik oylamaya odaklanıyor. Tu vd. (2023) sandık başı senaryosunun daha az incelendiğini belirtiyor. Kâğıt oyun korunup yalnızca sandık toplamının zincire yazıldığı çalışmalar azınlıkta; tam metni okunan örnekte de girişe tek bir görevli yetkili.

Proje bu alana **küçük ve uygulamalı** bir katkı sunabilir: kurulun birden çok üyesinin aynı sayıları girmesini şart koşan bir sözleşme ile bunun açık oy ve kapalı zarfa göre maliyet ve güven varsayımı bakımından karşılaştırılması. Kuramsal bir protokol katkısı yoktur.

**Önerilen cümle türü (taslak değil, ölçü):** "İncelenen çalışmalar arasında, sandık toplamını birden çok kurul üyesinin birebir aynı girişiyle kesinleştiren bir akıllı sözleşmeye rastlanmamıştır."
**Kaçınılacak:** "ilk", "literatürde bulunmayan", "tamamen güvenli", "değiştirilemez", "anonim", "KVKK'ya uygun".

### 4.3 Bu değerlendirmenin zayıf yanı

Bir şeye rastlamamak, onun olmadığını göstermez. Tarama sistematik değil; en yakın çalışmalardan biri yalnızca özetten biliniyor; patent ve ticari sistemler (örneğin Honduras'taki uygulama) hakemli kaynak bulunmadığı için dışarıda kaldı.

## 5. Literatür Özeti bölümünün ayrıntılı planı

Kılavuz (s. 4) tarih sırası istiyor. Her alt başlık kendi içinde eskiden yeniye ilerleyecek; ama paragraflar makaleye göre değil **soruya göre** kurulacak.

| Alt başlık | Yanıtladığı soru | Kaynaklar | Sayfa |
|---|---|---|---:|
| 2. giriş | Bölüm nasıl düzenlendi, tarama nasıl yapıldı? | – | 0,5 |
| 2.1 Elektronik Oylamadan Beklenen Güvenlik Özellikleri | Gizlilik, adillik, doğrulanabilirlik, yazılımdan bağımsızlık ve baskıya dayanıklılık ne demek? | Fujioka 1993, Juels 2005, Rivest 2008, Cortier 2016, Bernhard 2017 | 1,5 |
| 2.2 Kriptografik Oylama Protokolleri | Güven otoriteden matematiğe nasıl taşındı? | Chaum 1981, Fujioka 1993, Adida 2008 | 1–1,5 |
| 2.3 İnternet Üzerinden Oylama Deneyimleri | Gerçek uygulamalar nerede kırıldı? | Springall 2014, Specter 2020, Haines 2020, Gaudry 2020 | 1,5 |
| 2.4 Blokzincir Tabanlı Oylama | | | 3 |
| 2.4.1 Yaklaşımlar ve Gizlilik Çözümleri | Oy zincirde nasıl saklanıyor, kime güveniliyor? | McCorry 2017 ve 2021, Dagher 2018, Damle 2021, Li 2022, Homoliak 2023, Onur 2023 | |
| 2.4.2 Maliyet ve Ölçeklenebilirlik | Kaç seçmene, hangi bedelle? | McCorry 2017, Khan 2020, Homoliak 2023, Onur 2023 | |
| 2.4.3 Eleştiriler | Blokzincir gerçekten gerekli mi? | Bernhard 2017, Park 2021, Taş 2020, Jafar 2021, Hajian Berenjestanaki 2024 | |
| 2.5 Sandık Sonuçlarının Aktarımı ve Denetlenmesi | Oy kâğıtta kalırsa sorun nerede, blokzincir neyi değiştirir? | Lindeman 2012, Callen 2015 ve 2016, Hanifatunnisa 2017, Rodríguez-Pérez 2019, Challú 2020, Tu 2023, Lie 2024 | 1,5 |
| 2.6 Türkiye'deki Çalışmalar ve Hukuki Çerçeve | Türkiye'de ne yapıldı, kanun ne diyor? | 298 sayılı Kanun, Çabuk 2018, Yavuz 2018, Gürfidan 2020, Erol 2021, Taş 2021, Aydın 2022, Diri 2022, Birol 2024 | 1,5 |
| 2.7 Karşılaştırma ve Çalışmanın Yeri | Bu tez neye katkı veriyor, neye vermiyor? | Tablo 2.1 (sistem karşılaştırması), Tablo 2.2 (sandık yaklaşımları) | 1–1,5 |

**Plandaki değişiklik:** 2.4 üç alt başlığa ayrıldı. Akıllı sözleşme güvenliği ve test kaynakları (Luu, Chen, Durieux, Inozemtseva, Barboni) buraya değil 3.7, 3.8 ve 5.2'ye gidecek; Literatür Özeti oylama konusunda odaklı kalacak.

## 6. Araştırmanın projede ortaya çıkardığı noktalar

| # | Bulgu | Dayanak | Öneri |
|---|---|---|---|
| B-1 | Sandık kurulu kanunda bir başkan ve altı asıl üye, sözleşmede en fazla 5 | 298 s. Kanun m. 21; `EN_FAZLA_KURUL = 5` | Tezde sınırlılık olarak yazmak yeterli. Kodu değiştirmek sözleşme adresini değiştirir ve demo sandık seçimlerini sıfırlar |
| B-2 | Gerçek sonuç tutanağında 25 bent bilgi var, projede yalnızca seçenek oyları ve geçersiz oy | m. 105 | Sınırlılık olarak yazılacak |
| B-3 | Onay eşiği 1 seçilebiliyor; o durumda çoklu onayın yararı kalmıyor | `sandikliSecimOlustur` | Tehdit modelinde belirtilecek |
| B-4 | "Blok üreticisi saati birkaç saniye oynatabilir" ifadesi eskimiş | consensus-specs: blok zamanı dilim zamanına eşit olmak zorunda | Tezde düzeltilecek |
| B-5 | "Blok sınırı ≈ 45 milyon" eskimiş | EIP-7935: varsayılan 60 milyon | Tezde düzeltilecek |
| B-6 | Eski Merkle sürümünde saldırının **başarılı olduğunu** gösteren test yok | `kanit/README.md` | Eski sürüm ayrı bir kopyada açılıp test yazılmalı; o zamana dek "gösterildi" denmeyecek |
| B-7 | Eski sürüm OpenZeppelin'in `MerkleProof` kitaplığını kullanıyordu, güncel sürüm kullanmıyor | `f34eda8` öncesi kod | 4.6'da doğru anlatılacak |
| B-8 | Cüzdan adresi kişisel veri sayılabilir | Diri ve Yalçınkaya (2022) | "KVKK'ya uygundur" denmeyecek |

## 7. Eksikler ve sizin okumanız gerekenler

### 7.1 Önce bu on kaynak

Tezi savunurken en çok bunlar sorulur. Hepsinin tamamını değil, yazan yerleri okuyun.

| Sıra | Kaynak | Okunacak yer | Ne aramalısınız? |
|---:|---|---|---|
| 1 | Onur ve Yurdakul (2023), ElectAnon | §5.2 Merkle Forest, §7 | Merkle köküne neden güvenilmiyor, onlar nasıl çözmüş? |
| 2 | Lie vd. (2024) | §3.1–3.2, §5 | Sonucu kim, kaç kez giriyor? Bizden farkı ne? |
| 3 | Rodríguez-Pérez vd. (2019) | **Tamamı** | Tutanağı birden çok kişi onaylıyor mu? |
| 4 | Park vd. (2021) | §1.1 ve §3 | Blokzincire karşı itirazlar neler, hangileri bizde de geçerli? |
| 5 | McCorry vd. (2017) | §1, §6, §7 | Gizlilik nasıl sağlanıyor, neden 50 seçmenle sınırlı? |
| 6 | Birol vd. (2024), VOTEMAT | §4 ve §5 | Kâğıt oylar zincire nasıl giriyor? |
| 7 | Fujioka vd. (1993) | s. 244–248 | "Fairness" ne demek, taahhüt ne işe yarıyor? |
| 8 | Taş ve Tanrıöver (2021) | **Tamamı** | Sonucun önceden görülmesini nasıl engelliyorlar? |
| 9 | 298 sayılı Kanun | m. 21, 23, 105 | Kurul kimlerden oluşur, tutanağı kim imzalar? |
| 10 | Inozemtseva ve Holmes (2014) | Özet, §8 | %100 kapsama neden yeterli değil? |

### 7.2 Yalnızca özeti incelenenler ve nasıl ulaşılır?

| Kaynak | Yol |
|---|---|
| Rodríguez-Pérez vd. (2019) · Huang vd. (2021) | ACM Digital Library, üniversite kütüphanesi ağı ya da uzaktan erişim |
| Hjálmarsson vd. (2018) · Yavuz vd. (2018) · Hanifatunnisa ve Rahardjo (2017) · Haines vd. (2020) · S. vd. (2026) | IEEE Xplore, üniversite ağı |
| Taş ve Tanrıöver (2021) · Benabdallah vd. (2022) | Ücretsiz; DOI bağlantısı tarayıcıda açılınca indirilebilir |
| Cortier vd. (2016) | Ücretsiz; HAL arşivi (hal-01280445), tarayıcıdan |
| Challú vd. (2020) | Cambridge, üniversite ağı; ön baskısı SSRN'de |
| Chaum (1981) | ACM, üniversite ağı |

PDF'leri proje klasöründe `docs/tez/pdf/` altına koyarsanız okuyup matrisi tamamlayabilirim. Bu klasör GitHub'a gönderilmez.

### 7.3 Havuza girmesi istenen ama ulaşılamayanlar

- Avrupa Konseyi, elektronik oylama standartları tavsiyesi CM/Rec(2017)5: belge sayfası otomatik erişime metni vermedi. 2.1 için değerli.
- Atzei, Bartoletti ve Cimoli (2017), Ethereum saldırıları incelemesi: künyesi doğrulandı, metin okunmadı.
- Benaloh ve Tuinstra (1994), makbuzsuz seçimler: künyesi doğrulandı, metin okunmadı.
- National Academies (2018), *Securing the Vote*: künyesi doğrulandı, site erişimi engelledi.
- Ruhi Taş'ın Ankara Üniversitesi doktora tezi: varlığı arama sonucunda görüldü, YÖK kaydı açılmadı. Ulusal Tez Merkezi'nde "Ruhi Taş" ve "blokzincir oylama" diye aranmalı.

### 7.4 Teyit edilecek küçük noktalar

- Specter vd. (2020) bildirisinin sayfa aralığı
- Park vd. (2021): okunan taslak ile yayımlanan sürüm arasındaki farklar ve sayfa numaraları
- BBB-Voting: arXiv sürümünde dört, yayımda üç yazar var; atıf yayım sürümüne göre
- YÖK rehberinin YÖK sitesindeki asıl kopyası

## 8. Danışmana sorulacaklar

1. **Benzerlik sınırı:** Yazım kılavuzu alıntılar dahil en fazla **%30** (s. 38), BSM421 akış şeması **%40** diyor. Teyit edilene kadar %30 esas alınıyor.
2. **Yapay zekâ kullanımı:** Hangi düzeyde kabul ediliyor, beyan nerede ve nasıl isteniyor? YÖK rehberi yöntem kısmında açıklama ve araç, sürüm, zaman, aşama bilgisini istiyor (§2, §4 soru 9). Kılavuzda bu konuda hüküm bulunmadı.
3. **Kaynak türleri:** Ön baskı (arXiv) ve kanun/standart atıfları için bölümün bir beklentisi var mı?

**Beyan için tutulan kayıt (gizlenmeyecek):**

| Aşama | Kullanım | Araç |
|---|---|---|
| Yazılım | Kodun, testlerin ve belgelerin yazımında yapay zekâ desteği (`docs/PLAN.md` §2) | Claude; önceki oturumların sürümleri oturum kayıtlarından çıkarılacak |
| Tez, Aşama 1 (21.12.2026) | Kılavuz incelemesi ve plan | Claude Opus 5.5 |
| Tez, Aşama 2 (21.12.2026) | Kaynak arama, künye denetimi, ilgili bölümlerin okunması, karşılaştırma taslağı | Claude Opus 5.5 |

Beyanın son metni, danışmanın yanıtına göre Bölüm 3.10'da yazılacak.

## 9. Onayınıza sunulan kararlar

1. Kaynak havuzu bu hâliyle uygun mu, çıkarılacak ya da eklenecek konu var mı?
2. Özgünlük ifadesi §4.2'deki sınırlar içinde mi kalsın?
3. Literatür planındaki 2.4'ün üçe ayrılması uygun mu?

Onay verilmeden Literatür Özeti'nin metnine başlanmayacak.
