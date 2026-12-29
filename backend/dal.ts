import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { oturumuOku } from "./oturum";
import { kullaniciBulEposta, kullaniciGetir } from "./kullanicilar";
import { parolaDogrula } from "./parola";
import { basarisizDeneme, denemeleriSifirla, engelliMi } from "./sinir";
import type { Rol } from "./tipler";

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

// E-posta ve parolayı denetler
async function kimlikDogrula(eposta: string, parola: string) {
  const kullanici = await kullaniciBulEposta(eposta);
  if (!kullanici) return null;
  if (!(await parolaDogrula(parola, kullanici.parolaHash))) return null;
  return kullanici;
}

export const COK_DENEME =
  "Çok fazla hatalı deneme yapıldı. 15 dakika sonra tekrar deneyin.";

// Bütün giriş yolları (oyuncu formu, yönetici formu, API) buradan geçer:
// aynı e-postayla 15 dakikada 5 hatalı denemeden sonra parola doğru olsa bile engeller.
export async function girisDene(eposta: string, parola: string, gerekenRol?: Rol) {
  if (engelliMi(eposta)) return { durum: "engelli" } as const;

  // Denemeyi parolaya bakmadan ÖNCE sayarız: aynı anda gelen istekler sınırı aşamaz
  basarisizDeneme(eposta);
  const kullanici = await kimlikDogrula(eposta, parola);
  if (!kullanici || (gerekenRol && kullanici.rol !== gerekenRol)) {
    return { durum: "hatali" } as const;
  }

  denemeleriSifirla(eposta);
  return { durum: "tamam", kullanici } as const;
}
