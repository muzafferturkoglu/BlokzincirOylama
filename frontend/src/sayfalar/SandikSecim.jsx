// SANDIK · SEÇİM SAYFASI: aşama, temel sayılar, sandık sandık tutanaklar, sonuçlar ve
// "Tutanak fotoğrafını doğrula" (fotoğrafın parmak izi zincirdekiyle karşılaştırılır).

import { ArrowRight, Check, ImageUp, X } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { sandikliSecimGetir, tutanakSayilari, dosyaOzeti, BOS_OZET } from "../veri/sandik.js";
import { useVeri } from "../veri/useVeri.js";
import { Adres, HataKutusu, Yukleniyor } from "../bilesenler/Ortak.jsx";
import { SandikAsamaSatiri, SandikSonucu, TutanakDurumu } from "../bilesenler/SandikOrtak.jsx";
import { sayi, tarihSaat } from "../yardimcilar/bicim.js";

function TutanakTablosu({ secim, pusula }) {
  const sandikAdi = Object.fromEntries(secim.sandiklar.map((s) => [s.id, s]));
  return (
    <table className="sayim-tablosu" style={{ marginTop: 0 }}>
      <thead>
        <tr>
          <th>Sandık</th>
          <th className="sayi sandik-ikincil">Kayıtlı seçmen</th>
          <th className="sayi">Kullanılan oy</th>
          <th className="sayi sandik-ikincil">Geçersiz</th>
          <th className="sayi">Durum</th>
        </tr>
      </thead>
      <tbody>
        {pusula.gecerliSandiklar.map((sid) => {
          const s = sandikAdi[sid];
          const t = pusula.tutanaklar[sid];
          const kullanilan = t?.kesin ? t.oylar.reduce((a, b) => a + b, 0) + t.gecersiz : null;
          return (
            <tr key={sid}>
              <td className="sayim-ad">{s?.ad}</td>
              <td className="sayi soluk sandik-ikincil">{sayi(s?.kayitliSecmen ?? 0)}</td>
              <td className="sayi sayim-sayi">{kullanilan == null ? "—" : sayi(kullanilan)}</td>
              <td className="sayi soluk sandik-ikincil">{t?.kesin ? sayi(t.gecersiz) : "—"}</td>
              <td className="sayi">
                <TutanakDurumu tutanak={t} esik={secim.onayEsigi} />
              </td>
            </tr>
          );
        })}
      </tbody>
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

export default function SandikSecim() {
  const { secimId } = useParams();
  const { veri: secim, hata } = useVeri(() => sandikliSecimGetir(Number(secimId)), [secimId], 8000);

  if (hata) return <HataKutusu>{hata.message}</HataKutusu>;
  if (secim === undefined || (secim === null && !hata && secim !== null)) return <Yukleniyor />;
  if (!secim) return secim === null ? <p className="soluk">Böyle bir sandıklı seçim yok.</p> : <Yukleniyor />;

  const t = tutanakSayilari(secim);
  const sayimdaMi = secim.asama === "sayim";
  return (
    <>
      <div className="sayfa-basligi sandik-baslik">
        <Link to="/sandik" className="sandik-geri">
          ← Sandıklı seçimler
        </Link>
        <h1>{secim.ad}</h1>
        <p className="sandik-zamanlar">
          Oylama {tarihSaat(secim.baslangic)} → {tarihSaat(secim.bitis)} · sayım bitişi {tarihSaat(secim.sayimBitis)} ·
          onay eşiği {secim.onayEsigi} üye · yönetici <Adres adres={secim.yonetici} />
        </p>
      </div>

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
          <div className={t.uyusmazlik ? "sandik-kpi-uyari" : ""}>
            <small>Uyuşmazlık</small>
            <span className="sonuc-kpi-deger">{t.uyusmazlik}</span>
            <span className="ozet-baglam">{t.uyusmazlik ? "Kurul üyeleri farklı sayı girdi" : "Yok"}</span>
          </div>
        </div>
      </section>

      {secim.pusulalar.map((p) => (
        <section className="bolum sandik-pusula-bolumu" key={p.id}>
          <div className="bolum-basligi">
            <h2>{p.baslik}</h2>
            <span className="soluk kucuk">
              {p.kesinSandik} / {p.gecerliSandiklar.length} sandığın tutanağı kesin
            </span>
          </div>
          <div className="kart sayim-kart">
            <TutanakTablosu secim={secim} pusula={p} />
          </div>
          {(secim.asama === "bitti" || (secim.asama === "sayim" && p.kesinSandik > 0)) && (
            <div className="kart sandik-sonuc-karti">
              <div className="sandik-sonuc-baslik">
                {secim.asama === "bitti" && p.kesinSandik === p.gecerliSandiklar.length
                  ? "Kesin sonuç"
                  : `Ara sonuç · yalnızca kesinleşen ${p.kesinSandik} sandık`}
                {p.gecersiz > 0 && <span className="soluk"> · {sayi(p.gecersiz)} geçersiz oy</span>}
              </div>
              <SandikSonucu pusula={p} ara={secim.asama === "sayim"} />
            </div>
          )}
        </section>
      ))}

      <section className="bolum">
        <div className="bolum-basligi">
          <h2>Tutanak fotoğrafını doğrula</h2>
        </div>
        <FotografDogrula secim={secim} />
      </section>
    </>
  );
}
