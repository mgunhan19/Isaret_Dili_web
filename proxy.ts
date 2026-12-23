import { NextResponse, type NextRequest } from "next/server";
import { dogrula } from "@/backend/oturum";

// İyimser kontrol: yalnızca çereze bakar, veritabanına gitmez.
// Asıl kontrol sayfada, Server Action'da ve Route Handler'da (DAL) tekrar yapılır.
export async function proxy(request: NextRequest) {
  const oturum = await dogrula(request.cookies.get("oturum")?.value);

  // /admin'in kendi giriş ekranı var; alt sayfaları yalnızca yöneticiye açık
  if (request.nextUrl.pathname.startsWith("/admin/")) {
    return oturum?.rol === "yonetici"
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/admin", request.nextUrl));
  }

  if (!oturum) {
    return NextResponse.redirect(new URL("/giris", request.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/profil", "/gorevler", "/admin/:path+"],
};
