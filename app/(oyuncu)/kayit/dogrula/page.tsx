import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import KodFormu from "@/frontend/components/KodFormu";
import { bekleyenKayitGetir } from "@/backend/bekleyenKayitlar";
import { epostaAyarliMi } from "@/backend/eposta";
import { bekleyenCerezOku } from "@/backend/oturum";
import { koduOnayla, koduTekrarGonder } from "@/app/hesap/actions";

export const metadata: Metadata = {
  title: "E-postanı Doğrula — HandLingo",
  description: "E-postana gönderilen kodla kaydını tamamla.",
};

export default async function KayitDogrulaSayfasi() {
  const id = await bekleyenCerezOku();
  const bekleyen = id ? await bekleyenKayitGetir(id) : null;
  if (!bekleyen) redirect("/kayit");

  return (
    <div className="max-w-md mx-auto p-6 md:p-8 bg-surface rounded-xl border border-line space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
          E-postanı Doğrula
        </h1>
        <p className="text-sm text-ink-muted break-words">
          <span className="font-medium text-ink">{bekleyen.eposta}</span> adresine
          6 haneli bir kod gönderdik. Kod 10 dakika geçerli; gelmediyse spam
          klasörüne de bak.
        </p>
        {!epostaAyarliMi() && (
          <p className="text-xs font-medium text-accent">
            Geliştirme modu: e-posta ayarı yapılmadığı için kod terminale yazıldı.
          </p>
        )}
      </div>
      <KodFormu onayla={koduOnayla} tekrarGonder={koduTekrarGonder} />
      <p className="text-sm text-ink-muted">
        Adresi yanlış mı yazdın?{" "}
        <Link href="/kayit" className="font-medium text-brand hover:underline">
          Baştan kayıt ol
        </Link>
      </p>
    </div>
  );
}
