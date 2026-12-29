"use client";

import { createContext, useContext } from "react";
import type { Oyuncu } from "@/backend/tipler";

interface OturumContextTipi {
  oyuncu: Oyuncu | null; // null: giriş yapılmamış
}

const OturumContext = createContext<OturumContextTipi | null>(null);

// Oyuncu verisi app/(oyuncu)/layout.tsx'te veritabanından okunur. Burada kopyası tutulmaz;
// Server Action'daki revalidatePath sonrası yeni değer kendiliğinden gelir.
export default function OturumSaglayici({
  oyuncu,
  children,
}: {
  oyuncu: Oyuncu | null;
  children: React.ReactNode;
}) {
  return (
    <OturumContext.Provider value={{ oyuncu }}>{children}</OturumContext.Provider>
  );
}

export function useOturum() {
  const ctx = useContext(OturumContext);
  if (!ctx) {
    throw new Error("useOturum, OturumSaglayici içinde kullanılmalıdır.");
  }
  return ctx;
}
