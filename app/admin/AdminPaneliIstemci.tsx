"use client";

import { Award, LogOut, Trash2 } from "lucide-react";
import type { SunucuGorevi } from "@/backend/gorevDeposu";
import { gunBicimi } from "@/backend/oyunlastirma";
import type { Rozet } from "@/backend/tipler";
import GorevFormu from "./GorevFormu";
import RozetFormu from "./RozetFormu";
import { adminCikisYap, gorevSilAction, rozetSilAction } from "./actions";

export default function AdminPaneliIstemci({
  sunucuGorevleri,
  rozetler,
}: {
  sunucuGorevleri: SunucuGorevi[];
  rozetler: Rozet[];
}) {
  return (
    <div className="space-y-6">
      <form action={adminCikisYap} className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-muted text-xs font-medium text-ink transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Oturumu Kapat</span>
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 bg-surface rounded-xl border border-line space-y-5">
          <h2 className="font-display text-lg font-semibold text-ink">
            Görev Yönetimi
          </h2>

          <GorevFormu />

          <div className="pt-4 border-t border-line space-y-2">
            {sunucuGorevleri.map((gorev) => (
              <div
                key={gorev.id}
                className="p-3 rounded-lg bg-surface-muted border border-line space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-ink">
                      #{gorev.id} {gorev.baslik} (+{gorev.xp} XP)
                    </p>
                    <p className="text-xs text-ink-muted">
                      {gorev.zorluk} · {gorev.aktif ? "aktif" : "pasif"} · bitiş:{" "}
                      {gunBicimi.format(gorev.bitisTarihi)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => gorevSilAction(gorev.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Sil</span>
                  </button>
                </div>
                <details>
                  <summary className="cursor-pointer text-xs font-medium text-brand">
                    Düzenle
                  </summary>
                  <div className="pt-3">
                    <GorevFormu gorev={gorev} />
                  </div>
                </details>
              </div>
            ))}
          </div>
        </section>

        <section className="p-6 bg-surface rounded-xl border border-line space-y-5">
          <h2 className="font-display text-lg font-semibold text-ink">
            Rozet Yönetimi
          </h2>

          <RozetFormu />

          <div className="pt-4 border-t border-line space-y-2">
            {rozetler.map((rozet) => (
              <div
                key={rozet.id}
                className="p-3 rounded-lg bg-surface-muted border border-line space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                      <Award className="w-4 h-4 text-brand" strokeWidth={1.75} />
                      <span>{rozet.ad}</span>
                    </p>
                    <p className="text-xs text-ink-muted">{rozet.kosulMetni}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => rozetSilAction(rozet.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Sil</span>
                  </button>
                </div>
                <details>
                  <summary className="cursor-pointer text-xs font-medium text-brand">
                    Düzenle
                  </summary>
                  <div className="pt-3">
                    <RozetFormu rozet={rozet} />
                  </div>
                </details>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
