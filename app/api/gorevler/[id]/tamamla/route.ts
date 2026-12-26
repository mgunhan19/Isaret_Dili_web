import { gorevTamamla } from "@/backend/gorevDeposu";
import { hata, idOku, yetkiKontrol } from "@/backend/api";

type Baglam = { params: Promise<{ id: string }> };

// POST /api/gorevler/[id]/tamamla — oyuncu gövdeden değil oturumdan alınır
export async function POST(_request: Request, { params }: Baglam) {
  const yetki = await yetkiKontrol();
  if ("yanit" in yetki) return yetki.yanit;

  const id = idOku((await params).id);
  if (id === null) return hata(400, "Geçersiz id");

  // Hedefi ve XP miktarını istemci değil, sunucu belirler
  const sonuc = await gorevTamamla(yetki.kullanici.id, id);
  if (sonuc.durum === "kapali")
    return hata(404, "Görev bulunamadı veya süresi doldu");
  if (sonuc.durum === "eksik")
    return hata(409, "Görevin hedefine henüz ulaşmadınız");
  if (sonuc.durum === "zaten")
    return hata(409, "Bu görevi zaten tamamladınız");

  return Response.json({
    oyuncu: yetki.kullanici.ad,
    kazanilanXp: sonuc.xp,
    yeniRozetler: sonuc.yeniRozetler.map((r) => r.ad),
  });
}
