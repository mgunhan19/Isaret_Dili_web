import { notFound, redirect } from "next/navigation";
import { mevcutKullanici } from "@/backend/dal";
import { dersAcikMi, dersAdimlariniGetir, dersleriGetir } from "@/backend/mufredat";
import { oyuncuGetir } from "@/backend/oyuncular";
import { tidIcerikGetir } from "@/backend/tidIcerik";
import DersPratikAlani from "@/frontend/components/DersPratikAlani";

export const dynamic = "force-dynamic";

export default async function DersSayfasi({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ders = dersleriGetir().find((d) => d.id === id);
  if (!ders) {
    // Eski kelime bağlantıları (ör. /dersler/kelime-merhaba) sözlüğe gider
    if (tidIcerikGetir(id)) redirect(`/sozluk/${id}`);
    notFound();
  }

  const kullanici = await mevcutKullanici();
  const oyuncu = kullanici ? await oyuncuGetir(kullanici.id) : null;
  if (!dersAcikMi(ders.id, oyuncu?.tamamlananDersler ?? [])) redirect("/dersler");

  return (
    <div className="max-w-2xl mx-auto">
      <DersPratikAlani
        dersId={ders.id}
        baslik={ders.baslik}
        adimlar={dersAdimlariniGetir(ders)}
      />
    </div>
  );
}
