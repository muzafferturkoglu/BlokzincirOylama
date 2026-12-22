<!-- Tezin ön bölümleri. Köşeli ayraçlı yerler öğrencinin dolduracağı bilgilerdir; tahmin edilmedi.
     Kapak, numara, ad, danışman ve yıl alanları araclar/tez_birlestir.py içindeki BILGI tablosundan gelir. -->

@@ BASLIK_TR
Blokzincir Tabanlı Genel Amaçlı, Şeffaf ve Denetlenebilir Elektronik Oylama Platformu

@@ BASLIK_EN
Blockchain-Based General-Purpose, Transparent and Auditable Electronic Voting Platform

@@ ON_SOZ
Bu çalışma, Bartın Üniversitesi Mühendislik, Mimarlık ve Tasarım Fakültesi Bilgisayar Mühendisliği Bölümü’nde bitirme projesi olarak hazırlanmıştır. Çalışmada blokzincir tabanlı, genel amaçlı bir elektronik oylama platformu geliştirilmiş ve değerlendirilmiştir.

Proje danışmanı [UNVANI Adı SOYADI] başta olmak üzere çalışmaya katkısı olan herkese teşekkür ederim.

[Adı anılacak diğer kişi ve kurumlar; yoksa bu satır silinecek.]

[Maddi destek alındıysa kurum ve proje numarası; alınmadıysa bu satır silinecek.]

@@ OZET
Bu çalışmanın amacı, farklı tür ve büyüklükteki seçimleri aynı yapı içinde tanımlayabilen, kuralları akıllı sözleşmelerle uygulanan ve kayıtları herkesçe denetlenebilen bir elektronik oylama platformu geliştirmek ve bu platformu değerlendirmektir. Çalışma üç probleme odaklanmaktadır: seçim kurallarının oylama başladıktan sonra değiştirilebilmesi, ara sonucun oylama sürerken öğrenilmesi ve kâğıt oyla yapılan seçimlerde sandık sonuçlarının aktarılması.

Platform, Solidity diliyle yazılmış iki bağımsız akıllı sözleşme ile bir web arayüzünden oluşmaktadır. OylamaPlatformu sözleşmesi açık oy ve kapalı zarf yöntemlerini, SandikPlatformu sözleşmesi sandık tutanağı yöntemini uygulamaktadır. Kapalı zarfta seçmen önce oyunun kriptografik özetini gönderir, oylama bitince zarfını açar. Sandık tutanağında oylar kâğıtta kalır, sandık sonucu belirlenen sayıda kurul üyesinin aynı sayıları girmesiyle kesinleşir. Geliştirme, test ve ölçümler tek düğümlü yerel bir Hardhat ağında yapılmıştır. Sözleşmeler otomatik testlerle sınanmış, OylamaPlatformu için 48 tehditlik bir güvenlik değerlendirmesi hazırlanmış, işlemlerin harcadığı gas en çok 1.000 seçmenle ölçülmüştür.

167 sözleşme testinin ve 44 arayüz testinin tamamı geçmiş, iki sözleşmede de satır ve ifade kapsaması %100 bulunmuştur. 48 tehdidin 34’ü engellenir, altısı tespit edilir, sekizi kapsam dışı olarak sınıflandırılmıştır. Engellenir olarak sınıflandırılanların beşi yalnızca kod incelemesine dayanmaktadır. 500 seçmenin beş seçenekli tek bir pusulada oy kullandığı seçimde açık oy 57.953.673, kapalı zarf 116.439.721, tek sandıklı tutanak yöntemi 1.329.387 gas harcamıştır. Tutanak yönteminde oy verme ve sayım zincir dışında yapıldığından bu fark tek başına bir üstünlük göstermez. SandikPlatformu’nda iki sınırlılık belirlenmiştir: Bir pusulaya aynı seçenek iki kez yazılabilmektedir ve denenen bazı senaryolarda kesinleşen sonuç, kurul üyelerinin girişlerinin işlenme sırasına bağlıdır.

Sonuçlar, seçim kurallarının akıllı sözleşmeyle uygulanabildiğini ve kayıtların izlenebildiğini denenen senaryolar için göstermektedir. Buna karşılık seçmen listesinin doğruluğu, cüzdan adresinin gerçek bir seçmene ait olması ve kâğıt oyların doğru sayılması sözleşmeyle güvence altına alınamamaktadır. Platform tam oy gizliliği sağlamaz, baskıya ve oy satın almaya karşı koruma sunmaz. Gerçek bir ağda ve gerçek bir seçimde de denenmemiştir. Bu hâliyle platform, resmî seçimlerde kullanıma hazır bir sistem değil, yöntemlerin incelendiği bir uygulama ve değerlendirme ortamıdır.

@@ ANAHTAR
Akıllı sözleşme, blokzincir, elektronik oylama, Ethereum, sandık tutanağı, seçim güvenliği, taahhüt

@@ ABSTRACT
The aim of this study is to develop and evaluate an electronic voting platform that can define elections of different types and sizes within the same structure, whose rules are enforced by smart contracts and whose records can be audited by anyone. The study focuses on three problems: the possibility of changing election rules after voting has started, the disclosure of interim results while voting is in progress, and the transfer of ballot box results in elections held with paper ballots.

The platform consists of two independent smart contracts written in Solidity and a web interface. The OylamaPlatformu contract implements the open ballot and sealed envelope methods, and the SandikPlatformu contract implements the ballot box report method. In the sealed envelope method, the voter first submits a cryptographic hash of the vote and opens the envelope after voting ends. In the ballot box report method, votes remain on paper, and the result of a ballot box becomes final when a specified number of committee members enter the same figures. Development, testing and measurements were carried out on a local, single-node Hardhat network. The contracts were examined with automated tests, a security assessment covering 48 threats was prepared for OylamaPlatformu, and the gas consumed by transactions was measured with up to 1,000 voters.

All 167 contract tests and 44 interface tests passed, and line and statement coverage was 100% for both contracts. Of the 48 threats, 34 were classified as prevented, six as detected and eight as out of scope. Five of the threats classified as prevented rest on code review alone. In an election where 500 voters voted on a single ballot with five options, the open ballot consumed 57,953,673 gas, the sealed envelope 116,439,721 gas, and the ballot box report with one box 1,329,387 gas. Since voting and counting take place off-chain in the report method, this difference does not by itself indicate superiority. Two limitations were identified in SandikPlatformu: the same option can be entered twice on a ballot, and in some of the tested scenarios the final result depends on the order in which the entries of committee members are processed.

For the tested scenarios, the results show that election rules can be enforced by a smart contract and that records can be traced. However, the accuracy of the voter list, whether a wallet address belongs to a real voter, and the correct counting of paper ballots cannot be guaranteed by the contract. The platform does not provide full ballot secrecy and offers no protection against coercion or vote buying. It has not been tried on a real network or in a real election. In its current form, the platform is not a system ready for use in official elections, but an implementation and evaluation environment in which the methods are examined.

@@ KEYWORDS
Ballot box report, blockchain, commitment, election security, electronic voting, Ethereum, smart contract

@@ SIMGELER
a : seçmenin cüzdan adresi (Eşitlik 1)
b : belge özeti (Eşitlik 2)
c : bir parçanın sabit gas maliyeti (Eşitlik 4)
G₂₅₀, G₅₀₀ : 250 ve 500 adreslik parçaların harcadığı gas (Eşitlik 3)
g : geçersiz oy sayısı (Eşitlik 2)
L : işlem başına gas sınırı (Eşitlik 4)
m : adres başına ek gas miktarı (Eşitlik 3 ve 4)
N : bir işleme sığabilecek en çok adres sayısı (Eşitlik 4)
o : seçeneklerin oy sayılarını içeren dizi (Eşitlik 2)
p : pusula numarası (Eşitlik 1)
r : 32 baytlık rastgele gizli şifre (Eşitlik 1)
s : seçenek numarası (Eşitlik 1)
T : tutanak özeti (Eşitlik 2)
Z : zarf (Eşitlik 1)

@@ KISALTMALAR
ABI : Application Binary Interface (sözleşmenin arayüz tanımı)
CSV : Comma-Separated Values (virgülle ayrılmış değerler)
ECDSA : Elliptic Curve Digital Signature Algorithm (eliptik eğri dijital imza algoritması)
JSON : JavaScript Object Notation (JavaScript nesne gösterimi)
JSON-RPC : JSON Remote Procedure Call (JSON ile uzaktan yordam çağrısı)
SEÇSİS : Türkiye’de seçim yönetiminde kullanılan elektronik sistem
SHA-3 : Secure Hash Algorithm 3 (Güvenli Özet Algoritması 3)
vd. : ve diğerleri
