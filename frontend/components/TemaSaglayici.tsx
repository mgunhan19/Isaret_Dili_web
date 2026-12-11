"use client";

import { createContext, useContext, useState, useEffect } from "react";

interface TemaContextTipi {
  tema: "acik" | "koyu";
  degistir: () => void;
}

const TemaContext = createContext<TemaContextTipi | null>(null);

export default function TemaSaglayici({
  children,
}: {
  children: React.ReactNode;
}) {
  const [tema, setTema] = useState<"acik" | "koyu">("acik");

  useEffect(() => {
    const kok = document.documentElement;
    if (tema === "koyu") {
      kok.classList.add("dark");
    } else {
      kok.classList.remove("dark");
    }
  }, [tema]);

  const degistir = () => setTema(tema === "acik" ? "koyu" : "acik");

  return (
    <TemaContext.Provider value={{ tema, degistir }}>
      {children}
    </TemaContext.Provider>
  );
}

export function useTema() {
  const ctx = useContext(TemaContext);
  if (!ctx) {
    throw new Error("useTema, TemaSaglayici içinde kullanılmalıdır.");
  }
  return ctx;
}
