// SANDIKLI SEÇİM ŞABLONLARI: "Sandıklı seçim kur" formunu tek tıkla örnek bir seçimle doldurur.
// Kullanıcı sonra istediği gibi düzenler. Görünüş, "Seçim oluştur"daki hızlı başlangıçla aynıdır.
// Kurul üyeleri, demo ağının herkesçe bilinen DENEME hesaplarıdır (Hardhat #1–#14); gerçek bir seçimde
// her sandığın kurul üyeleri kendi cüzdan adreslerini yazar.

import { Building2, GraduationCap, Landmark, Users } from "lucide-react";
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

export const SANDIK_SABLONLARI = [
  {
    anahtar: "okul",
    ad: "Okul temsilciliği",
    simge: GraduationCap,
    aciklama: "Sınıf sınıf sandık · okul temsilcisi",
    secimAdi: "Okul Temsilciliği Seçimi",
    sureSaat: 6,
    sandiklar: [
      sandik("9-A sınıfı", 30, [1, 2]),
      sandik("9-B sınıfı", 28, [3, 4]),
      sandik("10-A sınıfı", 32, [5, 6]),
      sandik("10-B sınıfı", 29, [7, 8]),
    ],
    pusulalar: [pusula("Okul temsilcisi", "aday", ["Ayşe Kaya", "Mehmet Demir", "Zeynep Çelik"])],
  },
  {
    anahtar: "site",
    ad: "Site yönetimi",
    simge: Building2,
    aciklama: "Blok blok sandık · yönetici + aidat referandumu",
    secimAdi: "Lale Sitesi Yıllık Genel Kurulu",
    sureSaat: 8,
    sandiklar: [sandik("A Blok", 24, [1, 2]), sandik("B Blok", 24, [3, 4]), sandik("C Blok", 16, [5, 6])],
    pusulalar: [
      pusula("Site yöneticisi", "aday", ["Ali Yılmaz", "Ayşe Demir", "Hasan Koç"]),
      pusula("Aylık aidat 900 TL'ye çıkarılsın mı?", "referandum", ["Evet", "Hayır"]),
    ],
  },
  {
    anahtar: "dernek",
    ad: "Dernek genel kurulu",
    simge: Users,
    aciklama: "Şube şube sandık · başkan + tüzük oylaması",
    secimAdi: "Doğa Dostları Derneği Genel Kurulu",
    sureSaat: 10,
    sandiklar: [
      sandik("İstanbul şubesi", 140, [1, 2, 3]),
      sandik("Ankara şubesi", 90, [4, 5]),
      sandik("İzmir şubesi", 70, [6, 7]),
    ],
    pusulalar: [
      pusula("Genel başkan", "aday", ["Elif Şahin", "Burak Aydın"]),
      pusula("Tüzük değişikliği kabul edilsin mi?", "referandum", ["Evet", "Hayır"]),
    ],
  },
  {
    anahtar: "muhtarlik",
    ad: "Muhtarlık seçimi",
    simge: Landmark,
    aciklama: "6 numaralı sandık · muhtar adayları",
    secimAdi: "Yeşiltepe Mahallesi Muhtarlık Seçimi",
    sureSaat: 10,
    sandiklar: [
      sandik("1001 numaralı sandık", 300, [1, 2]),
      sandik("1002 numaralı sandık", 300, [3, 4]),
      sandik("1003 numaralı sandık", 280, [5, 6]),
      sandik("1004 numaralı sandık", 260, [7, 8]),
      sandik("1005 numaralı sandık", 240, [9, 10]),
      sandik("1006 numaralı sandık", 220, [11, 12]),
    ],
    pusulalar: [pusula("Mahalle muhtarı", "aday", ["Kemal Arslan", "Fatma Yıldırım", "Osman Çetin"])],
  },
];
