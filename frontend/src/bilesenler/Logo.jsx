// AÇIKSANDIK LOGOSU: bir köşesi açık kare (açık = şeffaf sandık);
// açık köşeden kırmızı bir oy giriyor.
// Çerçeve yazı rengini kullanır (gece temasında açık renge döner); oy hep kırmızıdır.

export default function Logo({ boyut = 24 }) {
  return (
    <svg className="logo-isaret" width={boyut} height={boyut} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M30 8 H8 V40 H40 V18" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="square" />
      <rect className="logo-oy" x="31" y="5" width="12" height="12" rx="2" fill="var(--vurgu)" />
    </svg>
  );
}
