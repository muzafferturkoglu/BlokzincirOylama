// SANDIK · SANDIKLI SEÇİM KUR
// Seçimin adı ve zamanları, sandıklar (kayıtlı seçmen sayısı + kurul üyeleri) ve pusulalar girilir;
// sonra işlemler cüzdanda sırayla onaylanır: önce seçim, sonra her sandık, sonra her pusula.

import { Check, Circle, LoaderCircle, RotateCw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { isAddress, getAddress, ZeroAddress } from "ethers";
import { sandikIslemi, sandikHataMesaji, olayNumarasi, sandikZincirSaati, reddedildiMi } from "../veri/sandik.js";
import { bilgiHatasi } from "../yardimcilar/hataMesajlari.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { HataKutusu } from "../bilesenler/Ortak.jsx";
import { CuzdanGerekli } from "../bilesenler/SandikOrtak.jsx";
import { kutuBicimi, saniyeye } from "../yardimcilar/zamanKutusu.js";
import { SANDIK_SABLONLARI } from "../yardimcilar/sandikSablonlari.js";
import SablonSecici from "../bilesenler/SablonSecici.jsx";

const ADAY = 0;
const REFERANDUM = 1;
const EN_FAZLA_METIN = 200; // bayt (sözleşmedeki EN_FAZLA_METIN)
const EN_FAZLA = 100; // bir seçimde en fazla sandık ve en fazla pusula sayısı
const bayt = (m) => new TextEncoder().encode(m).length;
const satirlar = (m) =>
  m
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

const yeniSandik = () => ({ ad: "", secmen: "", kurulMetni: "" });
const yeniPusula = (tur = "aday") => ({
  baslik: "",
  tur,
  seceneklerMetni: tur === "referandum" ? "Evet\nHayır" : "",
  tumSandiklar: true,
  sandiklar: [],
});

export default function SandikOlustur() {
  const git = useNavigate();
  const { adres, agDogru } = useCuzdan();
  const [simdi, setSimdi] = useState(null);
  const [ad, setAd] = useState("");
  const [baslangic, setBaslangic] = useState("");
  const [bitis, setBitis] = useState("");
  const [sayimSaat, setSayimSaat] = useState("24");
  const [esik, setEsik] = useState("2");
  const [sandiklar, setSandiklar] = useState([yeniSandik()]);
  const [pusulalar, setPusulalar] = useState([yeniPusula()]);
  const [denendi, setDenendi] = useState(false);
  // { adimlar: [{ad, durum}], adim (sıradaki/hatalı adım), hata, secimId, sandikIdleri, bitti }
  const [kurulum, setKurulum] = useState(null);
  const [sablon, setSablon] = useState(null); // seçilen şablonun anahtarı

  useEffect(() => {
    sandikZincirSaati()
      .then((s) => {
        setSimdi(s);
        const bas = Math.ceil((s + 15 * 60) / 300) * 300;
        setBaslangic((b) => b || kutuBicimi(bas));
        setBitis((b) => b || kutuBicimi(bas + 8 * 3600));
      })
      .catch(() => setSimdi(Math.floor(Date.now() / 1000)));
  }, []);

  const islemSayisi = 1 + sandiklar.length + pusulalar.length;
  // Seçim zincire yazılmadan önce bir hata olduysa form yeniden açılır; yazıldıysa yeni seçim açılmasın diye kilitli kalır.
  const kilitli = Boolean(kurulum) && !(kurulum.hata && !kurulum.secimId);
  const esikSayi = Number(esik);

  // ---- Kurallar (sözleşmenin reddedeceği her şeyi göndermeden önce yakala) ----
  const hatalar = [];
  if (!ad.trim()) hatalar.push("Seçimin adı boş.");
  else if (bayt(ad.trim()) > EN_FAZLA_METIN) hatalar.push("Seçimin adı çok uzun (en fazla 200 bayt).");
  const bas = saniyeye(baslangic);
  const bit = saniyeye(bitis);
  if (!bas || !bit) hatalar.push("Başlangıç ve bitiş zamanını seçin.");
  else {
    if (simdi && bas < simdi + islemSayisi * 60)
      hatalar.push(`Başlangıç en az ${islemSayisi} dakika sonra olmalı (her işlem için bir dakika pay).`);
    if (bit <= bas) hatalar.push("Bitiş, başlangıçtan sonra olmalı.");
  }
  const saat = Number(sayimSaat);
  if (!Number.isInteger(saat) || saat < 1 || saat > 720) hatalar.push("Sayım süresi 1 ile 720 saat arasında olmalı.");
  if (!Number.isInteger(esikSayi) || esikSayi < 1 || esikSayi > 5) hatalar.push("Onay eşiği 1 ile 5 arasında olmalı.");
  if (sandiklar.length > EN_FAZLA) hatalar.push(`Bir seçimde en fazla ${EN_FAZLA} sandık olabilir.`);
  if (pusulalar.length > EN_FAZLA) hatalar.push(`Bir seçimde en fazla ${EN_FAZLA} pusula olabilir.`);
  sandiklar.forEach((s, i) => {
    const no = s.ad.trim() && bayt(s.ad.trim()) <= EN_FAZLA_METIN ? s.ad.trim() : `Sandık ${i + 1}`;
    if (!s.ad.trim()) hatalar.push(`Sandık ${i + 1}: adı boş.`);
    else if (bayt(s.ad.trim()) > EN_FAZLA_METIN) hatalar.push(`Sandık ${i + 1}: adı çok uzun (en fazla 200 bayt).`);
    const n = Number(s.secmen);
    if (!Number.isInteger(n) || n < 1) hatalar.push(`${no}: kayıtlı seçmen sayısı en az 1 olmalı.`);
    const kurul = satirlar(s.kurulMetni);
    if (kurul.some((a) => !isAddress(a) || a.toLowerCase() === ZeroAddress)) hatalar.push(`${no}: kurul adreslerinden biri geçersiz.`);
    else if (new Set(kurul.map((a) => a.toLowerCase())).size !== kurul.length) hatalar.push(`${no}: aynı kurul üyesi iki kez yazılmış.`);
    if (kurul.length < esikSayi) hatalar.push(`${no}: kurulda en az ${esikSayi} üye (onay eşiği kadar) olmalı.`);
    if (kurul.length > 5) hatalar.push(`${no}: kurulda en fazla 5 üye olabilir.`);
  });
  pusulalar.forEach((p, i) => {
    const no = p.baslik.trim() && bayt(p.baslik.trim()) <= EN_FAZLA_METIN ? p.baslik.trim() : `Pusula ${i + 1}`;
    if (!p.baslik.trim()) hatalar.push(`Pusula ${i + 1}: başlığı boş.`);
    else if (bayt(p.baslik.trim()) > EN_FAZLA_METIN) hatalar.push(`Pusula ${i + 1}: başlığı çok uzun (en fazla 200 bayt).`);
    const sec = satirlar(p.seceneklerMetni);
    if (sec.length < 2 || sec.length > 50) hatalar.push(`${no}: 2 ile 50 arasında seçenek olmalı.`);
    if (sec.some((x) => bayt(x) > EN_FAZLA_METIN)) hatalar.push(`${no}: bir seçenek çok uzun (en fazla 200 bayt).`);
    if (new Set(sec.map((x) => x.toLocaleLowerCase("tr-TR"))).size !== sec.length) hatalar.push(`${no}: aynı seçenek iki kez yazılmış.`);
    if (!p.tumSandiklar && p.sandiklar.length === 0) hatalar.push(`${no}: en az bir sandık seçin.`);
  });

  const sandikDegistir = (i, alan, deger) => setSandiklar(sandiklar.map((s, j) => (j === i ? { ...s, [alan]: deger } : s)));
  const pusulaDegistir = (i, ek) => setPusulalar(pusulalar.map((p, j) => (j === i ? { ...p, ...ek } : p)));
  const sandikSil = (i) => {
    setSandiklar(sandiklar.filter((_, j) => j !== i));
    // Pusulaların sandık seçimlerindeki sıra numaralarını kaydır
    setPusulalar(
      pusulalar.map((p) => ({ ...p, sandiklar: p.sandiklar.filter((x) => x !== i).map((x) => (x > i ? x - 1 : x)) })),
    );
  };

  // Şablon: formu örnek bir sandıklı seçimle doldurur (saatler zincir saatine göre "yarın", tam saatte)
  const sablonUygula = (sb) => {
    const s = simdi ?? Math.floor(Date.now() / 1000);
    const ertesi = s + 24 * 3600 - ((s + 24 * 3600) % 3600);
    setAd(sb.secimAdi);
    setBaslangic(kutuBicimi(ertesi));
    setBitis(kutuBicimi(ertesi + sb.sureSaat * 3600));
    setSayimSaat("24");
    setEsik("2");
    setSandiklar(sb.sandiklar.map((x) => ({ ...x })));
    setPusulalar(sb.pusulalar.map((p) => ({ ...p, sandiklar: [...p.sandiklar] })));
    setDenendi(false);
    setSablon(sb.anahtar);
  };

  // Kurulum adımları sırayla: 0 = seçim, sonra her sandık, sonra her pusula. "onceki" verilirse
  // (bir adım reddedildi ya da hata verdi) kaldığı yerden devam edilir: biten adımlar tekrarlanmaz.
  const kur = async (onceki = null) => {
    const adimlar = onceki
      ? onceki.adimlar.map((a, i) => (i >= onceki.adim ? { ...a, durum: "bekliyor" } : a))
      : [
          { ad: "Seçimi oluştur", durum: "bekliyor" },
          ...sandiklar.map((s) => ({ ad: `Sandık: ${s.ad.trim()}`, durum: "bekliyor" })),
          ...pusulalar.map((p) => ({ ad: `Pusula: ${p.baslik.trim()}`, durum: "bekliyor" })),
        ];
    let adim = onceki?.adim ?? 0;
    let secimId = onceki?.secimId ?? null;
    const sandikIdleri = [...(onceki?.sandikIdleri ?? [])];
    // blok: işlemin yazıldığı blok numarası (adımın yanında gösterilir)
    const guncelle = (i, durum, ek = {}, blok) =>
      setKurulum((k) => ({
        ...k,
        ...ek,
        adimlar: k.adimlar.map((a, j) => (j === i ? { ...a, durum, ...(blok != null && { blok }) } : a)),
      }));
    setKurulum({ adimlar, adim, hata: null, secimId, sandikIdleri, bitti: false });

    try {
      // Saat sayfa açıldığından beri ilerledi: başlangıç hâlâ yeterince ileride mi? (zincir saatiyle)
      const zincirSimdi = await sandikZincirSaati();
      setSimdi(zincirSimdi);
      const kalan = adimlar.length - adim;
      if (!secimId && bas < zincirSimdi + kalan * 60)
        throw bilgiHatasi(
          `Başlangıç en az ${kalan} dakika sonra olmalı (her işlem için bir dakika pay). Başlangıç saatini ileri alıp yeniden deneyin.`,
        );
      if (secimId && zincirSimdi >= bas)
        throw bilgiHatasi(
          `Oylamanın başlangıç saati geldi; sözleşme artık sandık ve pusula eklenmesine izin vermiyor. Kalan ${kalan} adım yapılamaz.`,
        );

      for (; adim < adimlar.length; adim += 1) {
        guncelle(adim, "imza", { adim });
        if (adim === 0) {
          const r = await sandikIslemi((c) => c.sandikliSecimOlustur(ad.trim(), bas, bit, saat * 3600, esikSayi));
          secimId = olayNumarasi(r.sozlesme, r.makbuz, "SandikliSecimOlusturuldu");
          guncelle(adim, "tamam", { secimId }, r.makbuz?.blockNumber);
        } else if (adim <= sandiklar.length) {
          const s = sandiklar[adim - 1];
          const kurul = satirlar(s.kurulMetni).map((a) => getAddress(a));
          const r = await sandikIslemi((c) => c.sandikEkle(secimId, s.ad.trim(), Number(s.secmen), kurul));
          sandikIdleri.push(olayNumarasi(r.sozlesme, r.makbuz, "SandikEklendi"));
          guncelle(adim, "tamam", { sandikIdleri: [...sandikIdleri] }, r.makbuz?.blockNumber);
        } else {
          const p = pusulalar[adim - 1 - sandiklar.length];
          const hangi = p.tumSandiklar ? [] : p.sandiklar.map((i) => sandikIdleri[i]);
          const r = await sandikIslemi((c) =>
            c.pusulaEkle(secimId, p.baslik.trim(), p.tur === "referandum" ? REFERANDUM : ADAY, satirlar(p.seceneklerMetni), hangi),
          );
          guncelle(adim, "tamam", {}, r.makbuz?.blockNumber);
        }
      }
      setKurulum((k) => ({ ...k, adim, bitti: true }));
      setTimeout(() => git(`/sandik/${secimId}`), 900);
    } catch (hata) {
      // Seçim zincirdeyse "hiçbir şey kaydedilmedi" demek yanlış olur: yalnızca bu adım kaydedilmedi
      const metin = secimId && reddedildiMi(hata) ? "Bu adımı cüzdanınızda reddettiniz; bu adım kaydedilmedi." : sandikHataMesaji(hata);
      guncelle(adim, "hata", { hata: metin, adim, secimId, sandikIdleri: [...sandikIdleri] });
    }
  };

  const gonder = (e) => {
    e.preventDefault();
    setDenendi(true);
    if (hatalar.length || !adres || !agDogru || kilitli) return;
    kur();
  };

  // Yarım kalan kurulum: seçim zincirde, bir adım reddedildi ya da hata verdi
  const yarim = Boolean(kurulum?.hata && kurulum.secimId);
  const kalanAdim = yarim ? kurulum.adimlar.length - kurulum.adim : 0;

  const sec = (pusula, i, isaretli) =>
    pusulaDegistir(pusula, {
      sandiklar: isaretli ? [...pusulalar[pusula].sandiklar, i] : pusulalar[pusula].sandiklar.filter((x) => x !== i),
    });

  return (
    <>
      <div className="sayfa-basligi sandik-baslik">
        <Link to="/sandik" className="sandik-geri">
          ← Sandıklı seçimler
        </Link>
        <h1>Sandıklı seçim kur</h1>
        <p>
          Seçmenler kâğıtla oy atar; her sandığın kurulu oylama bitince tutanağı zincire yazar. Burada sandıkları,
          kurul üyelerini ve pusulaları belirleyin.
        </p>
      </div>

      <SablonSecici
        sablonlar={SANDIK_SABLONLARI}
        secili={sablon}
        sec={sablonUygula}
        kilitli={kilitli}
        birim="sandık"
        yapi={(sb) => ({ sayi: sb.sandiklar.length, pusula: sb.pusulalar.length })}
      />

      <form onSubmit={gonder} noValidate>
        <fieldset className="form-kilidi" disabled={kilitli}>
          <section className="kart">
            <h2 className="numarali-baslik">
              <span>01</span>Genel bilgiler
            </h2>
            <div className="alan">
              <label htmlFor="s-ad">Seçimin adı</label>
              <input id="s-ad" type="text" value={ad} onChange={(e) => setAd(e.target.value)} placeholder="ör. Okul Temsilciliği Seçimi" />
            </div>
            <div className="iki-sutun">
              <div className="alan">
                <label htmlFor="s-bas">Oylamanın başlangıcı</label>
                <input id="s-bas" type="datetime-local" value={baslangic} onChange={(e) => setBaslangic(e.target.value)} />
              </div>
              <div className="alan">
                <label htmlFor="s-bit">Oylamanın bitişi</label>
                <input id="s-bit" type="datetime-local" value={bitis} onChange={(e) => setBitis(e.target.value)} />
              </div>
            </div>
            <div className="iki-sutun">
              <div className="alan">
                <label htmlFor="s-sayim">Sayım süresi (saat)</label>
                <input id="s-sayim" type="number" min="1" max="720" value={sayimSaat} onChange={(e) => setSayimSaat(e.target.value)} />
                <span className="aciklama">Oylama bitince kurullar bu süre içinde tutanak girer.</span>
              </div>
              <div className="alan">
                <label htmlFor="s-esik">Onay eşiği (kurul üyesi)</label>
                <input id="s-esik" type="number" min="1" max="5" value={esik} onChange={(e) => setEsik(e.target.value)} />
                <span className="aciklama">
                  {esikSayi === 1
                    ? "Eşik 1: tek üyenin girdiği tutanak hemen kesinleşir; çoklu imza güvencesi olmaz."
                    : "Tutanak, bu kadar üye birebir aynı sayıları girince kesinleşir."}
                </span>
              </div>
            </div>
          </section>

          <section className="kart">
            <h2 className="numarali-baslik">
              <span>02</span>Sandıklar
            </h2>
            <p className="soluk kucuk">
              Her sandığa kayıtlı seçmen sayısını ve kurul üyelerinin cüzdan adreslerini yazın. Kurulda en az onay eşiği
              kadar, en fazla 5 üye olur.
            </p>
            {sandiklar.map((s, i) => (
              <div className="alt-kart" key={i}>
                <div className="alt-kart-baslik">
                  <strong>Sandık {i + 1}</strong>
                  {sandiklar.length > 1 && (
                    <button type="button" className="dugme dugme-tehlike dugme-kucuk" onClick={() => sandikSil(i)}>
                      Kaldır
                    </button>
                  )}
                </div>
                <div className="iki-sutun">
                  <div className="alan">
                    <label htmlFor={`sd-ad-${i}`}>Sandık adı</label>
                    <input id={`sd-ad-${i}`} type="text" value={s.ad} onChange={(e) => sandikDegistir(i, "ad", e.target.value)} placeholder="ör. 9-A sınıfı" />
                  </div>
                  <div className="alan">
                    <label htmlFor={`sd-sec-${i}`}>Kayıtlı seçmen sayısı</label>
                    <input id={`sd-sec-${i}`} type="number" min="1" value={s.secmen} onChange={(e) => sandikDegistir(i, "secmen", e.target.value)} placeholder="ör. 30" />
                  </div>
                </div>
                <div className="alan" style={{ marginBottom: 0 }}>
                  <label htmlFor={`sd-kurul-${i}`}>Kurul üyeleri</label>
                  <textarea
                    id={`sd-kurul-${i}`}
                    value={s.kurulMetni}
                    onChange={(e) => sandikDegistir(i, "kurulMetni", e.target.value)}
                    placeholder={"Her satıra bir cüzdan adresi\n0x…\n0x…"}
                  />
                  <span className="aciklama">Şu an: {satirlar(s.kurulMetni).length} üye</span>
                </div>
              </div>
            ))}
            <button type="button" className="dugme dugme-ikincil bosluk-ust" onClick={() => setSandiklar([...sandiklar, yeniSandik()])}>
              + Sandık ekle
            </button>
          </section>

          <section className="kart">
            <h2 className="numarali-baslik">
              <span>03</span>Pusulalar
            </h2>
            <p className="soluk kucuk">Her pusula için kurullar ayrı bir tutanak girer.</p>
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
                    <label htmlFor={`p-bas-${i}`}>Başlık</label>
                    <input id={`p-bas-${i}`} type="text" value={p.baslik} onChange={(e) => pusulaDegistir(i, { baslik: e.target.value })} placeholder="ör. Okul temsilcisi" />
                  </div>
                  <div className="alan">
                    <label htmlFor={`p-tur-${i}`}>Tür</label>
                    <select
                      id={`p-tur-${i}`}
                      value={p.tur}
                      onChange={(e) => pusulaDegistir(i, { tur: e.target.value, seceneklerMetni: e.target.value === "referandum" ? "Evet\nHayır" : "" })}
                    >
                      <option value="aday">Aday seçimi</option>
                      <option value="referandum">Referandum (Evet / Hayır)</option>
                    </select>
                  </div>
                </div>
                <div className="alan">
                  <label htmlFor={`p-sec-${i}`}>{p.tur === "referandum" ? "Seçenekler" : "Adaylar"}</label>
                  <textarea
                    id={`p-sec-${i}`}
                    value={p.seceneklerMetni}
                    onChange={(e) => pusulaDegistir(i, { seceneklerMetni: e.target.value })}
                    placeholder={"Her satıra bir aday\nAli Yılmaz\nAyşe Demir"}
                  />
                </div>
                <div className="alan" style={{ marginBottom: 0 }}>
                  <span className="etiket">Geçerli olduğu sandıklar</span>
                  <div className="onay-kutulari">
                    <label>
                      <input type="checkbox" checked={p.tumSandiklar} onChange={(e) => pusulaDegistir(i, { tumSandiklar: e.target.checked, sandiklar: [] })} />
                      Tüm sandıklar
                    </label>
                    {!p.tumSandiklar &&
                      sandiklar.map((s, j) => (
                        <label key={j}>
                          <input type="checkbox" checked={p.sandiklar.includes(j)} onChange={(e) => sec(i, j, e.target.checked)} />
                          {s.ad.trim() || `Sandık ${j + 1}`}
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
        </fieldset>

        <section className="kart">
          <h2 className="numarali-baslik">
            <span>04</span>Kur
          </h2>
          <p>
            Bu seçimi kurmak için cüzdanınızda <strong>{islemSayisi} işlemi</strong> sırayla onaylayacaksınız: seçim,{" "}
            {sandiklar.length} sandık ve {pusulalar.length} pusula ayrı ayrı kaydedilir. Seçimi kuran hesap yönetici
            olur; oylama başlayınca hiçbir ayar değiştirilemez.
          </p>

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
          {denendi && hatalar.length === 0 && <CuzdanGerekli amac="Seçimi kurmak" />}

          {kurulum && (
            <div className="alt-kart bosluk-ust">
              <strong>Blokzincire kaydediliyor</strong>
              <ol className="kurulum-adimlari">
                {kurulum.adimlar.map((a, i) => (
                  <li key={i} className={`adim-${a.durum}`}>
                    <span className="adim-simge" aria-hidden="true">
                      {
                        {
                          bekliyor: <Circle className="ikon" />,
                          imza: <LoaderCircle className="ikon don" />,
                          tamam: <Check className="ikon" strokeWidth={3} />,
                          hata: <X className="ikon" strokeWidth={3} />,
                        }[a.durum]
                      }
                    </span>
                    {a.ad}
                    {a.blok != null && <span className="soluk kucuk"> · Blok #{a.blok}</span>}
                    {a.durum === "imza" && <span className="soluk kucuk"> · cüzdanda onaylayın</span>}
                  </li>
                ))}
              </ol>
              {kurulum.hata && <HataKutusu>{kurulum.hata}</HataKutusu>}
              {yarim && (
                <>
                  <p className="soluk kucuk">
                    Seçim zincire kaydedildi ama {kalanAdim} adım eksik kaldı. Kaldığı yerden devam edebilir ya da{" "}
                    <Link to={`/sandik/${kurulum.secimId}`}>seçim sayfasında</Link> seçimi iptal edebilirsiniz (oylama
                    başlayana kadar).
                  </p>
                  {adres && agDogru ? (
                    <button type="button" className="dugme bosluk-ust" onClick={() => kur(kurulum)}>
                      <RotateCw className="ikon" aria-hidden="true" /> Kaldığı yerden devam et ({kalanAdim} adım)
                    </button>
                  ) : (
                    <CuzdanGerekli amac="Devam etmek" />
                  )}
                </>
              )}
              {kurulum.bitti && <p className="soluk kucuk">Tamamlandı; seçim sayfasına geçiliyor…</p>}
            </div>
          )}

          {!yarim && (
            <div className="satir bosluk-ust">
              <button className="dugme" type="submit" disabled={kilitli}>
                Seçimi kur
              </button>
            </div>
          )}
        </section>
      </form>
    </>
  );
}
