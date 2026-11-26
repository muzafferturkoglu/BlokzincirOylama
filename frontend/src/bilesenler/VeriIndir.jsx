// VERİYİ İNDİR: denetçiler için sonuçlar ve ham oy kayıtları CSV dosyası olarak.
// Dosyalar tarayıcıda, doğrudan blokzincirden okunan veriden üretilir.
// Türkçe Excel'de düzgün açılsın diye ";" ayırıcı ve UTF-8 imi (BOM) kullanılır.
// Oylama sürerken seçmenleri etkilememek için seçenek bilgisi dosyaya yazılmaz.

import { Download } from "lucide-react";
import { useState } from "react";
import { secimOylariniOku } from "../veri/kaynak.js";

function csvIndir(dosyaAdi, satirlar) {
  const kacir = (v) => {
    let m = String(v ?? "");
    // Excel'de formül olarak çalışmasın (CSV enjeksiyonu): =, +, -, @ ile başlayan metnin önüne ' eklenir
    if (typeof v === "string" && /^[=+\-@\t\r]/.test(m)) m = `'${m}`;
    return /[;"\r\n]/.test(m) ? `"${m.replace(/"/g, '""')}"` : m;
  };
  const metin = "﻿" + satirlar.map((s) => s.map(kacir).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([metin], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = dosyaAdi;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const tarih = (s) => new Date(s * 1000).toLocaleString("tr-TR");

export default function VeriIndir({ secim }) {
  const bitti = secim.asama === "bitti";
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState(null);
  const onEk = `secim-${String(secim.id).padStart(3, "0")}`;
  const bolgeAdi = Object.fromEntries(secim.bolgeler.map((b) => [b.id, b.ad]));
  const pusula = Object.fromEntries(secim.pusulalar.map((p) => [p.id, p]));

  const sonuclariIndir = () => {
    const satirlar = [["Pusula", "Bölge", "Seçenek", "Oy"]];
    for (const p of secim.pusulalar) {
      for (const b of secim.bolgeler) {
        const oylar = p.bolgeSonuclari?.[b.id];
        if (!oylar) continue;
        p.secenekler.forEach((ad, i) => satirlar.push([p.baslik, b.ad, ad, oylar[i]]));
      }
      p.secenekler.forEach((ad, i) => satirlar.push([p.baslik, "TOPLAM", ad, p.sonuclar[i]]));
    }
    csvIndir(`${onEk}-sonuclar.csv`, satirlar);
  };

  const oylariIndir = async () => {
    setMesgul(true);
    setHata(null);
    try {
      const oylar = await secimOylariniOku(secim.id, { zamanlar: true });
      const satirlar = [
        ["Sıra", "Zaman", "Blok", "İşlem kodu", "Seçmen cüzdanı", "Pusula", "Bölge", ...(bitti ? ["Seçenek"] : [])],
        ...oylar.map((o, i) => [
          i + 1,
          tarih(o.zaman),
          o.blokNo,
          o.islemKodu,
          o.secmen,
          pusula[o.pusulaId]?.baslik ?? o.pusulaId,
          bolgeAdi[o.bolgeId] ?? o.bolgeId,
          ...(bitti ? [pusula[o.pusulaId]?.secenekler[o.secenekNo] ?? o.secenekNo] : []),
        ]),
      ];
      csvIndir(`${onEk}-oy-kayitlari.csv`, satirlar);
    } catch (e) {
      setHata(e.message);
    }
    setMesgul(false);
  };

  return (
    <section className="bolum">
      <div className="bolum-basligi bolum-cizgili">
        <h2>Veriyi indir</h2>
        <span className="etiket-mono soluk">Denetçiler için · CSV</span>
      </div>
      <div className="indir-izgarasi">
        <button type="button" className="indir-karti" onClick={sonuclariIndir} disabled={!bitti}>
          <span className="indir-simge" aria-hidden="true"><Download className="ikon" /></span>
          <span>
            <strong>Sonuç tablosu</strong>
            <span className="soluk kucuk">
              {bitti ? "Her pusula için bölge bölge ve toplam oylar" : "Seçim bitince indirilebilir"}
            </span>
          </span>
        </button>
        <button type="button" className="indir-karti" onClick={oylariIndir} disabled={mesgul}>
          <span className="indir-simge" aria-hidden="true"><Download className="ikon" /></span>
          <span>
            <strong>{mesgul ? "Hazırlanıyor…" : "Tüm oy kayıtları"}</strong>
            <span className="soluk kucuk">
              Zaman, blok, işlem kodu, seçmen cüzdanı{bitti ? ", seçenek" : " (seçenekler seçim bitince eklenir)"}
            </span>
          </span>
        </button>
      </div>
      {hata && <div className="bilgi-kutusu hata bosluk-ust">Oy kayıtları okunamadı: {hata}</div>}
    </section>
  );
}
