"use client";

import { useActionState, useState } from "react";
import { Award, Check, LogOut, Trash2 } from "lucide-react";
import { useOturum } from "@/frontend/components/OturumSaglayici";
import { RozetKosulTipi } from "@/backend/tipler";
import {
  adminGirisYap,
  gorevEkleAction,
  gorevSilAction,
  type GirisFormDurumu,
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

const baslangicGiris: GirisFormDurumu = {};
const baslangicGorev: GorevFormDurumu = {};

export default function AdminPaneliIstemci({
  sunucuGorevleri,
}: {
  sunucuGorevleri: SunucuGorevOzeti[];
}) {
  const { rozetler, yeniRozetEkle, rozetSil } = useOturum();

  const [cikisYapildi, setCikisYapildi] = useState(false);
  const [girisDurumu, girisAction, girisBekliyor] = useActionState(
    adminGirisYap,
    baslangicGiris
  );
  const [gorevDurumu, gorevFormAction, gorevBekliyor] = useActionState(
    gorevEkleAction,
    baslangicGorev
  );

  const [rozetAdi, setRozetAdi] = useState("");
  const [rozetAciklama, setRozetAciklama] = useState("");
  const [rozetKosulTipi, setRozetKosulTipi] =
    useState<RozetKosulTipi>("dersSayisi");
  const [rozetHedef, setRozetHedef] = useState("3");

  const girisAktif = Boolean(girisDurumu.basarili) && !cikisYapildi;

  if (!girisAktif) {
    const gh = girisDurumu.hatalar;
    const gd = girisDurumu.degerler;

    return (
      <div className="max-w-md mx-auto mt-8 p-6 bg-surface rounded-xl border border-line">
        <h2 className="font-display text-xl font-semibold text-ink">
          Yönetici Girişi
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Kimlik bilgileri sunucuda <code>.env.local</code> üzerinden doğrulanır.
        </p>

        <form
          action={(fd) => {
            setCikisYapildi(false);
            girisAction(fd);
          }}
          className="mt-5 space-y-4"
        >
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-ink mb-1">
              E-posta
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              defaultValue={gd?.email}
              placeholder="admin@handlingo.dev"
              className="w-full p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink"
            />
            {gh?.email && (
              <p className="mt-1 text-xs text-accent">{gh.email[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="admin-sifre" className="block text-xs font-medium text-ink mb-1">
              Şifre
            </label>
            <input
              id="admin-sifre"
              name="sifre"
              type="password"
              placeholder="••••••••"
              className="w-full p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink"
            />
            {gh?.sifre && (
              <p className="mt-1 text-xs text-accent">{gh.sifre[0]}</p>
            )}
          </div>

          {girisDurumu.genelHata && (
            <p className="text-xs font-medium text-accent">
              {girisDurumu.genelHata}
            </p>
          )}

          <button
            type="submit"
            disabled={girisBekliyor}
            className="w-full py-2.5 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-50 text-[#FAF7F2] text-sm font-medium transition-colors"
          >
            {girisBekliyor ? "Kontrol ediliyor..." : "Panele Giriş Yap"}
          </button>
        </form>
      </div>
    );
  }

  const h = gorevDurumu.hatalar;
  const d = gorevDurumu.degerler;

  const handleRozetEkle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rozetAdi.trim()) return;

    const hedefSayi = Number(rozetHedef) || 1;
    yeniRozetEkle({
      id: `rozet-${Date.now()}`,
      ad: rozetAdi.trim(),
      aciklama: rozetAciklama.trim() || "Özel yönetici rozeti.",
      kosulMetni: `Hedef: ${hedefSayi} (${rozetKosulTipi})`,
      emoji: "",
      kosulTipi: rozetKosulTipi,
      hedefDeger: hedefSayi,
    });

    setRozetAdi("");
    setRozetAciklama("");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setCikisYapildi(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-surface-muted text-xs font-medium text-ink transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Oturumu Kapat</span>
        </button>
      </div>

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

          <form onSubmit={handleRozetEkle} className="space-y-3">
            <input
              value={rozetAdi}
              onChange={(e) => setRozetAdi(e.target.value)}
              placeholder="Rozet adı"
              className="w-full p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink"
            />
            <input
              value={rozetAciklama}
              onChange={(e) => setRozetAciklama(e.target.value)}
              placeholder="Açıklama"
              className="w-full p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink"
            />
            <div className="flex gap-2">
              <select
                value={rozetKosulTipi}
                onChange={(e) =>
                  setRozetKosulTipi(e.target.value as RozetKosulTipi)
                }
                className="flex-1 p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink"
              >
                <option value="dersSayisi">Ders Sayısı</option>
                <option value="toplamXp">Toplam XP</option>
                <option value="gunlukSeri">Günlük Seri</option>
                <option value="hatasizOturum">Hatasız Oturum</option>
                <option value="gorevSayisi">Görev Sayısı</option>
              </select>
              <input
                type="number"
                min={1}
                value={rozetHedef}
                onChange={(e) => setRozetHedef(e.target.value)}
                className="w-24 p-2.5 rounded-lg border border-line bg-canvas text-sm text-ink"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover text-[#FAF7F2] text-sm font-medium transition-colors"
            >
              Rozet Ekle
            </button>
          </form>

          <div className="pt-4 border-t border-line space-y-2">
            {rozetler.map((rozet) => (
              <div
                key={rozet.id}
                className="p-3 rounded-lg bg-surface-muted border border-line flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                  <Award className="w-4 h-4 text-brand" strokeWidth={1.75} />
                  <span>{rozet.ad}</span>
                </span>
                <button
                  type="button"
                  onClick={() => rozetSil(rozet.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Sil</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
