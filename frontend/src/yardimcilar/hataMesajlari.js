// Blokzincir ve cüzdan hatalarını anlaşılır Türkçe mesajlara çevirir.
// Sözleşme bir kuralı çiğneyen işlemi reddettiğinde hatanın ADINI döndürür
// (ör. "ZatenOyKullanildi"); burada her adın kullanıcıya gösterilecek karşılığı var.

const SOZLESME_HATALARI = {
  // Seçim
  AdBosOlamaz: "Ad boş bırakılamaz.",
  BaslangicGelecekteOlmali: "Başlangıç zamanı gelecekte olmalı.",
  BitisBaslangictanSonraOlmali: "Bitiş zamanı başlangıçtan sonra olmalı.",
  SecimBulunamadi: "Böyle bir seçim yok.",
  YalnizcaYonetici: "Bu işlemi yalnızca seçimin yöneticisi yapabilir.",
  SecimBasladi: "Oylama başladı; seçim ayarları artık kilitli ve değiştirilemez.",
  SecimIptalEdilmis: "Bu seçim iptal edilmiş.",
  // Bölge
  BolgeBulunamadi: "Böyle bir bölge yok.",
  BolgeBaskaSecimde: "Bu bölge başka bir seçime ait.",
  YalnizcaBolgeYetkilisi: "Bu bölgede yalnızca seçimin yöneticisi veya bölgenin görevlisi işlem yapabilir.",
  // Seçmen listesi
  SecmenSayisiSifirOlamaz: "Seçmen listesi boş olamaz.",
  ListeBaslatilmadi: "Önce seçmen listesi başlatılmalı.",
  FazlaSecmenYayinlandi: "Beyan edilen seçmen sayısından fazla adres yüklenemez.",
  GecersizSecmenAdresi: "Listede geçersiz (sıfır) bir adres var.",
  SecmenZatenKayitli: "Listedeki bir adres bu bölgeye zaten kayıtlı; aynı adres iki kez eklenemez.",
  SecmenBaskaBolgedeKayitli: "Listedeki bir adres bu seçimin başka bir bölgesinde zaten kayıtlı; bir seçmen yalnızca bir bölgeye kaydedilebilir.",
  // Pusula
  BaslikBosOlamaz: "Pusula başlığı boş bırakılamaz.",
  GecersizSecenekSayisi: "Pusulada 2 ile 50 arasında seçenek olmalı.",
  SecenekBosOlamaz: "Boş seçenek olamaz.",
  AyniSecenekIkiKez: "Aynı seçenek iki kez yazılamaz (büyük/küçük harf farkı aynı seçenek sayılır).",
  MetinCokUzun: "Ad, başlık ya da seçenek çok uzun: en fazla 200 bayt olabilir (Türkçe harflerin bir kısmı 2 bayt sayılır).",
  CokFazlaBolge: "Bir seçimde en fazla 100 bölge olabilir.",
  CokFazlaPusula: "Bir seçimde en fazla 100 pusula olabilir.",
  AyniBolgeIkiKez: "Pusulanın bölge listesinde aynı bölge iki kez olamaz.",
  GecersizBitisZamani: "Bitiş zamanı geçerli bir tarih değil (çok ileri bir tarih seçilmiş).",
  PusulaBulunamadi: "Böyle bir pusula yok.",
  // Oy
  OylamaHenuzBaslamadi: "Oylama henüz başlamadı.",
  OylamaBitti: "Oylama süresi doldu; artık oy verilemez.",
  GecersizSecenek: "Geçersiz seçenek.",
  PusulaBuBolgedeGecersiz: "Bu pusula sizin bölgenizde geçerli değil.",
  ListeTamamlanmamis: "Seçimin tüm bölgelerinin seçmen listesi tamamlanmadığı için oy kullanılamıyor.",
  ListedeYok: "Bu cüzdan, bu seçimin seçmen listesinde kayıtlı değil.",
  ZatenOyKullanildi: "Bu pusulada zaten oy kullandınız. Her pusulada yalnızca bir kez oy verilebilir.",
  // Gizli oy (kapalı zarf)
  GecersizAcmaSuresi: "Zarf açma süresi 1 saat ile 30 gün arasında olmalı.",
  GizliSecimdeZarfKullanin: "Bu seçim kapalı zarf yöntemiyle oylanıyor; oy doğrudan verilmez, zarf atılır. Sayfayı yenileyip tekrar deneyin.",
  AcikSecimdeZarfYok: "Bu seçim açık oylu; zarf işlemi yapılmaz.",
  ZarfBosOlamaz: "Zarf hazırlanamadı. Sayfayı yenileyip tekrar deneyin.",
  ZarfAcmaZamaniDegil: "Zarflar yalnızca oylama bittikten sonra, açma süresi içinde açılabilir.",
  ZarfYok: "Bu seçmenin bu pusulada zarfı yok.",
  ZarfZatenAcildi: "Bu zarf zaten açılmış; oy sayıldı.",
  ZarfUyusmuyor: "Açma kodu bu zarfla uyuşmuyor. Kodu makbuzdan eksiksiz kopyaladığınızdan emin olun.",
};

/**
 * Bir hatayı kullanıcıya gösterilecek Türkçe metne çevirir.
 * @param {any} hata  ethers veya cüzdandan gelen hata
 * @param {import("ethers").Interface} [arayuz]  sözleşmenin arayüzü (hata adını çözmek için)
 */
/** Kullanıcıya olduğu gibi gösterilecek bir hata (önüne "İşlem başarısız oldu…" eklenmez). */
export function bilgiHatasi(mesaj) {
  const hata = new Error(mesaj);
  hata.kullaniciMesaji = true;
  return hata;
}

/** Hata, kullanıcının işlemi cüzdanda reddetmesinden mi kaynaklanıyor? (4001 / ACTION_REJECTED, iç içe gelse de) */
export function reddedildiMi(hata) {
  return hata?.code === "ACTION_REJECTED" || hata?.code === 4001 || hata?.info?.error?.code === 4001 || hata?.error?.code === 4001;
}

export function hataMesaji(hata, arayuz) {
  // İşlem gönderildi ama süre içinde onaylanmadı: başarısız DEĞİL, durumu belirsiz
  if (hata?.name === "IslemBeklemede")
    return hata.agda
      ? `İşleminiz gönderildi ama henüz bloğa eklenmedi. Bu, işlemin başarısız olduğu anlamına gelmez; ağ yoğun olabilir. Aynı işlemi yeniden göndermeyin; durumunu biraz sonra kontrol edin. İşlem kodu: ${hata.islemKodu}`
      : `İşleminiz gönderildi ama blokzincir düğümü bu işlemi şu an göstermiyor. Kaydedilip kaydedilmediği henüz bilinmiyor; yeniden göndermeden önce durumunu kontrol edin. İşlem kodu: ${hata.islemKodu}`;
  if (hata?.geriCevrildi) return hata.message;
  // Sitenin kendisinin ürettiği, kullanıcıya doğrudan gösterilecek açıklamalar
  if (hata?.kullaniciMesaji) return hata.message;

  // Kullanıcı cüzdanda "Reddet"e bastı
  if (reddedildiMi(hata)) return "İşlemi cüzdanınızda reddettiniz. Hiçbir şey kaydedilmedi.";

  // Sözleşme kuralı: hatanın adını bul
  const ad = hata?.revert?.name;
  if (ad && SOZLESME_HATALARI[ad]) return SOZLESME_HATALARI[ad];
  const veri = hata?.data ?? hata?.info?.error?.data?.data ?? hata?.info?.error?.data ?? hata?.error?.data;
  if (arayuz && typeof veri === "string" && veri.startsWith("0x")) {
    try {
      const cozulen = arayuz.parseError(veri);
      if (cozulen && SOZLESME_HATALARI[cozulen.name]) return SOZLESME_HATALARI[cozulen.name];
    } catch {
      /* çözülemedi, aşağıdaki genel mesajlara geç */
    }
  }

  const metin = `${hata?.shortMessage ?? ""} ${hata?.message ?? ""}`.toLowerCase();
  if (metin.includes("nonce"))
    return "Cüzdanınız demo ağının yeniden başlatıldığını fark etmedi (eski işlem sayacını hatırlıyor). Demoyu-Baslat.cmd dosyasını yeniden çalıştırın (ya da blockchain klasöründe \"npm run demo:sayac\"), sonra tekrar deneyin.";
  if (metin.includes("insufficient funds")) return "Cüzdanınızda işlem ücretini ödeyecek kadar ETH yok.";
  if (metin.includes("failed to fetch"))
    return "Demo blokzincirine ulaşılamadı. \"npm run demo:dugum\" komutunun çalıştığından emin olun.";

  // Bilinmeyen hata: cüzdanın verdiği asıl mesajı da göster (sorun gidermek için)
  console.error("İşlem hatası:", hata);
  const ic = hata?.info?.error ?? hata?.error;
  const ayrinti = [hata?.shortMessage ?? hata?.message, ic?.message, ic?.data?.message].filter(Boolean).join(" | ");
  return `İşlem başarısız oldu. Cüzdanın verdiği ayrıntı: ${ayrinti || "bilinmeyen hata"}`;
}
