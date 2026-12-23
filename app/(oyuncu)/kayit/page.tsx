import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import HesapFormu from "@/frontend/components/HesapFormu";
import { mevcutKullanici } from "@/backend/dal";
import { kayitOl } from "@/app/hesap/actions";

export const metadata: Metadata = {
  title: "Kayıt Ol — HandLingo",
  description: "HandLingo hesabı oluşturup öğrenmeye başlayın.",
};

export default async function KayitSayfasi() {
  if (await mevcutKullanici()) redirect("/profil");

  return (
    <div className="max-w-md mx-auto p-6 md:p-8 bg-surface rounded-xl border border-line space-y-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
        Kayıt Ol
      </h1>
      <HesapFormu eylem={kayitOl} kayit />
      <p className="text-sm text-ink-muted">
        Zaten hesabın var mı?{" "}
        <Link href="/giris" className="font-medium text-brand hover:underline">
          Giriş yap
        </Link>
      </p>
    </div>
  );
}
