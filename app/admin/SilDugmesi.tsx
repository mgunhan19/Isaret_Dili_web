"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

const dugmeSinifi =
  "inline-flex items-center gap-1 text-xs font-medium hover:underline disabled:opacity-50";

// İlk tıklama yalnızca sorar; silme "Evet, sil" ile başlar
export default function SilDugmesi({
  ad,
  sil,
}: {
  ad: string;
  sil: () => Promise<void>;
}) {
  const [soruyor, setSoruyor] = useState(false);
  const [siliniyor, setSiliniyor] = useState(false);
  const [hata, setHata] = useState(false);

  async function onayla() {
    setSiliniyor(true);
    setHata(false);
    try {
      await sil(); // başarılıysa kayıt listeden kalkar, bu düğme de kaybolur
    } catch {
      setHata(true);
    }
    setSiliniyor(false);
  }

  if (!soruyor) {
    return (
      <button
        type="button"
        aria-label={`${ad} kaydını sil`}
        onClick={() => setSoruyor(true)}
        className={`${dugmeSinifi} shrink-0 text-accent`}
      >
        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span>Sil</span>
      </button>
    );
  }

  return (
    <div role="group" aria-label={`${ad} silinsin mi?`} className="shrink-0 text-right">
      <p aria-live="polite" className="text-xs font-medium text-ink">
        {hata ? "Silinemedi, tekrar dene." : "Emin misin?"}
      </p>
      <div className="mt-1 flex justify-end gap-3">
        <button
          type="button"
          autoFocus
          disabled={siliniyor}
          onClick={() => {
            setSoruyor(false);
            setHata(false);
          }}
          className={`${dugmeSinifi} text-ink-muted`}
        >
          Vazgeç
        </button>
        <button
          type="button"
          disabled={siliniyor}
          onClick={onayla}
          className={`${dugmeSinifi} text-accent`}
        >
          {siliniyor ? "Siliniyor..." : "Evet, sil"}
        </button>
      </div>
    </div>
  );
}
