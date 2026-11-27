// SEÇİM OLUŞTUR: yeni seçim formu.
// Form, kuralları sözleşmeyle aynı şekilde önceden kontrol eder. "Oluştur"a basılınca
// seçim, bölgeler, görevliler ve pusulalar SIRAYLA blokzincire kaydedilir; her biri
// ayrı bir işlemdir ve cüzdanda ayrı ayrı onaylanır.

import { ArrowRight, Check, Circle, Eye, LoaderCircle, Lock, X } from "lucide-react";
import { useEffect, useState } from "react";
import { SABLONLAR } from "../yardimcilar/sablonlar.js";
import { Link } from "react-router";
import { HataKutusu, CamEtiket } from "../bilesenler/Ortak.jsx";
import { secimFormunuDogrula, secenekleriAyir, adresMi, EN_FAZLA_SECENEK } from "../yardimcilar/dogrulama.js";
import { simdikiZaman, zincirSaatiniOku } from "../veri/kaynak.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { cuzdanlaCalistir } from "../veri/cuzdan.js";
import { hataMesaji } from "../yardimcilar/hataMesajlari.js";
import { tarihSaat, sureMetni } from "../yardimcilar/bicim.js";

const TUR_NO = { aday: 0, referandum: 1 }; // sözleşmedeki PusulaTuru sırası

/** Bir işlem makbuzundaki "…Eklendi/Olusturuldu" notundan yeni kaydın numarasını okur. */
function olaydanNumara(arayuz, makbuz, olayAdi) {
  for (const kayit of makbuz.logs) {
    try {
      const olay = arayuz.parseLog(kayit);
      if (olay?.name === olayAdi) return Number(olay.args[0]);
    } catch {
      /* başka sözleşmenin notu */
    }
  }
  throw new Error(`${olayAdi} notu bulunamadı`);
}

/** Tek bir işlemi cüzdanla gönderir, onaylanmasını bekler ve makbuzu + arayüzü döndürür. */
async function islemGonder(cagri) {
  let arayuz;
  const islem = await cuzdanlaCalistir((sozlesme) => {
    arayuz = sozlesme.interface;
    return cagri(sozlesme);
  });
  const makbuz = await islem.wait();
  return { makbuz, arayuz };
}

// datetime-local kutusunun beklediği "2026-11-22T10:00" biçimi
function kutuBicimi(saniye) {
  const t = new Date(saniye * 1000);
  t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
  return t.toISOString().slice(0, 16);
}
const saniyeye = (kutuDegeri) => (kutuDegeri ? Math.floor(new Date(kutuDegeri).getTime() / 1000) : 0);

const yeniPusula = (tur = "aday") => ({
  baslik: "",
  tur,
  seceneklerMetni: tur === "referandum" ? "Evet\nHayır" : "",
  cekimser: false,
  tumBolgeler: true,
  bolgeler: [], // seçilen bölgelerin sırası
});

export default function SecimOlustur() {
  const yarin = simdikiZaman() + 24 * 60 * 60;
  const [ad, setAd] = useState("");
  const [baslangic, setBaslangic] = useState(kutuBicimi(yarin - (yarin % 3600)));
  const [bitis, setBitis] = useState(kutuBicimi(yarin - (yarin % 3600) + 8 * 3600));
  const [bolgeler, setBolgeler] = useState([{ ad: "Genel", gorevli: "" }]);
  const [pusulalar, setPusulalar] = useState([yeniPusula()]);
  const [denendi, setDenendi] = useState(false);
  const [zincirSaati, setZincirSaati] = useState(null);
  const [kurulum, setKurulum] = useState(null); // { adimlar: [{ad, durum}], secimId, hata }
  const [sablon, setSablon] = useState(null); // seçilen şablonun anahtarı
  const [gizli, setGizli] = useState(false); // gizli oy (kapalı zarf)
  const [acmaSaat, setAcmaSaat] = useState(24); // gizli oyda zarf açma süresi (saat)
  const { adres, agDogru, cuzdanVar, bagla, agiDegistir } = useCuzdan();

  // Blokzincirin saatini oku (demo ağında saat ileri sarılmış olabilir) ve
  // varsayılan saatleri ona göre "zincir saatine göre yarın" olarak ayarla.
  useEffect(() => {
    zincirSaatiniOku()
      .then((s) => {
        setZincirSaati(s);
        const ertesi = s + 24 * 3600 - ((s + 24 * 3600) % 3600);
        setBaslangic(kutuBicimi(ertesi));
        setBitis(kutuBicimi(ertesi + 8 * 3600));
      })
      .catch(() => {});
  }, []);

  // ---- Form verisini kurallara göre kontrol et ----
  const pusulaSecenekleri = (p) => {
    const liste = secenekleriAyir(p.seceneklerMetni);
    return p.tur === "referandum" && p.cekimser && !liste.includes("Çekimser") ? [...liste, "Çekimser"] : liste;
  };
  const hatalar = secimFormunuDogrula(
    {
      ad,
      baslangic: saniyeye(baslangic),
      bitis: saniyeye(bitis),
      bolgeler: bolgeler.map((b) => b.ad),
      pusulalar: pusulalar.map((p) => ({ baslik: p.baslik, secenekler: pusulaSecenekleri(p) })),
    },
    simdikiZaman(),
  );
  bolgeler.forEach((b, i) => {
    if (b.gorevli.trim() && !adresMi(b.gorevli)) hatalar.push(`${i + 1}. bölgenin görevli adresi geçerli bir cüzdan adresi değil.`);
  });
  pusulalar.forEach((p, i) => {
    if (!p.tumBolgeler && p.bolgeler.length === 0) hatalar.push(`${i + 1}. pusula için en az bir bölge seçilmeli.`);
  });

  // Seçimi kurmak birkaç ayrı işlem gerektirir (sözleşmede her adım ayrı işlev)
  const islemSayisi = 1 + bolgeler.length + bolgeler.filter((b) => b.gorevli.trim()).length + pusulalar.length;

  // ---- Değişiklik yardımcıları ----
  const bolgeDegistir = (i, alan, deger) => setBolgeler(bolgeler.map((b, j) => (j === i ? { ...b, [alan]: deger } : b)));
  const pusulaDegistir = (i, degisiklik) => setPusulalar(pusulalar.map((p, j) => (j === i ? { ...p, ...degisiklik } : p)));
  const bolgeSil = (i) => {
    setBolgeler(bolgeler.filter((_, j) => j !== i));
    // Silinen bölgeyi pusulalardan da çıkar, sonraki bölgelerin sırasını kaydır
    setPusulalar(pusulalar.map((p) => ({ ...p, bolgeler: p.bolgeler.filter((b) => b !== i).map((b) => (b > i ? b - 1 : b)) })));
  };

  // ---- Blokzincire kaydet ----
  const adimiGuncelle = (i, degisiklik) =>
    setKurulum((k) => ({ ...k, adimlar: k.adimlar.map((a, j) => (j === i ? { ...a, ...degisiklik } : a)) }));

  const olustur = async () => {
    // Yapılacak işlemlerin listesi (ekranda ilerleme olarak gösterilir)
    const gorevliler = bolgeler.map((b, i) => ({ ...b, sira: i })).filter((b) => b.gorevli.trim());
    const adimlar = [
      { ad: `Seçim: ${ad.trim()}${gizli ? " (kapalı zarf)" : ""}` },
      ...bolgeler.map((b) => ({ ad: `Bölge: ${b.ad.trim()}` })),
      ...gorevliler.map((b) => ({ ad: `Görevli: ${b.ad.trim()}` })),
      ...pusulalar.map((p) => ({ ad: `Pusula: ${p.baslik.trim()}` })),
    ].map((a) => ({ ...a, durum: "bekliyor" }));
    setKurulum({ adimlar, secimId: null, hata: null });

    let sira = 0;
    const calistir = async (cagri) => {
      adimiGuncelle(sira, { durum: "imza" });
      const sonuc = await islemGonder(cagri);
      adimiGuncelle(sira, { durum: "tamam" });
      sira++;
      return sonuc;
    };

    let arayuz;
    try {
      // 1) Seçim
      const s = await calistir((c) =>
        gizli
          ? c.gizliSecimOlustur(ad.trim(), saniyeye(baslangic), saniyeye(bitis), acmaSaat * 3600)
          : c.secimOlustur(ad.trim(), saniyeye(baslangic), saniyeye(bitis)),
      );
      arayuz = s.arayuz;
      const secimId = olaydanNumara(arayuz, s.makbuz, "SecimOlusturuldu");
      setKurulum((k) => ({ ...k, secimId }));

      // 2) Bölgeler (formdaki sıra → zincirdeki bölge numarası)
      const bolgeNumaralari = [];
      for (const b of bolgeler) {
        const r = await calistir((c) => c.bolgeEkle(secimId, b.ad.trim()));
        bolgeNumaralari.push(olaydanNumara(arayuz, r.makbuz, "BolgeEklendi"));
      }

      // 3) Görevliler
      for (const b of gorevliler) {
        await calistir((c) => c.bolgeGorevlisiAta(bolgeNumaralari[b.sira], b.gorevli.trim()));
      }

      // 4) Pusulalar
      for (const p of pusulalar) {
        const gecerli = p.tumBolgeler ? [] : p.bolgeler.map((i) => bolgeNumaralari[i]);
        await calistir((c) => c.pusulaEkle(secimId, p.baslik.trim(), TUR_NO[p.tur], pusulaSecenekleri(p), gecerli));
      }
    } catch (hata) {
      adimiGuncelle(sira, { durum: "hata" });
      setKurulum((k) => ({ ...k, hata: hataMesaji(hata, arayuz) }));
    }
  };

  const gonder = (e) => {
    e.preventDefault();
    setDenendi(true);
    if (hatalar.length === 0 && adres && agDogru) olustur();
  };

  const kurulumSuruyor = kurulum && !kurulum.hata && kurulum.adimlar.some((a) => a.durum !== "tamam");
  const kurulumBitti = kurulum && kurulum.adimlar.every((a) => a.durum === "tamam");

  // Şablon: formu örnek bir seçimle doldurur (saatler zincir saatine göre "yarın")
  const sablonUygula = (sb) => {
    const s = zincirSaati ?? simdikiZaman();
    const ertesi = s + 24 * 3600 - ((s + 24 * 3600) % 3600);
    setAd(sb.secimAdi);
    setBaslangic(kutuBicimi(ertesi));
    setBitis(kutuBicimi(ertesi + sb.sureSaat * 3600));
    setBolgeler(sb.bolgeler.map((b) => ({ ...b })));
    setPusulalar(sb.pusulalar.map((pu) => ({ ...pu, bolgeler: [...pu.bolgeler] })));
    setDenendi(false);
    setGizli(Boolean(sb.gizli));
    setSablon(sb.anahtar);
  };

  return (
    <>
      <div className="sayfa-basligi">
        <h1>Seçim oluştur</h1>
        <p>Seçimi kuran kişi o seçimin yöneticisi olur. Oylama başladığında tüm ayarlar kilitlenir.</p>
      </div>

      <section className="sablonlar" aria-label="Hazır şablonlar">
        <div className="etiket-mono soluk">Hızlı başlangıç · bir şablon seçin, sonra istediğiniz gibi düzenleyin</div>
        <div className="sablon-izgarasi">
          {SABLONLAR.map((sb) => (
            <button
              key={sb.anahtar}
              type="button"
              className={`sablon-karti${sablon === sb.anahtar ? " secili" : ""}`}
              onClick={() => sablonUygula(sb)}
              disabled={Boolean(kurulum)}
              aria-pressed={sablon === sb.anahtar}
            >
              <span className="sablon-simge" aria-hidden="true"><sb.simge className="ikon" /></span>
              <span className="sablon-ad">{sb.ad}</span>
              <span className="sablon-aciklama">{sb.aciklama}</span>
              {sablon === sb.anahtar && <span className="sablon-tik" aria-hidden="true"><Check className="ikon" strokeWidth={3} /></span>}
            </button>
          ))}
        </div>
      </section>

      <form key={sablon ?? "bos"} onSubmit={gonder} noValidate>
        {/* ---------- 1. Genel bilgiler ---------- */}
        <section className="kart">
          <h2 className="numarali-baslik"><span>01</span>Genel bilgiler</h2>
          <div className="alan">
            <label htmlFor="ad">Seçimin adı</label>
            <input id="ad" type="text" value={ad} onChange={(e) => setAd(e.target.value)} placeholder="ör. Haziran Genel Kurulu" />
          </div>
          <div className="iki-sutun">
            <div className="alan">
              <label htmlFor="baslangic">Oylamanın başlangıcı</label>
              <input id="baslangic" type="datetime-local" value={baslangic} onChange={(e) => setBaslangic(e.target.value)} />
            </div>
            <div className="alan">
              <label htmlFor="bitis">Oylamanın bitişi</label>
              <input id="bitis" type="datetime-local" value={bitis} onChange={(e) => setBitis(e.target.value)} />
            </div>
          </div>
          <p className="aciklama soluk kucuk" style={{ margin: 0 }}>
            Saatler, oylama başlayana kadar değiştirilebilir. Başladıktan sonra yönetici dahil kimse değiştiremez.
            {zincirSaati && (
              <>
                {" "}
                Blokzincirin şu anki saati: <strong>{tarihSaat(zincirSaati)}</strong> (başlangıç bundan sonra olmalı).
              </>
            )}
          </p>

          <fieldset className="oy-turu" disabled={Boolean(kurulum)}>
            <legend>Oy türü</legend>
            <div className="oy-turu-secenekler">
              <label className={`oy-turu-kart${!gizli ? " secili" : ""}`}>
                <input type="radio" name="oy-turu" checked={!gizli} onChange={() => setGizli(false)} />
                <span className="oy-turu-simge" aria-hidden="true"><Eye className="ikon" /></span>
                <span>
                  <strong>Açık oy</strong>
                  <span className="soluk kucuk">
                    Oy verildiği anda sayılır. Her oy, cüzdan adresi ve seçimiyle zincirde herkese açıktır; ara sonuç
                    herkes tarafından hesaplanabilir.
                  </span>
                </span>
              </label>
              <label className={`oy-turu-kart${gizli ? " secili" : ""}`}>
                <input type="radio" name="oy-turu" checked={gizli} onChange={() => setGizli(true)} />
                <span className="oy-turu-simge" aria-hidden="true"><Lock className="ikon" /></span>
                <span>
                  <strong>Kapalı zarf</strong>
                  <span className="soluk kucuk">
                    Oylama sürerken seçimler kapalı zarfta durur; ara sonucu kimse göremez. Oylama bitince seçmenler
                    zarflarını açar ve oylar o zaman sayılır. Açılan zarfın seçimi herkese açık olur (anonimlik yoktur).
                  </span>
                </span>
              </label>
            </div>
            {gizli && (
              <div className="alan oy-turu-sure">
                <label htmlFor="acma-suresi">Zarf açma süresi</label>
                <select id="acma-suresi" value={acmaSaat} onChange={(e) => setAcmaSaat(Number(e.target.value))}>
                  <option value={1}>1 saat</option>
                  <option value={6}>6 saat</option>
                  <option value={24}>1 gün</option>
                  <option value={72}>3 gün</option>
                  <option value={168}>1 hafta</option>
                </select>
                <span className="aciklama">
                  Oylama bittikten sonra seçmenlerin zarflarını açabileceği süre. Bu sürede açılmayan zarf sayılmaz.
                </span>
              </div>
            )}
          </fieldset>
        </section>

        {/* ---------- 2. Bölgeler ---------- */}
        <section className="kart">
          <h2 className="numarali-baslik"><span>02</span>Bölgeler</h2>
          <p className="soluk kucuk">
            Apartman veya kulüp gibi küçük seçimlerde tek bölge yeterlidir. Ülke seçiminde her seçim çevresi bir bölgedir.
            Görevli isteğe bağlıdır; atanmazsa seçmen listesini yönetici yükler.
          </p>
          {bolgeler.map((b, i) => (
            <div className="alt-kart" key={i}>
              <div className="alt-kart-baslik">
                <strong>Bölge {i + 1}</strong>
                {bolgeler.length > 1 && (
                  <button type="button" className="dugme dugme-tehlike dugme-kucuk" onClick={() => bolgeSil(i)}>
                    Kaldır
                  </button>
                )}
              </div>
              <div className="iki-sutun">
                <div className="alan">
                  <label htmlFor={`bolge-${i}`}>Bölge adı</label>
                  <input id={`bolge-${i}`} type="text" value={b.ad} onChange={(e) => bolgeDegistir(i, "ad", e.target.value)} placeholder="ör. Ankara 1" />
                </div>
                <div className="alan">
                  <label htmlFor={`gorevli-${i}`}>Görevli adresi (isteğe bağlı)</label>
                  <input id={`gorevli-${i}`} type="text" value={b.gorevli} onChange={(e) => bolgeDegistir(i, "gorevli", e.target.value)} placeholder="0x…" />
                </div>
              </div>
            </div>
          ))}
          <button type="button" className="dugme dugme-ikincil bosluk-ust" onClick={() => setBolgeler([...bolgeler, { ad: "", gorevli: "" }])}>
            + Bölge ekle
          </button>
        </section>

        {/* ---------- 3. Pusulalar ---------- */}
        <section className="kart">
          <h2 className="numarali-baslik"><span>03</span>Pusulalar</h2>
          <p className="soluk kucuk">
            Her pusula ayrı bir oylamadır. Seçmen, bölgesinde geçerli her pusulaya birer oy verir.
          </p>
          {pusulalar.map((p, i) => (
            <div className="alt-kart" key={i}>
              <div className="alt-kart-baslik">
                <strong>Pusula {i + 1}</strong>
                {pusulalar.length > 1 && (
                  <button type="button" className="dugme dugme-tehlike dugme-kucuk" onClick={() => setPusulalar(pusulalar.filter((_, j) => j !== i))}>
                    Kaldır
                  </button>
                )}
              </div>
              <div className="iki-sutun">
                <div className="alan">
                  <label htmlFor={`baslik-${i}`}>Başlık</label>
                  <input id={`baslik-${i}`} type="text" value={p.baslik} onChange={(e) => pusulaDegistir(i, { baslik: e.target.value })} placeholder={p.tur === "referandum" ? "ör. Asansör yapılsın mı?" : "ör. Yönetici Seçimi"} />
                </div>
                <div className="alan">
                  <label htmlFor={`tur-${i}`}>Tür</label>
                  <select
                    id={`tur-${i}`}
                    value={p.tur}
                    onChange={(e) => pusulaDegistir(i, { tur: e.target.value, seceneklerMetni: e.target.value === "referandum" ? "Evet\nHayır" : "" })}
                  >
                    <option value="aday">Aday seçimi</option>
                    <option value="referandum">Referandum (Evet / Hayır)</option>
                  </select>
                </div>
              </div>

              {p.tur === "aday" ? (
                <div className="alan">
                  <label htmlFor={`secenek-${i}`}>Adaylar</label>
                  <textarea id={`secenek-${i}`} value={p.seceneklerMetni} onChange={(e) => pusulaDegistir(i, { seceneklerMetni: e.target.value })} placeholder={"Her satıra bir aday\nAli Yılmaz\nAyşe Demir"} />
                  <span className="aciklama">
                    Her satıra bir aday. En az 2, en fazla {EN_FAZLA_SECENEK}. Şu an: {secenekleriAyir(p.seceneklerMetni).length}
                  </span>
                </div>
              ) : (
                <div className="alan">
                  <span className="etiket">Seçenekler</span>
                  <div className="onay-kutulari">
                    <span>Evet · Hayır</span>
                    <label>
                      <input type="checkbox" checked={p.cekimser} onChange={(e) => pusulaDegistir(i, { cekimser: e.target.checked })} />
                      "Çekimser" seçeneği de olsun
                    </label>
                  </div>
                </div>
              )}

              <div className="alan" style={{ marginBottom: 0 }}>
                <span className="etiket">Geçerli olduğu bölgeler</span>
                <div className="onay-kutulari">
                  <label>
                    <input type="checkbox" checked={p.tumBolgeler} onChange={(e) => pusulaDegistir(i, { tumBolgeler: e.target.checked, bolgeler: [] })} />
                    Tüm bölgeler
                  </label>
                  {!p.tumBolgeler &&
                    bolgeler.map((b, j) => (
                      <label key={j}>
                        <input
                          type="checkbox"
                          checked={p.bolgeler.includes(j)}
                          onChange={(e) =>
                            pusulaDegistir(i, { bolgeler: e.target.checked ? [...p.bolgeler, j] : p.bolgeler.filter((x) => x !== j) })
                          }
                        />
                        {b.ad || `Bölge ${j + 1}`}
                      </label>
                    ))}
                </div>
              </div>
            </div>
          ))}
          <div className="satir bosluk-ust">
            <button type="button" className="dugme dugme-ikincil" onClick={() => setPusulalar([...pusulalar, yeniPusula("aday")])}>
              + Aday seçimi ekle
            </button>
            <button type="button" className="dugme dugme-ikincil" onClick={() => setPusulalar([...pusulalar, yeniPusula("referandum")])}>
              + Referandum ekle
            </button>
          </div>
        </section>

        {/* ---------- 4. Özet ve gönder ---------- */}
        <section className="kart">
          <h2 className="numarali-baslik"><span>04</span>Oluştur</h2>
          <p>
            Bu seçimi kurmak için cüzdanınızda <strong>{islemSayisi} işlemi</strong> sırayla onaylayacaksınız (seçim, bölgeler,
            görevliler ve pusulalar ayrı ayrı kaydedilir). Seçmen listeleri daha sonra Görevli panelinden yüklenir.
          </p>
          {/* Canlı önizleme: form değiştikçe güncellenir */}
          <div className="onizleme">
            <div className="onizleme-ust">
              <span className="etiket-mono">Önizleme · blokzincire böyle kaydedilecek</span>
              <span className={`rozet ${hatalar.length === 0 ? "rozet-durum-iyi" : "rozet-hazirlik"}`}>
                {hatalar.length === 0 ? "Kurallara uygun" : `${hatalar.length} eksik`}
              </span>
            </div>
            <div className="onizleme-ad">{ad.trim() || "Seçimin adı"}</div>
            {gizli && (
              <div className="etiket-mono soluk onizleme-tarih">
                <Lock className="ikon" aria-hidden="true" /> Kapalı zarf · zarflar oylama bitince {acmaSaat >= 24 ? `${acmaSaat / 24} gün` : `${acmaSaat} saat`} içinde açılır
              </div>
            )}
            <div className="onizleme-tarih etiket-mono soluk">
              {baslangic ? new Date(baslangic).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" }) : "—"}
              {" → "}
              {bitis ? new Date(bitis).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" }) : "—"}
              {baslangic && bitis && saniyeye(bitis) > saniyeye(baslangic) && (
                <> · {sureMetni(saniyeye(bitis) - saniyeye(baslangic))} sürecek</>
              )}
            </div>
            <div className="onizleme-bolgeler">
              {bolgeler.map((b, i) => (
                <span key={i} className="onizleme-cip">
                  {b.ad.trim() || `Bölge ${i + 1}`}
                  {b.gorevli.trim() && <span className="soluk"> · görevli atanacak</span>}
                </span>
              ))}
            </div>
            <div className="onizleme-pusulalar">
              {pusulalar.map((pu, i) => (
                <div key={i} className="onizleme-pusula">
                  <div className="onizleme-pusula-ust">
                    <strong>{pu.baslik.trim() || `Pusula ${i + 1}`}</strong>
                    <span className="etiket-mono soluk">{pu.tur === "referandum" ? "Referandum" : "Aday seçimi"}</span>
                  </div>
                  <ol>
                    {pusulaSecenekleri(pu).map((sec) => (
                      <li key={sec}>{sec}</li>
                    ))}
                  </ol>
                  <div className="etiket-mono soluk onizleme-gecerli">
                    {pu.tumBolgeler
                      ? "Tüm bölgelerde"
                      : pu.bolgeler.map((bi) => bolgeler[bi]?.ad.trim() || `Bölge ${bi + 1}`).join(", ") || "Bölge seçilmedi"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {denendi && hatalar.length > 0 && (
            <HataKutusu>
              <strong>Lütfen şunları düzeltin:</strong>
              <ul className="hata-listesi">
                {hatalar.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </HataKutusu>
          )}
          {denendi && hatalar.length === 0 && (!cuzdanVar || !adres || !agDogru) && (
            <div className="bilgi-kutusu uyari satir">
              <span>Form kurallara uygun. Seçimi kurmak için cüzdanınızı bağlayın; seçimi kuran hesap yönetici olur.</span>
              {cuzdanVar && !adres && (
                <button type="button" className="dugme" onClick={bagla}>
                  Cüzdan bağla
                </button>
              )}
              {cuzdanVar && adres && !agDogru && (
                <button type="button" className="dugme" onClick={agiDegistir}>
                  Demo ağına geç
                </button>
              )}
            </div>
          )}

          {kurulum && (
            <div className="alt-kart bosluk-ust">
              <strong>Blokzincire kaydediliyor</strong>
              <ol className="kurulum-adimlari">
                {kurulum.adimlar.map((a, i) => (
                  <li key={i} className={`adim-${a.durum}`}>
                    <span className="adim-simge" aria-hidden="true">
                      {{ bekliyor: <Circle className="ikon" />, imza: <LoaderCircle className="ikon don" />, tamam: <Check className="ikon" strokeWidth={3} />, hata: <X className="ikon" strokeWidth={3} /> }[a.durum]}
                    </span>
                    {a.ad}
                    {a.durum === "imza" && <span className="soluk kucuk"> · cüzdanda onaylayın</span>}
                  </li>
                ))}
              </ol>
              {kurulum.hata && (
                <HataKutusu>
                  {kurulum.hata}
                  {kurulum.secimId && (
                    <div className="kucuk bosluk-ust">
                      Seçim kısmen kuruldu. <Link to={`/secim/${kurulum.secimId}`}>Seçimi görüntüleyin</Link>; hazırlık aşamasında
                      eksikler tamamlanabilir veya seçim iptal edilebilir.
                    </div>
                  )}
                </HataKutusu>
              )}
              {kurulumBitti && (
                <div className="bilgi-kutusu basari">
                  <CamEtiket buyuk>Seçim blokzincire kaydedildi</CamEtiket>
                  <div style={{ marginTop: 10 }} />
                  Siz bu seçimin yöneticisisiniz.{" "}
                  <Link to={`/secim/${kurulum.secimId}`}>Seçime git <ArrowRight className="ikon" aria-hidden="true" /></Link>
                  <div className="kucuk">
                    Sıradaki adım: <Link to={`/secim/${kurulum.secimId}/gorevli`}>Görevli panelinden</Link> seçmen listelerini yükleyin.
                  </div>
                </div>
              )}
            </div>
          )}

          <button type="submit" className="dugme bosluk-ust" disabled={kurulumSuruyor || kurulumBitti}>
            {kurulumSuruyor ? "Kaydediliyor…" : "Kontrol et ve oluştur"}
          </button>
        </section>
      </form>
    </>
  );
}
