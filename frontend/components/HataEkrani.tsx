"use client"; // hata sınırları istemci bileşenidir

import Dugme from "./Dugme";
import Maskot from "./Maskot";

interface HataEkraniProps {
  error: Error & { digest?: string };
  retry: () => void; // sayfanın verisini sunucudan yeniden ister
}

// Üç error.tsx dosyasının ortak ekranı. Hatanın ayrıntısı gösterilmez;
// hata kodu (digest) sunucu günlüğündeki kaydı bulmaya yarar.
export default function HataEkrani({ error, retry }: HataEkraniProps) {
  return (
    <div className="px-5 py-16 flex flex-col items-center gap-3 text-center">
      <Maskot poz="kederli" className="w-40" />
      <h1 className="font-display text-2xl font-semibold text-ink">
        Bir şeyler ters gitti
      </h1>
      <p className="text-sm text-ink-muted">
        Sayfa şu anda açılamıyor. Biraz bekleyip tekrar deneyebilirsin.
      </p>
      <p className="text-xs text-ink-muted">
        Hata kodu: {error.digest ?? "bilinmiyor"}
      </p>
      <Dugme onClick={() => retry()} className="mt-3">
        Tekrar Dene
      </Dugme>
    </div>
  );
}
