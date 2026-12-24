"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import type { Rozet } from "@/backend/tipler";
import { ROZET_KOSULLARI } from "@/backend/veriler";
import { rozetKaydetAction, type GorevFormDurumu } from "./actions";

const baslangic: GorevFormDurumu = {};

const girdiSinifi =
  "w-full p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink font-normal";

// rozet verilirse düzenler, verilmezse yeni rozet ekler
export default function RozetFormu({ rozet }: { rozet?: Rozet }) {
  const [durum, formAction, bekliyor] = useActionState(rozetKaydetAction, baslangic);
  const h = durum.hatalar;
  const d = durum.degerler;

  return (
    <form action={formAction} className="space-y-3">
      {rozet && <input type="hidden" name="id" value={rozet.id} />}

      <label className="grid gap-1 text-xs font-medium text-ink">
        Rozet adı
        <input
          name="ad"
          defaultValue={d?.ad ?? rozet?.ad}
          placeholder="Örn. Kelime Ustası"
          className={girdiSinifi}
        />
        {h?.ad && <span className="text-xs text-accent">{h.ad[0]}</span>}
      </label>

      <label className="grid gap-1 text-xs font-medium text-ink">
        Açıklama
        <input
          name="aciklama"
          defaultValue={d?.aciklama ?? rozet?.aciklama}
          placeholder="Oyuncuya gösterilecek kısa metin"
          className={girdiSinifi}
        />
        {h?.aciklama && (
          <span className="text-xs text-accent">{h.aciklama[0]}</span>
        )}
      </label>

      <div className="flex gap-3">
        <label className="grid gap-1 text-xs font-medium text-ink flex-1">
          Koşul
          {/* key: React form gönderilince select'i sıfırlar; seçilen değer korunur */}
          <select
            key={d?.kosulTipi ?? rozet?.kosulTipi}
            name="kosulTipi"
            defaultValue={d?.kosulTipi ?? rozet?.kosulTipi ?? "dersSayisi"}
            className={girdiSinifi}
          >
            {Object.entries(ROZET_KOSULLARI).map(([tip, kosul]) => (
              <option key={tip} value={tip}>
                {kosul.etiket}
              </option>
            ))}
          </select>
          {h?.kosulTipi && (
            <span className="text-xs text-accent">{h.kosulTipi[0]}</span>
          )}
        </label>

        <label className="grid gap-1 text-xs font-medium text-ink w-28">
          Hedef
          <input
            name="hedefDeger"
            type="number"
            defaultValue={d?.hedefDeger ?? rozet?.hedefDeger ?? 3}
            className={girdiSinifi}
          />
          {h?.hedefDeger && (
            <span className="text-xs text-accent">{h.hedefDeger[0]}</span>
          )}
        </label>
      </div>

      {durum.mesaj && (
        <p className="text-xs font-medium text-accent">{durum.mesaj}</p>
      )}
      {durum.basarili && (
        <p className="inline-flex items-center gap-1 text-xs font-medium text-brand">
          <Check className="w-3.5 h-3.5" strokeWidth={2} />
          <span>Rozet kaydedildi.</span>
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={bekliyor}
          className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-50 text-[#FAF7F2] text-sm font-medium transition-colors"
        >
          {bekliyor ? "Kaydediliyor..." : rozet ? "Değişikliği Kaydet" : "Rozet Ekle"}
        </button>
      </div>
    </form>
  );
}
