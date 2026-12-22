// SANDIKLI SEÇİM ŞABLONLARI: "Sandıklı seçim kur" formunu tek tıkla örnek bir seçimle doldurur.
// Kullanıcı sonra istediği gibi düzenler. Görünüş, "Seçim oluştur"daki hızlı başlangıçla aynıdır.
// Kurul üyeleri, demo ağının herkesçe bilinen DENEME hesaplarıdır (Hardhat #1–#14); gerçek bir seçimde
// her sandığın kurul üyeleri kendi cüzdan adreslerini yazar.

import { getAddress } from "ethers";

// Hardhat deneme hesapları (#1–#14); yalnızca bilgisayardaki demo ağında geçerlidir
const DENEME = [
  null,
  "0x70997970c51812dc3a010c7d01b50e0d17dc79c8",
  "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc",
  "0x90f79bf6eb2c4f870365e785982e1f101e93b906",
  "0x15d34aaf54267db7d7c367839aaf71a00a2c6a65",
  "0x9965507d1a55bcc2695c58ba16fb37d819b0a4dc",
  "0x976ea74026e726554db657fa54763abd0c3a0aa9",
  "0x14dc79964da2c08b23698b3d3cc7ca32193d9955",
  "0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f",
  "0xa0ee7a142d267c1f36714e4a8f75612f20a79720",
  "0xbcd4042de499d14e55001ccbb24a551f3b954096",
  "0x71be63f3384f5fb98995898a86b02fb2426c5788",
  "0xfabb0ac9d68b0b445fb7357272ff202c5651694a",
  "0x1cbd3b2770909d4e10f157cabc84c7264073c9ec",
  "0xdf3e18d64bc6a983f673ab319ccae4f1a57c7097",
].map((a) => (a ? getAddress(a) : null));

// Şablonlardaki her sandığın kurulu: MetaMask'e içe aktarılmış demo hesapları (#13 = Imported Account 1,
// #9 = Imported Account 2) ve #12. Böylece tutanağı sunumda kendi cüzdanlarınızdan girebilirsiniz;
// onay eşiği 2 olduğundan iki hesap aynı sayıyı girince tutanak kesinleşir.
const KURUL = [13, 9, 12];

/** Formdaki sandık biçimi: ad, kayıtlı seçmen sayısı, kurul (her satıra bir adres). */
const sandik = (ad, secmen, kurul) => ({ ad, secmen: String(secmen), kurulMetni: kurul.map((i) => DENEME[i]).join("\n") });

/** Formdaki pusula biçimi; sandiklar boşsa pusula bütün sandıklarda geçerlidir. */
const pusula = (baslik, tur, secenekler, sandiklar = null) => ({
  baslik,
  tur,
  seceneklerMetni: secenekler.join("\n"),
  tumSandiklar: sandiklar === null,
  sandiklar: sandiklar ?? [], // sandık sıra numaraları
});

// İçerik "Seçim oluştur"daki şablonlarla (yardimcilar/sablonlar.js) aynıdır; bölgelerin yerine sandıklar var.
export const SANDIK_SABLONLARI = [
  {
    anahtar: "apartman",
    ad: "Apartman yönetimi",
    aciklama: "Tek sandık · yönetici seçimi + aidat referandumu",
    secimAdi: "Çınar Apartmanı Yıllık Genel Kurul",
    sureSaat: 8,
    sandiklar: [sandik("Toplantı salonu", 20, KURUL)],
    pusulalar: [
      pusula("Apartman yöneticisi", "aday", ["Ayşe Yılmaz", "Mehmet Kaya", "Zeynep Demir"]),
      pusula("Aylık aidat 750 TL'ye çıkarılsın mı?", "referandum", ["Evet", "Hayır"]),
    ],
  },
  {
    anahtar: "kulup",
    ad: "Kulüp başkanlığı",
    aciklama: "Tek sandık · başkan + yönetim kurulu",
    secimAdi: "Satranç Kulübü Başkanlık Seçimi",
    sureSaat: 24,
    sandiklar: [sandik("Kulüp lokali", 40, KURUL)],
    pusulalar: [
      pusula("Kulüp başkanı", "aday", ["Deniz Arslan", "Can Öztürk"]),
      pusula("Yönetim kurulu listesi", "aday", ["A Listesi", "B Listesi", "C Listesi"]),
    ],
  },
  {
    anahtar: "okul",
    ad: "Öğrenci temsilciliği",
    aciklama: "Bölüm bölüm sandık · her bölüme ayrı temsilci",
    secimAdi: "Mühendislik Fakültesi Öğrenci Temsilciliği",
    sureSaat: 48,
    sandiklar: [sandik("Bilgisayar Müh.", 120, KURUL), sandik("Elektrik-Elektronik Müh.", 110, KURUL)],
    pusulalar: [
      pusula("Fakülte temsilcisi", "aday", ["Elif Şahin", "Burak Aydın", "Selin Koç"]),
      pusula("Bilgisayar Müh. bölüm temsilcisi", "aday", ["Ahmet Polat", "Ece Kurt"], [0]),
      pusula("Elektrik-Elektronik Müh. bölüm temsilcisi", "aday", ["Mert Doğan", "İrem Aksoy"], [1]),
    ],
  },
  {
    anahtar: "genel",
    ad: "Genel seçim",
    aciklama: "Çevre çevre sandık · ortak + çevreye özel pusulalar",
    secimAdi: "Genel Seçim",
    sureSaat: 10,
    sandiklar: [
      sandik("Ankara 1 · 1001 numaralı sandık", 300, KURUL),
      sandik("Ankara 1 · 1002 numaralı sandık", 280, KURUL),
      sandik("İzmir 1 · 2001 numaralı sandık", 300, KURUL),
      sandik("İzmir 1 · 2002 numaralı sandık", 260, KURUL),
      sandik("İstanbul 1 · 3001 numaralı sandık", 300, KURUL),
      sandik("İstanbul 1 · 3002 numaralı sandık", 290, KURUL),
    ],
    pusulalar: [
      pusula("Cumhurbaşkanlığı", "aday", ["Aday A", "Aday B", "Aday C"]),
      pusula("Milletvekili – Ankara 1", "aday", ["Mavi Parti", "Yeşil Parti", "Turuncu Parti"], [0, 1]),
      pusula("Milletvekili – İzmir 1", "aday", ["Mavi Parti", "Yeşil Parti", "Turuncu Parti"], [2, 3]),
      pusula("Milletvekili – İstanbul 1", "aday", ["Mavi Parti", "Yeşil Parti", "Turuncu Parti"], [4, 5]),
    ],
  },
];
