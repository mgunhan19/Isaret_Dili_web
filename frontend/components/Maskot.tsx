type Poz = "selam" | "sevinc" | "bravo" | "kederli" | "merakli";

interface MaskotProps {
  poz: Poz;
  className?: string;
}

// Blender'da yaptığımız su samurunun arka plansız pozları (public/karakter)
export default function Maskot({ poz, className = "w-40" }: MaskotProps) {
  return (
    <img
      src={`/karakter/${poz}.png`}
      alt=""
      width={480}
      height={432}
      className={`h-auto select-none pointer-events-none ${className}`}
    />
  );
}

// Karakterin yanındaki konuşma balonu
export function KonusmaBalonu({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative px-4 py-3 rounded-2xl border-2 border-line bg-surface text-ink">
      <span
        aria-hidden="true"
        className="absolute -left-[9px] top-1/2 -translate-y-1/2 rotate-45 w-4 h-4 border-l-2 border-b-2 border-line bg-surface"
      />
      {children}
    </div>
  );
}
