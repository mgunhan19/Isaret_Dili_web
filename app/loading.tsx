import Maskot from "@/frontend/components/Maskot";

export default function Loading() {
  return (
    <div className="py-20 flex flex-col items-center gap-3 text-ink-muted">
      <Maskot poz="merakli" className="w-40 animate-pulse" />
      <p className="text-lg font-semibold">Yükleniyor...</p>
    </div>
  );
}
