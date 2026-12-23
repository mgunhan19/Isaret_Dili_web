"use client";

import { useActionState } from "react";
import type { HesapDurumu } from "@/app/hesap/actions";

interface HesapFormuProps {
  eylem: (onceki: HesapDurumu, formData: FormData) => Promise<HesapDurumu>;
  kayit?: boolean; // true: kayıt formu (ad alanı da var)
}

export default function HesapFormu({ eylem, kayit = false }: HesapFormuProps) {
  const [durum, formAction, bekliyor] = useActionState(eylem, {});
  const h = durum.hatalar;
  const alan =
    "w-full p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink font-normal";
  const etiket = "grid gap-1 text-xs font-medium text-ink";
  const hataYazisi = "text-xs font-medium text-accent";

  return (
    <form action={formAction} className="space-y-4">
      {kayit && (
        <label className={etiket}>
          Ad
          <input
            name="ad"
            autoComplete="name"
            defaultValue={durum.degerler?.ad}
            className={alan}
          />
          {h?.ad && <span className={hataYazisi}>{h.ad[0]}</span>}
        </label>
      )}

      <label className={etiket}>
        E-posta
        <input
          name="eposta"
          type="email"
          autoComplete="email"
          defaultValue={durum.degerler?.eposta}
          className={alan}
        />
        {h?.eposta && <span className={hataYazisi}>{h.eposta[0]}</span>}
      </label>

      <label className={etiket}>
        Parola
        <input
          name="parola"
          type="password"
          autoComplete={kayit ? "new-password" : "current-password"}
          className={alan}
        />
        {h?.parola && <span className={hataYazisi}>{h.parola[0]}</span>}
        {kayit && !h?.parola && (
          <span className="font-normal text-ink-muted">
            En az 8 karakter, bir harf ve bir rakam
          </span>
        )}
      </label>

      {durum.mesaj && (
        <p aria-live="polite" className={hataYazisi}>
          {durum.mesaj}
        </p>
      )}

      <button
        type="submit"
        disabled={bekliyor}
        className="w-full py-2.5 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-50 text-[#FAF7F2] text-sm font-medium transition-colors"
      >
        {bekliyor ? "Bekleyin..." : kayit ? "Kayıt Ol" : "Giriş Yap"}
      </button>
    </form>
  );
}
