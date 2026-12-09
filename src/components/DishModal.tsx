import { Minus, Plus, X, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatUzs } from '../data/menuData';
import { DishAddOn, DishVariant, MenuItem } from '../types';
import DishMedia from './DishMedia';

interface DishModalProps {
  dish: MenuItem | null;
  onClose: () => void;
  onAddToCart: (payload: {
    dish: MenuItem;
    selectedVariant?: DishVariant;
    selectedAddOns: DishAddOn[];
    kitchenNote: string;
    quantity: number;
  }) => void;
}

export default function DishModal({ dish, onClose, onAddToCart }: DishModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<DishVariant | undefined>(undefined);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [kitchenNote, setKitchenNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (dish) {
      setSelectedVariant(dish.variants?.[0]);
      setSelectedAddOnIds([]);
      setKitchenNote('');
      setQuantity(1);
    }
  }, [dish]);

  useEffect(() => {
    if (!dish) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dish, onClose]);

  if (!dish) return null;

  const selectedAddOns = dish.addOns.filter((a) => selectedAddOnIds.includes(a.id));
  const addOnsTotal = selectedAddOns.reduce((sum, item) => sum + item.price, 0);
  const variantDelta = selectedVariant?.priceDelta ?? 0;
  const unitPrice = dish.price + variantDelta + addOnsTotal;
  const totalPrice = unitPrice * quantity;

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddToCart({
      dish,
      selectedVariant,
      selectedAddOns,
      kitchenNote: kitchenNote.trim(),
      quantity,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-[#FAF7F2] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Oynani yopish"
          className="absolute top-3.5 right-3.5 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[#FAF7F2]/90 text-[#1C1917] shadow-sm transition-colors hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <DishMedia
            name={dish.name}
            image={dish.image}
            svgArt={dish.svgArt}
            aspectClass="aspect-[16/9] shrink-0"
          />

          <div className="space-y-6 p-6">
            {/* Title and ingredients */}
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                <span>{dish.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{dish.prepMinutes} daqiqa</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{dish.weight}</span>
              </div>
              <h2
                id="dish-modal-title"
                className="mt-1.5 font-serif text-2xl font-semibold text-[#1C1917]"
              >
                {dish.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{dish.description}</p>
              <p className="mt-2 text-xs text-[#57534E]">
                <span className="font-medium text-[#1C1917]">Tarkibi:</span> {dish.ingredients}
              </p>
            </div>

            {/* Cooking / Portion Variants */}
            {dish.variants && dish.variants.length > 0 && (
              <div className="space-y-2.5 border-t border-[rgba(28,25,23,0.09)] pt-5">
                <p className="text-sm font-semibold text-[#1C1917]">
                  Tayyorlash darajasi yoki hajmi
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {dish.variants.map((variant) => {
                    const checked = selectedVariant?.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`flex min-h-[44px] cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                          checked
                            ? 'border-[#7A2426] bg-white font-medium text-[#1C1917]'
                            : 'border-[rgba(28,25,23,0.12)] bg-[#F2ECE4]/50 text-[#57534E] hover:bg-white'
                        }`}
                      >
                        <span>{variant.label}</span>
                        {variant.priceDelta > 0 && (
                          <span className="font-mono text-xs tabular-nums text-[#7A2426]">
                            +{formatUzs(variant.priceDelta)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Paid Add-ons */}
            {dish.addOns.length > 0 && (
              <div className="space-y-2.5 border-t border-[rgba(28,25,23,0.09)] pt-5">
                <p className="text-sm font-semibold text-[#1C1917]">
                  Qo‘shimchalar va souslar (ixtiyoriy)
                </p>
                <div className="space-y-2">
                  {dish.addOns.map((addOn) => {
                    const active = selectedAddOnIds.includes(addOn.id);
                    return (
                      <button
                        key={addOn.id}
                        type="button"
                        onClick={() => toggleAddOn(addOn.id)}
                        className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                          active
                            ? 'border-[#7A2426] bg-white text-[#1C1917]'
                            : 'border-[rgba(28,25,23,0.12)] bg-white/60 text-[#1C1917] hover:bg-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded border ${
                              active
                                ? 'border-[#7A2426] bg-[#7A2426] text-white'
                                : 'border-[rgba(28,25,23,0.28)] bg-white'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" strokeWidth={2.5} />}
                          </span>
                          <span>{addOn.label}</span>
                        </span>
                        <span className="font-mono text-xs font-medium tabular-nums text-[#57534E]">
                          {addOn.price > 0 ? `+${formatUzs(addOn.price)}` : 'Bepul'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Special Kitchen Note */}
            <div className="space-y-2 border-t border-[rgba(28,25,23,0.09)] pt-5">
              <label htmlFor="kitchen-note" className="block text-sm font-semibold text-[#1C1917]">
                Oshpazga maxsus izoh
              </label>
              <textarea
                id="kitchen-note"
                rows={2}
                maxLength={180}
                value={kitchenNote}
                onChange={(e) => setKitchenNote(e.target.value)}
                placeholder="Masalan: piyozsiz tayyorlang, sousni alohida idishda bering..."
                className="w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#57534E]/70 focus:border-[#7A2426] focus:outline-none"
              />
            </div>
          </div>

          {/* Sticky modal footer with quantity stepper + Add CTA */}
          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(28,25,23,0.1)] bg-[#FAF7F2] px-6 py-4">
            <div className="flex items-center rounded-lg border border-[rgba(28,25,23,0.16)] bg-white">
              <button
                type="button"
                aria-label="Miqdorni kamaytirish"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#1C1917] hover:bg-[#F2ECE4]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-9 text-center font-mono text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Miqdorni oshirish"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#1C1917] hover:bg-[#F2ECE4]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="submit"
              className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7A2426] px-6 py-2.5 text-sm font-medium text-[#FAF7F2] whitespace-nowrap transition-colors hover:bg-[#5E1B1D] sm:flex-initial"
            >
              <span>Savatga qo‘shish</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{formatUzs(totalPrice)}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
