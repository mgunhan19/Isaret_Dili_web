import { NextResponse, type NextRequest } from "next/server";

// /api altındaki yazma isteklerinde (POST, PATCH, DELETE) API anahtarı ister
export function proxy(request: NextRequest) {
  const yazmaIstegi = request.method !== "GET";
  const anahtar = request.headers.get("x-api-anahtari");

  if (yazmaIstegi && anahtar !== process.env.API_ANAHTARI) {
    return NextResponse.json(
      { hata: { mesaj: "Geçerli bir API anahtarı gerekli" } },
      { status: 401 }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
