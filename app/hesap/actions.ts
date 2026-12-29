"use server";

import * as z from "zod";
import { redirect } from "next/navigation";
import { GirisSemasi, KayitSemasi, KodSemasi } from "@/backend/semalar";
import { kullaniciBulEposta } from "@/backend/kullanicilar";
import { parolaHashle } from "@/backend/parola";
import {
  bekleyenCerezOku,
  bekleyenCerezSil,
  bekleyenCerezYaz,
  oturumOlustur,
  oturumSil,
} from "@/backend/oturum";
import {
  bekleyenKayitOlustur,
  koduDogrula,
  yeniKodGonder,
} from "@/backend/bekleyenKayitlar";
import { COK_DENEME, girisDene } from "@/backend/dal";

export type HesapDurumu = {
  hatalar?: Partial<Record<string, string[]>>;
  mesaj?: string;
  degerler?: { ad?: string; eposta?: string };
};

export type KodDurumu = { basarili?: boolean; mesaj?: string };

const EPOSTA_KAYITLI = "Bu e-posta ile kayıtlı bir hesap var.";
const COK_ERKEN = "Bu adrese az önce kod gönderildi. 1 dakika sonra tekrar deneyin.";
const GONDERILEMEDI = "Doğrulama e-postası gönderilemedi. Daha sonra tekrar deneyin.";

export async function kayitOl(
  _onceki: HesapDurumu,
  formData: FormData
): Promise<HesapDurumu> {
  const ham = {
    ad: String(formData.get("ad") ?? ""),
    eposta: String(formData.get("eposta") ?? ""),
    parola: String(formData.get("parola") ?? ""),
  };
  const degerler = { ad: ham.ad, eposta: ham.eposta }; // parola asla geri gönderilmez

  const sonuc = KayitSemasi.safeParse(ham);
  if (!sonuc.success) {
    return { hatalar: z.flattenError(sonuc.error).fieldErrors, degerler };
  }

  const { ad, eposta, parola } = sonuc.data;
  if (await kullaniciBulEposta(eposta)) return { mesaj: EPOSTA_KAYITLI, degerler };

  // Hesap henüz oluşturulmaz: önce e-postaya giden kod doğrulanmalı
  const id = await bekleyenKayitOlustur({
    ad,
    eposta,
    parolaHash: await parolaHashle(parola),
  });
  if (id === "cok-erken") return { mesaj: COK_ERKEN, degerler };
  if (id === "gonderilemedi") return { mesaj: GONDERILEMEDI, degerler };

  await bekleyenCerezYaz(id);
  redirect("/kayit/dogrula");
}

export async function koduOnayla(
  _onceki: KodDurumu,
  formData: FormData
): Promise<KodDurumu> {
  const sonuc = KodSemasi.safeParse({ kod: String(formData.get("kod") ?? "") });
  if (!sonuc.success) {
    return { mesaj: z.flattenError(sonuc.error).fieldErrors.kod?.[0] };
  }

  const id = await bekleyenCerezOku();
  if (!id) redirect("/kayit");

  const dogrulama = await koduDogrula(id, sonuc.data.kod);
  switch (dogrulama.durum) {
    case "yok":
      redirect("/kayit");
    case "yanlis":
      return { mesaj: "Kod hatalı." };
    case "suresi-doldu":
      return { mesaj: "Kodun süresi doldu. Yeni kod isteyin." };
    case "cok-deneme":
      return { mesaj: "Çok fazla hatalı deneme yapıldı. Yeni kod isteyin." };
    case "kayitli":
      return { mesaj: EPOSTA_KAYITLI };
  }

  const { kullanici } = dogrulama;
  await bekleyenCerezSil();
  await oturumOlustur({ kullaniciId: kullanici.id, rol: kullanici.rol });
  redirect("/profil");
}

export async function koduTekrarGonder(): Promise<KodDurumu> {
  const id = await bekleyenCerezOku();
  if (!id) redirect("/kayit");

  switch (await yeniKodGonder(id)) {
    case "yok":
      redirect("/kayit");
    case "cok-erken":
      return { mesaj: COK_ERKEN };
    case "gonderilemedi":
      return { mesaj: GONDERILEMEDI };
    case "gonderildi":
      return { basarili: true, mesaj: "Yeni kod gönderildi." };
  }
}

export async function girisYap(
  _onceki: HesapDurumu,
  formData: FormData
): Promise<HesapDurumu> {
  const ham = {
    eposta: String(formData.get("eposta") ?? ""),
    parola: String(formData.get("parola") ?? ""),
  };
  const degerler = { eposta: ham.eposta };

  const sonuc = GirisSemasi.safeParse(ham);
  if (!sonuc.success) {
    return { hatalar: z.flattenError(sonuc.error).fieldErrors, degerler };
  }

  const giris = await girisDene(sonuc.data.eposta, sonuc.data.parola);
  if (giris.durum === "engelli") return { mesaj: COK_DENEME, degerler };
  // Hangisinin yanlış olduğunu söylemiyoruz: e-posta mı, parola mı
  if (giris.durum === "hatali") {
    return { mesaj: "E-posta veya parola hatalı.", degerler };
  }

  const { kullanici } = giris;
  await oturumOlustur({ kullaniciId: kullanici.id, rol: kullanici.rol });
  redirect("/profil");
}

export async function cikisYap() {
  await oturumSil();
  redirect("/giris");
}
