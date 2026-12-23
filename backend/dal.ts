import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { oturumuOku } from "./oturum";
import { kullaniciBulEposta, kullaniciGetir } from "./kullanicilar";
import { parolaDogrula } from "./parola";

// Veri Erişim Katmanı (DAL): "şu an kim giriş yapmış?" sorusunun tek yanıt yeri.
// Yalnızca gereken alanları döndürür (DTO); parola hash'i buradan dışarı çıkmaz.
// Rolü çerezden değil kayıttan alır: rolü değişen kullanıcının eski çerezi işe yaramaz.
export const mevcutKullanici = cache(async () => {
  const oturum = await oturumuOku();
  if (!oturum) return null;

  const kullanici = await kullaniciGetir(oturum.kullaniciId);
  if (!kullanici) return null;

  return { id: kullanici.id, ad: kullanici.ad, rol: kullanici.rol };
});

// Oyuncu sayfaları için: giriş yoksa giriş sayfasına gönderir
export async function girisGerekli() {
  const kullanici = await mevcutKullanici();
  if (!kullanici) redirect("/giris");
  return kullanici;
}

// Yönetici alt sayfaları için: yetki yoksa yönetici giriş ekranına gönderir
export async function yoneticiGerekli() {
  const kullanici = await mevcutKullanici();
  if (kullanici?.rol !== "yonetici") redirect("/admin");
  return kullanici;
}

// E-posta ve parolayı denetler; Server Action ve Route Handler ortak kullanır
export async function kimlikDogrula(eposta: string, parola: string) {
  const kullanici = await kullaniciBulEposta(eposta);
  if (!kullanici) return null;
  if (!(await parolaDogrula(parola, kullanici.parolaHash))) return null;
  return kullanici;
}
