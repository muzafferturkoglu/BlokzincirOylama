// YÖNETİCİ AYARLARI (yalnızca seçimin yöneticisi, yalnızca oylama BAŞLAMADAN önce)
// -----------------------------------------------------------------------------
// Sözleşmenin zaten sunduğu işlevleri kullanır; yeni bir kural eklemez:
//   secimSaatleriniGuncelle · bolgeEkle · bolgeGorevlisiAta · pusulaEkle · pusulayiGuncelle · secimiIptalEt
// Yarım kalmış bir kurulum burada tamamlanabilir ya da seçim iptal edilebilir.
// Oylama başlayınca sözleşme bu işlemlerin hepsini reddeder; bu bölüm de görünmez.
// -----------------------------------------------------------------------------

import { Ban, Pencil, Plus, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { HataKutusu } from "./Ortak.jsx";
import { islemGonder } from "../veri/islem.js";
import { simdikiZaman } from "../veri/kaynak.js";
import { hataMesaji } from "../yardimcilar/hataMesajlari.js";
import { adresMi, secenekleriAyir, pusulaKurallari, tarihHatasi, uzunlukHatasi, EN_FAZLA_BOLGE, EN_FAZLA_PUSULA, EN_GEC_TARIH } from "../yardimcilar/dogrulama.js";
import { kutuBicimi, saniyeye } from "../yardimcilar/zamanKutusu.js";
import { tarihSaat } from "../yardimcilar/bicim.js";

const TUR_NO = { aday: 0, referandum: 1 }; // sözleşmedeki PusulaTuru sırası
const BOS_ADRES = "0x0000000000000000000000000000000000000000";

/** Tek bir işlemi gönderir; aynı anda ikinci bir işlemi engeller ve sonucu bildirir. */
function useIslem(yenile) {
  const [durum, setDurum] = useState(null); // { ad, asama: "imza"|"tamam"|"hata", mesaj }
  const kilit = useRef(false);
  const calistir = async (ad, cagri, sonra) => {
    if (kilit.current) return false;
    kilit.current = true;
    setDurum({ ad, asama: "imza" });
    try {
      await islemGonder(cagri);
      setDurum({ ad, asama: "tamam" });
      sonra?.();
      yenile();
      return true;
    } catch (hata) {
      setDurum({ ad, asama: "hata", mesaj: hataMesaji(hata, hata.arayuz) });
      return false;
    } finally {
      kilit.current = false;
    }
  };
  return { durum, calistir, mesgul: durum?.asama === "imza" };
}

/** Pusula formunun kurallarını sözleşmeyle aynı biçimde kontrol eder. */
function pusulaHatalari(f) {
  const h = pusulaKurallari(f.baslik, secenekleriAyir(f.seceneklerMetni), "Pusula");
  if (!f.tumBolgeler && f.bolgeler.length === 0) h.push("En az bir bölge seçilmeli.");
  return h;
}

function PusulaFormu({ secim, ilk, kaydet, vazgec, mesgul }) {
  const [f, setF] = useState(
    ilk ?? { baslik: "", tur: "aday", seceneklerMetni: "", tumBolgeler: true, bolgeler: [] },
  );
  const [denendi, setDenendi] = useState(false);
  const hatalar = pusulaHatalari(f);
  return (
    <div className="yonetici-form">
      <div className="iki-sutun">
        <div className="alan">
          <label>Başlık</label>
          <input type="text" value={f.baslik} onChange={(e) => setF({ ...f, baslik: e.target.value })} />
        </div>
        <div className="alan">
          <label>Tür</label>
          <select value={f.tur} onChange={(e) => setF({ ...f, tur: e.target.value })}>
            <option value="aday">Aday seçimi</option>
            <option value="referandum">Referandum</option>
          </select>
        </div>
      </div>
      <div className="alan">
        <label>Seçenekler (her satıra bir tane)</label>
        <textarea rows={4} value={f.seceneklerMetni} onChange={(e) => setF({ ...f, seceneklerMetni: e.target.value })} />
      </div>
      <div className="alan">
        <label className="onay-kutusu">
          <input type="checkbox" checked={f.tumBolgeler} onChange={(e) => setF({ ...f, tumBolgeler: e.target.checked })} /> Tüm bölgelerde geçerli
        </label>
        {!f.tumBolgeler && (
          <div className="satir">
            {secim.bolgeler.map((b) => (
              <label key={b.id} className="onay-kutusu">
                <input
                  type="checkbox"
                  checked={f.bolgeler.includes(b.id)}
                  onChange={(e) =>
                    setF({ ...f, bolgeler: e.target.checked ? [...f.bolgeler, b.id] : f.bolgeler.filter((x) => x !== b.id) })
                  }
                />{" "}
                {b.ad}
              </label>
            ))}
          </div>
        )}
      </div>
      {denendi && hatalar.length > 0 && (
        <HataKutusu>
          <ul className="hata-listesi">
            {hatalar.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </HataKutusu>
      )}
      <div className="satir">
        <button
          type="button"
          className="dugme dugme-kucuk"
          disabled={mesgul}
          onClick={() => {
            setDenendi(true);
            if (hatalar.length === 0) kaydet(f);
          }}
        >
          <Save className="ikon" aria-hidden="true" /> Kaydet
        </button>
        {vazgec && (
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={vazgec} disabled={mesgul}>
            Vazgeç
          </button>
        )}
      </div>
    </div>
  );
}

export default function YoneticiAyarlari({ secim, yenile }) {
  const { durum, calistir, mesgul } = useIslem(yenile);
  const [baslangic, setBaslangic] = useState(kutuBicimi(secim.baslangic));
  const [bitis, setBitis] = useState(kutuBicimi(secim.bitis));
  const [yeniBolge, setYeniBolge] = useState("");
  const [gorevliler, setGorevliler] = useState(() => Object.fromEntries(secim.bolgeler.map((b) => [b.id, b.gorevli ?? ""])));
  const [duzenlenen, setDuzenlenen] = useState(null); // pusula id | "yeni" | null
  const [iptalOnayi, setIptalOnayi] = useState(false);

  // Seçim zincirden yeniden okununca (ör. saatler değişince) kutular güncel değeri göstersin
  useEffect(() => {
    setBaslangic(kutuBicimi(secim.baslangic));
    setBitis(kutuBicimi(secim.bitis));
  }, [secim.baslangic, secim.bitis]);

  const saatHatasi = (() => {
    const b = saniyeye(baslangic);
    const s = saniyeye(bitis);
    const tarih = tarihHatasi(b, "Başlangıç") ?? tarihHatasi(s, "Bitiş");
    if (tarih) return tarih;
    if (b <= simdikiZaman()) return "Başlangıç gelecekte olmalı.";
    if (s <= b) return "Bitiş başlangıçtan sonra olmalı.";
    return null;
  })();

  const bolgeAdiHatasi = uzunlukHatasi(yeniBolge, "Bölge adı");
  // Hiçbir pusulanın geçerli olmadığı bölgeler: bu bölgelerin seçmenleri oy verecek bir pusula bulamaz
  const pusulasizBolgeler = secim.pusulalar.length
    ? secim.bolgeler.filter((b) => !secim.pusulalar.some((p) => p.bolgeler.length === 0 || p.bolgeler.includes(b.id)))
    : [];

  const pusulaKaydet = (pusula) => (f) => {
    const secenekler = secenekleriAyir(f.seceneklerMetni);
    const bolgeler = f.tumBolgeler ? [] : f.bolgeler;
    const ad = pusula ? `Pusula güncellendi: ${f.baslik.trim()}` : `Pusula eklendi: ${f.baslik.trim()}`;
    calistir(
      ad,
      (c) =>
        pusula
          ? c.pusulayiGuncelle(pusula.id, f.baslik.trim(), TUR_NO[f.tur], secenekler, bolgeler)
          : c.pusulaEkle(secim.id, f.baslik.trim(), TUR_NO[f.tur], secenekler, bolgeler),
      () => setDuzenlenen(null),
    );
  };

  return (
    <section className="kart yonetici-ayarlari">
      <div className="bolum-basligi">
        <h3 style={{ margin: 0 }}>Yönetici ayarları</h3>
        <span className="soluk kucuk">Oylama başlayınca ({tarihSaat(secim.baslangic)}) hepsi kilitlenir</span>
      </div>

      {durum && (
        <div className={`bilgi-kutusu ${durum.asama === "hata" ? "hata" : durum.asama === "tamam" ? "basari" : ""}`} role="status">
          {durum.asama === "imza" && <>{durum.ad} · cüzdanınızda onaylayın…</>}
          {durum.asama === "tamam" && <>{durum.ad} · blokzincire kaydedildi.</>}
          {durum.asama === "hata" && (
            <>
              {durum.ad} yapılamadı: {durum.mesaj}
            </>
          )}
        </div>
      )}

      {/* Saatler */}
      <div className="yonetici-blok">
        <strong>Oylama saatleri</strong>
        <div className="iki-sutun">
          <div className="alan">
            <label htmlFor="yb-baslangic">Başlangıç</label>
            <input id="yb-baslangic" type="datetime-local" max={EN_GEC_TARIH} value={baslangic} onChange={(e) => setBaslangic(e.target.value)} />
          </div>
          <div className="alan">
            <label htmlFor="yb-bitis">Bitiş</label>
            <input id="yb-bitis" type="datetime-local" max={EN_GEC_TARIH} value={bitis} onChange={(e) => setBitis(e.target.value)} />
          </div>
        </div>
        {saatHatasi && <p className="kucuk" style={{ color: "var(--hata)", margin: 0 }}>{saatHatasi}</p>}
        <button
          type="button"
          className="dugme dugme-kucuk"
          disabled={mesgul || Boolean(saatHatasi)}
          onClick={() => calistir("Saatler güncellendi", (c) => c.secimSaatleriniGuncelle(secim.id, saniyeye(baslangic), saniyeye(bitis)))}
        >
          <Save className="ikon" aria-hidden="true" /> Saatleri kaydet
        </button>
      </div>

      {/* Bölgeler ve görevliler */}
      <div className="yonetici-blok">
        <strong>Bölgeler ve görevliler</strong>
        {secim.bolgeler.length === 0 && <p className="soluk kucuk" style={{ margin: 0 }}>Bu seçimde henüz bölge yok; oy verilebilmesi için en az bir bölge gerekir.</p>}
        {secim.bolgeler.map((b) => {
          const deger = gorevliler[b.id] ?? "";
          const gecersiz = deger.trim() && !adresMi(deger);
          return (
            <div key={b.id} className="yonetici-satir">
              <span className="yonetici-satir-ad">{b.ad}</span>
              <input
                type="text"
                placeholder="Görevli cüzdan adresi (boş = görevli yok)"
                value={deger}
                onChange={(e) => setGorevliler({ ...gorevliler, [b.id]: e.target.value })}
                spellCheck={false}
              />
              <button
                type="button"
                className="dugme dugme-ikincil dugme-kucuk"
                disabled={mesgul || gecersiz || (deger.trim().toLowerCase() || null) === (b.gorevli?.toLowerCase() ?? null)}
                onClick={() => calistir(`Görevli kaydedildi: ${b.ad}`, (c) => c.bolgeGorevlisiAta(b.id, deger.trim() || BOS_ADRES))}
              >
                Kaydet
              </button>
              {gecersiz && <span className="kucuk" style={{ color: "var(--hata)" }}>Geçerli bir cüzdan adresi değil.</span>}
            </div>
          );
        })}
        <div className="yonetici-satir">
          <input
            type="text"
            placeholder="Yeni bölgenin adı"
            value={yeniBolge}
            onChange={(e) => setYeniBolge(e.target.value)}
            disabled={secim.bolgeler.length >= EN_FAZLA_BOLGE}
          />
          <button
            type="button"
            className="dugme dugme-kucuk"
            disabled={mesgul || !yeniBolge.trim() || Boolean(bolgeAdiHatasi) || secim.bolgeler.length >= EN_FAZLA_BOLGE}
            onClick={() => calistir(`Bölge eklendi: ${yeniBolge.trim()}`, (c) => c.bolgeEkle(secim.id, yeniBolge.trim()), () => setYeniBolge(""))}
          >
            <Plus className="ikon" aria-hidden="true" /> Bölge ekle
          </button>
          {bolgeAdiHatasi && <span className="kucuk" style={{ color: "var(--hata)" }}>{bolgeAdiHatasi}</span>}
          {secim.bolgeler.length >= EN_FAZLA_BOLGE && (
            <span className="kucuk soluk">Bir seçimde en fazla {EN_FAZLA_BOLGE} bölge olabilir.</span>
          )}
        </div>
      </div>

      {/* Pusulalar */}
      <div className="yonetici-blok">
        <strong>Pusulalar</strong>
        {secim.pusulalar.length === 0 && <p className="soluk kucuk" style={{ margin: 0 }}>Bu seçimde henüz pusula yok.</p>}
        {pusulasizBolgeler.length > 0 && (
          <p className="kucuk" style={{ color: "var(--hata)", margin: 0 }}>
            {pusulasizBolgeler.length > 1
              ? `${pusulasizBolgeler.map((b) => b.ad).join(", ")} bölgelerinde geçerli pusula yok; bu bölgelerin seçmenleri oy kullanamaz.`
              : `${pusulasizBolgeler[0].ad} bölgesinde geçerli pusula yok; bu bölgenin seçmenleri oy kullanamaz.`}{" "}
            Bir pusulayı düzenleyip orada da geçerli yapın ya da yeni pusula ekleyin.
          </p>
        )}
        {secim.pusulalar.map((p) =>
          duzenlenen === p.id ? (
            <PusulaFormu
              key={p.id}
              secim={secim}
              mesgul={mesgul}
              ilk={{
                baslik: p.baslik,
                tur: p.tur,
                seceneklerMetni: p.secenekler.join("\n"),
                tumBolgeler: p.bolgeler.length === 0,
                bolgeler: [...p.bolgeler],
              }}
              kaydet={pusulaKaydet(p)}
              vazgec={() => setDuzenlenen(null)}
            />
          ) : (
            <div key={p.id} className="yonetici-satir">
              <span className="yonetici-satir-ad">
                {p.baslik} <span className="soluk kucuk">· {p.secenekler.length} seçenek</span>
              </span>
              <button type="button" className="dugme dugme-ikincil dugme-kucuk" disabled={mesgul} onClick={() => setDuzenlenen(p.id)}>
                <Pencil className="ikon" aria-hidden="true" /> Düzenle
              </button>
            </div>
          ),
        )}
        {duzenlenen === "yeni" ? (
          <PusulaFormu secim={secim} mesgul={mesgul} kaydet={pusulaKaydet(null)} vazgec={() => setDuzenlenen(null)} />
        ) : (
          <button
            type="button"
            className="dugme dugme-ikincil dugme-kucuk"
            disabled={mesgul || secim.pusulalar.length >= EN_FAZLA_PUSULA}
            title={secim.pusulalar.length >= EN_FAZLA_PUSULA ? `Bir seçimde en fazla ${EN_FAZLA_PUSULA} pusula olabilir.` : undefined}
            onClick={() => setDuzenlenen("yeni")}
          >
            <Plus className="ikon" aria-hidden="true" /> Pusula ekle
          </button>
        )}
      </div>

      {/* İptal */}
      <div className="yonetici-blok yonetici-iptal">
        <strong>Seçimi iptal et</strong>
        <p className="soluk kucuk" style={{ margin: 0 }}>
          İptal geri alınamaz. Seçim zincirde “iptal edildi” olarak kalır; oy verilemez, ayarlar değiştirilemez.
        </p>
        {!iptalOnayi ? (
          <button type="button" className="dugme dugme-tehlike dugme-kucuk" disabled={mesgul} onClick={() => setIptalOnayi(true)}>
            <Ban className="ikon" aria-hidden="true" /> Seçimi iptal et…
          </button>
        ) : (
          <div className="satir">
            <button
              type="button"
              className="dugme dugme-tehlike dugme-kucuk"
              disabled={mesgul}
              onClick={() => calistir("Seçim iptal edildi", (c) => c.secimiIptalEt(secim.id), () => setIptalOnayi(false))}
            >
              Evet, “{secim.ad}” seçimini kalıcı olarak iptal et
            </button>
            <button type="button" className="dugme dugme-ikincil dugme-kucuk" disabled={mesgul} onClick={() => setIptalOnayi(false)}>
              Vazgeç
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
