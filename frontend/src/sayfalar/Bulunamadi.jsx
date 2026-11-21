import { Link } from "react-router";

export default function Bulunamadi() {
  return (
    <div className="sayfa-basligi">
      <h1>Sayfa bulunamadı</h1>
      <p>
        Aradığınız sayfa yok. <Link to="/">Seçimler sayfasına dönün.</Link>
      </p>
    </div>
  );
}
