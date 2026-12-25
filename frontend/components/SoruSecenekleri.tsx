import type { DersSorusu } from "@/backend/tipler";
import IsaretMedyasi from "./IsaretMedyasi";

interface SoruSecenekleriProps {
  soru: Exclude<DersSorusu, { tur: "harfDiz" }>;
  cevap: string | null;
  kontrolEdildi: boolean;
  sec: (cevap: string) => void;
}

// Şıklı sorular: kelime, video ya da evet/hayır düğmeleri
export default function SoruSecenekleri({
  soru,
  cevap,
  kontrolEdildi,
  sec,
}: SoruSecenekleriProps) {
  const videoSecilir = soru.tur === "kelimedenVideo";
  const secenekler =
    soru.tur === "dogruMu"
      ? [
          { deger: "evet", metin: "Evet", kayit: null },
          { deger: "hayir", metin: "Hayır", kayit: null },
        ]
      : soru.secenekler.map((k) => ({
          deger: k.id,
          metin: k.metin,
          kayit: videoSecilir ? k : null,
        }));

  const stilSec = (deger: string) => {
    if (kontrolEdildi && deger === soru.dogruCevap) {
      return "border-brand bg-brand-soft text-brand";
    }
    if (deger === cevap) {
      return kontrolEdildi
        ? "border-accent bg-accent-soft text-accent"
        : "border-brand bg-brand-soft text-brand";
    }
    return kontrolEdildi
      ? "border-line bg-surface text-ink-muted opacity-60"
      : "border-line bg-surface text-ink hover:border-brand hover:-translate-y-0.5";
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {secenekler.map((secenek, sira) => (
        <button
          key={secenek.deger}
          type="button"
          aria-label={videoSecilir ? `${sira + 1}. video` : undefined}
          aria-pressed={cevap === secenek.deger}
          disabled={kontrolEdildi}
          onClick={() => sec(secenek.deger)}
          className={`rounded-2xl border-2 border-b-4 text-lg font-semibold transition ${
            videoSecilir ? "p-2" : "px-3 py-4"
          } ${stilSec(secenek.deger)}`}
        >
          {secenek.kayit && <IsaretMedyasi kayit={secenek.kayit} />}
          {(!videoSecilir || kontrolEdildi) && (
            <span className={videoSecilir ? "block pt-1.5 text-base" : undefined}>
              {secenek.metin}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
