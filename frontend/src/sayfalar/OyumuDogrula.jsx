// OYUMU DOĞRULA: oy makbuzundaki işlem koduyla oyun zincirdeki kaydını gösterir.

import { useState } from "react";
import { Link } from "react-router";
import { OrnekVeriBandi, Adres, HataKutusu } from "../bilesenler/Ortak.jsx";
import { oyMakbuzuGetir, secimGetir } from "../veri/kaynak.js";
import { ornekOyMakbuzu } from "../veri/ornekVeri.js";
import { sayi, tarihSaat } from "../yardimcilar/bicim.js";

export default function OyumuDogrula() {
  const [kod, setKod] = useState("");
  const [sonuc, setSonuc] = useState(null); // { makbuz, secim } | "yok"
  const [araniyor, setAraniyor] = useState(false);

  const ara = async (e) => {
    e.preventDefault();
    setAraniyor(true);
    const makbuz = await oyMakbuzuGetir(kod);
    setSonuc(makbuz ? { makbuz, secim: await secimGetir(makbuz.secimId) } : "yok");
    setAraniyor(false);
  };

  return (
    <>
      <OrnekVeriBandi />
      <div className="sayfa-basligi">
        <h1>Oyumu doğrula</h1>
        <p>Oy verdikten sonra aldığınız işlem kodunu girin; oyunuzun blokzincire nasıl kaydedildiğini görün.</p>
      </div>

      <form className="kart" onSubmit={ara}>
        <div className="alan">
          <label htmlFor="kod">İşlem kodu (oy makbuzu)</label>
          <input id="kod" type="text" value={kod} onChange={(e) => setKod(e.target.value)} placeholder="0x…" spellCheck={false} />
          <span className="aciklama">0x ile başlayan 66 karakterlik kod.</span>
        </div>
        <div className="satir">
          <button type="submit" className="dugme" disabled={!kod.trim() || araniyor}>
            {araniyor ? "Aranıyor…" : "Doğrula"}
          </button>
          <button type="button" className="dugme dugme-ikincil" onClick={() => setKod(ornekOyMakbuzu.islemKodu)}>
            Örnek kod dene
          </button>
        </div>
      </form>

      {sonuc === "yok" && (
        <div className="bosluk-ust">
          <HataKutusu>
            Bu koda ait bir oy kaydı bulunamadı. Kodu doğru kopyaladığınızdan emin olun.
          </HataKutusu>
        </div>
      )}

      {sonuc && sonuc !== "yok" && <DogrulamaSonucu {...sonuc} />}

      <div className="kart bosluk-ust">
        <h2>Bu neden önemli?</h2>
        <p className="soluk" style={{ marginBottom: 0 }}>
          Oy verdiğiniz site sahte olsa ve size yanlış bir aday gösterse bile, oyunuz blokzincire hangi seçenek için
          kaydedildiyse burada o görünür. Bu bilgi sitenin kendisinden değil, doğrudan blokzincirden okunur.
        </p>
      </div>
    </>
  );
}

function DogrulamaSonucu({ makbuz, secim }) {
  const pusula = secim.pusulalar.find((p) => p.id === makbuz.pusulaId);
  const bolge = secim.bolgeler.find((b) => b.id === makbuz.bolgeId);
  const satirlar = [
    ["Seçim", <Link to={`/secim/${secim.id}`}>{secim.ad}</Link>],
    ["Pusula", pusula.baslik],
    ["Bölge", bolge.ad],
    ["Verilen oy", <strong>{pusula.secenekler[makbuz.secenekNo]}</strong>],
    ["Seçmen", <Adres adres={makbuz.secmen} />],
    ["Zaman", tarihSaat(makbuz.zaman)],
    ["Blok numarası", sayi(makbuz.blokNumarasi)],
  ];
  return (
    <div className="bosluk-ust">
      <div className="bilgi-kutusu basari">
        <strong>✓ Oy kaydı bulundu.</strong> Bu oy blokzincirde kayıtlıdır ve değiştirilemez.
      </div>
      <div className="kart tablo-kabi">
        <table>
          <tbody>
            {satirlar.map(([etiket, deger]) => (
              <tr key={etiket}>
                <th style={{ width: "30%" }}>{etiket}</th>
                <td>{deger}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
