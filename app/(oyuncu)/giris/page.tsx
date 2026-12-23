import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import HesapFormu from "@/frontend/components/HesapFormu";
import { mevcutKullanici } from "@/backend/dal";
import { girisYap } from "@/app/hesap/actions";

export const metadata: Metadata = {
  title: "Giriş Yap — HandLingo",
  description: "HandLingo hesabınızla giriş yapın.",
};

export default async function GirisSayfasi() {
  if (await mevcutKullanici()) redirect("/profil");

  return (
    <div className="max-w-md mx-auto p-6 md:p-8 bg-surface rounded-xl border border-line space-y-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
        Giriş Yap
      </h1>
      <HesapFormu eylem={girisYap} />
      <p className="text-sm text-ink-muted">
        Hesabın yok mu?{" "}
        <Link href="/kayit" className="font-medium text-brand hover:underline">
          Kayıt ol
        </Link>
      </p>
    </div>
  );
}
