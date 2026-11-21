// ÖRNEK VERİ (Aşama 5)
// -----------------------------------------------------------------------------
// Sayfaların görünümünü tasarlamak için kullanılan sahte veri.
// Biçimi, Aşama 6'da blokzincirden okunacak gerçek verinin biçimiyle aynıdır;
// böylece Aşama 6'da yalnızca "kaynak.js" değişecek, sayfalar aynı kalacak.
//
// Dört örnek seçim, dört farklı aşamayı gösterir:
//   1) Apartman genel kurulu  → Oylama sürüyor
//   2) Mini ülke seçimi       → Bitti (sonuçlar görünür)
//   3) Kulüp seçimi           → Hazırlık (seçmen listesi henüz yarım)
//   4) Site yönetimi seçimi   → İptal edildi
// Aday, parti ve kişi adları hayalidir.
// -----------------------------------------------------------------------------

const simdi = Math.floor(Date.now() / 1000);
const SAAT = 60 * 60;
const GUN = 24 * SAAT;

// Hardhat demo hesaplarının adresleri (bkz. docs/DEMO.md)
export const ORNEK_ADRESLER = {
  ulkeYoneticisi: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  apartmanYoneticisi: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  ankaraGorevlisi: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
  izmirGorevlisi: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
  istanbulGorevlisi: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
  kulupYoneticisi: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc",
  secmen: "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
};

export const ornekSecimler = [
  {
    id: 1,
    ad: "Haziran Genel Kurulu – Çınar Apartmanı",
    yonetici: ORNEK_ADRESLER.apartmanYoneticisi,
    baslangic: simdi - 2 * SAAT,
    bitis: simdi + 22 * SAAT,
    iptal: false,
    bolgeler: [
      { id: 1, ad: "Apartman Sakinleri", gorevli: null, secmenSayisi: 24, yayinlananSayisi: 24, listeTutarli: true },
    ],
    pusulalar: [
      {
        id: 1,
        baslik: "Apartman Yöneticisi Seçimi",
        tur: "aday",
        secenekler: ["Ali Yılmaz", "Ayşe Demir", "Mehmet Kaya"],
        bolgeler: [],
        toplamOy: 15,
        sonuclar: [5, 7, 3],
        bolgeSonuclari: { 1: [5, 7, 3] },
      },
      {
        id: 2,
        baslik: "Asansör yapılsın mı?",
        tur: "referandum",
        secenekler: ["Evet", "Hayır", "Çekimser"],
        bolgeler: [],
        toplamOy: 14,
        sonuclar: [8, 4, 2],
        bolgeSonuclari: { 1: [8, 4, 2] },
      },
      {
        id: 3,
        baslik: "Aylık aidat 750 TL'ye çıkarılsın mı?",
        tur: "referandum",
        secenekler: ["Evet", "Hayır"],
        bolgeler: [],
        toplamOy: 13,
        sonuclar: [4, 9],
        bolgeSonuclari: { 1: [4, 9] },
      },
    ],
  },
  {
    id: 2,
    ad: "2028 Genel Seçimi (Demo)",
    yonetici: ORNEK_ADRESLER.ulkeYoneticisi,
    baslangic: simdi - 3 * GUN,
    bitis: simdi - 2 * GUN,
    iptal: false,
    bolgeler: [
      { id: 2, ad: "Ankara 1", gorevli: ORNEK_ADRESLER.ankaraGorevlisi, secmenSayisi: 1240, yayinlananSayisi: 1240, listeTutarli: true },
      { id: 3, ad: "İzmir 1", gorevli: ORNEK_ADRESLER.izmirGorevlisi, secmenSayisi: 980, yayinlananSayisi: 980, listeTutarli: true },
      { id: 4, ad: "İstanbul 1", gorevli: ORNEK_ADRESLER.istanbulGorevlisi, secmenSayisi: 1610, yayinlananSayisi: 1610, listeTutarli: true },
    ],
    pusulalar: [
      {
        id: 4,
        baslik: "Cumhurbaşkanlığı",
        tur: "aday",
        secenekler: ["Deniz Akın", "Selin Arslan", "Burak Yıldız"],
        bolgeler: [],
        toplamOy: 2715,
        sonuclar: [1210, 1170, 335],
        bolgeSonuclari: { 2: [380, 420, 95], 3: [310, 280, 90], 4: [520, 470, 150] },
      },
      {
        id: 5,
        baslik: "Milletvekili – Ankara 1",
        tur: "aday",
        secenekler: ["Mavi Parti", "Yeşil Parti", "Turuncu Parti", "Bağımsız – Elif Çelik"],
        bolgeler: [2],
        toplamOy: 890,
        sonuclar: [300, 350, 180, 60],
        bolgeSonuclari: { 2: [300, 350, 180, 60] },
      },
      {
        id: 6,
        baslik: "Milletvekili – İzmir 1",
        tur: "aday",
        secenekler: ["Mavi Parti", "Yeşil Parti", "Turuncu Parti"],
        bolgeler: [3],
        toplamOy: 680,
        sonuclar: [260, 250, 170],
        bolgeSonuclari: { 3: [260, 250, 170] },
      },
      {
        id: 7,
        baslik: "Milletvekili – İstanbul 1",
        tur: "aday",
        secenekler: ["Mavi Parti", "Yeşil Parti", "Turuncu Parti", "Bağımsız – Can Öztürk"],
        bolgeler: [4],
        toplamOy: 1135,
        sonuclar: [430, 390, 250, 65],
        bolgeSonuclari: { 4: [430, 390, 250, 65] },
      },
    ],
  },
  {
    id: 3,
    ad: "Bilgisayar Kulübü 2027 Başkanlık Seçimi",
    yonetici: ORNEK_ADRESLER.kulupYoneticisi,
    baslangic: simdi + 2 * GUN,
    bitis: simdi + 3 * GUN,
    iptal: false,
    bolgeler: [
      { id: 5, ad: "Kulüp Üyeleri", gorevli: null, secmenSayisi: 48, yayinlananSayisi: 30, listeTutarli: false },
    ],
    pusulalar: [
      {
        id: 8,
        baslik: "Kulüp Başkanı",
        tur: "aday",
        secenekler: ["Zeynep Koç", "Emre Şahin"],
        bolgeler: [],
        toplamOy: 0,
        sonuclar: [0, 0],
        bolgeSonuclari: {},
      },
      {
        id: 9,
        baslik: "Dönemlik aidat 100 TL olsun mu?",
        tur: "referandum",
        secenekler: ["Evet", "Hayır"],
        bolgeler: [],
        toplamOy: 0,
        sonuclar: [0, 0],
        bolgeSonuclari: {},
      },
    ],
  },
  {
    id: 4,
    ad: "Lale Sitesi Yönetim Kurulu Seçimi",
    yonetici: ORNEK_ADRESLER.apartmanYoneticisi,
    baslangic: simdi + 5 * GUN,
    bitis: simdi + 6 * GUN,
    iptal: true,
    bolgeler: [],
    pusulalar: [],
  },
];

/** Örnek seçmen: Çınar Apartmanı'nda kayıtlı, yönetici seçiminde oyunu kullanmış. */
export const ornekSecmen = {
  adres: ORNEK_ADRESLER.secmen,
  kayitliBolgeler: { 1: 1 }, // seçimId → bölgeId
  oyKullandigiPusulalar: [1],
};

/** Örnek kayıt notları (şeffaflık paneli için), seçim 2. */
export const ornekKayitNotlari = {
  2: [
    { zaman: simdi - 6 * GUN, tur: "Seçim oluşturuldu", ayrinti: "2028 Genel Seçimi (Demo)", kim: ORNEK_ADRESLER.ulkeYoneticisi },
    { zaman: simdi - 6 * GUN + 120, tur: "Bölge eklendi", ayrinti: "Ankara 1, İzmir 1, İstanbul 1", kim: ORNEK_ADRESLER.ulkeYoneticisi },
    { zaman: simdi - 6 * GUN + 300, tur: "Görevli atandı", ayrinti: "3 bölgeye birer görevli", kim: ORNEK_ADRESLER.ulkeYoneticisi },
    { zaman: simdi - 6 * GUN + 600, tur: "Pusula eklendi", ayrinti: "Cumhurbaşkanlığı ve 3 milletvekili pusulası", kim: ORNEK_ADRESLER.ulkeYoneticisi },
    { zaman: simdi - 5 * GUN, tur: "Seçmen listesi yayınlandı", ayrinti: "Ankara 1 · 1.240 seçmen", kim: ORNEK_ADRESLER.ankaraGorevlisi },
    { zaman: simdi - 5 * GUN + 900, tur: "Seçmen listesi yayınlandı", ayrinti: "İzmir 1 · 980 seçmen", kim: ORNEK_ADRESLER.izmirGorevlisi },
    { zaman: simdi - 4 * GUN, tur: "Seçmen listesi yayınlandı", ayrinti: "İstanbul 1 · 1.610 seçmen", kim: ORNEK_ADRESLER.istanbulGorevlisi },
    { zaman: simdi - 3 * GUN, tur: "Oylama başladı", ayrinti: "Ayarlar kilitlendi", kim: null },
    { zaman: simdi - 2 * GUN, tur: "Oylama bitti", ayrinti: "5.420 oy kullanıldı", kim: null },
  ],
};

/** Örnek oy makbuzu ("Oyumu doğrula" sayfası için). */
export const ornekOyMakbuzu = {
  islemKodu: "0x8f3c2a7d9b1e4f6a0c5d8e2b7a9f1c3e5d7b9a1c3e5f7a9b1d3c5e7f9a1b3c5d",
  blokNumarasi: 1284,
  zaman: simdi - 2 * SAAT + 840,
  secimId: 1,
  pusulaId: 1,
  bolgeId: 1,
  secenekNo: 1,
  secmen: ORNEK_ADRESLER.secmen,
};
