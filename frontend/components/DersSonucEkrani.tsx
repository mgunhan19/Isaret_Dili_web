import Link from "next/link";
import { Award, Check, Flame, RotateCcw, Trophy } from "lucide-react";
import { kelimeSonuclari } from "@/backend/oyunlastirma";
import type { DersAdimi, DersSonucu, PratikCevaplari } from "@/backend/tipler";
import { GECME_YUZDESI } from "@/backend/veriler";
import Dugme, { dugmeStili } from "./Dugme";
import Maskot from "./Maskot";

interface DersSonucEkraniProps {
  baslik: string;
  sonuc: DersSonucu;
  adimlar: DersAdimi[];
  cevaplar: PratikCevaplari;
  tekrarDene: () => void;
}

export default function DersSonucEkrani({
  baslik,
  sonuc,
  adimlar,
  cevaplar,
  tekrarDene,
}: DersSonucEkraniProps) {
  // Her kelimenin öğrenilip öğrenilmediği ayrı ayrı gösterilir
  const kelimeListesi = (
    <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {kelimeSonuclari(adimlar, cevaplar.secimler).map(({ kayit, dogru, toplam }) => {
        const ogrenildi = (dogru / toplam) * 100 >= GECME_YUZDESI;
        return (
          <li
            key={kayit.id}
            className={`rounded-2xl p-3 text-center ${ogrenildi ? "bg-brand-soft" : "bg-accent-soft"}`}
          >
            <img
              src={kayit.gorsel_url ?? undefined}
              alt=""
              className="w-full aspect-square object-cover rounded-xl"
            />
            <p className="mt-2 font-display text-lg font-bold text-ink">{kayit.metin}</p>
            <p
              className={`inline-flex items-center gap-1 text-sm font-semibold ${
                ogrenildi ? "text-brand" : "text-accent"
              }`}
            >
              {ogrenildi && <Check className="w-4 h-4" strokeWidth={3} />}
              <span>{ogrenildi ? "Öğrendin" : "Tekrar et"}</span>
            </p>
            <p className="text-sm text-ink-muted">
              {toplam} soruda {dogru} doğru
            </p>
          </li>
        );
      })}
    </ul>
  );

  if (!sonuc.gecti) {
    return (
      <div className="p-6 sm:p-8 rounded-3xl border-2 border-line bg-surface text-center space-y-6">
        <Maskot poz="kederli" className="mx-auto w-48" />
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Bu sefer olmadı</h1>
          <p className="mt-2 text-base text-ink-muted">
            Cevaplarının %{sonuc.dogrulukYuzdesi} kadarı doğru. Dersi bitirmek için en
            az %{GECME_YUZDESI} gerekiyor. Bir kez daha birlikte çalışalım.
          </p>
        </div>
        {kelimeListesi}
        <Dugme renk="vurgu" onClick={tekrarDene}>
          <RotateCcw className="w-5 h-5" strokeWidth={2} />
          <span>Tekrar Dene</span>
        </Dugme>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border-2 border-line bg-surface overflow-hidden text-center">
      <div className="bg-sun-soft pt-8 px-6 flex flex-col items-center">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          {baslik} dersi bitti!
        </h1>
        <p className="mt-2 text-base text-ink">
          {sonuc.hatasizMi
            ? "Hiç yanlış yapmadın, seninle gurur duyuyorum."
            : `Cevaplarının %${sonuc.dogrulukYuzdesi} kadarı ilk denemede doğruydu.`}
        </p>
        <Maskot poz="sevinc" className="mt-6 w-72" />
      </div>

      <div className="p-6 sm:p-8 space-y-7">
        <div>
          <p className="font-display text-5xl font-bold text-accent">
            +{sonuc.kazanilanXp} XP
          </p>
          {sonuc.puanlar.length > 0 ? (
            <ul className="mt-3 max-w-xs mx-auto space-y-1 text-base text-ink-muted">
              {sonuc.puanlar.map((puan) => (
                <li key={puan.eylem} className="flex justify-between gap-4 text-left">
                  <span>{puan.eylem}</span>
                  <span className="font-semibold text-ink">+{puan.xp}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-base text-ink-muted">
              Bu dersten bugünkü XP&apos;ni aldın. Yarın tekrar ederek yeniden
              kazanabilirsin.
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2 text-base font-semibold text-ink">
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent-soft">
            <Flame className="w-5 h-5 text-accent" strokeWidth={2} />
            <span>{sonuc.gunlukSeri} günlük seri</span>
          </span>
          {sonuc.yeniSeviye && (
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-soft">
              <Trophy className="w-5 h-5 text-brand" strokeWidth={2} />
              <span>
                Seviye {sonuc.yeniSeviye.seviye} oldun: {sonuc.yeniSeviye.unvan}
              </span>
            </span>
          )}
          {sonuc.yeniRozetler.map((rozet) => (
            <span
              key={rozet.id}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sun-soft"
            >
              <Award className="w-5 h-5 text-brand" strokeWidth={2} />
              <span>Yeni rozet: {rozet.ad}</span>
            </span>
          ))}
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold text-ink">
            Bu derste öğrendiklerin
          </h2>
          {kelimeListesi}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/dersler" className={dugmeStili("ana")}>
            Sıradaki Derse Geç
          </Link>
          <Link href="/profil" className={dugmeStili("acik")}>
            Profilim
          </Link>
        </div>
      </div>
    </div>
  );
}
