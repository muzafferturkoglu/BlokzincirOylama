// SANDIK · TUTANAK GİR: sandık kurulu üyesi, saydığı oyları zincire yazar.
// Tutanak, kurulun onay eşiği kadar üyesi BİREBİR aynı sayıları (ve aynı fotoğraf parmak izini)
// girince kesinleşir. Farklı sayılar girilirse "uyuşmazlık" görünür; üye sayılarını düzeltebilir.

import { Check, ImageUp } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import {
  sandikliSecimGetir,
  tutanakNotlari,
  sandikIslemi,
  sandikHataMesaji,
  dosyaOzeti,
  BOS_OZET,
} from "../veri/sandik.js";
import { useVeri } from "../veri/useVeri.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { Adres, HataKutusu, Yukleniyor } from "../bilesenler/Ortak.jsx";
import { CuzdanGerekli, DurumSatiri, SandikAsamaSatiri, TutanakDurumu } from "../bilesenler/SandikOrtak.jsx";
import { sayi, tarihSaat } from "../yardimcilar/bicim.js";

const kucuk = (a) => (a ?? "").toLowerCase();

/** Kurul üyelerinin bu sandık/pusula için girdiği sayılar (her üyenin son girişi). */
function Girisler({ pusula, sandikId, adres, yenile }) {
  const { veri: notlar } = useVeri(() => tutanakNotlari(pusula.id, sandikId), [pusula.id, sandikId, yenile], 8000);
  if (!notlar || notlar.length === 0) return null;
  const son = new Map();
  for (const n of notlar) son.set(kucuk(n.uye), n);
  const girisler = [...son.values()];
  // Üyelerin birbirinden farklı yazdığı sayılar kırmızı gösterilir: uyuşmazlığın nerede olduğu görülsün
  const farkliMi = (secici) => new Set(girisler.map(secici)).size > 1;
  return (
    <div className="tutanak-girisler">
      <div className="tutanak-girisler-baslik">Kurul girişleri</div>
      <ul>
        {girisler.map((n) => (
          <li key={n.uye}>
            <Adres adres={n.uye} />
            {kucuk(n.uye) === kucuk(adres) && <span className="sandik-sizin">siz</span>}
            <span className="tutanak-giris-sayilar">
              {n.oylar.map((o, i) => (
                <span key={i} title={pusula.secenekler[i]} className={farkliMi((g) => g.oylar[i]) ? "farkli" : ""}>
                  {sayi(o)}
                </span>
              ))}
              <span className={farkliMi((g) => g.gecersiz) ? "farkli" : "soluk"} title="Geçersiz">
                {sayi(n.gecersiz)} geç.
              </span>
            </span>
            <time className="soluk">{tarihSaat(n.zaman)}</time>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TutanakFormu({ secim, sandik, pusula, adres, yenile, yenilendi }) {
  const tutanak = pusula.tutanaklar[sandik.id];
  const [oylar, setOylar] = useState(() => pusula.secenekler.map(() => ""));
  const [gecersiz, setGecersiz] = useState("");
  const [belge, setBelge] = useState(null); // { ad, ozet }
  const [durum, setDurum] = useState(null); // { tur: "imza" | "tamam" | "hata", metin }

  if (tutanak?.kesin)
    return (
      <div className="kart tutanak-karti">
        <div className="tutanak-ust">
          <h3>{pusula.baslik}</h3>
          <TutanakDurumu tutanak={tutanak} esik={secim.onayEsigi} />
        </div>
        <table className="sayim-tablosu tutanak-kesin">
          <tbody>
            {pusula.secenekler.map((ad, i) => (
              <tr key={ad}>
                <td className="sayim-ad">{ad}</td>
                <td className="sayi sayim-sayi">{sayi(tutanak.oylar[i])}</td>
              </tr>
            ))}
            <tr>
              <td className="sayim-ad soluk">Geçersiz</td>
              <td className="sayi soluk">{sayi(tutanak.gecersiz)}</td>
            </tr>
          </tbody>
        </table>
        <p className="seffaf-not tutanak-not">
          <Check className="ikon" aria-hidden="true" /> Bu tutanak {tarihSaat(tutanak.zaman)} tarihinde kesinleşti ve
          sonuca eklendi; artık değiştirilemez.
        </p>
        <Girisler pusula={pusula} sandikId={sandik.id} adres={adres} yenile={yenile} />
      </div>
    );

  const sayilar = oylar.map((o) => (o === "" ? null : Number(o)));
  const gecersizSayi = gecersiz === "" ? null : Number(gecersiz);
  const eksik = sayilar.some((x) => x === null) || gecersizSayi === null;
  const hatali = [...sayilar, gecersizSayi].some((x) => x !== null && (!Number.isInteger(x) || x < 0));
  const toplam = sayilar.reduce((t, x) => t + (x ?? 0), 0) + (gecersizSayi ?? 0);
  const fazla = toplam > sandik.kayitliSecmen;
  const gonderilebilir = !eksik && !hatali && !fazla && secim.asama === "sayim" && durum?.tur !== "imza";

  const fotografSec = async (e) => {
    const dosya = e.target.files?.[0];
    e.target.value = "";
    if (dosya) setBelge({ ad: dosya.name, ozet: await dosyaOzeti(dosya) });
  };

  const gonder = async (e) => {
    e.preventDefault();
    if (!gonderilebilir) return;
    setDurum({ tur: "imza" });
    try {
      await sandikIslemi((s) => s.tutanakGir(pusula.id, sandik.id, sayilar, gecersizSayi, belge?.ozet ?? BOS_OZET));
      const yeni = await sandikliSecimGetir(secim.id);
      const t = yeni.pusulalar.find((p) => p.id === pusula.id)?.tutanaklar[sandik.id];
      setDurum({
        tur: "tamam",
        metin: t?.kesin
          ? "Tutanak kesinleşti ve sonuca eklendi."
          : t?.uyusmazlik
            ? "Kaydedildi, ama sayılarınız kuruldaki başka bir üyenin girdiğinden farklı. Kâğıt tutanakla karşılaştırıp gerekiyorsa düzeltin."
            : `Kaydedildi. Kesinleşmesi için ${Math.max(secim.onayEsigi - (t?.enCokOnay ?? 1), 1)} üyenin daha aynı sayıları girmesi gerekiyor.`,
      });
      yenilendi();
    } catch (hata) {
      setDurum({ tur: "hata", metin: sandikHataMesaji(hata) });
    }
  };

  return (
    <form className="kart tutanak-karti" onSubmit={gonder} noValidate>
      <div className="tutanak-ust">
        <h3>{pusula.baslik}</h3>
        <TutanakDurumu tutanak={tutanak} esik={secim.onayEsigi} />
      </div>
      {tutanak?.uyusmazlik && durum?.tur !== "tamam" && (
        <p className="tutanak-uyari tutanak-uyusmazlik">
          Kurul üyeleri farklı sayılar girdi (aşağıda kırmızı). Kâğıt tutanağa bakıp doğru sayıları girin; aynı
          sayıları {secim.onayEsigi} üye girince tutanak kesinleşir.
        </p>
      )}
      <fieldset className="form-kilidi tutanak-alanlar" disabled={durum?.tur === "imza"}>
        {pusula.secenekler.map((ad, i) => (
          <label className="tutanak-satir" key={ad}>
            <span>{ad}</span>
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={oylar[i]}
              onChange={(e) => setOylar(oylar.map((o, j) => (j === i ? e.target.value : o)))}
              placeholder="0"
            />
          </label>
        ))}
        <label className="tutanak-satir tutanak-gecersiz">
          <span>Geçersiz oy</span>
          <input
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={gecersiz}
            onChange={(e) => setGecersiz(e.target.value)}
            placeholder="0"
          />
        </label>
        <div className={`tutanak-toplam${fazla ? " fazla" : ""}`}>
          <span>Toplam</span>
          <span>
            <b>{sayi(toplam)}</b> / {sayi(sandik.kayitliSecmen)} kayıtlı seçmen
          </span>
        </div>
        <div className="tutanak-belge">
          <label className="dugme dugme-ikincil dugme-kucuk sandik-dosya">
            <ImageUp className="ikon" aria-hidden="true" /> {belge ? "Fotoğrafı değiştir" : "Tutanak fotoğrafı ekle"}
            <input type="file" accept="image/*,.pdf" className="sr-only" onChange={fotografSec} />
          </label>
          <span className="soluk kucuk">
            {belge ? (
              <>
                {belge.ad} · parmak izi <code>{belge.ozet.slice(0, 10)}…</code>{" "}
                <button type="button" className="metin-dugme" onClick={() => setBelge(null)}>
                  kaldır
                </button>
              </>
            ) : (
              "İsteğe bağlı. Fotoğraf yüklenmez; yalnızca parmak izi zincire yazılır."
            )}
          </span>
        </div>
      </fieldset>

      {fazla && <p className="tutanak-uyari">Toplam, sandığa kayıtlı seçmen sayısını geçiyor.</p>}
      {hatali && <p className="tutanak-uyari">Sayılar 0 veya daha büyük tam sayı olmalı.</p>}
      {durum?.tur === "hata" && <HataKutusu>{durum.metin}</HataKutusu>}
      {durum?.tur === "tamam" && (
        <div className="sayim-ozet ayni" role="status">
          <span className="sayim-ozet-simge" aria-hidden="true">
            <Check className="ikon" strokeWidth={3} />
          </span>
          <span>{durum.metin}</span>
        </div>
      )}

      <div className="tutanak-alt">
        <span className="soluk kucuk">
          Kesinleşmesi için kurulun {secim.onayEsigi} üyesi aynı sayıları girmeli.
        </span>
        <button className="dugme" type="submit" disabled={!gonderilebilir}>
          {durum?.tur === "imza" ? "Cüzdanda onaylayın…" : "Tutanağı zincire yaz"}
        </button>
      </div>

      <Girisler pusula={pusula} sandikId={sandik.id} adres={adres} yenile={yenile} />
    </form>
  );
}

export default function SandikTutanak() {
  const { secimId } = useParams();
  const { adres, agDogru } = useCuzdan();
  const [yenile, setYenile] = useState(0);
  const { veri: secim, hata, yukleniyor } = useVeri(() => sandikliSecimGetir(Number(secimId)), [secimId, yenile], 8000);
  const [seciliSandik, setSeciliSandik] = useState(null);

  if (hata) return <HataKutusu>{hata.message}</HataKutusu>;
  if (!secim) return yukleniyor ? <Yukleniyor /> : <p className="soluk">Böyle bir sandıklı seçim yok.</p>;

  const benimSandiklarim = adres ? secim.sandiklar.filter((s) => s.kurul.some((u) => kucuk(u) === kucuk(adres))) : [];
  const sandik = benimSandiklarim.find((s) => s.id === seciliSandik) ?? benimSandiklarim[0];
  const pusulalar = sandik ? secim.pusulalar.filter((p) => p.gecerliSandiklar.includes(sandik.id)) : [];

  return (
    <>
      <div className="sayfa-basligi sandik-baslik">
        <Link to={`/sandik/${secim.id}`} className="sandik-geri">
          ← {secim.ad}
        </Link>
        <h1>Tutanak gir</h1>
        <p>
          Sandıktaki oyları saydıktan sonra sayıları buraya yazın. Tutanak, kurulun en az {secim.onayEsigi} üyesi
          birebir aynı sayıları girince kesinleşir.
        </p>
      </div>

      {secim.asama !== "sayim" ? (
        <SandikAsamaSatiri secim={secim} />
      ) : !adres || !agDogru ? (
        <CuzdanGerekli amac="Tutanak girmek" />
      ) : benimSandiklarim.length === 0 ? (
        <DurumSatiri ton="hata" baslik="Bu cüzdan hiçbir sandık kurulunda değil.">
          Yalnızca sandık kurulu üyeleri tutanak girebilir. Bağlı adres: <Adres adres={adres} />
        </DurumSatiri>
      ) : (
        <>
          <SandikAsamaSatiri secim={secim} />
          {benimSandiklarim.length > 1 && (
            <div className="sandik-secici" role="tablist" aria-label="Sandık">
              {benimSandiklarim.map((s) => (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={s.id === sandik.id}
                  className={s.id === sandik.id ? "secili" : ""}
                  onClick={() => setSeciliSandik(s.id)}
                >
                  {s.ad}
                </button>
              ))}
            </div>
          )}
          <section className="bolum sandik-tutanak-bolumu">
            <div className="bolum-basligi">
              <h2>{sandik.ad}</h2>
              <span className="soluk kucuk">
                {sayi(sandik.kayitliSecmen)} kayıtlı seçmen · kurulda {sandik.kurul.length} üye
              </span>
            </div>
            <div className="tutanak-listesi">
              {pusulalar.map((p) => (
                <TutanakFormu
                  key={`${p.id}-${sandik.id}`}
                  secim={secim}
                  sandik={sandik}
                  pusula={p}
                  adres={adres}
                  yenile={yenile}
                  yenilendi={() => setYenile((y) => y + 1)}
                />
              ))}
            </div>
          </section>
        </>
      )}

      {secim.asama === "sayim" && adres && agDogru && benimSandiklarim.length === 0 && (
        <section className="bolum">
          <div className="bolum-basligi">
            <h2>Sandık kurulları</h2>
          </div>
          <div className="kart sayim-kart">
            <table className="sayim-tablosu" style={{ marginTop: 0 }}>
              <thead>
                <tr>
                  <th>Sandık</th>
                  <th>Kurul üyeleri</th>
                </tr>
              </thead>
              <tbody>
                {secim.sandiklar.map((s) => (
                  <tr key={s.id}>
                    <td className="sayim-ad">{s.ad}</td>
                    <td className="sandik-kurul-hucre">
                      {s.kurul.map((u) => (
                        <Adres key={u} adres={u} />
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
