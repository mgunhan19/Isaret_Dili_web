"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import type { SunucuGorevi } from "@/backend/gorevDeposu";
import { gunBicimi } from "@/backend/oyunlastirma";
import { GOREV_KOSULLARI } from "@/backend/veriler";
import { gorevKaydetAction, type GorevFormDurumu } from "./actions";

const baslangic: GorevFormDurumu = {};
const etiketSinifi = "grid gap-1 text-xs font-medium text-ink";
const girdiSinifi =
  "w-full p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink font-normal";

// gorev verilirse düzenler, verilmezse yeni görev ekler
export default function GorevFormu({ gorev }: { gorev?: SunucuGorevi }) {
  const [durum, formAction, bekliyor] = useActionState(
    gorevKaydetAction,
    baslangic
  );
  const h = durum.hatalar;
  const d = durum.degerler;
  const zorluk = d?.zorluk ?? gorev?.zorluk ?? "kolay";
  const kosulTipi = d?.kosulTipi ?? gorev?.kosulTipi ?? "dersTamamla";
  const aktif = d ? d.aktif === "on" : (gorev?.aktif ?? true);

  return (
    <form action={formAction} className="space-y-3">
      {gorev && <input type="hidden" name="id" value={gorev.id} />}

      <label className={etiketSinifi}>
        Başlık
        <input
          name="baslik"
          defaultValue={d?.baslik ?? gorev?.baslik}
          placeholder="Örn. Hafta Sonu Maratonu"
          className={girdiSinifi}
        />
        {h?.baslik && <span className="text-accent">{h.baslik[0]}</span>}
      </label>

      <label className={etiketSinifi}>
        Açıklama
        <textarea
          name="aciklama"
          defaultValue={d?.aciklama ?? gorev?.aciklama}
          placeholder="Oyuncu ne yapmalı?"
          className={girdiSinifi}
        />
        {h?.aciklama && <span className="text-accent">{h.aciklama[0]}</span>}
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className={etiketSinifi}>
          Koşul
          {/* key: form gönderilince React select'i sıfırlar; seçilen değer korunur */}
          <select
            key={kosulTipi}
            name="kosulTipi"
            defaultValue={kosulTipi}
            className={girdiSinifi}
          >
            {Object.entries(GOREV_KOSULLARI).map(([tip, etiket]) => (
              <option key={tip} value={tip}>
                {etiket}
              </option>
            ))}
          </select>
          {h?.kosulTipi && <span className="text-accent">{h.kosulTipi[0]}</span>}
        </label>

        <label className={etiketSinifi}>
          Hedef sayı
          <input
            name="hedefSayi"
            type="number"
            defaultValue={d?.hedefSayi ?? gorev?.hedefSayi ?? 1}
            className={girdiSinifi}
          />
          {h?.hedefSayi && <span className="text-accent">{h.hedefSayi[0]}</span>}
        </label>

        <label className={etiketSinifi}>
          XP (5–500)
          <input
            name="xp"
            type="number"
            defaultValue={d?.xp ?? gorev?.xp}
            placeholder="30"
            className={girdiSinifi}
          />
          {h?.xp && <span className="text-accent">{h.xp[0]}</span>}
        </label>

        <label className={etiketSinifi}>
          Zorluk
          <select
            key={zorluk}
            name="zorluk"
            defaultValue={zorluk}
            className={girdiSinifi}
          >
            <option value="kolay">Kolay</option>
            <option value="orta">Orta</option>
            <option value="zor">Zor</option>
          </select>
          {h?.zorluk && <span className="text-accent">{h.zorluk[0]}</span>}
        </label>

        <label className={etiketSinifi}>
          Son gün
          <input
            name="bitisTarihi"
            type="date"
            defaultValue={
              d?.bitisTarihi ?? (gorev && gunBicimi.format(gorev.bitisTarihi))
            }
            className={girdiSinifi}
          />
          {h?.bitisTarihi && (
            <span className="text-accent">{h.bitisTarihi[0]}</span>
          )}
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink">
        <input name="aktif" type="checkbox" defaultChecked={aktif} /> Aktif
      </label>

      {durum.mesaj && (
        <p className="text-xs font-medium text-accent">{durum.mesaj}</p>
      )}
      {durum.basarili && (
        <p className="inline-flex items-center gap-1 text-xs font-medium text-brand">
          <Check className="w-3.5 h-3.5" strokeWidth={2} />
          <span>Görev kaydedildi.</span>
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={bekliyor}
          className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-50 text-[#FAF7F2] text-sm font-medium transition-colors"
        >
          {bekliyor
            ? "Kaydediliyor..."
            : gorev
              ? "Değişikliği Kaydet"
              : "Görevi Ekle"}
        </button>
      </div>
    </form>
  );
}
