import { Minus, Plus, Trash2, X, Truck, Store, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  formatUzs,
} from '../data/menuData';
import {
  CartItem,
  FulfillmentType,
  Order,
  PaymentMethod,
} from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onSubmitOrder: (order: Order) => void;
}

const PICKUP_SLOTS = [
  'Eng yaqin vaqtda (25–30 daqiqa)',
  '45 daqiqadan so‘ng',
  '1 soatdan so‘ng',
  'Bugun 19:00 ga',
  'Bugun 20:30 ga',
];

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onSubmitOrder,
}: CartDrawerProps) {
  const [fulfillment, setFulfillment] = useState<FulfillmentType>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+998 ');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [courierNote, setCourierNote] = useState('');
  const [pickupTime, setPickupTime] = useState(PICKUP_SLOTS[0]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const qualifiesFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee =
    fulfillment === 'pickup' || items.length === 0 || qualifiesFreeDelivery
      ? 0
      : STANDARD_DELIVERY_FEE;
  const total = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const freeProgress = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanName = customerName.trim();
    const digitsOnly = customerPhone.replace(/\D/g, '');
    if (cleanName.length < 2) {
      setErrorMessage('Iltimos, ismingizni to‘liq kiriting.');
      return;
    }
    if (digitsOnly.length < 9) {
      setErrorMessage('Iltimos, bog‘lanish uchun to‘g‘ri telefon raqamini kiriting.');
      return;
    }
    if (fulfillment === 'delivery' && address.trim().length < 5) {
      setErrorMessage('Yetkazib berish manzilini (ko‘cha va uy raqamini) kiriting.');
      return;
    }

    const orderNumber = Math.floor(1000 + Math.random() * 9000);
    const newOrder: Order = {
      id: `MC-${orderNumber}`,
      createdAt: new Date().toISOString(),
      fulfillment,
      paymentMethod,
      customerName: cleanName,
      customerPhone: customerPhone.trim(),
      address: fulfillment === 'delivery' ? address.trim() : undefined,
      apartment: fulfillment === 'delivery' ? apartment.trim() || undefined : undefined,
      courierNote: fulfillment === 'delivery' ? courierNote.trim() || undefined : undefined,
      pickupTime: fulfillment === 'pickup' ? pickupTime : undefined,
      items: [...items],
      subtotal,
      deliveryFee,
      total,
      status: 'accepted',
      estimatedMinutes: fulfillment === 'delivery' ? 40 : 25,
    };

    onSubmitOrder(newOrder);
    setErrorMessage('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col bg-[#FAF7F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[rgba(28,25,23,0.09)] px-6 py-4">
          <div>
            <h2 id="cart-drawer-title" className="font-serif text-xl font-semibold text-[#1C1917]">
              Sizning buyurtmangiz
            </h2>
            <p className="text-xs text-[#57534E]">
              {items.length > 0
                ? `${items.reduce((s, i) => s + i.quantity, 0)} ta taom tanlangan`
                : 'Savatcha bo‘sh'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Savatchani yopish"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[rgba(28,25,23,0.12)] text-[#1C1917] hover:bg-[#F2ECE4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F2ECE4] text-[#7A2426]">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.6} />
            </div>
            <h3 className="mt-4 font-serif text-xl font-medium text-[#1C1917]">
              Savatchangiz hozircha bo‘sh
            </h3>
            <p className="mt-2 max-w-xs text-sm text-[#57534E]">
              Menyudan o‘zingizga yoqqan mualliflik taomlarini tanlang va onlayn buyurtma bering.
            </p>
            <a
              href="#menyu"
              onClick={onClose}
              className="mt-6 inline-flex min-h-[42px] items-center rounded-lg bg-[#7A2426] px-5 py-2 text-sm font-medium text-[#FAF7F2] hover:bg-[#5E1B1D]"
            >
              Menyuga o‘tish
            </a>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="flex flex-1 flex-col overflow-y-auto">
            <div className="space-y-6 px-6 py-5">
              {/* Free delivery threshold indicator */}
              {fulfillment === 'delivery' && (
                <div className="rounded-lg border border-[rgba(28,25,23,0.08)] bg-[#F2ECE4]/70 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#1C1917]">
                      {qualifiesFreeDelivery
                        ? 'Bepul yetkazib berish faollashtirildi'
                        : `Bepul yetkazish uchun yana ${formatUzs(remainingForFree)} qo‘shing`}
                    </span>
                    <span className="font-mono tabular-nums text-[#57534E]">
                      {freeProgress}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[rgba(28,25,23,0.1)]">
                    <div
                      className="h-full bg-[#7A2426] transition-all duration-300"
                      style={{ width: `${freeProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Cart Items List */}
              <div className="divide-y divide-[rgba(28,25,23,0.08)]">
                {items.map((item) => (
                  <div key={item.cartKey} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-serif text-base font-semibold text-[#1C1917]">
                          {item.name}
                        </h4>
                        {item.selectedVariant && (
                          <p className="mt-0.5 text-xs text-[#57534E]">
                            {item.selectedVariant.label}
                          </p>
                        )}
                        {item.selectedAddOns.length > 0 && (
                          <p className="mt-0.5 text-xs text-[#57534E]">
                            Qo‘shimcha:{' '}
                            {item.selectedAddOns.map((a) => a.label).join(', ')}
                          </p>
                        )}
                        {item.kitchenNote && (
                          <p className="mt-1 text-xs italic text-[#7A2426]">
                            Izoh: “{item.kitchenNote}”
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartKey)}
                        aria-label={`${item.name} ni o‘chirish`}
                        className="cursor-pointer p-1.5 text-[#57534E] hover:text-[#7A2426]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-md border border-[rgba(28,25,23,0.14)] bg-white">
                        <button
                          type="button"
                          aria-label="Kamaytirish"
                          onClick={() => onUpdateQuantity(item.cartKey, -1)}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#1C1917] hover:bg-[#F2ECE4]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Ko‘paytirish"
                          onClick={() => onUpdateQuantity(item.cartKey, 1)}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#1C1917] hover:bg-[#F2ECE4]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-semibold text-[#1C1917] tabular-nums">
                        {formatUzs(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Fulfillment Mode Selector (Delivery vs Pickup) */}
              <div className="space-y-3 border-t border-[rgba(28,25,23,0.09)] pt-5">
                <p className="text-sm font-semibold text-[#1C1917]">Qabul qilish usuli</p>
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#F2ECE4] p-1">
                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    className={`flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                      fulfillment === 'delivery'
                        ? 'bg-white text-[#1C1917] shadow-sm'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    <Truck className="h-4 w-4" />
                    <span>Yetkazib berish</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillment('pickup')}
                    className={`flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                      fulfillment === 'pickup'
                        ? 'bg-white text-[#1C1917] shadow-sm'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    <Store className="h-4 w-4" />
                    <span>Olib ketish</span>
                  </button>
                </div>
              </div>

              {/* Checkout Contact & Address Fields */}
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="mb-1 block text-xs font-medium text-[#57534E]"
                    >
                      Ismingiz *
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Sardorbek"
                      className="h-10 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-white px-3 text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="mb-1 block text-xs font-medium text-[#57534E]"
                    >
                      Telefon raqam *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="h-10 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-white px-3 font-mono text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                    />
                  </div>
                </div>

                {fulfillment === 'delivery' ? (
                  <>
                    <div>
                      <label
                        htmlFor="checkout-address"
                        className="mb-1 block text-xs font-medium text-[#57534E]"
                      >
                        Yetkazib berish manzili *
                      </label>
                      <input
                        id="checkout-address"
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Ko‘cha nomi, uy raqami"
                        className="h-10 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-white px-3 text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="checkout-apt"
                          className="mb-1 block text-xs font-medium text-[#57534E]"
                        >
                          Xonadon / Podyezd
                        </label>
                        <input
                          id="checkout-apt"
                          type="text"
                          value={apartment}
                          onChange={(e) => setApartment(e.target.value)}
                          placeholder="2-podyezd, 14-xonadon"
                          className="h-10 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-white px-3 text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="checkout-courier"
                          className="mb-1 block text-xs font-medium text-[#57534E]"
                        >
                          Kuryerga izoh
                        </label>
                        <input
                          id="checkout-courier"
                          type="text"
                          value={courierNote}
                          onChange={(e) => setCourierNote(e.target.value)}
                          placeholder="Domofon kodi yoki mo‘ljal"
                          className="h-10 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-white px-3 text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3 rounded-lg border border-[rgba(28,25,23,0.09)] bg-white p-3.5">
                    <div>
                      <p className="text-xs font-medium text-[#57534E]">Olib ketish manzili</p>
                      <p className="mt-0.5 text-sm font-medium text-[#1C1917]">
                        Master Cheff Bistro · Amir Temur shoh ko‘chasi, 48
                      </p>
                    </div>
                    <div>
                      <label
                        htmlFor="pickup-time"
                        className="mb-1 block text-xs font-medium text-[#57534E]"
                      >
                        Qachon olib ketasiz?
                      </label>
                      <select
                        id="pickup-time"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="h-10 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-[#FAF7F2] px-3 text-sm text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                      >
                        {PICKUP_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Payment Method */}
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-medium text-[#57534E]">To‘lov usuli</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`min-h-[40px] cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        paymentMethod === 'card'
                          ? 'border-[#7A2426] bg-white text-[#1C1917]'
                          : 'border-[rgba(28,25,23,0.12)] bg-transparent text-[#57534E]'
                      }`}
                    >
                      Karta / Payme / Click
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`min-h-[40px] cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        paymentMethod === 'cash'
                          ? 'border-[#7A2426] bg-white text-[#1C1917]'
                          : 'border-[rgba(28,25,23,0.12)] bg-transparent text-[#57534E]'
                      }`}
                    >
                      Naqd pul (topshirganda)
                    </button>
                  </div>
                </div>

                {errorMessage && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#7A2426]/30 bg-[#7A2426]/8 px-3.5 py-2.5 text-xs font-medium text-[#7A2426]"
                  >
                    {errorMessage}
                  </p>
                )}
              </div>
            </div>

            {/* Sticky Totals & Checkout CTA */}
            <div className="mt-auto border-t border-[rgba(28,25,23,0.1)] bg-white px-6 py-4">
              <div className="space-y-1.5 text-xs text-[#57534E]">
                <div className="flex justify-between">
                  <span>Taomlar qiymati</span>
                  <span className="font-mono tabular-nums text-[#1C1917]">
                    {formatUzs(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>
                    {fulfillment === 'pickup' ? 'Olib ketish' : 'Yetkazib berish'}
                  </span>
                  <span className="font-mono tabular-nums text-[#1C1917]">
                    {deliveryFee === 0 ? 'Bepul' : formatUzs(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[rgba(28,25,23,0.08)] pt-2 text-sm font-semibold text-[#1C1917]">
                  <span>Jami to‘lov</span>
                  <span className="font-mono tabular-nums">{formatUzs(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="mt-4 flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#7A2426] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#5E1B1D]"
              >
                Buyurtmani tasdiqlash · {formatUzs(total)}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
