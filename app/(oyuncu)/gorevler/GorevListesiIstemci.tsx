"use client";

import { useOturum } from "@/frontend/components/OturumSaglayici";
import GorevKarti from "@/frontend/components/GorevKarti";

export default function GorevListesiIstemci() {
  const { gorevler, gorevTamamla } = useOturum();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {gorevler.map((gorev) => (
        <GorevKarti
          key={gorev.id}
          gorev={gorev}
          onOdulAl={gorevTamamla}
        />
      ))}
    </div>
  );
}
