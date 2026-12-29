import { GirisSemasi } from "@/backend/semalar";
import { COK_DENEME, girisDene, mevcutKullanici } from "@/backend/dal";
import { oturumOlustur, oturumSil } from "@/backend/oturum";
import { dogrulamaHatasi, govdeOku, hata } from "@/backend/api";

// GET /api/oturum → giriş yapmış kullanıcı
export async function GET() {
  const kullanici = await mevcutKullanici();
  if (!kullanici) return hata(401, "Giriş yapılmamış");
  return Response.json(kullanici);
}

// POST /api/oturum → giriş yap, oturum çerezini ayarla
export async function POST(request: Request) {
  const govde = await govdeOku(request);
  if (govde === undefined) {
    return hata(400, "İstek gövdesi geçerli JSON olmalı");
  }

  const sonuc = GirisSemasi.safeParse(govde);
  if (!sonuc.success) return dogrulamaHatasi(sonuc.error);

  const giris = await girisDene(sonuc.data.eposta, sonuc.data.parola);
  if (giris.durum === "engelli") return hata(429, COK_DENEME);
  if (giris.durum === "hatali") return hata(401, "E-posta veya parola hatalı");

  const { kullanici } = giris;
  await oturumOlustur({ kullaniciId: kullanici.id, rol: kullanici.rol });
  return Response.json({ id: kullanici.id, ad: kullanici.ad, rol: kullanici.rol });
}

// DELETE /api/oturum → çıkış yap
export async function DELETE() {
  await oturumSil();
  return new Response(null, { status: 204 });
}
