import { gorevGetir, gorevTamamla } from "@/backend/gorevDeposu";
import { hata, idOku, yetkiKontrol } from "@/backend/api";

type Baglam = { params: Promise<{ id: string }> };

// POST /api/gorevler/[id]/tamamla — oyuncu gövdeden değil oturumdan alınır
export async function POST(_request: Request, { params }: Baglam) {
  const yetki = await yetkiKontrol();
  if ("yanit" in yetki) return yetki.yanit;

  const id = idOku((await params).id);
  if (id === null) return hata(400, "Geçersiz id");

  const gorev = await gorevGetir(id);
  if (!gorev) return hata(404, "Görev bulunamadı");
  if (!gorev.aktif) return hata(409, "Pasif görev tamamlanamaz");

  // XP miktarını istemci değil, sunucudaki görev kaydı belirler
  const yeniRozetler = await gorevTamamla(yetki.kullanici.id, id);
  if (!yeniRozetler) return hata(409, "Bu görevi zaten tamamladınız");

  return Response.json({
    oyuncu: yetki.kullanici.ad,
    kazanilanXp: gorev.xp,
    yeniRozetler: yeniRozetler.map((r) => r.ad),
  });
}
