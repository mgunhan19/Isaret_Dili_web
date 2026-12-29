import { mevcutKullanici } from "@/backend/dal";
import { oyuncuGetir } from "@/backend/oyuncular";
import Navigasyon from "@/frontend/components/Navigasyon";
import OturumSaglayici from "@/frontend/components/OturumSaglayici";

// Oyuncu kök düzende değil burada okunur: veritabanı hatası olursa
// bir üst klasördeki app/error.tsx yakalayabilsin (Hafta 13)
export default async function OyuncuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const kullanici = await mevcutKullanici();
  const oyuncu = kullanici ? await oyuncuGetir(kullanici.id) : null;

  return (
    // key: giriş, çıkış veya hesap değişiminde istemci durumu sıfırlanır
    <OturumSaglayici key={oyuncu?.id ?? "misafir"} oyuncu={oyuncu}>
      <div className="handlingo-canvas min-h-screen flex flex-col">
        <Navigasyon />
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-10 md:py-12">
          {children}
        </main>
        <footer className="border-t border-line bg-surface py-6 text-center text-xs text-ink-muted">
          HandLingo · Türk İşaret Dili Öğrenme Platformu · Mehmet Günhan &amp; Feyzi Can Cingözler
        </footer>
      </div>
    </OturumSaglayici>
  );
}
