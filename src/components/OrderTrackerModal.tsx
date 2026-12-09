import {
  CheckCircle2,
  ChefHat,
  Clock,
  PackageCheck,
  Search,
  Truck,
  Store,
  X,
  ArrowRight,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatUzs } from '../data/menuData';
import { Order, OrderStatus } from '../types';

interface OrderTrackerModalProps {
  isOpen: boolean;
  orders: Order[];
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
  onAdvanceOrderStatus: (orderId: string) => void;
  onClose: () => void;
}

const STATUS_STEPS: Array<{
  key: OrderStatus;
  title: string;
  descDelivery: string;
  descPickup: string;
}> = [
  {
    key: 'accepted',
    title: 'Buyurtma qabul qilindi',
    descDelivery: 'Administrator buyurtmangizni oshxonaga uzatdi.',
    descPickup: 'Administrator buyurtmangizni oshxonaga uzatdi.',
  },
  {
    key: 'preparing',
    title: 'Oshxonada tayyorlanmoqda',
    descDelivery: 'Bosh oshpaz jamoasi taomlarni yangidan pishirmoqda.',
    descPickup: 'Bosh oshpaz jamoasi taomlarni yangidan pishirmoqda.',
  },
  {
    key: 'ready',
    title: 'Kuryer yo‘lda / Tayyor',
    descDelivery: 'Issiq termokonteinerda kuryer manzilingiz tomon yo‘lga chiqdi.',
    descPickup: 'Buyurtmangiz qadoqlandi va olib ketish stolida kutmoqda.',
  },
  {
    key: 'completed',
    title: 'Topshirildi',
    descDelivery: 'Buyurtma mijozga topshirildi. Yoqimli ishtaha!',
    descPickup: 'Buyurtma topshirildi. Tashrifingiz uchun rahmat!',
  },
];

export default function OrderTrackerModal({
  isOpen,
  orders,
  selectedOrderId,
  onSelectOrder,
  onAdvanceOrderStatus,
  onClose,
}: OrderTrackerModalProps) {
  const [lookupInput, setLookupInput] = useState('');
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeOrder =
    orders.find((o) => o.id === selectedOrderId) || orders[0] || null;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const normalized = lookupInput.trim().toUpperCase().replace(/^#/, '');
    if (!normalized) return;
    const found = orders.find((o) => o.id.toUpperCase() === normalized);
    if (found) {
      onSelectOrder(found.id);
      setLookupInput('');
    } else {
      setLookupError(`#${normalized} raqamli buyurtma topilmadi.`);
    }
  };

  const currentStepIndex = activeOrder
    ? STATUS_STEPS.findIndex((s) => s.key === activeOrder.status)
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracker-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-[#FAF7F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[rgba(28,25,23,0.09)] px-6 py-4">
          <div>
            <h2
              id="tracker-modal-title"
              className="font-serif text-xl font-semibold text-[#1C1917]"
            >
              Buyurtma holatini kuzatish
            </h2>
            <p className="text-xs text-[#57534E]">
              Buyurtma tayyorlanish bosqichini va chek tafsilotlarini kuzating
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kuzatuv oynasini yopish"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[rgba(28,25,23,0.12)] text-[#1C1917] hover:bg-[#F2ECE4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Order lookup + Recent order tabs */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <form onSubmit={handleLookup} className="relative flex flex-1 gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="Buyurtma raqami (masalan: MC-1042)"
                  aria-label="Buyurtma raqami bo‘yicha izlash"
                  className="h-10 w-full rounded-lg border border-[rgba(28,25,23,0.16)] bg-white pr-3 pl-9 font-mono text-xs text-[#1C1917] focus:border-[#7A2426] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-10 cursor-pointer rounded-lg border border-[rgba(28,25,23,0.16)] bg-white px-3.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2ECE4]"
              >
                Topish
              </button>
            </form>
          </div>

          {lookupError && (
            <p className="text-xs font-medium text-[#7A2426]">{lookupError}</p>
          )}

          {orders.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {orders.slice(0, 5).map((ord) => {
                const active = activeOrder?.id === ord.id;
                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => onSelectOrder(ord.id)}
                    className={`cursor-pointer rounded-md border px-3 py-1.5 font-mono text-xs tabular-nums transition-colors ${
                      active
                        ? 'border-[#7A2426] bg-[#7A2426] text-[#FAF7F2]'
                        : 'border-[rgba(28,25,23,0.14)] bg-white text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    #{ord.id}
                  </button>
                );
              })}
            </div>
          )}

          {!activeOrder ? (
            <div className="rounded-xl border border-[rgba(28,25,23,0.09)] bg-[#F2ECE4]/60 px-6 py-12 text-center">
              <Clock className="mx-auto h-7 w-7 text-[#9C6B30]" strokeWidth={1.6} />
              <h3 className="mt-3 font-serif text-lg font-medium text-[#1C1917]">
                Hozircha faol buyurtmalar yo‘q
              </h3>
              <p className="mt-1.5 text-sm text-[#57534E]">
                Menyudan taom tanlab buyurtma rasmiylashtirganingizdan so‘ng, uning holati shu
                yerda jonli ko‘rsatiladi.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Order Summary Banner */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[rgba(28,25,23,0.1)] bg-white p-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-mono font-semibold text-[#1C1917]">
                      #{activeOrder.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {new Date(activeOrder.createdAt).toLocaleTimeString('uz-UZ', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      {activeOrder.fulfillment === 'delivery' ? (
                        <>
                          <Truck className="h-3.5 w-3.5 text-[#7A2426]" />
                          Yetkazib berish
                        </>
                      ) : (
                        <>
                          <Store className="h-3.5 w-3.5 text-[#7A2426]" />
                          Olib ketish
                        </>
                      )}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#1C1917]">
                    {activeOrder.customerName} · {activeOrder.customerPhone}
                  </p>
                  <p className="mt-0.5 text-xs text-[#57534E]">
                    {activeOrder.fulfillment === 'delivery'
                      ? `${activeOrder.address}${
                          activeOrder.apartment ? `, ${activeOrder.apartment}` : ''
                        }`
                      : `Olib ketish vaqti: ${activeOrder.pickupTime}`}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-[#57534E]">Taxminiy vaqt</p>
                  <p className="font-mono text-base font-semibold text-[#7A2426] tabular-nums">
                    {activeOrder.status === 'completed'
                      ? 'Bajarildi'
                      : `~${activeOrder.estimatedMinutes} daqiqa`}
                  </p>
                </div>
              </div>

              {/* 4-Step Progress Timeline */}
              <div className="space-y-3 rounded-xl border border-[rgba(28,25,23,0.1)] bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#1C1917]">
                    Tayyorlanish bosqichlari
                  </p>
                  {activeOrder.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => onAdvanceOrderStatus(activeOrder.id)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#7A2426] hover:underline"
                    >
                      <span>Keyingi bosqichni ko‘rish</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <ol className="mt-3 space-y-4">
                  {STATUS_STEPS.map((step, index) => {
                    const isDone = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;
                    const StepIcon =
                      index === 0
                        ? CheckCircle2
                        : index === 1
                        ? ChefHat
                        : index === 2
                        ? activeOrder.fulfillment === 'delivery'
                          ? Truck
                          : PackageCheck
                        : CheckCircle2;

                    const stepTitle =
                      index === 2
                        ? activeOrder.fulfillment === 'delivery'
                          ? 'Kuryer yo‘lda'
                          : 'Olib ketishga tayyor'
                        : step.title;

                    const stepDesc =
                      activeOrder.fulfillment === 'delivery'
                        ? step.descDelivery
                        : step.descPickup;

                    return (
                      <li key={step.key} className="flex items-start gap-3.5">
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isDone
                              ? 'border-[#7A2426] bg-[#7A2426] text-[#FAF7F2]'
                              : 'border-[rgba(28,25,23,0.16)] bg-[#FAF7F2] text-[#57534E]'
                          }`}
                        >
                          <StepIcon className="h-4 w-4" strokeWidth={1.8} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p
                              className={`text-sm font-medium ${
                                isDone ? 'text-[#1C1917]' : 'text-[#57534E]'
                              }`}
                            >
                              {stepTitle}
                            </p>
                            {isCurrent && (
                              <span className="font-mono text-[11px] font-medium text-[#7A2426]">
                                · Joriy holat
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#57534E]">{stepDesc}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Receipt Summary */}
              <div className="rounded-xl border border-[rgba(28,25,23,0.1)] bg-white p-5">
                <p className="text-sm font-semibold text-[#1C1917]">Buyurtma cheki</p>
                <div className="mt-3 divide-y divide-[rgba(28,25,23,0.07)]">
                  {activeOrder.items.map((item) => (
                    <div
                      key={item.cartKey}
                      className="flex items-start justify-between gap-4 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#1C1917]">
                          {item.quantity} × {item.name}
                        </p>
                        {item.selectedVariant && (
                          <p className="text-[#57534E]">{item.selectedVariant.label}</p>
                        )}
                        {item.selectedAddOns.length > 0 && (
                          <p className="text-[#57534E]">
                            + {item.selectedAddOns.map((a) => a.label).join(', ')}
                          </p>
                        )}
                        {item.kitchenNote && (
                          <p className="italic text-[#7A2426]">Izoh: “{item.kitchenNote}”</p>
                        )}
                      </div>
                      <span className="font-mono font-medium tabular-nums text-[#1C1917] whitespace-nowrap">
                        {formatUzs(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 space-y-1 border-t border-[rgba(28,25,23,0.09)] pt-3 text-xs">
                  <div className="flex justify-between text-[#57534E]">
                    <span>To‘lov usuli</span>
                    <span className="text-[#1C1917]">
                      {activeOrder.paymentMethod === 'card'
                        ? 'Karta / Payme / Click'
                        : 'Naqd pul'}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#57534E]">
                    <span>Yetkazib berish</span>
                    <span className="font-mono tabular-nums text-[#1C1917]">
                      {activeOrder.deliveryFee === 0
                        ? 'Bepul'
                        : formatUzs(activeOrder.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 text-sm font-semibold text-[#1C1917]">
                    <span>Jami summa</span>
                    <span className="font-mono tabular-nums">
                      {formatUzs(activeOrder.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
