export function BottlePlaceholder({ brand, className = "" }: { brand: string; className?: string }) {
  const initial = brand.trim().charAt(0).toUpperCase() || "B";
  return (
    <div className={`flex h-full w-full items-center justify-center bg-linear-to-b from-plum-soft to-secondary ${className}`}>
      <svg viewBox="0 0 120 160" className="h-3/4 w-auto" role="img" aria-label={`${brand} bottle`}>
        <rect x="48" y="8" width="24" height="18" rx="3" className="fill-gold" />
        <rect x="54" y="26" width="12" height="10" className="fill-gold/70" />
        <rect x="18" y="36" width="84" height="116" rx="16" className="fill-background stroke-gold" strokeWidth="1.5" />
        <rect x="26" y="44" width="68" height="100" rx="11" className="fill-plum-soft" />
        <text x="60" y="108" textAnchor="middle" className="fill-primary" style={{ font: "600 44px 'Cormorant Garamond', serif" }}>{initial}</text>
      </svg>
    </div>
  );
}
