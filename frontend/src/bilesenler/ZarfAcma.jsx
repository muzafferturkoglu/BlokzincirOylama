// ZARF AÇMA (gizli oy, oylama bittikten sonra)
// - Cüzdan bağlıysa: seçmenin attığı zarfları listeler; açma kodu bu tarayıcıda saklıysa tek tıkla açar.
// - Açma kodu elle de yapıştırılabilir ya da makbuzdaki QR okutulunca (?zarf=…) hazır gelir.
//   Kodu bilen herkes zarfı açabilir (ör. seçmen makbuzunu bir yakınına verip açtırabilir);
//   işlemi gönderen cüzdan yalnızca işlem ücretini öder, oy yine zarfın sahibine sayılır.

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { secmenDurumuGetir } from "../veri/kaynak.js";
import { useVeri } from "../veri/useVeri.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { cuzdanlaCalistir } from "../veri/cuzdan.js";
import { onayBekle } from "../veri/islem.js";
import { acmaKodunuCoz, sakliZarf } from "../veri/zarf.js";
import { hataMesaji } from "../yardimcilar/hataMesajlari.js";
import { kisaAdres, tarihSaat } from "../yardimcilar/bicim.js";
import { HataKutusu, CamEtiket, MetaMaskKur } from "./Ortak.jsx";
import { OyMakbuzu } from "./OyMakbuzu.jsx";

/** Zarfı zincirde açar; açılınca OyVerildi notunun işlem kodu ve bloğu döner. */
async function zarfiAc({ pusulaId, secmen, secenekNo, sifre }) {
  let arayuz;
  try {
    const islem = await cuzdanlaCalistir((sozlesme) => {
      arayuz = sozlesme.interface;
      return sozlesme.zarfAc(pusulaId, secmen, secenekNo, sifre);
    });
    const kayit = await onayBekle(islem);
    return { islemKodu: islem.hash, blokNo: kayit?.blockNumber };
  } catch (hata) {
    throw new Error(hataMesaji(hata, arayuz), { cause: hata });
  }
}

function AcilanOy({ secim, pusula, makbuz, baskasinin = false }) {
  return (
    <div className="zarf-acildi">
      <div className="zarf-acildi-ust">
        <span className="zarf-zarf acik" aria-hidden="true" />
        {/* Kodu bilen başka biri (ör. seçmenin yakını) açtıysa oy, zarfın sahibine sayılır */}
        <CamEtiket buyuk>{baskasinin ? "Zarf açıldı · oy sayıldı" : "Zarf açıldı · oyunuz sayıldı"}</CamEtiket>
        <span className="soluk kucuk">{pusula.baslik}</span>
      </div>
      {makbuz && (
        <OyMakbuzu
          islemKodu={makbuz.islemKodu}
          blokNo={makbuz.blokNo}
          secenek={makbuz.secenek}
          pusulaBaslik={pusula.baslik}
          secimAd={secim.ad}
        />
      )}
    </div>
  );
}

/** Bağlı seçmenin bir pusuladaki zarfı. */
function ZarfSatiri({ secim, pusula, adres, acildi, yenile }) {
  const { veri: sakli } = useVeri(() => sakliZarf(pusula.id, adres), [pusula.id, adres], 0, null, { sahip: adres });
  const [durum, setDurum] = useState({ ad: "bos" }); // bos | aciliyor | acildi | hata

  if (acildi || durum.ad === "acildi") return <AcilanOy secim={secim} pusula={pusula} makbuz={durum.makbuz} />;

  const ac = async () => {
    const kod = acmaKodunuCoz(sakli?.acmaKodu);
    if (!kod) return;
    setDurum({ ad: "aciliyor" });
    try {
      const sonuc = await zarfiAc(kod);
      setDurum({ ad: "acildi", makbuz: { ...sonuc, secenek: pusula.secenekler[kod.secenekNo] } });
      yenile();
    } catch (e) {
      setDurum({ ad: "hata", mesaj: e.message });
    }
  };

  return (
    <div className="zarf-satiri">
      <span className="zarf-zarf" aria-hidden="true" />
      <div className="zarf-satiri-govde">
        <strong>{pusula.baslik}</strong>
        <span className="soluk kucuk">
          {sakli
            ? `Açma kodunuz bu tarayıcıda kayıtlı${sakli.secenek ? ` · seçiminiz: ${sakli.secenek}` : ""}.`
            : "Açma kodu bu tarayıcıda yok. Makbuzdaki kodu aşağıya yapıştırın ya da QR kodu okutun."}
        </span>
        {durum.ad === "hata" && <HataKutusu>{durum.mesaj}</HataKutusu>}
      </div>
      {sakli && (
        <button type="button" className="dugme" onClick={ac} disabled={durum.ad === "aciliyor"}>
          {durum.ad === "aciliyor" ? "Açılıyor…" : "Zarfı aç"}
        </button>
      )}
    </div>
  );
}

/** Açma koduyla (yapıştırılan ya da QR'dan gelen) zarf açma. */
function KodlaAc({ secim, yenile, adres }) {
  const [parametreler, setParametreler] = useSearchParams();
  const [kod, setKod] = useState(parametreler.get("zarf") ?? "");
  const [durum, setDurum] = useState({ ad: "bos" });
  // QR ile gelen açma kodu kutuya alınır ve hemen adres çubuğundan (ve tarayıcı geçmişinden) silinir:
  // ekran paylaşımında, geçmişte ya da başkasına gönderilen bağlantıda görünmesin.
  useEffect(() => {
    const gelen = parametreler.get("zarf");
    if (!gelen) return;
    setKod(gelen);
    const kalan = new URLSearchParams(parametreler);
    kalan.delete("zarf");
    setParametreler(kalan, { replace: true });
  }, [parametreler, setParametreler]);

  const cozulen = acmaKodunuCoz(kod);
  const pusula = cozulen && secim.pusulalar.find((p) => p.id === cozulen.pusulaId);
  const uyari = !kod.trim()
    ? null
    : !cozulen
      ? "Bu bir açma kodu değil. Kod AS1. ile başlar; makbuzdaki kodu eksiksiz kopyalayın."
      : !pusula
        ? "Bu açma kodu başka bir seçime ait."
        : null;

  const ac = async () => {
    setDurum({ ad: "aciliyor" });
    try {
      const sonuc = await zarfiAc(cozulen);
      setDurum({ ad: "acildi", makbuz: { ...sonuc, secenek: pusula.secenekler[cozulen.secenekNo] } });
      yenile?.(); // üstteki zarf listesi de "açıldı" olarak güncellensin
    } catch (e) {
      setDurum({ ad: "hata", mesaj: e.message });
    }
  };

  if (durum.ad === "acildi")
    return (
      <AcilanOy
        secim={secim}
        pusula={pusula}
        makbuz={durum.makbuz}
        baskasinin={Boolean(adres) && cozulen.secmen.toLowerCase() !== adres.toLowerCase()}
      />
    );

  return (
    <div className="kodla-ac">
      <label htmlFor="acma-kodu" className="etiket-mono">
        Açma kodunuz var mı?
      </label>
      <textarea
        id="acma-kodu"
        className="zarf-kodu-giris"
        value={kod}
        onChange={(e) => {
          setKod(e.target.value);
          setDurum({ ad: "bos" });
        }}
        placeholder="AS1.4.0x…"
        spellCheck={false}
        rows={2}
      />
      {uyari && <p className="kucuk" style={{ color: "var(--hata)", margin: 0 }}>{uyari}</p>}
      {cozulen && pusula && (
        <p className="kucuk soluk" style={{ margin: 0 }}>
          {pusula.baslik} · seçmen <code>{kisaAdres(cozulen.secmen)}</code> · seçim:{" "}
          <strong>{pusula.secenekler[cozulen.secenekNo] ?? "?"}</strong>
        </p>
      )}
      {durum.ad === "hata" && <HataKutusu>{durum.mesaj}</HataKutusu>}
      <button type="button" className="dugme" disabled={!cozulen || !pusula || durum.ad === "aciliyor"} onClick={ac}>
        {durum.ad === "aciliyor" ? "Açılıyor…" : "Bu kodla zarfı aç"}
      </button>
    </div>
  );
}

export default function ZarfAcma({ secim }) {
  const { adres, agDogru, bagla, cuzdanVar } = useCuzdan();
  const [yenileme, setYenileme] = useState(0);
  const baglandi = adres && agDogru;
  const { veri: durum } = useVeri(
    () => (baglandi ? secmenDurumuGetir(secim.id, adres) : Promise.resolve(null)),
    [secim.id, adres, baglandi, yenileme],
    0,
    null,
    { sahip: adres },
  );
  const zarflar = durum ? secim.pusulalar.filter((p) => durum.oyKullandigiPusulalar.includes(p.id)) : [];

  return (
    <section className="zarf-acma">
      <div className="bilgi-kutusu uyari">
        <strong>Oylama bitti, zarflar açılıyor.</strong> Bu seçim kapalı zarf yöntemiyle oylandı: oyunuz, zarfınızı açtığınızda sayılır ve seçiminiz o andan itibaren herkese açık olur.
        Açılmayan zarf sayılmaz. Son gün: <strong>{tarihSaat(secim.acmaBitis)}</strong>
      </div>

      {!cuzdanVar ? (
        <div className="bilgi-kutusu satir">
          <span>Zarf açmak için tarayıcınızda MetaMask cüzdanı kurulu olmalı (işlemi cüzdanınız gönderir); kurduktan sonra bu sayfayı yenileyin.</span>
          <MetaMaskKur />
        </div>
      ) : !baglandi ? (
        <div className="bilgi-kutusu satir">
          <span>Zarflarınızı görmek ve açmak için cüzdanınızı bağlayın.</span>
          <button className="dugme" onClick={bagla}>
            Cüzdan bağla
          </button>
        </div>
      ) : (
        durum && (
          <div className="zarf-listesi">
            <div className="etiket-mono soluk">Bu cüzdanın zarfları</div>
            {zarflar.length === 0 ? (
              <p className="soluk">Bu cüzdan bu seçimde zarf atmamış.</p>
            ) : (
              zarflar.map((p) => (
                <ZarfSatiri
                  key={p.id}
                  secim={secim}
                  pusula={p}
                  adres={adres}
                  acildi={durum.zarfiAcilanPusulalar.includes(p.id)}
                  yenile={() => setYenileme((y) => y + 1)}
                />
              ))
            )}
          </div>
        )
      )}

      {baglandi && <KodlaAc secim={secim} adres={adres} yenile={() => setYenileme((y) => y + 1)} />}
    </section>
  );
}
