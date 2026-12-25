"use client";

import { Moon, Sun } from "lucide-react";
import { useTema } from "./TemaSaglayici";

export default function TemaButonu() {
  const { tema, degistir } = useTema();

  return (
    <button
      type="button"
      onClick={degistir}
      aria-label={tema === "acik" ? "Koyu temaya geç" : "Açık temaya geç"}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-surface text-xs font-medium text-ink hover:bg-surface-muted transition-colors"
    >
      {tema === "acik" ? (
        <>
          <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">Koyu</span>
        </>
      ) : (
        <>
          <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">Açık</span>
        </>
      )}
    </button>
  );
}
