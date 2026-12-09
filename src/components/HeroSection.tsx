import { useState } from 'react';
import { HERO_IMAGE_URL } from '../data/menuData';

export default function HeroSection() {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <section className="border-b border-[rgba(28,25,23,0.09)] bg-[#FAF7F2]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        {/* 2-Column balanced split */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left narrative column */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5 lg:py-4">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#9C6B30]">
                Toshkent · Mualliflik Bistro va Fine Dining
              </p>

              <h1
                className="font-serif font-semibold leading-[1.1] tracking-tight text-[#1C1917]"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)' }}
              >
                Mualliflik oshxonasi va bistro harorati
              </h1>

              <p className="max-w-md text-base leading-relaxed text-[#57534E]">
                Har bir taom mavsumiy mahsulotlar va bosh oshpazning shaxsiy retsepti asosida
                tayyorlanadi. Issiq bistro zalimizda mehmon bo‘ling yoki sevimli taomlaringizga
                onlayn buyurtma bering.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#menyu"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#7A2426] px-6 py-2.5 text-sm font-medium text-[#FAF7F2] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#5E1B1D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A2426]"
              >
                Menyuni ko‘rish
              </a>
              <a
                href="#band-qilish"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[rgba(28,25,23,0.18)] bg-transparent px-6 py-2.5 text-sm font-medium text-[#1C1917] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#F2ECE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A2426]"
              >
                Stol band qilish
              </a>
            </div>
          </div>

          {/* Right visual anchor */}
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl bg-[#EAE1D5] sm:min-h-[380px]">
              {!heroImgError ? (
                <img
                  src={HERO_IMAGE_URL}
                  alt="Master Cheff restoranining sham yorug‘idagi bistro stoli va mualliflik taomi"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F2ECE4] to-[#E2D6C6] p-10 text-center">
                  <span className="font-serif text-2xl text-[#1C1917]">
                    Master Cheff Mualliflik Bistro
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-[#FAF7F2]">
                <span>Kechki degustatsiya menyusi · Har kuni 18:00 dan</span>
                <span className="font-mono tabular-nums opacity-90">11:00 – 23:30</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column restaurant essentials strip */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-[rgba(28,25,23,0.09)] pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#57534E]">Ish vaqti</p>
            <p className="font-mono text-sm font-medium text-[#1C1917] tabular-nums">
              11:00 – 23:30 · Har kuni
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#57534E]">Yetkazib berish</p>
            <p className="text-sm font-medium text-[#1C1917] tabular-nums">
              35–50 daqiqa · 350 000 so‘mdan bepul
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#57534E]">Olib ketish manzili</p>
            <p className="text-sm font-medium text-[#1C1917]">
              Amir Temur shoh ko‘chasi, 48
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#57534E]">Taom tayyorlash</p>
            <p className="text-sm font-medium text-[#1C1917]">
              Buyurtma tushgach yangidan pishiriladi
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
