# Bitirme Tezi – Aşama 2: Literatür Değerlendirmesi

> İlk sürüm 21.12.2026 · **Denetim sürümü 22.12.2026** (yapılan kontroller: §10) · Bu bir çalışma belgesidir, tezin Literatür Özeti metni değildir. Yapay zekâ desteğiyle (Claude Opus 5.5) hazırlandı; öğrenci denetimi ve danışman onayı bekliyor.
> Kaynaklar K01–K63 numaralarıyla anılır. Metindeki her atıfın yanındaki numara, matristeki satırın numarasıdır; matrisin "Raporda geçtiği yer" sütunu ters yönden eşleştirmeyi gösterir.
> Ayrıntılı matris: [02-literatur-matrisi.xlsx](02-literatur-matrisi.xlsx) · Test kanıtı: [kanit/README.md](kanit/README.md)

> **Ek (Bölüm 1 denetimi, 22.12.2026):** K64 (Estonya resmî istatistiği) havuza eklendi; toplam 64 kaynak, 9 resmî belge, 14 DOI'siz kayıt. K10, K12, K13, K32, K44 kayıtları düzeltildi. Aşağıdaki sayımlar K01–K63 içindir.
>
> **Ek (Bölüm 3, 22.12.2026):** K65 ve K66 (Solidity 0.8.28 belgeleri: olay kayıtları; gas) havuza eklendi; toplam 66 kaynak, 11 resmî belge.

> **Ek (Bölüm 2 düzeltmesi, 22.12.2026):** K67 (Hanifatunnisa ve Ismail, 2020) ve K68 (Bulut vd., 2019) eklendi; toplam 68 kaynak. Tam metnine erişilemeyen K17, K25, K27, K31 ve K39 tezde kullanılmıyor. K67, sandık sonucunda tanık imzalarını anıyor; §3.5 ve §4.1'deki "çoklu onay" değerlendirmesi bununla birlikte okunmalı. Ayrıntı: [61-bolum2-dayanaklar.md](61-bolum2-dayanaklar.md) §3 ve §4.

## 0. Öne çıkan sonuçlar

1. **Projenin bileşenleri tek tek yeni değil.** Blokzincirle oylama, taahhüt-açıklama (kapalı zarf) ve sandık tutanağını zincire yazma fikirlerinin üçünün de önceki örnekleri var.
2. **Merkle bulgusu da ilk değil.** Onur ve Yurdakul (2023 [K21]) aynı güven sorununu daha önce yazmış ve farklı biçimde çözmüş. Bizim katkımız sorunun kendisi değil, seçilen başka çözüm ve bunun ölçülmüş bedelidir.
3. **Savunulabilir katkı iki yerde aranmalı:** sandık toplamının birden çok kurul üyesinin aynı sayıları girmesiyle kesinleşmesi ve üç oylama yönteminin aynı ölçüm düzeninde karşılaştırılması. İncelenen kaynaklarda ikisine de rastlanmadı. Bu, "literatürde yok" ya da "ilk" demek değildir (bkz. §4.3). Birinci nokta için en yakın kaynağın (Rodríguez-Pérez vd., 2019 [K25]) tam metni okunamadığından **karar ertelendi**.
4. **Alanda güçlü bir karşı görüş var.** Güvenlik araştırmacıları blokzincirin seçimlerin temel sorunlarını çözmediğini savunuyor. Tez bu görüşü gizlemeden ele almalı.
5. **Projede düzeltilmesi ya da sınırlılık olarak yazılması gereken noktalar çıktı** (bkz. §6). En önemlisi: 298 sayılı Kanun'a [K56] göre sandık kurulu bir başkan ile altı asıl ve altı yedek üyeden kurulur ve asıl üyeleriyle, yani 7 kişiyle toplanır; sözleşme ise başkanı da içine alan en fazla 5 adrese izin veriyor ve yedek üye kavramı içermiyor (ayrıntı: §6.1).

## 1. Araştırma nasıl yapıldı?

- **Arama:** genel akademik web araması, Crossref, OpenAlex, arXiv, DergiPark, üniversite arşivleri; Türkçe ve İngilizce terimler.
- **Künye denetimi (22.12.2026'da yinelendi):** DOI'li 49 kaydın tamamı Crossref'te bulundu ve doi.org üzerinden çözümlendi. Başlık, yıl, cilt ve sayı Crossref kaydıyla karşılaştırıldı. Çevrim içi yayın yılı ile basılı sayının yılı farklı olan kayıtlarda basılı sayı esas alındı; bu kurala uymayan iki kayıt düzeltildi: K35 (2021→2022) ve K51 (2020→2021). K37 bir arXiv ön baskısıdır; Crossref'te yoktur, ama DataCite'ta kayıtlı bir DOI'si vardır (10.48550/arXiv.1801.08064).
- **İçerik denetimi:** indirilen her dosyanın başlığı kontrol edildi. "Tam metin" denilen kaynaklarda da yalnızca matriste yazan bölümler okundu.
- **Yakalanan hatalar:** hatırlanan bir DOI, tıbbi teknoloji üzerine ilgisiz bir makaleye gidiyordu, biri hiç yoktu, indirilen bir PDF başka bir makaleydi. Bir arama özeti de Gürfidan ve Akçay'ın (2020 [K40]) modelini yanlışlıkla Ethereum tabanlı gösteriyordu; metin okununca düzeltildi.

**DOI sayımı (63 kaynak):**

| Durum | Kayıt | Kaynaklar |
|---|---:|---|
| Benzersiz kaynak | 63 | K01–K63. Aynı DOI, aynı başlık ya da aynı bağlantı iki kez geçmiyor; temizlenecek yinelenen kayıt çıkmadı |
| Geçerli DOI: Crossref'te kayıtlı, doi.org çözümlüyor | 49 | Kaynak kaynak sonuç: matris, "Doğrulama" sayfası |
| Geçerli DOI: DataCite (arXiv) | 1 | K37 |
| **Geçerli DOI toplamı** | **50** | |
| DOI'siz: USENIX bildirisi (bu konferans DOI vermiyor) | 2 | K04, K10 |
| DOI'siz: teknik belge | 3 | K45, K46, K47 |
| DOI'siz: resmî belge | 8 | K56–K63 |
| **DOI'siz toplam** | **13** | |

**49 ile 55 sayılarının ilişkisi:** Havuzdaki akademik kaynak sayısı 55'tir (önceki sürümde 43 tam metin + 12 özet; kalan 8 kaynak resmî belge). Bu 55 kaynağın önceki sürümde 49'unda DOI, 6'sında DOI yoktu. Bu sürümde K37'nin arXiv DOI'si eklendiği için akademik kaynakların 50'sinde DOI var, 5'inde yok. 55 sayısı DOI'li kayıt sayısı değildir.

**Sınır:** Bu, PRISMA gibi kurallı bir sistematik derleme değildir. IEEE Xplore, ACM, Scopus, Web of Science ve YÖK Ulusal Tez Merkezi'nde abonelikle ya da elle tarama yapılmadı. Bot denetimi isteyen siteler zorlanmadı.

## 2. Doğrulanmış kaynak havuzu

Toplam **63 benzersiz kaynak**. Koyu yazılanlar öncelikli okuma.

| İnceleme düzeyi | Kaynak | Kullanım durumu | Kaynak |
|---|---:|---|---:|
| Tam metin (ilgili bölümler) | 48 | Ana değerlendirme | 56 |
| Resmî belge (ilgili hüküm) | 8 | Sınırlı kullanım (yalnızca özet) | 5 |
| Yalnızca özet | 7 | Ana değerlendirmeden çıkarıldı | 2 |

Önceki sürümde 12 kaynak yalnızca özet düzeyindeydi. Bu denetimde 5'inin tam metnine ulaşıldı (K01, K06, K11, K23, K36). Ulaşılamayan 7 kaynağın 5'i **sınırlı kullanım**dadır (K17, K25, K27, K31, K39): yalnızca künye ve özetin açıkça söylediği bilgi için anılır; karşılaştırma tablolarında, özgünlük kararında ve eleştiride dayanak yapılmaz. 2'si ana değerlendirmeden çıkarıldı (K24, K35); konuları tam metni okunan kaynaklarla karşılanıyor. Numaralar kalıcıdır: çıkarılan kaynağın numarası başka bir kaynağa verilmez. Kaynak kaynak inceleme düzeyi, okunan sayfalar, ulaşılan sürüm ve erişim denemeleri matristedir.

**A. Elektronik oylama kuramı**

- K01 · Chaum, D. L. (1981). Untraceable electronic mail, return addresses, and digital pseudonyms. *Communications of the ACM, 24(2), 84–90*. [Bağlantı](https://doi.org/10.1145/358549.358563) · tam metin
- K02 · **Fujioka, A., Okamoto, T. ve Ohta, K. (1993)**. A practical secret voting scheme for large scale elections. *Advances in Cryptology – AUSCRYPT '92, LNCS 718, 244–251*. [Bağlantı](https://doi.org/10.1007/3-540-57220-1_66) · tam metin
- K03 · **Juels, A., Catalano, D. ve Jakobsson, M. (2005)**. Coercion-resistant electronic elections. *2005 ACM Workshop on Privacy in the Electronic Society (WPES), 61–70*. [Bağlantı](https://doi.org/10.1145/1102199.1102213) · tam metin
- K04 · **Adida, B. (2008)**. Helios: Web-based open-audit voting. *17th USENIX Security Symposium, 335–348*. [Bağlantı](https://www.usenix.org/legacy/event/sec08/tech/full_papers/adida/adida.pdf) · tam metin
- K05 · **Rivest, R. L. (2008)**. On the notion of 'software independence' in voting systems. *Philosophical Transactions of the Royal Society A, 366(1881), 3759–3767*. [Bağlantı](https://doi.org/10.1098/rsta.2008.0149) · tam metin
- K06 · Cortier, V., Galindo, D., Küsters, R., Müller, J. ve Truderung, T. (2016). SoK: Verifiability notions for e-voting protocols. *2016 IEEE Symposium on Security and Privacy, 779–798*. [Bağlantı](https://doi.org/10.1109/SP.2016.52) · tam metin
- K07 · **Bernhard, M., Benaloh, J., Halderman, J. A., Rivest, R. L., Ryan, P. Y. A., Stark, P. B., Teague, V., Vora, P. L. ve Wallach, D. S. (2017)**. Public evidence from secret ballots. *E-Vote-ID 2017, LNCS 10615, 84–109*. [Bağlantı](https://doi.org/10.1007/978-3-319-68687-5_6) · tam metin
- K08 · Lindeman, M. ve Stark, P. B. (2012). A gentle introduction to risk-limiting audits. *IEEE Security & Privacy, 10(5), 42–49*. [Bağlantı](https://doi.org/10.1109/MSP.2012.56) · tam metin

**B. İnternet üzerinden oylama**

- K09 · **Springall, D., Finkenauer, T., Durumeric, Z., Kitcat, J., Hursti, H., MacAlpine, M. ve Halderman, J. A. (2014)**. Security analysis of the Estonian Internet voting system. *ACM CCS 2014, 703–715*. [Bağlantı](https://doi.org/10.1145/2660267.2660315) · tam metin
- K10 · **Specter, M. A., Koppel, J. ve Weitzner, D. (2020)**. The ballot is busted before the blockchain: A security analysis of Voatz, the first Internet voting application used in U.S. federal elections. *29th USENIX Security Symposium*. [Bağlantı](https://www.usenix.org/system/files/sec20-specter.pdf) · tam metin
- K11 · Haines, T., Lewis, S. J., Pereira, O. ve Teague, V. (2020). How not to prove your election outcome. *2020 IEEE Symposium on Security and Privacy, 644–660*. [Bağlantı](https://doi.org/10.1109/SP40000.2020.00048) · tam metin
- K12 · **Gaudry, P. ve Golovnev, A. (2020)**. Breaking the encryption scheme of the Moscow Internet voting system. *Financial Cryptography and Data Security 2020, LNCS 12059, 32–49*. [Bağlantı](https://doi.org/10.1007/978-3-030-51280-4_3) · tam metin
- K13 · **Park, S., Specter, M., Narula, N. ve Rivest, R. L. (2021)**. Going from bad to worse: From Internet voting to blockchain voting. *Journal of Cybersecurity, 7(1), tyaa025*. [Bağlantı](https://doi.org/10.1093/cybsec/tyaa025) · tam metin

**C. Blokzincirle oylama**

- K14 · **McCorry, P., Shahandashti, S. F. ve Hao, F. (2017)**. A smart contract for boardroom voting with maximum voter privacy. *Financial Cryptography and Data Security 2017, LNCS 10322, 357–375*. [Bağlantı](https://doi.org/10.1007/978-3-319-70972-7_20) · tam metin
- K15 · **McCorry, P., Mehrnezhad, M., Toreini, E., Shahandashti, S. F. ve Hao, F. (2021)**. On secure e-voting over blockchain. *Digital Threats: Research and Practice, 2(4), 1–13*. [Bağlantı](https://doi.org/10.1145/3461461) · tam metin
- K16 · **Dagher, G. G., Marella, P. B., Milojkovic, M. ve Mohler, J. (2018)**. BroncoVote: Secure voting system using Ethereum's blockchain. *ICISSP 2018, 96–107*. [Bağlantı](https://doi.org/10.5220/0006609700960107) · tam metin
- K17 · Hjálmarsson, F. Þ., Hreiðarsson, G. K., Hamdaqa, M. ve Hjálmtýsson, G. (2018). Blockchain-based e-voting system. *2018 IEEE 11th International Conference on Cloud Computing, 983–986*. [Bağlantı](https://doi.org/10.1109/CLOUD.2018.00151) · yalnızca özet · **sınırlı kullanım**
- K18 · Khan, K. M., Arshad, J. ve Khan, M. M. (2020). Investigating performance constraints for blockchain based secure e-voting system. *Future Generation Computer Systems, 105, 13–26*. [Bağlantı](https://doi.org/10.1016/j.future.2019.11.005) · tam metin
- K19 · **Damle, S., Gujar, S. ve Moti, M. H. (2021)**. FASTEN: Fair and secure distributed voting using smart contracts. *2021 IEEE International Conference on Blockchain and Cryptocurrency, 1–3*. [Bağlantı](https://doi.org/10.1109/ICBC51069.2021.9461060) · tam metin
- K20 · Homoliak, I., Li, Z. ve Szalachowski, P. (2023). BBB-Voting: Self-tallying end-to-end verifiable 1-out-of-k blockchain-based boardroom voting. *2023 IEEE International Conference on Blockchain, 297–306*. [Bağlantı](https://doi.org/10.1109/Blockchain60715.2023.00054) · tam metin
- K21 · **Onur, C. ve Yurdakul, A. (2023)**. ElectAnon: A blockchain-based, anonymous, robust, and scalable ranked-choice voting protocol. *Distributed Ledger Technologies: Research and Practice, 2(3), 1–25*. [Bağlantı](https://doi.org/10.1145/3598302) · tam metin
- K22 · **Li, Y., Susilo, W., Yang, G., Yu, Y., Liu, D., Du, X. ve Guizani, M. (2022)**. A blockchain-based self-tallying voting protocol in decentralized IoT. *IEEE Transactions on Dependable and Secure Computing, 19(1), 119–130*. [Bağlantı](https://doi.org/10.1109/TDSC.2020.2979856) · tam metin
- K23 · **Taş, R. ve Tanrıöver, Ö. Ö. (2021)**. A manipulation prevention model for blockchain-based e-voting systems. *Security and Communication Networks, 2021, 6673691*. [Bağlantı](https://doi.org/10.1155/2021/6673691) · tam metin
- K24 · S., A., Patturose, J. G. B. ve Kalyani, T. (2026). Election-grade decentralized voting on Ethereum: Vote concealment via commit-reveal and real-time audit dashboard. *2026 2nd International Conference on Information, Implementation… (I2ITCON), 1–6*. [Bağlantı](https://doi.org/10.1109/I2ITCON69735.2026.11747658) · yalnızca özet · **ana değerlendirmeden çıkarıldı**

**D. Sandık sonuçlarının aktarımı**

- K25 · **Rodríguez-Pérez, A., Valletbó-Montfort, P. ve Cucurull, J. (2019)**. Bringing transparency and trust to elections: Using blockchains for the transmission and tabulation of results. *ICEGOV 2019, 46–55*. [Bağlantı](https://doi.org/10.1145/3326365.3326372) · yalnızca özet · **sınırlı kullanım**
- K26 · **Lie, S., Wicaksana, A. ve Widjaja, M. (2024)**. A blockchain-based e-recapitulation system for Indonesia's presidential election. *Journal of Logistics, Informatics and Service Science, 11(4), 313–329*. [Bağlantı](https://doi.org/10.33168/JLISS.2024.0419) · tam metin
- K27 · Hanifatunnisa, R. ve Rahardjo, B. (2017). Blockchain based e-voting recording system design. *2017 11th International Conference on Telecommunication Systems Services and Applications (TSSA), 1–6*. [Bağlantı](https://doi.org/10.1109/TSSA.2017.8272896) · yalnızca özet · **sınırlı kullanım**
- K28 · Tu, S.-F., Hsu, C.-S. ve You, B.-L. (2023). An on-site electronic voting system using blockchain and biometrics. *The International Arab Journal of Information Technology, 20(5), 808–818*. [Bağlantı](https://doi.org/10.34028/iajit/20/5/13) · tam metin
- K29 · **Callen, M. ve Long, J. D. (2015)**. Institutional corruption and election fraud: Evidence from a field experiment in Afghanistan. *American Economic Review, 105(1), 354–381*. [Bağlantı](https://doi.org/10.1257/aer.20120427) · tam metin
- K30 · Callen, M., Gibson, C. C., Jung, D. F. ve Long, J. D. (2016). Improving electoral integrity with information and communications technology. *Journal of Experimental Political Science, 3(1), 4–17*. [Bağlantı](https://doi.org/10.1017/XPS.2015.14) · tam metin
- K31 · **Challú, C., Seira, E. ve Simpser, A. (2020)**. The quality of vote tallies: Causes and consequences. *American Political Science Review, 114(4), 1071–1085*. [Bağlantı](https://doi.org/10.1017/S0003055420000398) · yalnızca özet · **sınırlı kullanım**

**E. Derleme çalışmaları**

- K32 · **Taş, R. ve Tanrıöver, Ö. Ö. (2020)**. A systematic review of challenges and opportunities of blockchain for e-voting. *Symmetry, 12(8), 1328*. [Bağlantı](https://doi.org/10.3390/sym12081328) · tam metin
- K33 · Jafar, U., Ab Aziz, M. J. ve Shukur, Z. (2021). Blockchain for electronic voting system—Review and open research challenges. *Sensors, 21(17), 5874*. [Bağlantı](https://doi.org/10.3390/s21175874) · tam metin
- K34 · **Hajian Berenjestanaki, M., Barzegar, H. R., El Ioini, N. ve Pahl, C. (2024)**. Blockchain-based e-voting systems: A technology review. *Electronics, 13(1), 17*. [Bağlantı](https://doi.org/10.3390/electronics13010017) · tam metin
- K35 · Huang, J., He, D., Obaidat, M. S., Vijayakumar, P., Luo, M. ve Choo, K.-K. R. (2022). The application of the blockchain technology in voting systems: A review. *ACM Computing Surveys, 54(3), 1–28*. [Bağlantı](https://doi.org/10.1145/3439725) · yalnızca özet · **ana değerlendirmeden çıkarıldı**
- K36 · Benabdallah, A., Audras, A., Coudert, L., El Madhoun, N. ve Badra, M. (2022). Analysis of blockchain solutions for e-voting: A systematic literature review. *IEEE Access, 10, 70746–70759*. [Bağlantı](https://doi.org/10.1109/ACCESS.2022.3187688) · tam metin
- K37 · Dricot, L. ve Pereira, O. (2018). SoK: Uncentralisable ledgers and their impact on voting systems. *arXiv ön baskısı (hakemli yayın değil)*. [Bağlantı](https://doi.org/10.48550/arXiv.1801.08064) · tam metin

**F. Türkiye'deki çalışmalar**

- K38 · Çabuk, U. C., Adıgüzel, E. ve Karaarslan, E. (2018). A survey on feasibility and suitability of blockchain techniques for the e-voting systems. *International Journal of Advanced Research in Computer and Communication Engineering, 7(3), 124–134*. [Bağlantı](https://doi.org/10.17148/IJARCCE.2018.7324) · tam metin
- K39 · **Yavuz, E., Koç, A. K., Çabuk, U. C. ve Dalkılıç, G. (2018)**. Towards secure e-voting using Ethereum blockchain. *2018 6th International Symposium on Digital Forensic and Security (ISDFS), 1–7*. [Bağlantı](https://doi.org/10.1109/ISDFS.2018.8355340) · yalnızca özet · **sınırlı kullanım**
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
- K51 · **Chen, H., Pendleton, M., Njilla, L. ve Xu, S. (2021)**. A survey on Ethereum systems security: Vulnerabilities, attacks, and defenses. *ACM Computing Surveys, 53(3), 1–43*. [Bağlantı](https://doi.org/10.1145/3391195) · tam metin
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
- K62 · Yükseköğretim Kurulu (2024). Yükseköğretim kurumları bilimsel araştırma ve yayın faaliyetlerinde üretken yapay zekâ kullanımına dair etik rehber. *Yükseköğretim Kurulu; Yükseköğretim Genel Kurulu'nun 18.04.2024 tarihli kararıyla uygun bulunmuş, 09.05.2024 tarihli ve E-34249659-929-26702 sayılı yazının eki (8 s.)*. [Rehber](https://cdn.comu.edu.tr/cms/ddok/files/36504_etik-rehber.pdf) · [Gönderim yazısı](https://files.mku.edu.tr/uploads/website/files/7fc48121-14dc-4967-bc1e-89c85697d95f.pdf) · resmî belge
- K63 · United Nations (2026). Goal 16: Peace, justice and strong institutions – Targets and indicators. *UN Department of Economic and Social Affairs*. [Bağlantı](https://sdgs.un.org/goals/goal16) · resmî belge

Havuza alınmayanlar ve nedenleri matrisin "Elenen Kaynaklar" sayfasında.

## 3. Karşılaştırmalı değerlendirme

### 3.1 Merkezî ve merkeziyetsiz yaklaşım

| | Merkezî internet oylaması | Kriptografik, doğrulanabilir sistem | Akıllı sözleşme tabanlı sistem |
|---|---|---|---|
| Örnek | Estonya (Springall vd., 2014 [K09]), Voatz (Specter vd., 2020 [K10]) | Helios (Adida, 2008 [K04]), DRE-ip (McCorry vd., 2021'de [K15]) | McCorry vd. (2017 [K14]), ElectAnon [K21], bu proje |
| Üstünlüğü | Kullanımı kolay, ücretsiz oy | Sunucu ele geçirilse bile sayım denetlenebilir | Kurallar herkesçe görülür; kayıt sonradan sessizce değiştirilemez |
| Zayıflığı | Sunucuya ve cihaza güven | Açık ilan panosu gerektirir; anlaşılması güç | İşlem ücreti, anahtar yönetimi, sınırlı kapasite; cihaz riski sürer |

- Specter vd. (2020 [K10]) ve Gaudry ile Golovnev (2020 [K12]) aynı noktada birleşiyor: **blokzincir kullanan gerçek sistemlerde de açık çıktı ve açıklar zincirin dışındaydı** (uygulama, şifreleme, süreç).
- McCorry vd. (2021 [K15]), blokzincirin üstünlüğünü değişikliği *sonradan fark etmek* yerine *baştan önlemek* olarak tanımlıyor. Bernhard vd. (2017 [K07]) ise aynı ilan panosunun daha basit yollarla kurulabileceğini savunuyor. Tezin 2.3 ve 2.4 bölümleri bu gerilim üzerine kurulmalı.
- **Proje için dürüst konum:** Demo tek düğümlü yerel ağda çalışıyor. Merkeziyetsizlik sözleşme tasarımının bir özelliği olarak anlatılabilir, *gösterilmiş bir sonuç olarak anlatılamaz*. Ayrıca seçmen listesini ve kurulu belirleyen yönetici merkezî bir güven noktasıdır.

### 3.2 Gizlilik: dört yol, dört bedel

| Yaklaşım | Örnek | Oylama sürerken gizli mi? | Sonunda gizli mi? | Bedeli |
|---|---|:---:|:---:|---|
| Açık oy | Bu projenin açık oy yöntemi | Hayır | Hayır | Ara sonuç etkisi, baskı riski |
| Taahhüt-açıklama | Fujioka vd. (1993 [K02], kör imzayla), ElectAnon [K21] (kimlik ispatıyla), bu projenin kapalı zarfı | Evet | Yalnızca ek kimlik gizleme varsa | Seçmen iki kez işlem yapar; açılmayan oy sorunu |
| Yetkililerin çözdüğü şifreli oy | BroncoVote [K16], FASTEN [K19], Taş ve Tanrıöver (2021 [K23]; homomorfik şifreleme ve eşikli gizli paylaşım, özel ağ) | Evet, yetkili sızdırmazsa | Evet, yetkiliye güvenildikçe | Sunucuya ya da gözetmenlere güven |
| Kendi kendini sayan protokol | McCorry vd. (2017 [K14]), BBB-Voting [K20] | Evet (ek evreyle) | Evet | Yüksek gas, az sayıda seçmen |

- **Kapalı zarfın yeri:** Fujioka vd. (1993 [K02]) taahhüdü anonim kanal ve kör imzayla birlikte kullanıyor. ElectAnon [K21] sıfır bilgi ispatı ekliyor. Projede ikisi de yok; bu yüzden zarf açılınca oy adresle birlikte görünür. Tezde "gizli oy" ifadesi tek başına kullanılmamalı, **"oylama süresince gizli"** denmeli.
- **Açılmayan zarf:** Li vd. (2022 [K22]), çekilen seçmenin sonucu beğenmediği için çekilmiş olabileceğini ve oyunu silmenin sonucu etkilediğini söylüyor. Damle vd. (2021 [K19]) seçmenin ikinci kez gelmesini büyük seçimler için elverişsiz buluyor. BBB-Voting [K20] onarım turu, Li vd. kurtarma evresi öneriyor. Projede ikisi de yok; açılmayan zarf sayılmıyor.
- **Baskı:** Juels vd. (2005 [K03]) ölçütüne göre proje baskıya dayanıklı değil. Adida'nın (2008 [K04]) yaklaşımı izlenebilir: hedef, baskı riskinin düşük olduğu küçük topluluk seçimleridir.

### 3.3 Maliyet ve ölçek

| Çalışma | Raporlanan değer | Bu bedelle ne sağlanıyor? |
|---|---|---|
| McCorry vd. (2017 [K14]) | Seçmen başına 3.323.642 gas; ≈ 50 seçmen | Otoritesiz, tam oy gizliliği |
| Homoliak vd. (2023 [K20]) | 10 milyon gas blokta 135 katılımcı | Aynısı, çok seçenek ve onarım |
| Onur ve Yurdakul (2023 [K21]) | Taahhüt ≈ 315.000 gas, seçmen sayısından bağımsız | Anonimlik ve ölçek |
| Bu proje, açık oy | 90.332 gas | Gizlilik **yok** |
| Bu proje, kapalı zarf | 122.404 + 84.743 = 207.147 gas | Yalnızca oylama süresince gizlilik |

- **"Bizimki daha ucuz" denemez.** Düşük maliyet, sağlanmayan gizliliğin karşılığıdır. Ölçümler farklı yıllarda ve farklı ağ kurallarıyla yapılmıştır.
- **FASTEN [K19]'in 1.432 gas/oy tahmini dikkatle ele alınmalı.** Ethereum'da her işlem en az 21.000 gas öder (Wood, 2025 [K47], Ek G); bu tahmin işlemin tamamının maliyeti olamaz.
- Khan vd. (2020 [K18]) işlem hızını ve gecikmeyi de ölçüyor. Projede yalnızca gas ölçüldü; bu bir sınırlılıktır.

### 3.4 Doğrulanabilirlik ve denetlenebilirlik

- Rivest'in (2008 [K05]) ölçütü iki yöntemi ayırıyor. **Açık oy ve kapalı zarf** seçmenin cihazındaki yazılıma bağlıdır: kötü niyetli bir site oyu değiştirebilir; seçmen bunu ancak başka bir araçla zincire bakarak fark edebilir. **Sandık yönteminde** kâğıt oylar bağımsız kanıt olarak kalır.
- Bu nedenle sandık yöntemi, literatürdeki kâğıt iz ve denetim önerilerine (Springall vd., 2014 [K09]; Lindeman ve Stark, 2012 [K08]) daha yakındır. Riski sınırlayan denetim projede uygulanmadı; gelecek çalışma olarak önerilebilir.
- Blokzincir, girilen sayının *doğru* olduğunu bilemez (Yaga vd., 2018 [K48]). Tutanağı onaylayan üyeler anlaşırsa yanlış sayı kesinleşir.

### 3.5 Sandık sonuçlarının aktarımı

**Sorunun varlığı ölçülmüş:** Afganistan'da 2010 seçiminde gözlenen yerlerin %78'inde birleştirme öncesi ve sonrası sayılar farklıydı (Callen ve Long, 2015 [K29]). Meksika'da tutanakların %40'tan fazlasında tutarsızlık vardı, fakat kanıt bunların taraflı olmadığını gösteriyor (Challú vd., 2020 [K31]; yalnızca özet, sınırlı kullanım: bu iki bilgi özette açıkça yazılıdır). Yani hem hileye hem insan hatasına karşı tasarım gerekir. Bu oranlar Türkiye'ye taşınamaz.

| | Rodríguez-Pérez vd. (2019 [K25])¹ | Lie vd. (2024 [K26]) | VOTEMAT (2024) [K43] | Bu proje |
|---|---|---|---|---|
| Zincire ne yazılır? | Sandık tutanağı | Sandık toplamı + form görüntüsü | Kâğıt oylar tek tek | Sandık toplamı |
| Kim girer? | Kayıtlı sandık adresi | Sandığın tek yetkili cüzdanı | Yetkili görevli | Kurulun her üyesi ayrı ayrı |
| Çoklu onay | Özetten anlaşılmıyor | Yok | Anlatılmıyor | Var (onay eşiği) |
| Düzeltme | Özetten anlaşılmıyor | Yok, tek giriş | Anlatılmıyor | Kesinleşene kadar var |
| Uyuşmazlık görünür mü? | Özetten anlaşılmıyor | Hayır | Anlatılmıyor | Evet |
| Belge görüntüsü | Özetten anlaşılmıyor | IPFS'te saklanır | Anlatılmıyor | Yok (siteden kaldırıldı) |

¹ Yalnızca özet okundu (sınırlı kullanım). Bu sütundaki "özetten anlaşılmıyor" hücreleri karşılaştırmada dayanak yapılamaz; tam metin okununca doldurulacak.

Belge görüntüsü konusunda **Lie vd. projeden ileride**. Bu da tabloda açıkça yazılmalı.

Benabdallah vd. (2022 [K36]) sonuç bölümünde blokzincirin tek başına ulusal seçimi yürütmesini bugün için gerçekçi bulmuyor; kâğıt oyların belediye ya da bölge düzeyinde blokzincirle sayılmasını tamamlayıcı bir kullanım olarak öneriyor (s. 70755–70756). Bu, sandık yönteminin özgünlüğünü değil, literatürde öngörülmüş bir kullanım olduğunu gösterir.

### 3.6 Akıllı sözleşme güvenliği ve testlerin anlamı

- Luu vd. (2016 [K50]) ve Chen vd. (2021 [K51]) açık türlerini sınıflıyor. Güvenlik bölümü bu listeye göre düzenlenebilir: yeniden giriş, erişim denetimi, sınırsız döngü, taşma, zaman bağımlılığı, işlem sırası.
- Durieux vd. (2020 [K53]): dokuz araç birlikte bilinen açıkların yalnızca %42'sini buldu, gerçek sözleşmelerin %97'sini açıklı işaretledi. **Araç taraması da tek başına kanıt değildir.**
- Inozemtseva ve Holmes (2014 [K54]) ile Barboni vd. (2021 [K55]): yüksek kapsama, güçlü test anlamına gelmez. %100 kapsama tezde bu uyarıyla birlikte verilecek.

### 3.7 Literatürün kendi içinde ayrıştığı noktalar

| Soru | Bir görüş | Karşı görüş |
|---|---|---|
| Blokzincir oylamaya uygun mu? | Birol vd. (2024 [K43]); Hjálmarsson vd. (2018 [K17], yalnızca özet): güvenliği ve saydamlığı artırır | Park vd. (2021 [K13]), Bernhard vd. (2017 [K07]): temel sorunları çözmez, yenilerini ekler |
| Zincir gerçekten değiştirilemez mi? | Uygulama makalelerinin çoğu "immutable" diyor | Yaga vd. (2018 [K48]): kurcalamaya *dirençli*; Park vd. (2021 [K13]): saldırıyla yeniden yazılan zincirler var |
| Açılmayan oy ne olmalı? | Yok sayılır (basit sözleşmeler, bu proje) | Kurtarılmalı (Li vd., 2022 [K22]) ya da onarılmalı (Homoliak vd., 2023 [K20]) |
| Kullanılabilirlik ve baskı | Az çalışılıyor: 252 makalenin %2,78'i ve %1,19'u (Hajian Berenjestanaki vd., 2024 [K34]) | – |

## 4. Projenin literatürdeki yeri

### 4.1 Özgünlük iddialarının sınanması

| Olası iddia | Literatürdeki durum | Karar |
|---|---|---|
| Blokzincir tabanlı oylama sistemi geliştirildi | Çok sayıda örnek; derlemeler 63 ve 252 makale inceliyor | Yenilik olarak **yazılmaz** |
| Kapalı zarf ile ara sonuç gizlendi | Fujioka vd. (1993 [K02]), FASTEN (2021) [K19], ElectAnon (2023) [K21]; aynı hedefte, farklı yöntemle Taş ve Tanrıöver (2021 [K23]) | Yenilik olarak **yazılmaz**; bilinen yöntemin uygulaması |
| Merkle kökünün güven açığı bulundu | ElectAnon [K21] §5.2 bu güven varsayımını yazıyor ve ispatla azaltıyor | İlk olduğu **söylenemez** |
| Merkle kökü yerine sözleşmede kayıt seçildi ve bedeli ölçüldü | İki tasarımın seçmen kaydında yan yana ölçümüne incelenen kaynaklarda rastlanmadı | **Yazılabilir**, "bu projede ölçüldü" diye: 962 → 23.708 gas/adres |
| Tutanak zincire yazıldı | Rodríguez-Pérez vd. (2019 [K25]; yalnızca özet), Lie vd. (2024 [K26]); öneri olarak Benabdallah vd. (2022 [K36]) | Yenilik olarak **yazılmaz** |
| Tutanak çok üyeli eşikle kesinleşiyor, uyuşmazlık zincirde görünüyor | İncelenen tam metinlerde rastlanmadı; Rodríguez-Pérez vd.'nin tam metni okunmadı | **Karar ertelendi.** O makale okunmadan ve IEEE Xplore, ACM, Scopus gibi veri tabanlarında elle tarama yapılmadan yazılmaz; yazılırsa da yalnızca "incelenen çalışmalarda rastlanmamıştır" biçiminde |
| Açık oy, kapalı zarf ve sandık tutanağı tek platformda karşılaştırıldı | VOTEMAT [K43] elektronik ve kâğıdı birleştiriyor, ama bu üçünü ölçerek karşılaştırmıyor | **Koşullu** yazılabilir; sandık ölçümü henüz yok |

### 4.2 Hangi boşluğa karşılık geliyor?

Çalışmaların çoğu ya güçlü gizlilik sağlayan ama küçük gruplara sığan protokollere ya da uzaktan elektronik oylamaya odaklanıyor. Tu vd. (2023 [K28]) sandık başı senaryosunun daha az incelendiğini belirtiyor. Kâğıt oyun korunup yalnızca sandık toplamının zincire yazıldığı çalışmalar azınlıkta; tam metni okunan örnekte de girişe tek bir görevli yetkili.

Proje bu alana **küçük ve uygulamalı** bir katkı sunabilir: kurulun birden çok üyesinin aynı sayıları girmesini şart koşan bir sözleşme ile bunun açık oy ve kapalı zarfa göre maliyet ve güven varsayımı bakımından karşılaştırılması. Kuramsal bir protokol katkısı yoktur.

Benabdallah vd. (2022 [K36]) de kâğıt oyların yerel düzeyde blokzincirle sayılmasını bir öneri olarak anıyor; yani bu yön literatürde öngörülmüştür.

**Karar (22.12.2026, öğrenci):** Katkı, literatürle karşılaştırılarak ve sınırlarıyla birlikte anlatılacak; "ilk" ya da "literatürde bulunmayan" iddiasında bulunulmayacak.

**Önerilen cümle türü (taslak değil, ölçü):** "İncelenen çalışmalar arasında, sandık toplamını birden çok kurul üyesinin birebir aynı girişiyle kesinleştiren bir akıllı sözleşmeye rastlanmamıştır."
**Kaçınılacak:** "ilk", "literatürde bulunmayan", "tamamen güvenli", "değiştirilemez", "anonim", "KVKK'ya uygun".

### 4.3 Bu değerlendirmenin zayıf yanı

Bir şeye rastlamamak, onun olmadığını göstermez. Tarama sistematik değil; 5 kaynak hâlâ yalnızca özet düzeyinde ve en yakın çalışmalardan biri (Rodríguez-Pérez vd., 2019 [K25]) bunlardan biri; patent ve ticari sistemler (örneğin Honduras'taki uygulama) hakemli kaynak bulunmadığı için dışarıda kaldı.

## 5. Literatür Özeti bölümünün ayrıntılı planı

Kılavuz (s. 4) tarih sırası istiyor. Her alt başlık kendi içinde eskiden yeniye ilerleyecek; ama paragraflar makaleye göre değil **soruya göre** kurulacak.

| Alt başlık | Yanıtladığı soru | Kaynaklar | Sayfa |
|---|---|---|---:|
| 2. giriş | Bölüm nasıl düzenlendi, tarama nasıl yapıldı? | – | 0,5 |
| 2.1 Elektronik Oylamadan Beklenen Güvenlik Özellikleri | Gizlilik, adillik, doğrulanabilirlik, yazılımdan bağımsızlık ve baskıya dayanıklılık ne demek? | Fujioka 1993 [K02], Juels 2005 [K03], Rivest 2008 [K05], Cortier 2016 [K06], Bernhard 2017 [K07] | 1,5 |
| 2.2 Kriptografik Oylama Protokolleri | Güven otoriteden matematiğe nasıl taşındı? | Chaum 1981 [K01], Fujioka 1993 [K02], Adida 2008 [K04] | 1–1,5 |
| 2.3 İnternet Üzerinden Oylama Deneyimleri | Gerçek uygulamalar nerede kırıldı? | Springall 2014 [K09], Specter 2020 [K10], Haines 2020 [K11], Gaudry 2020 [K12] | 1,5 |
| 2.4 Blokzincir Tabanlı Oylama | | | 3 |
| 2.4.1 Yaklaşımlar ve Gizlilik Çözümleri | Oy zincirde nasıl saklanıyor, kime güveniliyor? | McCorry 2017 [K14] ve 2021 [K15], Dagher 2018 [K16], Damle 2021 [K19], Li 2022 [K22], Homoliak 2023 [K20], Onur 2023 [K21] | |
| 2.4.2 Maliyet ve Ölçeklenebilirlik | Kaç seçmene, hangi bedelle? | McCorry 2017 [K14], Khan 2020 [K18], Homoliak 2023 [K20], Onur 2023 [K21] | |
| 2.4.3 Eleştiriler | Blokzincir gerçekten gerekli mi? | Bernhard 2017 [K07], Park 2021 [K13], Taş 2020 [K32], Jafar 2021 [K33], Hajian Berenjestanaki 2024 [K34] | |
| 2.5 Sandık Sonuçlarının Aktarımı ve Denetlenmesi | Oy kâğıtta kalırsa sorun nerede, blokzincir neyi değiştirir? | Lindeman 2012 [K08], Callen 2015 [K29] ve 2016 [K30], Hanifatunnisa 2017 [K27], Rodríguez-Pérez 2019 [K25], Challú 2020 [K31], Tu 2023 [K28], Lie 2024 [K26] | 1,5 |
| 2.6 Türkiye'deki Çalışmalar ve Hukuki Çerçeve | Türkiye'de ne yapıldı, kanun ne diyor? | 298 sayılı Kanun [K56], Çabuk 2018 [K38], Yavuz 2018 [K39], Gürfidan 2020 [K40], Erol 2021 [K41], Taş 2021 [K23], Aydın 2022 [K42], Diri 2022 [K44], Birol 2024 [K43] | 1,5 |
| 2.7 Karşılaştırma ve Çalışmanın Yeri | Bu tez neye katkı veriyor, neye vermiyor? | Tablo 2.1 (sistem karşılaştırması), Tablo 2.2 (sandık yaklaşımları) | 1–1,5 |

**Plandaki değişiklik:** 2.4 üç alt başlığa ayrıldı. Akıllı sözleşme güvenliği ve test kaynakları (Luu, Chen, Durieux, Inozemtseva, Barboni) buraya değil 3.7, 3.8 ve 5.2'ye gidecek; Literatür Özeti oylama konusunda odaklı kalacak.

## 6. Araştırmanın projede ortaya çıkardığı noktalar

| # | Bulgu | Dayanak | Öneri |
|---|---|---|---|
| B-1 | Kanunda sandık kurulu bir başkan ile altı asıl ve altı yedek üyeden kurulur, asıl üyeleriyle (7 kişi) toplanır; sözleşmede başkan dahil en fazla 5 adres, yedek yok | 298 sayılı Kanun m. 21, 22, 23, 73, 105, 113 [K56]; `EN_FAZLA_KURUL = 5` | Ayrıntılı karşılaştırma §6.1'de. Tezde sınırlılık olarak yazmak yeterli. Kodu değiştirmek sandık sözleşmesinin adresini değiştirir ve demo sandık seçimlerini sıfırlar |
| B-2 | Gerçek sonuç tutanağında 25 bent bilgi var, projede yalnızca seçenek oyları ve geçersiz oy | m. 105 | Sınırlılık olarak yazılacak |
| B-3 | Onay eşiği 1 seçilebiliyor; o durumda çoklu onayın yararı kalmıyor | `sandikliSecimOlustur` | Tehdit modelinde belirtilecek |
| B-4 | "Blok üreticisi saati birkaç saniye oynatabilir" ifadesi eskimiş | consensus-specs [K60]: blok zamanı dilim zamanına eşit olmak zorunda | Tezde düzeltilecek |
| B-5 | "Blok sınırı ≈ 45 milyon" eskimiş | EIP-7935: varsayılan 60 milyon [K58] | Tezde düzeltilecek |
| B-6 | Eski Merkle sürümünde saldırının **başarılı olduğunu** gösteren test yok | `kanit/README.md` | Eski sürüm ayrı bir kopyada açılıp test yazılmalı; o zamana dek "gösterildi" denmeyecek |
| B-7 | Eski sürüm OpenZeppelin'in `MerkleProof` kitaplığını kullanıyordu, güncel sürüm kullanmıyor | `f34eda8` öncesi kod | 4.6'da doğru anlatılacak |
| B-8 | Cüzdan adresi kişisel veri sayılabilir | Diri ve Yalçınkaya (2022 [K44]) | "KVKK'ya uygundur" denmeyecek |

### 6.1 Kurul sınırının 298 sayılı Kanun ile karşılaştırılması (B-1 ayrıntısı)

Kanun hükümleri Mevzuat Bilgi Sistemi'ndeki güncel metinden okunmuştur (298 sayılı Kanun [K56]; erişim 22.12.2026). Sözleşme bilgisi `SandikPlatformu.sol` 0.1.0'dan alınmıştır.

| Konu | 298 sayılı Kanun [K56] | SandikPlatformu 0.1.0 | Fark |
|---|---|---|---|
| Kurulun yapısı | Bir başkan ile altı asıl ve altı yedek üyeden kurulur; kurul **asıl üyeleriyle** toplanır (m. 21). Toplanan kişi sayısı 7'dir | `kurul` adres dizisi; en fazla `EN_FAZLA_KURUL = 5` adres (`sandikEkle`) | 7 kişilik kurulun tamamı zincirde temsil edilemez |
| Başkan | Kamu görevlileri arasından ad çekmeyle belirlenir (m. 22); sayım sonucunu hazır bulunanlara ilan eder (m. 105, bent 25); kurullar salt çoğunlukla karar verir, oylar eşitse başkanın katıldığı taraf tercih edilir (m. 113) | Ayrı bir başkan rolü yok; bütün adresler eşittir. **5 sınırı başkanı da içine alır** | Başkanın ilan görevi ve eşitlikteki belirleyiciliği modellenmemiş |
| Asıl üyeler | Beş siyasi partinin bildirdiği birer asıl ve birer yedek üye ile kamu görevlileri arasından ad çekmeyle belirlenen bir asıl ve bir yedek üye (m. 23) | Üyenin kimi temsil ettiği tutulmaz; yalnızca adres | Partilerin kurulda temsil dengesi zincirden izlenemez |
| Yedek üye | Gelmeyen asıl üyenin yerine önce yedeği alınır (m. 23); kurul üye sayısı üçün altına düşerse başkan tamamlar (m. 73) | Yedek kavramı yok. Sandık eklendikten sonra kurulu değiştiren bir işlev de yok (oylama başlamadan önce bile) | Gelmeyen ya da cüzdanını kaybeden üyenin yerine kimse atanamaz |
| Tutanağın geçerliliği | Tutanak başkan ve üyelerce ad ve soyadları yazılarak imzalanır ve mühürlenir (m. 105) | Onay eşiği kadar üye **birebir aynı** sayıları girince kesinleşir; eşik 1–5 arasında seçilir | Hukuki imza yerine sayıların eşleşmesi esas alınır |
| Tutanak içeriği | 25 bent bilgi (m. 105) | Seçenek oyları ve geçersiz oy sayısı | Bkz. B-2 |

**Uygulamaya etkisi:**

- 7 kişilik bir kurulun en fazla 5'i zincire tutanak girebilir. Hangi iki kişinin dışarıda kalacağına seçimi kuran yönetici karar verir; partiler arasındaki temsil dengesi bozulabilir.
- Yedek olmadığı için, kayıtlı bir üye gelmezse ya da cüzdanını kaybederse yerine başkası atanamaz. Onay eşiği kurul büyüklüğüne eşit seçilmişse o sandığın tutanağı hiç kesinleşmez. Eşiğin kurul büyüklüğünden küçük seçilmesi bu riski azaltır, ama çoklu onayın gücünü de düşürür (bkz. B-3).
- Sözleşme başkanı ayırt etmediği için başkanın ilan görevi ve oylar eşitken belirleyici olması karşılanmaz.

**Hangi kapsamda sınırlılık?**

- **Yurt içindeki genel ve yerel seçimler** (298 sayılı Kanun m. 1 [K56]): sözleşme bu hâliyle kanundaki kurul yapısını karşılamıyor. Tezde sınırlılık olarak yazılmalıdır.
- **Yurt dışı seçmenlerle ilgili kurullar ayrı tutulmalıdır.** Kanun [K56] bunlar için 21. maddeden farklı, 5 asıl üyeli yapılar tanımlar; ancak bunlar birbirinden ve yurt içi sandık kurulundan farklı kurullardır:
  - *Yurt dışı temsilciliklerde oy verilen sandıkların kurulları* (m. 94/C, ikinci fıkra): bir başkan, bir kamu görevlisi üye ve son milletvekili genel seçiminde Türkiye genelinde en çok oy alan üç siyasi partinin bildirdiği birer isim; aynı usulle yedek üyeler seçilir. Hangi görevlilerden oluşacağını Dışişleri Bakanlığının görüşüyle YSK belirler.
  - *Mühürlü oy torbalarını yurt içinde sayan özel kurullar* (m. 20/A, bent 11): yurt dışından ağzı mühürlü gelen oy torbaları, yurt içindeki oy verme süresi bittikten sonra, Yurt Dışı İlçe Seçim Kurulunun kurduğu ve bir başkan, bir kamu görevlisi üye ile üç siyasi partinin bildirdiği birer asıl ve yedek üyeden oluşan kurulların denetiminde açılıp sayılır. Bunlar oy verilen sandığın kurulu değil, sayım için oluşturulan kurullardır.
  - *Gümrük kapısı sandık kurulları* (m. 94/E): sayısını, üyelerini ve yedeklerini YSK önceden belirler; Kanun sabit bir sayı vermez.
  - İlk iki yapı sayı olarak 5 sınırına sığar; ama başkan rolü ve yedekler sözleşmede yine modellenmemiştir. Sözleşmedeki sandık yöntemi kâğıt oyların **sandık başında** sayılmasını ve tutanağın girilmesini örnekler; bu yüzden asıl karşılaştırma ölçütü yurt içi sandık kuruludur (m. 21).
- **298 sayılı Kanun'a [K56] bağlı olmayan seçimler** (apartman, dernek, okul gibi): kurulun yapısını seçimi düzenleyen kurum belirler. 5 sınırı ancak o kurumun kurallarına göre değerlendirilebilir.
- **Projenin kendi kapsamı:** Proje bir kavram ispatıdır ve resmî seçimde kullanılması amaçlanmamaktadır. Bu nedenle fark, projenin resmî seçimlere doğrudan uyarlanabilirliğini sınırlar; denenen kuralların (çoklu onay, uyuşmazlık, kesinleşme) doğruluğunu etkilemez.

**Değişiklik yapılırsa:** Kurul sınırını 7'ye çıkarmak ve yedek üye değiştirme işlevi eklemek, SandikPlatformu'nun yeniden yüklenmesini gerektirir. Sandık sözleşmesinin adresi değişir ve demodaki sandık seçimleri yeniden kurulur; OylamaPlatformu etkilenmez. Sözleşmedeki açıklamaya göre sınırın amacı, tutanak girişinde kurul üyeleri üzerinde dönen döngüyü kısa tutmaktır. Bu karar sizindir; tez için zorunlu değildir.

## 7. Eksikler ve sizin okumanız gerekenler

### 7.1 Önce bu on kaynak

Tezi savunurken en çok bunlar sorulur. Hepsinin tamamını değil, yazan yerleri okuyun.

| Sıra | Kaynak | Okunacak yer | Ne aramalısınız? |
|---:|---|---|---|
| 1 | Onur ve Yurdakul (2023 [K21]), ElectAnon [K21] | §5.2 Merkle Forest, §7 | Merkle köküne neden güvenilmiyor, onlar nasıl çözmüş? |
| 2 | Lie vd. (2024 [K26]) | §3.1–3.2, §5 | Sonucu kim, kaç kez giriyor? Bizden farkı ne? |
| 3 | Rodríguez-Pérez vd. (2019 [K25]) | **Tamamı** (tam metne henüz ulaşılamadı, bkz. 7.2) | Tutanağı birden çok kişi onaylıyor mu? |
| 4 | Park vd. (2021 [K13]) | §1.1 ve §3 | Blokzincire karşı itirazlar neler, hangileri bizde de geçerli? |
| 5 | McCorry vd. (2017 [K14]) | §1, §6, §7 | Gizlilik nasıl sağlanıyor, neden 50 seçmenle sınırlı? |
| 6 | Birol vd. (2024 [K43]), VOTEMAT [K43] | §4 ve §5 | Kâğıt oylar zincire nasıl giriyor? |
| 7 | Fujioka vd. (1993 [K02]) | s. 244–248 | "Fairness" ne demek, taahhüt ne işe yarıyor? |
| 8 | Taş ve Tanrıöver (2021 [K23]) | **Tamamı** | Sonucun önceden görülmesini nasıl engelliyorlar? |
| 9 | 298 sayılı Kanun [K56] | m. 21, 22, 23, 73, 105, 113 (özeti §6.1'de) | Kurul kimlerden oluşur, tutanağı kim imzalar? |
| 10 | Inozemtseva ve Holmes (2014 [K54]) | Özet, §8 | %100 kapsama neden yeterli değil? |

### 7.2 Yalnızca özeti incelenenler ve nasıl ulaşılır?

Bu denetimde tam metnine ulaşılanlar: K01, K06, K11, K23, K36 (kaynak kaynak hangi sürüm ve sayfa okunduğu matriste). Ulaşılamayan yedi kaynak:

| Kaynak | Durum | Neden ulaşılamadı | Nasıl ulaşılır |
|---|---|---|---|
| **Rodríguez-Pérez vd. (2019 [K25])** | Sınırlı kullanım | Kapalı erişim; açık kopya bulunamadı | ACM Digital Library, üniversite ağı. **Öncelikli**: özgünlük kararı buna bağlı |
| Yavuz vd. (2018 [K39]) | Sınırlı kullanım | Kapalı erişim; açık kopya bulunamadı | IEEE Xplore, üniversite ağı |
| Hanifatunnisa ve Rahardjo (2017 [K27]) | Sınırlı kullanım | Kapalı erişim; yalnızca izinsiz bir Scribd kopyası var, kullanılmadı | IEEE Xplore, üniversite ağı |
| Hjálmarsson vd. (2018 [K17]) | Sınırlı kullanım | Yazar kopyası Skemman arşivinde; site "insan mısınız?" doğrulaması istiyor, bu doğrulama aşılmadı | Tarayıcıdan: skemman.is/bitstream/1946/31161/1/Research-Paper-BBEVS.pdf |
| Challú vd. (2020 [K31]) | Sınırlı kullanım | Ön baskı SSRN'de; site otomatik erişime izin vermiyor | Tarayıcıdan SSRN 3426568 ya da Cambridge, üniversite ağı |
| S. vd. (2026 [K24]) | Çıkarıldı | Kapalı erişim, çok yeni | Gerekirse IEEE Xplore |
| Huang vd. (2022 [K35]) | Çıkarıldı | Kapalı erişim | Gerekirse ACM Digital Library |

PDF'leri proje klasöründe `docs/tez/pdf/` altına koyarsanız okuyup matrisi tamamlayabilirim. Bu klasör GitHub'a gönderilmez.

### 7.3 Havuza girmesi istenen ama ulaşılamayanlar

- Avrupa Konseyi, elektronik oylama standartları tavsiyesi CM/Rec(2017)5: belge sayfası otomatik erişime metni vermedi. 2.1 için değerli.
- Atzei, Bartoletti ve Cimoli (2017), Ethereum saldırıları incelemesi: künyesi doğrulandı, metin okunmadı.
- Benaloh ve Tuinstra (1994), makbuzsuz seçimler: künyesi doğrulandı, metin okunmadı.
- National Academies (2018), *Securing the Vote*: künyesi doğrulandı, site erişimi engelledi.
- Ruhi Taş'ın Ankara Üniversitesi doktora tezi: varlığı arama sonucunda görüldü, YÖK kaydı açılmadı. Ulusal Tez Merkezi'nde "Ruhi Taş" ve "blokzincir oylama" diye aranmalı.

### 7.4 Teyit edilecek küçük noktalar

- Specter vd. (2020 [K10]) bildirisinin sayfa aralığı
- Park vd. (2021 [K13]): okunan taslak ile yayımlanan sürüm arasındaki farklar ve sayfa numaraları
- BBB-Voting [K20]: arXiv sürümünde dört, yayımda üç yazar var; atıf yayım sürümüne göre
- ~~YÖK rehberinin YÖK sitesindeki asıl kopyası~~ Kesinleştirildi (§10, madde 6): yok.gov.tr'deki kopya erişim tarihinde açılmadı; künye, YÖK'ün e-imzalı gönderim yazısı ve onun 8 sayfalık ekiyle doğrulandı

## 8. Danışmana sorulacaklar

1. **Benzerlik sınırı:** Yazım kılavuzu alıntılar dahil en fazla **%30** (s. 38), BSM421 akış şeması **%40** diyor. Teyit edilene kadar %30 esas alınıyor.
2. **Yapay zekâ kullanımı:** Hangi düzeyde kabul ediliyor, beyan nerede ve nasıl isteniyor? YÖK'ün *Yükseköğretim Kurumları Bilimsel Araştırma ve Yayın Faaliyetlerinde Üretken Yapay Zekâ Kullanımına Dair Etik Rehber*'i (Mayıs 2024) [K62] yapay zekâ kullanılan bölümlerin yöntem kısmında açıklanmasını (s. 3–4) ve hangi aracın, ne zaman, çalışmanın hangi aşamasında kullanıldığının araç sürümüyle birlikte belirtilmesini istiyor (s. 7, Sıkça Sorulan Sorular 9). Kılavuzda bu konuda hüküm bulunmadı.
3. **Kaynak türleri:** Ön baskı (arXiv) ve kanun/standart atıfları için bölümün bir beklentisi var mı?

**Beyan için tutulan kayıt (gizlenmeyecek):**

| Aşama | Kullanım | Araç |
|---|---|---|
| Yazılım | Kodun, testlerin ve belgelerin yazımında yapay zekâ desteği (`docs/PLAN.md` §2) | Claude; önceki oturumların sürümleri oturum kayıtlarından çıkarılacak |
| Tez, Aşama 1 (21.12.2026) | Kılavuz incelemesi ve plan | Claude Opus 5.5 |
| Tez, Aşama 2 (21.12.2026) | Kaynak arama, künye denetimi, ilgili bölümlerin okunması, karşılaştırma taslağı | Claude Opus 5.5 |
| Tez, Aşama 2 denetimi (22.12.2026) | DOI yeniden denetimi, tam metin arama ve okuma, 298 sayılı Kanun [K56] ve YÖK rehberi doğrulaması, test kanıtının yeniden üretilmesi | Claude Opus 5.5 |

Beyanın son metni, danışmanın yanıtına göre Bölüm 3.10'da yazılacak.

## 9. Kararlar

| # | Konu | Durum (22.12.2026) |
|---|---|---|
| 1 | Kaynak havuzu | **Onay bekliyor.** Öğrenci belgeleri inceleyecek |
| 2 | Özgünlük ifadesi | **Karar verildi:** katkı literatürle karşılaştırılarak ve sınırlarıyla yazılacak; kesin "ilk" iddiası olmayacak. Sandık eşiği konusundaki karar, Rodríguez-Pérez vd. (2019 [K25]) okunana kadar ertelendi |
| 3 | Literatür planında 2.4'ün üçe ayrılması (§5) | **Uygulandı** (22.12.2026). Bölüm 2 bu plana göre yazıldı; inceleme bekliyor |

Onay verilmeden Literatür Özeti'nin metnine başlanmayacak.

## 10. Denetim kaydı (22.12.2026)

Öğrencinin istediği yedi kontrol ve sonuçları:

| # | İstenen kontrol | Sonuç | Nerede |
|---|---|---|---|
| 1 | DOI sayılarındaki fark; benzersiz kaynak, geçerli DOI ve DOI'siz kaynak sayısı; yinelenenlerin temizlenmesi | 63 benzersiz kaynak; 50 geçerli DOI (49 Crossref + 1 DataCite), 13 DOI'siz. Yinelenen kayıt yok. 55 sayısı akademik kaynak sayısıdır, DOI'li kayıt sayısı değil. İki yıl düzeltmesi yapıldı (K35, K51) | §1; matris "Doğrulama" |
| 2 | 43/12/8 sınıflandırmasının kaynak bazında gösterilmesi; özet düzeyindekilerin tam metninin aranması | Yeni dağılım 48/7/8. K01, K06, K11, K23, K36'nın tam metni okundu. Kalan 7'nin 5'i sınırlı kullanımda, 2'si çıkarıldı | §2, §7.2; matris "Özet Düzeyindekiler" |
| 3 | Raporun ve matrisin indirilebilir dosya olarak sunulması | Rapor, matris ve kaynak verisi `docs/tez` klasöründe; ayrıca dosya olarak gönderildi | – |
| 4 | Her kaynağa benzersiz numara | K01–K63 kalıcı numaralar; metindeki atıfların yanında numara var; matriste "Raporda geçtiği yer" sütunu | Bütün belge; matris |
| 5 | Beş üye sınırının 298 sayılı Kanun m. 21 [K56] ile karşılaştırılması | Kanun 1 başkan + 6 asıl + 6 yedek; sözleşmede başkan dahil en fazla 5, yedek yok, kurul sonradan değiştirilemez. Yurt dışı temsilcilik sandıkları (m. 94/C), mühürlü torbaları yurt içinde sayan özel kurullar (m. 20/A-11) ve gümrük kapıları (m. 94/E) ayrı ayrı gösterildi | §6.1; matris "Kurul ve Kanun" |
| 6 | YÖK rehberinin tam adı, tarihi ve resmî kaynağı | *Yükseköğretim Kurumları Bilimsel Araştırma ve Yayın Faaliyetlerinde Üretken Yapay Zekâ Kullanımına Dair Etik Rehber*, Mayıs 2024 (Genel Kurul kararı 18.04.2024; 09.05.2024 tarihli, E-34249659-929-26702 sayılı YÖK yazısı ekinde, 8 s.). "2026", önceki bağlantının yüklendiği tarihti | §2 K62; §8 |
| 7 | Test kanıtının gerçek proje sürümüyle eşleşmesi | Testler `55dae05` işlemesinin temiz kopyasında yeniden çalıştırıldı: 155/155 sözleşme testi, %100 satır ve ifade kapsaması, 44/44 arayüz testi, ESLint 0 hata. Komutlar, ham çıktılar, işleme bilgisi ve kapsam raporu birlikte | [kanit/README.md](kanit/README.md) |
