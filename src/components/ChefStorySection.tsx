export default function ChefStorySection() {
  return (
    <section
      id="hikoya"
      className="border-y border-[rgba(28,25,23,0.09)] bg-[#F2ECE4]/65"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#9C6B30]">
              Oshpaz hikoyasi · Bosh oshpaz Jamshid Alimov
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
              Fine dining aniqligi, oilaviy bistro samimiyati
            </h2>
          </div>

          <div className="space-y-4 text-base leading-relaxed text-[#57534E] lg:col-span-7">
            <p>
              Master Cheff oshxonasi ortiqcha dabdabadan xoli, ammo har bir detaliga e’tibor
              qaratilgan mualliflik bistrosidir. Biz Yevropa pishirish texnikalarini mahalliy
              fermerlarning eng sara mavsumiy mahsulotlari bilan uyg‘unlashtiramiz.
            </p>
            <p>
              Steyklarimiz 28 kunlik quruq yetiltirishdan o‘tadi, souslarimiz esa 14 soat
              davomida past olovda qaynatiladi — shu bois uyda yetkazib berilganda ham
              restoran ta’mi to‘liq saqlanib qoladi.
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[rgba(28,25,23,0.09)] pt-10 md:grid-cols-3">
          <div className="space-y-2">
            <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
              01. Mavsumiy mahsulotlar
            </h3>
            <p className="text-sm leading-relaxed text-[#57534E]">
              Sabzavotlar, ko‘katlar va sut mahsulotlari har kuni tongda tanlangan mahalliy
              fermer xo‘jaliklaridan yangidan keltiriladi.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
              02. Ochiq olov va sabr
            </h3>
            <p className="text-sm leading-relaxed text-[#57534E]">
              Har bir steyk va qo‘zi qovurg‘asi tabiiy ko‘mir haroratida pishirilib, iliq
              tosh tarelkada yoki maxsus termoqutida uzatiladi.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
              03. Shaxsiy yondashuv
            </h3>
            <p className="text-sm leading-relaxed text-[#57534E]">
              Har bir mehmonga mos ta’m muhim: allergiya, tuz miqdori yoki sous bo‘yicha
              istaklaringiz bevosita oshpazga yetkaziladi.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
