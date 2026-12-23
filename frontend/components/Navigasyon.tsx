"use client";

import Link from "next/link";
import { Flame, Zap } from "lucide-react";
import HandLingoLogo from "./HandLingoLogo";
import TemaButonu from "./TemaButonu";
import { useOturum } from "./OturumSaglayici";

export default function Navigasyon() {
  const { oyuncu } = useOturum();

  return (
    <header className="sticky top-0 z-20 bg-surface border-b border-line">
      <nav className="max-w-6xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-ink"
        >
          <HandLingoLogo className="w-7 h-7" />
          <span>HandLingo</span>
        </Link>

        <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-ink-muted">
          <Link href="/" className="hover:text-ink transition-colors">
            Ana Sayfa
          </Link>
          <Link href="/dersler" className="hover:text-ink transition-colors">
            Dersler
          </Link>
          <Link href="/liderlik" className="hover:text-ink transition-colors">
            Liderlik
          </Link>
          <Link href="/gorevler" className="hover:text-ink transition-colors">
            Görevler
          </Link>
          <Link href="/profil" className="hover:text-ink transition-colors">
            Profil
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          {oyuncu ? (
            <>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-line bg-surface-muted text-xs font-medium text-ink">
                <Flame className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                <span>{oyuncu.gunlukSeri} gün</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-line bg-surface-muted text-xs font-medium text-ink">
                <Zap className="w-3.5 h-3.5 text-brand" strokeWidth={1.75} />
                <span>{oyuncu.toplamXp} XP</span>
              </span>
            </>
          ) : (
            <Link
              href="/giris"
              className="px-3.5 py-1.5 rounded-lg bg-brand hover:bg-brand-hover text-[#FAF7F2] text-sm font-medium transition-colors"
            >
              Giriş Yap
            </Link>
          )}
          <TemaButonu />
        </div>
      </nav>
    </header>
  );
}
