// SEÇİM ŞABLONLARI: seçim oluşturma formunu tek tıkla örnek bir seçimle doldurur.
// Kullanıcı sonra istediği gibi düzenler. Saatler, şablonun süresine göre ayarlanır.
// Pusula alanları SecimOlustur formundaki biçimle aynıdır.

import { Building2, GraduationCap, Landmark, Trophy } from "lucide-react";

const pusula = (baslik, tur, secenekler, bolgeler = null) => ({
  baslik,
  tur,
  seceneklerMetni: secenekler.join("\n"),
  cekimser: tur === "referandum",
  tumBolgeler: bolgeler === null,
  bolgeler: bolgeler ?? [], // bölge sıra numaraları
});

// Demo seçmenleri: MetaMask'e içe aktarılmış demo hesapları (Imported Account 1 = Hardhat #13,
// Imported Account 2 = #9) ve #12. Seçim kurulurken seçmen listesine kendiliğinden yazılır; böylece
// kurulumdan sonra bu hesaplarla oy verilebilir. Gerçek bir seçimde yönetici kendi listesini yazar.
export const DEMO_SECMENLER = [
  "0x1CBd3b2770909D4e10f157cABC84C7264073C9Ec",
  "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720",
  "0xFABB0ac9d68B0B445fB7357272Ff202C5651694a",
];

/**
 * Bölgelerin seçmen listesi metinleri (her satıra bir adres).
 * Bir adres aynı seçimde yalnızca BİR bölgede olabilir: tek bölgede iki MetaMask hesabı birden,
 * çok bölgede her bölgeye bir adres yazılır (üçüncüden sonraki bölgeler boş kalır).
 */
export function demoSecmenMetinleri(bolgeSayisi) {
  if (bolgeSayisi === 1) return [DEMO_SECMENLER.slice(0, 2).join("\n")];
  return Array.from({ length: bolgeSayisi }, (_, i) => DEMO_SECMENLER[i] ?? "");
}

export const SABLONLAR = [
  {
    anahtar: "apartman",
    ad: "Apartman yönetimi",
    simge: Building2,
    aciklama: "Tek bölge · yönetici seçimi + aidat referandumu",
    secimAdi: "Çınar Apartmanı Yıllık Genel Kurul",
    sureSaat: 8,
    bolgeler: [{ ad: "Bina sakinleri", gorevli: "" }],
    pusulalar: [
      pusula("Apartman yöneticisi", "aday", ["Ayşe Yılmaz", "Mehmet Kaya", "Zeynep Demir"]),
      pusula("Aylık aidat 750 TL'ye çıkarılsın mı?", "referandum", ["Evet", "Hayır"]),
    ],
  },
  {
    anahtar: "kulup",
    ad: "Kulüp başkanlığı",
    simge: Trophy,
    aciklama: "Tek bölge · başkan + yönetim kurulu",
    secimAdi: "Satranç Kulübü Başkanlık Seçimi",
    sureSaat: 24,
    bolgeler: [{ ad: "Kulüp üyeleri", gorevli: "" }],
    pusulalar: [
      pusula("Kulüp başkanı", "aday", ["Deniz Arslan", "Can Öztürk"]),
      pusula("Yönetim kurulu listesi", "aday", ["A Listesi", "B Listesi", "C Listesi"]),
    ],
  },
  {
    anahtar: "okul",
    ad: "Öğrenci temsilciliği",
    simge: GraduationCap,
    aciklama: "Bölüm bölüm · her bölüme ayrı temsilci",
    secimAdi: "Mühendislik Fakültesi Öğrenci Temsilciliği",
    sureSaat: 48,
    bolgeler: [
      { ad: "Bilgisayar Müh.", gorevli: "" },
      { ad: "Elektrik-Elektronik Müh.", gorevli: "" },
    ],
    pusulalar: [
      pusula("Fakülte temsilcisi", "aday", ["Elif Şahin", "Burak Aydın", "Selin Koç"]),
      pusula("Bilgisayar Müh. bölüm temsilcisi", "aday", ["Ahmet Polat", "Ece Kurt"], [0]),
      pusula("Elektrik-Elektronik Müh. bölüm temsilcisi", "aday", ["Mert Doğan", "İrem Aksoy"], [1]),
    ],
  },
  {
    anahtar: "genel",
    ad: "Genel seçim",
    simge: Landmark,
    aciklama: "Seçim çevreleri · ortak + bölgeye özel pusulalar",
    secimAdi: "Genel Seçim",
    sureSaat: 10,
    bolgeler: [
      { ad: "Ankara 1", gorevli: "" },
      { ad: "İzmir 1", gorevli: "" },
      { ad: "İstanbul 1", gorevli: "" },
    ],
    pusulalar: [
      pusula("Cumhurbaşkanlığı", "aday", ["Aday A", "Aday B", "Aday C"]),
      pusula("Milletvekili – Ankara 1", "aday", ["Mavi Parti", "Yeşil Parti", "Turuncu Parti"], [0]),
      pusula("Milletvekili – İzmir 1", "aday", ["Mavi Parti", "Yeşil Parti", "Turuncu Parti"], [1]),
      pusula("Milletvekili – İstanbul 1", "aday", ["Mavi Parti", "Yeşil Parti", "Turuncu Parti"], [2]),
    ],
  },
];
