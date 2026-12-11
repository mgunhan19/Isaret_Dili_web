"use client";

import { useState, useEffect } from "react";

export function useFetch<T>(url: string) {
  const [veri, setVeri] = useState<T | null>(null);
  const [yukleniyor, setYukleniyor] = useState<boolean>(true);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    let iptalEdildi = false;

    async function veriyiGetir() {
      try {
        setYukleniyor(true);
        const yanit = await fetch(url);
        if (!yanit.ok) {
          throw new Error(`Sunucu hatası: ${yanit.status}`);
        }
        const json: T = await yanit.json();
        if (!iptalEdildi) {
          setVeri(json);
          setHata(null);
        }
      } catch (err) {
        if (!iptalEdildi) {
          setHata(err instanceof Error ? err.message : "Bilinmeyen hata");
        }
      } finally {
        if (!iptalEdildi) {
          setYukleniyor(false);
        }
      }
    }

    veriyiGetir();

    return () => {
      iptalEdildi = true;
    };
  }, [url]);

  return { veri, yukleniyor, hata };
}
