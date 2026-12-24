"use client";

import { useActionState } from "react";
import { Award, Check, LogOut, Trash2 } from "lucide-react";
import type { Rozet } from "@/backend/tipler";
import RozetFormu from "./RozetFormu";
import {
  adminCikisYap,
  gorevEkleAction,
  gorevSilAction,
  rozetSilAction,
  type GorevFormDurumu,
} from "./actions";

interface SunucuGorevOzeti {
  id: number;
  baslik: string;
  aciklama: string;
  xp: number;
  zorluk: "kolay" | "orta" | "zor";
  aktif: boolean;
}

const baslangicGorev: GorevFormDurumu = {};

export default function AdminPaneliIstemci({
  sunucuGorevleri,
  rozetler,
}: {
  sunucuGorevleri: SunucuGorevOzeti[];
  rozetler: Rozet[];
}) {
  const [gorevDurumu, gorevFormAction, gorevBekliyor] = useActionState(
    gorevEkleAction,
    baslangicGorev
  );

  const h = gorevDurumu.hatalar;
  const d = gorevDurumu.degerler;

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

          <form action={gorevFormAction} className="space-y-3">
            <label className="grid gap-1 text-xs font-medium text-ink">
              Başlık
              <input
                name="baslik"
                defaultValue={d?.baslik}
                placeholder="Örn. Yedi Günlük Seri"
                className="w-full p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink font-normal"
              />
              {h?.baslik && (
                <span className="text-xs text-accent">{h.baslik[0]}</span>
              )}
            </label>

            <label className="grid gap-1 text-xs font-medium text-ink">
              Açıklama
              <textarea
                name="aciklama"
                defaultValue={d?.aciklama}
                placeholder="Görev açıklaması"
                className="w-full p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink font-normal"
              />
              {h?.aciklama && (
                <span className="text-xs text-accent">{h.aciklama[0]}</span>
              )}
            </label>

            <div className="flex gap-3">
              <label className="grid gap-1 text-xs font-medium text-ink w-32">
                XP (5–500)
                <input
                  name="xp"
                  type="number"
                  defaultValue={d?.xp}
                  placeholder="30"
                  className="p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink font-normal"
                />
                {h?.xp && <span className="text-xs text-accent">{h.xp[0]}</span>}
              </label>

              <label className="grid gap-1 text-xs font-medium text-ink flex-1">
                Zorluk
                <select
                  name="zorluk"
                  defaultValue={d?.zorluk ?? "kolay"}
                  className="p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink font-normal"
                >
                  <option value="kolay">Kolay</option>
                  <option value="orta">Orta</option>
                  <option value="zor">Zor</option>
                </select>
                {h?.zorluk && (
                  <span className="text-xs text-accent">{h.zorluk[0]}</span>
                )}
              </label>
            </div>

            <label className="flex items-center gap-2 text-sm text-ink">
              <input name="aktif" type="checkbox" defaultChecked /> Aktif
            </label>

            {gorevDurumu.mesaj && (
              <p className="text-xs font-medium text-accent">{gorevDurumu.mesaj}</p>
            )}

            {gorevDurumu.basarili && (
              <p className="inline-flex items-center gap-1 text-xs font-medium text-brand">
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Görev sunucuya kaydedildi.</span>
              </p>
            )}

            <div>
              <button
                type="submit"
                disabled={gorevBekliyor}
                className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-50 text-[#FAF7F2] text-sm font-medium transition-colors"
              >
                {gorevBekliyor ? "Kaydediliyor..." : "Görevi Ekle"}
              </button>
            </div>
          </form>

          <div className="pt-4 border-t border-line space-y-2">
            {sunucuGorevleri.map((gorev) => (
              <div
                key={gorev.id}
                className="p-3 rounded-lg bg-surface-muted border border-line flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-medium text-ink">
                    #{gorev.id} {gorev.baslik} (+{gorev.xp} XP)
                  </p>
                  <p className="text-xs text-ink-muted">
                    {gorev.zorluk} · {gorev.aktif ? "aktif" : "pasif"}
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
