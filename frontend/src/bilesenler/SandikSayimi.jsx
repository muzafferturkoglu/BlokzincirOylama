// SANDIK · SAYIMI KENDİN YAP (bağımsız doğrulama)
// Tarayıcı, kurul üyelerinin zincire yazdığı BÜTÜN tutanak girişlerini tek tek okur; hangi tutanağın
// kesinleştiğini sözleşmenin kuralıyla kendisi bulur, sonuçları toplar ve akıllı sözleşmenin
// açıkladığı sonuçla karşılaştırır. Her girişin parmak izi de girilen sayılardan yeniden hesaplanır.
// Ana sitedeki "Sayımı kendin yap"ın sandık yöntemindeki karşılığıdır; görünüşü de aynıdır.

import { Check, X } from "lucide-react";
import { useState } from "react";
import { sandikliSecimGetir, secimTutanakNotlari, tutanaklariYenidenSay } from "../veri/sandik.js";
import { sayi } from "../yardimcilar/bicim.js";

function SonucHucresi({ ayni }) {
  return ayni ? (
    <span className="sayim-durum ayni">
      <Check className="ikon" aria-hidden="true" strokeWidth={3} /> Aynı
    </span>
  ) : (
    <span className="sayim-durum farkli">
      <X className="ikon" aria-hidden="true" strokeWidth={3} /> Fark var
    </span>
  );
}

export default function SandikSayimi({ secim: ilkSecim }) {
  const [durum, setDurum] = useState("bos"); // bos | okunuyor | bitti | hata
  const [sonuc, setSonuc] = useState(null); // { secim, sayim }
  const [hata, setHata] = useState(null);

  const basla = async () => {
    setDurum("okunuyor");
    setHata(null);
    try {
      // Karşılaştırma için sözleşmenin sonucu ve tutanak girişleri aynı anda, taze okunur
      const secim = (await sandikliSecimGetir(ilkSecim.id)) ?? ilkSecim;
      const gruplar = await secimTutanakNotlari(secim);
      setSonuc({ secim, sayim: tutanaklariYenidenSay(secim, gruplar) });
      setDurum("bitti");
    } catch (e) {
      setHata(e.message);
      setDurum("hata");
    }
  };

  const secim = sonuc?.secim ?? ilkSecim;
  const sayim = sonuc?.sayim;
  const kesinToplam = sayim ? sayim.pusulalar.reduce((t, p) => t + p.kesinSandik, 0) : 0;

  return (
    <section className="bolum sayim">
      <div className="bolum-basligi bolum-cizgili">
        <h2>Sayımı kendin yap</h2>
        <span className="etiket-mono soluk">Bağımsız doğrulama</span>
      </div>
      <div className="sayim-kart kart-tabani">
        <div className="sayim-ust">
          <p>
            Tarayıcınız kurul üyelerinin zincire yazdığı <strong>bütün tutanak girişlerini tek tek okur</strong>, hangi
            tutanağın kesinleştiğini sözleşmenin kuralıyla kendisi bulur ve oyları toplar; sonra akıllı sözleşmenin
            açıkladığı sonuçla karşılaştırır. Her girişin parmak izi de girilen sayılardan yeniden hesaplanır.
          </p>
          <button className="dugme" onClick={basla} disabled={durum === "okunuyor"}>
            {durum === "bos" ? "Saymaya başla" : durum === "okunuyor" ? "Sayılıyor…" : "Yeniden say"}
          </button>
        </div>

        {durum === "okunuyor" && <p className="soluk kucuk sayim-okunuyor">Tutanak girişleri zincirden okunuyor…</p>}

        {durum === "bitti" && sayim && (
          <>
            <table className="sayim-tablosu">
              <thead>
                <tr>
                  <th>Pusula ve seçenek</th>
                  <th className="sayi">Sizin sayımınız</th>
                  <th className="sayi">Sözleşme</th>
                  <th className="sayi">Sonuç</th>
                </tr>
              </thead>
              {secim.pusulalar.map((p) => {
                const benim = sayim.pusulalar.find((x) => x.id === p.id);
                return (
                  <tbody key={p.id}>
                    <tr className="sayim-grup">
                      <th scope="rowgroup" colSpan={3}>
                        {p.baslik}
                      </th>
                      <td className="sayi">
                        <SonucHucresi ayni={benim.ayni} />
                      </td>
                    </tr>
                    {p.secenekler.map((ad, i) => (
                      <tr key={ad} className="sayim-secenek">
                        <td>{ad}</td>
                        <td className="sayi sayim-sayi">{sayi(benim.oylar[i])}</td>
                        <td className="sayi soluk">{sayi(p.sonuclar[i])}</td>
                        <td />
                      </tr>
                    ))}
                    <tr className="sayim-secenek">
                      <td className="soluk">Geçersiz oy</td>
                      <td className="sayi sayim-sayi">{sayi(benim.gecersiz)}</td>
                      <td className="sayi soluk">{sayi(p.gecersiz)}</td>
                      <td />
                    </tr>
                    <tr className="sayim-secenek">
                      <td className="soluk">Kesinleşen sandık</td>
                      <td className="sayi sayim-sayi">
                        {benim.kesinSandik} / {p.gecerliSandiklar.length}
                      </td>
                      <td className="sayi soluk">
                        {p.kesinSandik} / {p.gecerliSandiklar.length}
                      </td>
                      <td />
                    </tr>
                  </tbody>
                );
              })}
            </table>

            <div className={`sayim-ozet ${sayim.hepsiAyni ? "ayni" : "farkli"}`} role="status">
              <span className="sayim-ozet-simge" aria-hidden="true">
                {sayim.hepsiAyni ? <Check className="ikon" strokeWidth={3} /> : <X className="ikon" strokeWidth={3} />}
              </span>
              {sayim.hepsiAyni ? (
                <span>
                  <strong>Birebir aynı.</strong> {sayi(sayim.girisSayisi)} tutanak girişini kendiniz okudunuz;{" "}
                  {kesinToplam} tutanağın kesinleştiğini kendiniz buldunuz. Sonuç, sözleşmenin açıkladığıyla tam
                  örtüşüyor.
                </span>
              ) : (
                <span>
                  <strong>Fark bulundu.</strong> Sizin sayımınız sözleşmenin açıkladığı sonuçla örtüşmüyor; farklı
                  satırlar yukarıda işaretli.
                  {sayim.bozukOzet > 0 && ` ${sayim.bozukOzet} girişin parmak izi, girilen sayılarla tutmuyor.`}
                </span>
              )}
            </div>
          </>
        )}
        {hata && <div className="bilgi-kutusu hata">Tutanak girişleri okunamadı: {hata}</div>}
      </div>
    </section>
  );
}
