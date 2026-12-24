"use client";

import type { Gorev } from "@/backend/tipler";
import GorevKarti from "@/frontend/components/GorevKarti";

interface GorevListesiIstemciProps {
  gorevler: Gorev[];
  onOdulAl: (gorevId: string) => void;
}

export default function GorevListesiIstemci({
  gorevler,
  onOdulAl,
}: GorevListesiIstemciProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {gorevler.map((gorev) => (
        <GorevKarti key={gorev.id} gorev={gorev} onOdulAl={onOdulAl} />
      ))}
    </div>
  );
}
