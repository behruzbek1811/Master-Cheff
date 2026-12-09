import { Search, SlidersHorizontal, Plus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MENU_CATEGORIES, MENU_ITEMS, formatUzs } from '../data/menuData';
import { DietaryTag, MenuCategory, MenuItem } from '../types';
import DishMedia from './DishMedia';

interface MenuSectionProps {
  onSelectDish: (dish: MenuItem) => void;
  onQuickAdd: (dish: MenuItem) => void;
}

const DIETARY_FILTERS: Array<'Hammasi' | DietaryTag> = [
  'Hammasi',
  'Chef tanlovi',
  'Vegetarian',
  'Achchiq',
];

export default function MenuSection({ onSelectDish, onQuickAdd }: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('Barchasi');
  const [selectedDietary, setSelectedDietary] = useState<'Hammasi' | DietaryTag>('Hammasi');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const categoryMatch =
        selectedCategory === 'Barchasi' || item.category === selectedCategory;
      const dietaryMatch =
        selectedDietary === 'Hammasi' || item.tags.includes(selectedDietary);
      const searchMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.ingredients.toLowerCase().includes(q);
      return categoryMatch && dietaryMatch && searchMatch;
    });
  }, [selectedCategory, selectedDietary, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory('Barchasi');
    setSelectedDietary('Hammasi');
    setSearchQuery('');
  };

  return (
    <section id="menyu" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="flex flex-col gap-6 border-b border-[rgba(28,25,23,0.09)] pb-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#9C6B30]">
            Mavsumiy katalog · {MENU_ITEMS.length} xil mualliflik taomi
          </p>
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
            Restoran Menyusi
          </h2>
          <p className="text-sm leading-relaxed text-[#57534E] sm:text-base">
            Har bir taomga pishirish darajasi, qo‘shimcha sous va oshpazga maxsus izoh
            biriktirishingiz mumkin.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#57534E]"
            strokeWidth={1.8}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Taom yoki masalliq izlash..."
            aria-label="Taom qidirish"
            className="h-11 w-full rounded-lg border border-[rgba(28,25,23,0.14)] bg-white pr-9 pl-10 text-sm text-[#1C1917] placeholder:text-[#57534E]/75 focus:border-[#7A2426] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Qidiruvni tozalash"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#57534E] hover:text-[#1C1917]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category + Dietary Interactive Filter Bar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Taom toifalari"
          className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#F2ECE4] p-1"
        >
          {MENU_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[36px] cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active
                    ? 'bg-white text-[#1C1917] shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {DIETARY_FILTERS.map((tag) => {
            const active = selectedDietary === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedDietary(tag)}
                className={`min-h-[36px] cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active
                    ? 'border-[#7A2426] bg-[#7A2426] text-[#FAF7F2]'
                    : 'border-[rgba(28,25,23,0.12)] bg-transparent text-[#57534E] hover:border-[rgba(28,25,23,0.28)] hover:text-[#1C1917]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Grid or Empty State */}
      {filteredItems.length === 0 ? (
        <div className="mt-12 rounded-xl border border-[rgba(28,25,23,0.09)] bg-[#F2ECE4]/60 px-6 py-14 text-center">
          <p className="font-serif text-xl font-medium text-[#1C1917]">
            Tanlangan filtrlar bo‘yicha taom topilmadi
          </p>
          <p className="mt-2 text-sm text-[#57534E]">
            Boshqa toifa yoki kalit so‘zni sinab ko‘ring yoxud filtrlarni tiklang.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center rounded-lg bg-[#7A2426] px-5 py-2 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5E1B1D]"
          >
            Filtrlarni tozalash
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((dish) => {
            const isChefPick = dish.tags.includes('Chef tanlovi');
            return (
              <article
                key={dish.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-[rgba(28,25,23,0.09)] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                {/* Dish image / bespoke illustration */}
                <button
                  type="button"
                  onClick={() => onSelectDish(dish)}
                  className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A2426]"
                >
                  <DishMedia
                    name={dish.name}
                    image={dish.image}
                    svgArt={dish.svgArt}
                    aspectClass="aspect-[4/3]"
                  />
                </button>

                {/* Card Content */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    {/* Clean unboxed metadata (Zero-Pill Discipline) */}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#57534E]">
                      <span>{dish.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{dish.prepMinutes} daq</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{dish.weight}</span>
                      {isChefPick && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#7A2426]">Chef tanlovi</span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-[#1C1917]">
                      <button
                        type="button"
                        onClick={() => onSelectDish(dish)}
                        className="cursor-pointer text-left hover:text-[#7A2426] focus-visible:outline-none"
                      >
                        {dish.name}
                      </button>
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#57534E]">
                      {dish.description}
                    </p>
                  </div>

                  {/* Baseline aligned Price + Actions */}
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[rgba(28,25,23,0.07)] pt-4">
                    <span className="font-mono text-base font-semibold text-[#1C1917] tabular-nums whitespace-nowrap">
                      {formatUzs(dish.price)}
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectDish(dish)}
                        title="Izoh va qo‘shimchalar tanlash"
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[rgba(28,25,23,0.14)] px-3 py-1.5 text-xs font-medium text-[#1C1917] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#F2ECE4]"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <span>Sozlash</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(dish)}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg bg-[#7A2426] px-3.5 py-1.5 text-xs font-medium text-[#FAF7F2] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#5E1B1D]"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                        <span>Savatga</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
