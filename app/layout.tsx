import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import "./globals.css";
import TemaSaglayici from "@/frontend/components/TemaSaglayici";
import OturumSaglayici from "@/frontend/components/OturumSaglayici";
import { mevcutKullanici } from "@/backend/dal";
import { oyuncuGetir } from "@/backend/oyuncular";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  variable: "--font-bricolage",
});

const dmSans = DM_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "HandLingo — Türk İşaret Dili Öğrenme Platformu",
  description:
    "Türk İşaret Dili alfabesini ve temel ifadeleri aşamalı dersler, pratikler ve oyunlaştırma ögeleriyle öğrenin.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const kullanici = await mevcutKullanici();
  const oyuncu = kullanici ? await oyuncuGetir(kullanici.id) : null;

  return (
    <html lang="tr" className={`${bricolage.variable} ${dmSans.variable}`}>
      <body className="min-h-screen font-sans antialiased bg-canvas text-ink transition-colors duration-200">
        <TemaSaglayici>
          {/* key: giriş, çıkış veya hesap değişiminde istemci durumu sıfırlanır */}
          <OturumSaglayici key={oyuncu?.id ?? "misafir"} baslangicOyuncu={oyuncu}>
            {children}
          </OturumSaglayici>
        </TemaSaglayici>
      </body>
    </html>
  );
}
