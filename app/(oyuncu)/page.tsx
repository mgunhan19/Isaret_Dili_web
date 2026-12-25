import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, Flame, Trophy } from "lucide-react";
import { dersleriGetir } from "@/backend/mufredat";
import { dugmeStili } from "@/frontend/components/Dugme";
import DersYolu from "@/frontend/components/DersYolu";
import Maskot from "@/frontend/components/Maskot";

export const metadata: Metadata = {
  title: "Ana Sayfa — HandLingo",
  description:
    "Türk İşaret Dili öğrenme yolculuğuna aşamalı dersler ve oyunlaştırma ile başla.",
};

const ADIMLAR = [
  {
    video: "/media/kelime-merhaba.mp4",
    baslik: "İzle ve yap",
    metin: "İşareti gösteriyorum, sen de benimle birlikte yapıyorsun.",
  },
  {
    video: "/media/kelime-kitap.mp4",
    baslik: "Hemen tekrar et",
    metin: "Yeni kelimeyi öğrenir öğrenmez onunla ilgili sorular geliyor.",
  },
  {
    video: "/media/kelime-mutlu.mp4",
    baslik: "Öğrendiğini gör",
    metin: "Ders sonunda hangi kelimeyi öğrendiğin tek tek yazıyor.",
  },
];

export default function AnaSayfa() {
  return (
    <div className="space-y-20">
      <section className="rounded-3xl bg-[#1B7F5B] text-white overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 items-end gap-6">
          <div className="px-7 pt-10 md:p-12 self-center">
            <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight tracking-tight">
              İşaret dilini benimle öğren
            </h1>
            <p className="mt-4 max-w-md text-lg text-white/90">
              Kısa derslerle Türk İşaret Dili&apos;nin temel kelimelerini öğren, XP
              kazan, serini bozma.
            </p>
            <Link href="/dersler" className={`mt-7 ${dugmeStili("vurgu")}`}>
              <span>Öğrenmeye Başla</span>
              <ArrowRight className="w-5 h-5" strokeWidth={2} />
            </Link>
          </div>
          <div className="flex justify-center">
            <Maskot
              poz="selam"
              className="w-80 md:w-[26rem] origin-bottom transition-transform duration-300 hover:rotate-2"
            />
          </div>
        </div>
      </section>

      <section className="space-y-8">
        <h2 className="font-display text-3xl font-bold tracking-tight text-ink">
          Bir ders nasıl geçiyor?
        </h2>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {ADIMLAR.map((adim, sira) => (
            <li key={adim.baslik}>
              <video
                src={adim.video}
                autoPlay
                loop
                muted
                playsInline
                aria-hidden="true"
                className="w-full aspect-video object-cover rounded-3xl bg-[#DDF1E6]"
              />
              <h3 className="mt-4 font-display text-xl font-bold text-ink">
                {sira + 1}. {adim.baslik}
              </h3>
              <p className="mt-1 text-base text-ink-muted">{adim.metin}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div className="space-y-8">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink">
            İlk derslerin
          </h2>
          <DersYolu dersler={dersleriGetir().slice(0, 3)} />
        </div>

        <div className="rounded-3xl bg-sun-soft p-7 md:p-9 space-y-6">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink">
            Çalıştıkça kazan
          </h2>
          <ul className="space-y-5 text-base text-ink">
            <li className="flex gap-4">
              <Flame className="w-7 h-7 shrink-0 text-accent" strokeWidth={2} />
              <span>
                <strong className="font-semibold">Günlük seri:</strong> Her gün en az bir
                ders yap, serin büyüsün.
              </span>
            </li>
            <li className="flex gap-4">
              <Award className="w-7 h-7 shrink-0 text-brand" strokeWidth={2} />
              <span>
                <strong className="font-semibold">Rozetler:</strong> Koşulunu
                sağladığında kendiliğinden açılır.
              </span>
            </li>
            <li className="flex gap-4">
              <Trophy className="w-7 h-7 shrink-0 text-brand" strokeWidth={2} />
              <span>
                <strong className="font-semibold">Liderlik:</strong> Haftanın ve tüm
                zamanların sıralamasında yerini gör.
              </span>
            </li>
          </ul>
          <Link href="/liderlik" className={dugmeStili("acik")}>
            Sıralamaya Bak
          </Link>
        </div>
      </section>
    </div>
  );
}
