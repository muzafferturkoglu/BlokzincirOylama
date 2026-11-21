// OYUMU DOĞRULA: oy makbuzundaki işlem koduyla oyun zincirdeki kaydını gösterir.
// Adreste ?kod=0x… varsa (ör. şeffaflık panelindeki bağlantıdan gelindiyse) otomatik arar.

import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { OrnekVeriBandi, Adres, HataKutusu } from "../bilesenler/Ortak.jsx";
import { oyMakbuzuGetir, secimGetir, sonOyIslemKodu } from "../veri/kaynak.js";
import { sayi, tarihSaat } from "../yardimcilar/bicim.js";

export default function OyumuDogrula() {
  const [aramaParametreleri, setAramaParametreleri] = useSearchParams();
  const [kod, setKod] = useState(aramaParametreleri.get("kod") ?? "");
  const [sonuc, setSonuc] = useState(null); // { makbuz, secim } | "yok" | { hata }
  const [araniyor, setAraniyor] = useState(false);

  const ara = async (aranacak) => {
    setAraniyor(true);
    try {
      const makbuz = await oyMakbuzuGetir(aranacak);
      setSonuc(makbuz ? { makbuz, secim: await secimGetir(makbuz.secimId) } : "yok");
    } catch (hata) {
      setSonuc({ hata: hata.message });
    }
    setAraniyor(false);
  };

  // Adresle gelen kodu otomatik ara
  useEffect(() => {
    const gelen = aramaParametreleri.get("kod");
    if (gelen) ara(gelen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const gonder = (e) => {
    e.preventDefault();
    setAramaParametreleri({ kod: kod.trim() });
    ara(kod);
  };

  const sonOyuDene = async () => {
    try {
      const son = await sonOyIslemKodu();
      if (son) setKod(son);
      else setSonuc({ hata: "Zincirde henüz hiç oy yok." });
    } catch (hata) {
      setSonuc({ hata: hata.message });
    }
  };

  return (
    <>
      <OrnekVeriBandi />
      <div className="sayfa-basligi">
        <h1>Oyumu doğrula</h1>
        <p>Oy verdikten sonra aldığınız işlem kodunu girin; oyunuzun blokzincire nasıl kaydedildiğini görün.</p>
      </div>

      <form className="kart" onSubmit={gonder}>
        <div className="alan">
          <label htmlFor="kod">İşlem kodu (oy makbuzu)</label>
          <input id="kod" type="text" value={kod} onChange={(e) => setKod(e.target.value)} placeholder="0x…" spellCheck={false} />
          <span className="aciklama">0x ile başlayan 66 karakterlik kod.</span>
        </div>
        <div className="satir">
          <button type="submit" className="dugme" disabled={!kod.trim() || araniyor}>
            {araniyor ? "Aranıyor…" : "Doğrula"}
          </button>
          <button type="button" className="dugme dugme-ikincil" onClick={sonOyuDene}>
            Son verilen oyu dene (demo)
          </button>
        </div>
      </form>

      {sonuc === "yok" && (
        <div className="bosluk-ust">
          <HataKutusu>Bu koda ait bir oy kaydı bulunamadı. Kodu doğru kopyaladığınızdan emin olun.</HataKutusu>
        </div>
      )}
      {sonuc?.hata && (
        <div className="bosluk-ust">
          <HataKutusu>{sonuc.hata}</HataKutusu>
        </div>
      )}
      {sonuc?.makbuz && <DogrulamaSonucu {...sonuc} />}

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
    ["İşlem kodu", <code className="adres">{makbuz.islemKodu}</code>],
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
