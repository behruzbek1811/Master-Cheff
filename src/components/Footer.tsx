interface FooterProps {
  onOpenTracker: () => void;
}

export default function Footer({ onOpenTracker }: FooterProps) {
  return (
    <footer className="border-t border-[rgba(28,25,23,0.09)] bg-[#F2ECE4]/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm space-y-2">
            <p className="font-serif text-xl font-semibold text-[#1C1917]">Master Cheff</p>
            <p className="text-sm text-[#57534E]">
              Mualliflik taomlari va issiq bistro muhiti. Toshkent shahri, Amir Temur shoh
              ko‘chasi, 48.
            </p>
          </div>

          <div className="flex flex-wrap gap-10 text-sm">
            <div className="space-y-2">
              <p className="font-medium text-[#1C1917]">Bo‘limlar</p>
              <ul className="space-y-1.5 text-[#57534E]">
                <li>
                  <a href="#menyu" className="hover:text-[#1C1917]">
                    Menyu
                  </a>
                </li>
                <li>
                  <a href="#hikoya" className="hover:text-[#1C1917]">
                    Oshpaz hikoyasi
                  </a>
                </li>
                <li>
                  <a href="#band-qilish" className="hover:text-[#1C1917]">
                    Stol band qilish
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenTracker}
                    className="cursor-pointer hover:text-[#1C1917]"
                  >
                    Buyurtma holati
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-medium text-[#1C1917]">Aloqa va ish vaqti</p>
              <ul className="space-y-1.5 text-[#57534E]">
                <li className="font-mono tabular-nums">+998 71 200 48 48</li>
                <li className="font-mono tabular-nums">Har kuni: 11:00 – 23:30</li>
                <li>hello@mastercheff.uz</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[rgba(28,25,23,0.08)] pt-6 text-xs text-[#57534E]">
          © {new Date().getFullYear()} Master Cheff Bistro. Barcha huquqlar himoyalangan.
        </div>
      </div>
    </footer>
  );
}
