"use client";

import { useActionState } from "react";
import type { KodDurumu } from "@/app/hesap/actions";

interface KodFormuProps {
  onayla: (onceki: KodDurumu, formData: FormData) => Promise<KodDurumu>;
  tekrarGonder: () => Promise<KodDurumu>;
}

export default function KodFormu({ onayla, tekrarGonder }: KodFormuProps) {
  const [durum, onaylaAction, onayBekliyor] = useActionState(onayla, {});
  const [tekrar, tekrarAction, tekrarBekliyor] = useActionState(tekrarGonder, {});

  return (
    <div className="space-y-4">
      <form action={onaylaAction} className="space-y-4">
        <label className="grid gap-1 text-xs font-medium text-ink">
          Doğrulama kodu
          <input
            name="kod"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            className="w-full p-2.5 rounded-lg border border-line bg-canvas text-lg tracking-[0.4em] text-ink font-normal"
          />
        </label>
        {durum.mesaj && (
          <p aria-live="polite" className="text-xs font-medium text-accent">
            {durum.mesaj}
          </p>
        )}
        <button
          type="submit"
          disabled={onayBekliyor}
          className="w-full py-2.5 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-50 text-[#FAF7F2] text-sm font-medium transition-colors"
        >
          {onayBekliyor ? "Bekleyin..." : "Kaydı Tamamla"}
        </button>
      </form>

      <form action={tekrarAction} className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={tekrarBekliyor}
          className="text-sm font-medium text-brand hover:underline disabled:opacity-50"
        >
          {tekrarBekliyor ? "Gönderiliyor..." : "Yeni kod gönder"}
        </button>
        {tekrar.mesaj && (
          <p
            aria-live="polite"
            className={`text-xs font-medium ${tekrar.basarili ? "text-brand" : "text-accent"}`}
          >
            {tekrar.mesaj}
          </p>
        )}
      </form>
    </div>
  );
}
