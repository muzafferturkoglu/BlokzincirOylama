// SANDIK DEMOSU · ORTAK PARÇALAR
// -----------------------------------------------------------------------------
// Demo kurulumu (kur.js) ve çalışan demoya sonradan ekleme (universite-ekle.js) bu parçaları kullanır.
//
// 6 SANDIKLI ÖRNEK: "Öğrenci Konseyi Seçimi" – her fakülte bir sandık (toplam 520 kayıtlı seçmen):
//   Pusulalar: "Öğrenci konseyi başkanı" (3 aday) · "Kampüse yeni kütüphane yapılsın mı?" (Evet/Hayır)
//   Mühendislik, Tıp, Hukuk, İktisat : iki pusulanın tutanağı da KESİNLEŞTİ
//   Eğitim                            : başkan pusulasında iki üye FARKLI sayı girdi → UYUŞMAZLIK
//                                       (kurulun üçüncü üyesi #12; referandum tutanağı kesin)
//   Fen-Edebiyat                      : iki pusulada da yalnızca bir üye girdi → 1/2 ONAY.
//                                       Kurulun diğer üyesi #9 (MetaMask'teki demo hesabı) aynı sayıları
//                                       girince kesinleşir: başkan 35 · 33 · 22 (3 geçersiz), kütüphane 58 · 32 (3 geçersiz)
// -----------------------------------------------------------------------------

export const GUN = 24 * 60 * 60;
export const ADAY_SECIMI = 0;
export const REFERANDUM = 1;
export const TUM_SANDIKLAR = [];
export const BELGE_YOK = "0x" + "0".repeat(64);

/** İşlemi gönderir ve bloğa girmesini bekler. */
export const bekle = async (islem) => (await islem).wait();

/**
 * Zincir saati hedefe gelene kadar bekler. Her saniye bir boş blok üretilir; saat İLERİ SARILMAZ
 * (çalışan bir demoda diğer seçimlerin saatleri değişmesin diye).
 */
export async function zincirSaatiniBekle({ provider, time }, hedef, etiket) {
  for (;;) {
    await provider.request({ method: "evm_mine", params: [] });
    const simdi = await time.latest();
    if (simdi >= hedef) break;
    process.stdout.write(`\r   ${etiket} bitiyor… ${hedef - simdi} sn   `);
    await new Promise((r) => setTimeout(r, 1000));
  }
  process.stdout.write(`\r   ${etiket} bitti.                          \n`);
}

const FAKULTELER = [
  // [sandık adı, kayıtlı seçmen, kurul (hesap sıra numaraları)]
  ["Mühendislik Fakültesi", 120, [1, 2]],
  ["Tıp Fakültesi", 80, [3, 4]],
  ["Hukuk Fakültesi", 60, [5, 6]],
  ["İktisat Fakültesi", 90, [7, 8]],
  ["Eğitim Fakültesi", 70, [10, 11, 12]],
  ["Fen-Edebiyat Fakültesi", 100, [13, 9]],
];

/** 6 sandıklı üniversite seçimini kurar (oylama başlamadan önce çağrılmalı). */
export async function universiteSecimiKur(platform, h, baslangic, bitis) {
  const yonetici = platform.connect(h[0]);
  await bekle(yonetici.sandikliSecimOlustur("Öğrenci Konseyi Seçimi", baslangic, bitis, 2 * GUN, 2));
  const secimId = Number(await platform.secimSayisi());
  for (const [ad, secmen, kurul] of FAKULTELER)
    await bekle(yonetici.sandikEkle(secimId, ad, secmen, kurul.map((i) => h[i].address)));
  const [muh, tip, huk, ikt, egt, fen] = (await platform.secimSandiklari(secimId)).map(Number);
  await bekle(
    yonetici.pusulaEkle(secimId, "Öğrenci konseyi başkanı", ADAY_SECIMI, ["Deniz Aksoy", "Selin Kara", "Emre Şahin"], TUM_SANDIKLAR),
  );
  await bekle(yonetici.pusulaEkle(secimId, "Kampüse yeni kütüphane yapılsın mı?", REFERANDUM, ["Evet", "Hayır"], TUM_SANDIKLAR));
  const [baskan, kutuphane] = (await platform.secimPusulalari(secimId)).map(Number);
  return { secimId, sandik: { muh, tip, huk, ikt, egt, fen }, pusula: { baskan, kutuphane } };
}

/** Oylama bittikten sonra üniversite seçiminin tutanaklarını girer (bkz. dosya başındaki açıklama). */
export async function universiteTutanaklari(platform, h, { sandik: s, pusula: p }) {
  const gir = (hesap, pusula, sandik, oylar, gecersiz) =>
    bekle(platform.connect(h[hesap]).tutanakGir(pusula, sandik, oylar, gecersiz, BELGE_YOK));
  // Başkan: [Deniz, Selin, Emre] · geçersiz      Kütüphane: [Evet, Hayır] · geçersiz
  const kesin = [
    [s.muh, [1, 2], [48, 39, 21], 3, [70, 38], 3],
    [s.tip, [3, 4], [22, 31, 18], 1, [45, 25], 2],
    [s.huk, [5, 6], [19, 17, 15], 2, [28, 23], 2],
    [s.ikt, [7, 8], [30, 28, 20], 2, [41, 37], 2],
  ];
  for (const [sandik, uyeler, baskanOy, baskanGecersiz, kutuphaneOy, kutuphaneGecersiz] of kesin)
    for (const uye of uyeler) {
      await gir(uye, p.baskan, sandik, baskanOy, baskanGecersiz);
      await gir(uye, p.kutuphane, sandik, kutuphaneOy, kutuphaneGecersiz);
    }
  // Eğitim: başkan pusulasında uyuşmazlık, kütüphane kesin
  await gir(10, p.baskan, s.egt, [25, 20, 14], 1);
  await gir(11, p.baskan, s.egt, [25, 21, 14], 1);
  await gir(10, p.kutuphane, s.egt, [40, 19], 1);
  await gir(11, p.kutuphane, s.egt, [40, 19], 1);
  // Fen-Edebiyat: yalnızca bir üye girdi (1/2 onay); #9 tamamlayabilir
  await gir(13, p.baskan, s.fen, [35, 33, 22], 3);
  await gir(13, p.kutuphane, s.fen, [58, 32], 3);
}
