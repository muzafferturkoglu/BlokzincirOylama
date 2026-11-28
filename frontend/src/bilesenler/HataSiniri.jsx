// HATA SINIRI: bir sayfada beklenmeyen bir hata olursa bütün site boş beyaz ekrana düşmesin;
// üst menü ve alt bilgi yerinde kalır, sayfanın yerine açıklama ve "yeniden dene" düğmesi çıkar.
// Başka bir sayfaya geçilince (key değişince) sınır kendiliğinden sıfırlanır.

import { Component } from "react";

export default class HataSiniri extends Component {
  state = { hata: null };

  static getDerivedStateFromError(hata) {
    return { hata };
  }

  componentDidCatch(hata, bilgi) {
    console.error("Sayfa hatası:", hata, bilgi?.componentStack);
  }

  render() {
    if (!this.state.hata) return this.props.children;
    return (
      <div className="bilgi-kutusu hata" role="alert">
        <strong>Bu sayfa gösterilirken beklenmeyen bir hata oluştu.</strong> Blokzincirdeki kayıtlar bundan etkilenmez.
        Sayfayı yenileyip yeniden deneyin; sorun sürerse başka bir sayfaya geçebilirsiniz.
        <div className="bosluk-ust">
          <button type="button" className="dugme dugme-kucuk" onClick={() => window.location.reload()}>
            Sayfayı yenile
          </button>
        </div>
        <details className="kucuk soluk bosluk-ust">
          <summary>Teknik ayrıntı</summary>
          <code>{String(this.state.hata?.message ?? this.state.hata)}</code>
        </details>
      </div>
    );
  }
}
