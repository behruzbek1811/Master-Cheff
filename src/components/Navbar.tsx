import { ShoppingBag, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  cartCount: number;
  activeOrdersCount: number;
  onOpenCart: () => void;
  onOpenTracker: () => void;
}

export default function Navbar({
  cartCount,
  activeOrdersCount,
  onOpenCart,
  onOpenTracker,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(28,25,23,0.09)] bg-[#FAF7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#"
          className="font-serif text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A2426]"
        >
          Master Cheff
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          <a
            href="#menyu"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#1C1917] hover:underline hover:underline-offset-4"
          >
            Menyu
          </a>
          <a
            href="#hikoya"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#1C1917] hover:underline hover:underline-offset-4"
          >
            Oshpaz hikoyasi
          </a>
          <a
            href="#band-qilish"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#1C1917] hover:underline hover:underline-offset-4"
          >
            Stol band qilish
          </a>
          <button
            type="button"
            onClick={onOpenTracker}
            className="whitespace-nowrap shrink-0 cursor-pointer py-1 text-left transition-colors duration-150 hover:text-[#1C1917] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7A2426]"
          >
            Buyurtma holati
            {activeOrdersCount > 0 ? ` (${activeOrdersCount})` : ''}
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA button (+ mobile drawer trigger on small viewports) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#7A2426] px-4 py-2 text-sm font-medium text-[#FAF7F2] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#5E1B1D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A2426]"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            <span>Savatcha</span>
            {cartCount > 0 && (
              <span className="font-mono text-xs tabular-nums opacity-90">({cartCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[rgba(28,25,23,0.12)] text-[#1C1917] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Clean mobile navigation dropdown */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobil navigatsiya"
          className="border-t border-[rgba(28,25,23,0.09)] bg-[#FAF7F2] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1 text-sm font-medium text-[#1C1917]">
            <a
              href="#menyu"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2.5 hover:bg-[#F2ECE4]"
            >
              Menyu
            </a>
            <a
              href="#hikoya"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2.5 hover:bg-[#F2ECE4]"
            >
              Oshpaz hikoyasi
            </a>
            <a
              href="#band-qilish"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2.5 hover:bg-[#F2ECE4]"
            >
              Stol band qilish
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTracker();
              }}
              className="rounded-md px-3 py-2.5 text-left hover:bg-[#F2ECE4]"
            >
              Buyurtma holati
              {activeOrdersCount > 0 ? ` (${activeOrdersCount})` : ''}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
