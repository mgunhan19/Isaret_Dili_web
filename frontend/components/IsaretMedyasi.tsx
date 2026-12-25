import type { TidIcerik } from "@/backend/tipler";

// Sorularda ve eşleştirmede gösterilen, kendiliğinden dönen işaret videosu
export default function IsaretMedyasi({ kayit }: { kayit: TidIcerik }) {
  return (
    <video
      src={kayit.video_url ?? undefined}
      poster={kayit.gorsel_url ?? undefined}
      autoPlay
      loop
      muted
      playsInline
      aria-label="İşaret videosu"
      className="w-full aspect-video object-cover rounded-xl bg-[#DDF1E6]"
    />
  );
}
