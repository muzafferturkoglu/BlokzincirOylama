// SANDIK · SEÇİM SAYFASI: aşama, temel sayılar, sandık sandık tutanaklar (kimin ne girdiği herkese
// açık), sonuçlar, "Sayımı kendin yap", "Tutanak fotoğrafını doğrula" ve büyük ekran.

import { ArrowRight, Check, ChevronDown, ImageUp, Maximize2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  sandikliSecimGetir,
  secimTutanakNotlari,
  sonGirisler,
  tutanakSayilari,
  dosyaOzeti,
  sandikIslemi,
  sandikHataMesaji,
  BOS_OZET,
} from "../veri/sandik.js";
import { useVeri } from "../veri/useVeri.js";
import { useCuzdan } from "../veri/CuzdanBaglami.jsx";
import { Adres, HataKutusu, Yukleniyor } from "../bilesenler/Ortak.jsx";
import { DurumSatiri, KurulGirisleri, SandikAsamaSatiri, SandikSonucu, TutanakDurumu } from "../bilesenler/SandikOrtak.jsx";
import SandikSayimi from "../bilesenler/SandikSayimi.jsx";
import SandikBuyukEkran from "../bilesenler/SandikBuyukEkran.jsx";
import { sayi, tarihSaat, zamanAraligi } from "../yardimcilar/bicim.js";

/**
 * Bir pusulanın sandık sandık tutanakları. Her satır açılınca kurul üyelerinin girdiği sayılar,
 * saatleri ve kimlerin onayladığı görünür (herkes görebilir: şeffaflık).
 */
function TutanakTablosu({ secim, pusula, notlar }) {
  const [acik, setAcik] = useState(() => new Set());
  const sandikAdi = Object.fromEntries(secim.sandiklar.map((s) => [s.id, s]));
  const degistir = (sid) =>
    setAcik((a) => {
      const yeni = new Set(a);
      if (yeni.has(sid)) yeni.delete(sid);
      else yeni.add(sid);
      return yeni;
    });
  return (
    <table className="sayim-tablosu tutanak-tablosu" style={{ marginTop: 0 }}>
      <thead>
        <tr>
          <th>Sandık</th>
          <th className="sayi sandik-ikincil">Kayıtlı seçmen</th>
          <th className="sayi">
            <span className="tutanak-uzun">Kullanılan oy</span>
            <span className="tutanak-kisa">Oy</span>
          </th>
          <th className="sayi sandik-ikincil">Geçersiz</th>
          <th className="sayi">Durum</th>
          <th className="sayi">Girişler</th>
        </tr>
      </thead>
      {pusula.gecerliSandiklar.map((sid) => {
        const s = sandikAdi[sid];
        const t = pusula.tutanaklar[sid];
        const kullanilan = t?.kesin ? t.oylar.reduce((a, b) => a + b, 0) + t.gecersiz : null;
        const girisler = notlar?.[`${pusula.id}-${sid}`] ?? [];
        const uyeSayisi = sonGirisler(girisler).length;
        const acikMi = acik.has(sid);
        return (
          <tbody key={sid}>
            <tr>
              <td className="sayim-ad">{s?.ad}</td>
              <td className="sayi soluk sandik-ikincil">{sayi(s?.kayitliSecmen ?? 0)}</td>
              <td className="sayi sayim-sayi">{kullanilan == null ? "—" : sayi(kullanilan)}</td>
              <td className="sayi soluk sandik-ikincil">{t?.kesin ? sayi(t.gecersiz) : "—"}</td>
              <td className="sayi">
                <TutanakDurumu tutanak={t} esik={secim.onayEsigi} asama={secim.asama} />
              </td>
              <td className="sayi">
                {uyeSayisi > 0 ? (
                  <button
                    type="button"
                    className={`tutanak-ac${acikMi ? " acik" : ""}`}
                    aria-expanded={acikMi}
                    onClick={() => degistir(sid)}
                    title="Kurul üyelerinin girdiği sayıları göster"
                  >
                    {uyeSayisi}/{s?.kurul.length ?? 0}
                    <span className="tutanak-uzun"> üye</span>
                    <ChevronDown className="ikon" aria-hidden="true" />
                  </button>
                ) : (
                  <span className="soluk">{notlar ? "—" : "…"}</span>
                )}
              </td>
            </tr>
            {acikMi && (
              <tr className="tutanak-ayrinti">
                <td colSpan={6}>
                  <KurulGirisleri girisler={girisler} pusula={pusula} kesinOzet={t?.ozet} baslik={null} />
                </td>
              </tr>
            )}
          </tbody>
        );
      })}
    </table>
  );
}

/** Kâğıt tutanağın fotoğrafını seçince parmak izini hesaplar ve kesin tutanaklardakiyle karşılaştırır. */
function FotografDogrula({ secim }) {
  const [sonuc, setSonuc] = useState(null);
  const kayitlar = [];
  for (const p of secim.pusulalar)
    for (const sid of p.gecerliSandiklar) {
      const t = p.tutanaklar[sid];
      if (t?.kesin && t.belgeOzeti && t.belgeOzeti !== BOS_OZET) kayitlar.push({ p, sid, ozet: t.belgeOzeti.toLowerCase() });
    }
  const sandikAdi = Object.fromEntries(secim.sandiklar.map((s) => [s.id, s.ad]));

  const sec = async (e) => {
    const dosya = e.target.files?.[0];
    if (!dosya) return;
    const ozet = (await dosyaOzeti(dosya)).toLowerCase();
    setSonuc({ dosya: dosya.name, ozet, eslesen: kayitlar.filter((k) => k.ozet === ozet) });
    e.target.value = "";
  };

  return (
    <div className="kart sayim-kart">
      <div className="sayim-ust">
        <p>
          Sandık kurulu tutanağı girerken kâğıt tutanağın fotoğrafının <strong>parmak izini</strong> de zincire
          yazabilir. Elinizdeki fotoğrafı seçin; tarayıcınız parmak izini hesaplar ve zincirdekiyle karşılaştırır.
          Fotoğraf hiçbir yere gönderilmez. {kayitlar.length} tutanakta fotoğraf parmak izi var.
        </p>
        <label className="dugme dugme-ikincil sandik-dosya">
          <ImageUp className="ikon" aria-hidden="true" /> Fotoğraf seç
          <input type="file" accept="image/*,.pdf" className="sr-only" onChange={sec} />
        </label>
      </div>
      {sonuc && (
        <div className={`sayim-ozet ${sonuc.eslesen.length ? "ayni" : "farkli"}`} role="status">
          <span className="sayim-ozet-simge" aria-hidden="true">
            {sonuc.eslesen.length ? <Check className="ikon" strokeWidth={3} /> : <X className="ikon" strokeWidth={3} />}
          </span>
          <span>
            {sonuc.eslesen.length ? (
              <>
                <strong>Eşleşti.</strong> “{sonuc.dosya}”,{" "}
                {sonuc.eslesen.map((k) => `${sandikAdi[k.sid]} · ${k.p.baslik}`).join("; ")} tutanağına ait. Fotoğraf
                zincirdeki kayıttan sonra değiştirilmemiş.
              </>
            ) : (
              <>
                <strong>Eşleşmedi.</strong> “{sonuc.dosya}” hiçbir kesin tutanağın fotoğrafıyla aynı değil. Fotoğraf
                farklı ya da sonradan değiştirilmiş olabilir.
              </>
            )}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Oylama başlamadan önce: kurulum yarım kaldıysa (sandık ya da pusula yok) herkese uyarı; bağlı cüzdan
 * seçimin yöneticisiyse "Seçimi iptal et" (sözleşme yalnızca oylama başlamadan önce izin verir; geri alınamaz).
 */
function HazirlikPaneli({ secim, yenilendi }) {
  const { adres } = useCuzdan();
  const [durum, setDurum] = useState(null); // null | "onay" | "imza" | { hata }
  const yonetici = Boolean(adres) && adres.toLowerCase() === secim.yonetici.toLowerCase();
  const eksik = secim.sandiklar.length === 0 || secim.pusulalar.length === 0;
  if (!eksik && !yonetici) return null;

  const iptalEt = async () => {
    setDurum("imza");
    try {
      await sandikIslemi((s) => s.secimiIptalEt(secim.id));
      setDurum(null);
      yenilendi();
    } catch (hata) {
      setDurum({ hata: sandikHataMesaji(hata) });
    }
  };

  return (
    <div className="sandik-hazirlik">
      {eksik && (
        <DurumSatiri ton="hata" baslik="Kurulum yarım kalmış.">
          Bu seçimde {secim.sandiklar.length} sandık ve {secim.pusulalar.length} pusula var. Sandığı ya da pusulası
          olmayan seçimde tutanak girilemez.
          {yonetici && " Seçimi iptal edip yeniden kurabilirsiniz."}
        </DurumSatiri>
      )}
      {yonetici && (
        <DurumSatiri
          baslik="Bu seçimin yöneticisisiniz."
          eylem={
            durum === "onay" ? (
              <span className="satir">
                <button type="button" className="dugme dugme-tehlike dugme-kucuk" onClick={iptalEt}>
                  Evet, iptal et
                </button>
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setDurum(null)}>
                  Vazgeç
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="dugme dugme-ikincil dugme-kucuk"
                onClick={() => setDurum("onay")}
                disabled={durum === "imza"}
              >
                {durum === "imza" ? "Cüzdanda onaylayın…" : "Seçimi iptal et"}
              </button>
            )
          }
        >
          {durum === "onay"
            ? "Seçim iptal edilsin mi? Bu geri alınamaz; seçim listede “İptal edildi” olarak kalır."
            : `Oylama başlayana kadar (${tarihSaat(secim.baslangic)}) seçimi iptal edebilirsiniz.`}
        </DurumSatiri>
      )}
      {durum?.hata && <HataKutusu>{durum.hata}</HataKutusu>}
    </div>
  );
}

export default function SandikSecim() {
  const { secimId } = useParams();
  const [yenile, setYenile] = useState(0);
  const { veri: secim, hata, yukleniyor } = useVeri(() => sandikliSecimGetir(secimId), [secimId, yenile], 8000);
  // Tutanak girişleri (kim, ne zaman, hangi sayılar): seçim okununca ve sonra 8 saniyede bir
  const { veri: notlar } = useVeri(
    () => (secim ? secimTutanakNotlari(secim) : Promise.resolve(null)),
    [secimId, Boolean(secim)],
    8000,
  );
  const [buyukEkran, setBuyukEkran] = useState(false);
  const buyukEkraniKapat = useCallback(() => setBuyukEkran(false), []);
  // Tarayıcı sekmesinde seçimin adı (ana sitedeki seçim sayfaları gibi)
  const secimAdi = secim?.ad;
  const bulunamadi = !secim && !yukleniyor;
  useEffect(() => {
    document.title = `${secimAdi ?? (bulunamadi ? "Sandıklı seçim bulunamadı" : "Sandıklı seçim")} — AçıkSandık`;
  }, [secimAdi, bulunamadi]);

  if (hata) return <HataKutusu>{hata.message}</HataKutusu>;
  if (!secim) return yukleniyor ? <Yukleniyor /> : <p className="soluk">Böyle bir sandıklı seçim yok.</p>;

  const t = tutanakSayilari(secim);
  const sayimdaMi = secim.asama === "sayim";
  const bitti = secim.asama === "bitti";
  return (
    <>
      <div className="sayfa-basligi sandik-baslik">
        <div className="sandik-baslik-ust">
          <Link to="/sandik" className="sandik-geri">
            ← Sandıklı seçimler
          </Link>
          {secim.asama !== "iptal" && (
            <button type="button" className="afis-dugmesi" onClick={() => setBuyukEkran(true)}>
              <Maximize2 className="ikon" aria-hidden="true" /> Büyük ekran
            </button>
          )}
        </div>
        <h1>{secim.ad}</h1>
        <p className="sandik-zamanlar">
          Oylama {zamanAraligi(secim.baslangic, secim.bitis)} · sayım bitişi {tarihSaat(secim.sayimBitis)} ·
          onay eşiği {secim.onayEsigi} üye · yönetici <Adres adres={secim.yonetici} />
        </p>
      </div>
      {buyukEkran && <SandikBuyukEkran secim={secim} kapat={buyukEkraniKapat} />}

      <SandikAsamaSatiri
        secim={secim}
        eylem={
          sayimdaMi && (
            <Link to={`/sandik/${secim.id}/tutanak`} className="dugme dugme-kucuk">
              Tutanak gir <ArrowRight className="ikon" aria-hidden="true" />
            </Link>
          )
        }
      />
      {secim.asama === "hazirlik" && <HazirlikPaneli secim={secim} yenilendi={() => setYenile((y) => y + 1)} />}

      <section className="sonuc-pano sandik-pano">
        <div className="sonuc-kpi">
          <div>
            <small>Kayıtlı seçmen</small>
            <span className="sonuc-kpi-deger">{sayi(secim.toplamSecmen)}</span>
            <span className="ozet-baglam">{secim.sandiklar.length} sandıkta</span>
          </div>
          <div>
            <small>Kesinleşen tutanak</small>
            <span className="sonuc-kpi-deger">{t.kesin}</span>
            <span className="sonuc-kpi-birim"> / {t.toplam}</span>
            <span className="ozet-baglam">pusula × sandık</span>
          </div>
          {bitti ? (
            <div className={t.kesinlesmedi ? "sandik-kpi-uyari" : ""}>
              <small>Kesinleşmeyen</small>
              <span className="sonuc-kpi-deger">{t.kesinlesmedi}</span>
              <span className="ozet-baglam">{t.kesinlesmedi ? "Sayım süresi doldu; sonuca dahil değil" : "Hepsi kesinleşti"}</span>
            </div>
          ) : (
            <div className={t.uyusmazlik ? "sandik-kpi-uyari" : ""}>
              <small>Uyuşmazlık</small>
              <span className="sonuc-kpi-deger">{t.uyusmazlik}</span>
              <span className="ozet-baglam">{t.uyusmazlik ? "Kurul üyeleri farklı sayı girdi" : "Yok"}</span>
            </div>
          )}
        </div>
      </section>

      {secim.pusulalar.map((p) => {
        const eksik = p.gecerliSandiklar.length - p.kesinSandik;
        return (
          <section className="bolum sandik-pusula-bolumu" key={p.id}>
            <div className="bolum-basligi">
              <h2>{p.baslik}</h2>
              <span className="soluk kucuk">
                {p.kesinSandik} / {p.gecerliSandiklar.length} sandığın tutanağı kesin
              </span>
            </div>
            <div className="kart sayim-kart">
              <TutanakTablosu secim={secim} pusula={p} notlar={notlar} />
              {bitti && eksik > 0 && (
                <p className="seffaf-not sandik-eksik-not">
                  Sayım süresi doldu. Tutanağı kesinleşmeyen {eksik} sandık sonuca dahil edilmedi.
                </p>
              )}
            </div>
            {(bitti || (sayimdaMi && p.kesinSandik > 0)) && (
              <div className="kart sandik-sonuc-karti">
                <div className="sandik-sonuc-baslik">
                  {/* Bütün sandıklar kesinleştiyse sonuç artık değişemez: sayım sürse de kesin sonuçtur */}
                  {p.kesinSandik === 0
                    ? "Sonuç"
                    : eksik === 0
                      ? "Kesin sonuç · bütün sandıkların tutanağı kesinleşti"
                      : bitti
                        ? `Kesin sonuç · kesinleşmeyen ${eksik} sandık dahil değil`
                        : `Ara sonuç · kesinleşen ${p.kesinSandik} / ${p.gecerliSandiklar.length} sandık`}
                  {p.gecersiz > 0 && <span className="soluk"> · {sayi(p.gecersiz)} geçersiz oy</span>}
                </div>
                <SandikSonucu pusula={p} ara={sayimdaMi && eksik > 0} />
              </div>
            )}
          </section>
        );
      })}

      {(sayimdaMi || bitti) && <SandikSayimi secim={secim} />}

      {(sayimdaMi || bitti) && (
        <section className="bolum">
          <div className="bolum-basligi">
            <h2>Tutanak fotoğrafını doğrula</h2>
          </div>
          <FotografDogrula secim={secim} />
        </section>
      )}
    </>
  );
}
