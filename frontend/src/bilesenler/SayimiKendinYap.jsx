// SAYIMI KENDİN YAP: tarayıcı, zincirdeki bütün oy notlarını tek tek okuyup kendisi sayar
// ve sonucu akıllı sözleşmenin tuttuğu sayılarla karşılaştırır.
// Böylece sonuçlara "sitenin söylediği" için değil, kendiniz saydığınız için güvenirsiniz.
// Oylama sürerken seçmenleri etkilememek için yalnızca pusula başına toplamlar sayılır.

import { Check, X } from "lucide-react";
import { useRef, useState } from "react";
import { secimOylariniOku, secimZarflariniOku } from "../veri/kaynak.js";
import { sayi } from "../yardimcilar/bicim.js";

const hareketAzalt = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function SayimiKendinYap({ secim }) {
  const bitti = secim.asama === "bitti";
  const [durum, setDurum] = useState("bos"); // bos | okunuyor | sayiliyor | bitti | hata
  const [okunan, setOkunan] = useState(0);
  const [toplamKayit, setToplamKayit] = useState(0);
  const [sayac, setSayac] = useState({}); // pusulaId → [seçenek sayıları] (bitti) ya da toplam
  const [hata, setHata] = useState(null);
  const kare = useRef(null);

  const zarfSayimi = secim.gizli && !bitti;
  const kayitAdi = zarfSayimi ? "zarf" : "oy kaydı";
  const bos = () =>
    Object.fromEntries(secim.pusulalar.map((p) => [p.id, bitti ? p.secenekler.map(() => 0) : 0]));

  const basla = async () => {
    cancelAnimationFrame(kare.current);
    setHata(null);
    setDurum("okunuyor");
    setSayac(bos());
    setOkunan(0);
    let oylar;
    try {
      // Gizli oyda oylama sürerken oylar zarftadır: atılan zarflar sayılır
      oylar = zarfSayimi ? await secimZarflariniOku(secim.id) : await secimOylariniOku(secim.id);
    } catch (e) {
      setHata(e.message);
      setDurum("hata");
      return;
    }
    setToplamKayit(oylar.length);
    setDurum("sayiliyor");

    // Oyları ~2,5 saniyeye yayarak say (sayaçların yükseldiği görülsün)
    const sonuc = bos();
    let i = 0;
    const adimBoyu = hareketAzalt() ? oylar.length : Math.max(1, Math.ceil(oylar.length / 150));
    const adim = () => {
      for (let k = 0; k < adimBoyu && i < oylar.length; k++, i++) {
        const o = oylar[i];
        if (!(o.pusulaId in sonuc)) continue;
        if (bitti) sonuc[o.pusulaId][o.secenekNo]++;
        else sonuc[o.pusulaId]++;
      }
      setSayac(structuredClone(sonuc));
      setOkunan(i);
      if (i < oylar.length) kare.current = requestAnimationFrame(adim);
      else setDurum("bitti");
    };
    kare.current = requestAnimationFrame(adim);
  };

  // Sözleşmenin tuttuğu sayılarla karşılaştırma
  const ayniMi = (p) =>
    bitti ? p.sonuclar.every((v, i) => v === sayac[p.id]?.[i]) : (zarfSayimi ? p.toplamZarf : p.toplamOy) === sayac[p.id];
  const hepsiAyni = durum === "bitti" && secim.pusulalar.every(ayniMi);

  return (
    <section className="bolum sayim">
      <div className="bolum-basligi bolum-cizgili">
        <h2>Sayımı kendin yap</h2>
        <span className="etiket-mono soluk">Bağımsız doğrulama</span>
      </div>
      <div className="sayim-kart kart-tabani">
        <div className="sayim-ust">
          <p>
            Tarayıcınız zincirdeki <strong>bütün oy kayıtlarını tek tek okuyup kendisi sayar</strong>, sonra akıllı
            sözleşmenin açıkladığı sonuçla karşılaştırır.
            {!bitti &&
              (zarfSayimi
                ? " Kapalı zarf yönteminde oylama sürerken seçimler zarftadır; şimdilik pusula başına atılan zarflar sayılır."
                : " Oylama sürdüğü için şimdilik yalnızca pusula başına toplam oy sayılır.")}
          </p>
          <button className="dugme" onClick={basla} disabled={durum === "okunuyor" || durum === "sayiliyor"}>
            {durum === "bos" ? "Saymaya başla" : durum === "bitti" || durum === "hata" ? "Yeniden say" : "Sayılıyor…"}
          </button>
        </div>

        {durum !== "bos" && durum !== "hata" && (
          <>
            <div className="sayim-ilerleme">
              <div className="etiket-mono soluk">
                {durum === "okunuyor" ? (zarfSayimi ? "Zarf kayıtları zincirden okunuyor…" : "Oy kayıtları zincirden okunuyor…") : `${sayi(okunan)} / ${sayi(toplamKayit)} ${kayitAdi} sayıldı`}
              </div>
              <div className="cubuk-zemin">
                <div
                  className="cubuk-dolu sayim-dolu"
                  style={{ width: `${toplamKayit ? (okunan / toplamKayit) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="sayim-pusulalar">
              {secim.pusulalar.map((p) => (
                <div key={p.id} className={`sayim-pusula ${durum === "bitti" ? (ayniMi(p) ? "ayni" : "farkli") : ""}`}>
                  <div className="sayim-pusula-ust">
                    <strong>{p.baslik}</strong>
                    {durum === "bitti" && (
                      <span className={`rozet ${ayniMi(p) ? "rozet-durum-iyi" : "rozet-durum-kotu"}`}>
                        {ayniMi(p) ? <><Check className="ikon" aria-hidden="true" /> Aynı</> : <><X className="ikon" aria-hidden="true" /> Fark var</>}
                      </span>
                    )}
                  </div>
                  {bitti ? (
                    <table className="sayim-tablo">
                      <thead>
                        <tr>
                          <th>Seçenek</th>
                          <th className="sayi">Sizin sayımınız</th>
                          <th className="sayi">Sözleşme</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.secenekler.map((ad, i) => (
                          <tr key={ad}>
                            <td>{ad}</td>
                            <td className="sayi sayim-sayi">{sayi(sayac[p.id]?.[i] ?? 0)}</td>
                            <td className="sayi soluk">{durum === "bitti" ? sayi(p.sonuclar[i]) : "…"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="sayim-toplam">
                      <span>
                        Sizin sayımınız <strong className="sayim-sayi">{sayi(sayac[p.id] ?? 0)}</strong>
                      </span>
                      <span className="soluk">Sözleşme {durum === "bitti" ? sayi(zarfSayimi ? p.toplamZarf : p.toplamOy) : "…"}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {durum === "bitti" && (
              <div className={`sayim-sonuc ${hepsiAyni ? "ayni" : "farkli"}`} role="status">
                <span className="sayim-sonuc-simge" aria-hidden="true">
                  {hepsiAyni ? <Check className="ikon" strokeWidth={3} /> : <X className="ikon" strokeWidth={3} />}
                </span>
                {hepsiAyni
                  ? `Birebir aynı. ${sayi(toplamKayit)} ${zarfSayimi ? "zarfı" : "oy kaydını"} kendiniz saydınız; sözleşmenin açıkladığı sonuçla tam olarak örtüşüyor.`
                  : "Fark bulundu! Sizin sayımınız sözleşmenin açıkladığı sonuçla örtüşmüyor."}
              </div>
            )}
          </>
        )}
        {hata && <div className="bilgi-kutusu hata">Oy kayıtları okunamadı: {hata}</div>}
      </div>
    </section>
  );
}
