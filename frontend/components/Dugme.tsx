type Renk = "ana" | "vurgu" | "acik";

const RENKLER: Record<Renk, string> = {
  ana: "bg-brand hover:bg-brand-hover border-brand-dark text-white",
  vurgu: "bg-accent hover:bg-accent-hover border-accent-dark text-white",
  acik: "bg-surface hover:bg-surface-muted border-line text-ink",
};

// Alt kenarı kalın, basınca aşağı inen düğme görünümü. Link'ler de kullanır.
export function dugmeStili(renk: Renk = "ana") {
  return `inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border-b-4 text-base font-semibold transition active:translate-y-1 active:border-b-0 active:mb-1 disabled:bg-surface-muted disabled:border-line disabled:text-ink-muted disabled:cursor-not-allowed ${RENKLER[renk]}`;
}

interface DugmeProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  renk?: Renk;
}

export default function Dugme({ renk, className = "", ...digerleri }: DugmeProps) {
  return (
    <button type="button" className={`${dugmeStili(renk)} ${className}`} {...digerleri} />
  );
}
