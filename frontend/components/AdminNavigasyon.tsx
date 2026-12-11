"use client";

import Link from "next/link";
import { ArrowUpRight, Shield } from "lucide-react";
import TemaButonu from "./TemaButonu";

export default function AdminNavigasyon() {
  return (
    <header className="sticky top-0 z-20 bg-surface border-b border-line">
      <nav className="max-w-6xl mx-auto px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2.5 font-display text-base font-semibold text-ink"
          >
            <span className="w-7 h-7 rounded-lg bg-brand text-[#FAF7F2] inline-flex items-center justify-center">
              <Shield className="w-4 h-4" strokeWidth={1.75} />
            </span>
            <span>HandLingo Yönetici</span>
          </Link>

          <div className="flex items-center gap-4 text-sm font-medium text-ink-muted">
            <Link href="/admin" className="hover:text-ink transition-colors">
              Görev &amp; Rozetler
            </Link>
            <Link href="/admin/icerik" className="hover:text-ink transition-colors">
              İçerik Durumu
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-ink-muted hover:text-ink transition-colors"
          >
            <span>Oyuncu Uygulaması</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </Link>
          <TemaButonu />
        </div>
      </nav>
    </header>
  );
}
