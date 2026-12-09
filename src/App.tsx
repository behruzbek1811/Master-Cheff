import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import CartDrawer from './components/CartDrawer';
import ChefStorySection from './components/ChefStorySection';
import DishModal from './components/DishModal';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import MenuSection from './components/MenuSection';
import Navbar from './components/Navbar';
import OrderTrackerModal from './components/OrderTrackerModal';
import ReservationSection from './components/ReservationSection';
import {
  CartItem,
  DishAddOn,
  DishVariant,
  MenuItem,
  Order,
  OrderStatus,
  Reservation,
} from './types';

const STORAGE_CART_KEY = 'master_cheff_cart_v1';
const STORAGE_ORDERS_KEY = 'master_cheff_orders_v1';
const STORAGE_RESERVATIONS_KEY = 'master_cheff_reservations_v1';

const NEXT_STATUS: Record<OrderStatus, OrderStatus> = {
  accepted: 'preparing',
  preparing: 'ready',
  ready: 'completed',
  completed: 'completed',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_CART_KEY, []),
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_ORDERS_KEY, []),
  );
  const [reservations, setReservations] = useState<Reservation[]>(() =>
    readStorage<Reservation[]>(STORAGE_RESERVATIONS_KEY, []),
  );

  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RESERVATIONS_KEY, JSON.stringify(reservations));
    } catch {
      // Ignore storage quota errors
    }
  }, [reservations]);

  // Subtle auto-progression of active orders based on elapsed time
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = Date.now();
      setOrders((prev) => {
        let changed = false;
        const updated = prev.map((order) => {
          if (order.status === 'completed') return order;
          const elapsedSeconds = (now - new Date(order.createdAt).getTime()) / 1000;
          let targetStatus: OrderStatus = order.status;

          if (elapsedSeconds >= 45) {
            targetStatus = 'completed';
          } else if (elapsedSeconds >= 25 && order.status !== 'ready') {
            targetStatus = 'ready';
          } else if (elapsedSeconds >= 10 && order.status === 'accepted') {
            targetStatus = 'preparing';
          }

          if (targetStatus !== order.status) {
            changed = true;
            return { ...order, status: targetStatus };
          }
          return order;
        });
        return changed ? updated : prev;
      });
    }, 3000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const addToCart = ({
    dish,
    selectedVariant,
    selectedAddOns,
    kitchenNote,
    quantity,
  }: {
    dish: MenuItem;
    selectedVariant?: DishVariant;
    selectedAddOns: DishAddOn[];
    kitchenNote: string;
    quantity: number;
  }) => {
    const addOnIds = selectedAddOns
      .map((a) => a.id)
      .sort()
      .join(',');
    const cartKey = `${dish.id}__${selectedVariant?.id || 'default'}__${addOnIds}__${kitchenNote}`;
    const unitPrice =
      dish.price +
      (selectedVariant?.priceDelta ?? 0) +
      selectedAddOns.reduce((sum, a) => sum + a.price, 0);

    setCartItems((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [
        ...prev,
        {
          cartKey,
          dishId: dish.id,
          name: dish.name,
          image: dish.image,
          svgArt: dish.svgArt,
          basePrice: dish.price,
          selectedVariant,
          selectedAddOns,
          kitchenNote,
          quantity,
          unitPrice,
        },
      ];
    });

    showToast(`“${dish.name}” savatchaga qo‘shildi`);
  };

  const handleQuickAdd = (dish: MenuItem) => {
    addToCart({
      dish,
      selectedVariant: dish.variants?.[0],
      selectedAddOns: [],
      kitchenNote: '',
      quantity: 1,
    });
  };

  const handleUpdateQuantity = (cartKey: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleSubmitOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCartItems([]);
    setIsCartOpen(false);
    setSelectedOrderId(newOrder.id);
    setIsTrackerOpen(true);
    showToast(`Buyurtma #${newOrder.id} qabul qilindi`);
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId ? { ...ord, status: NEXT_STATUS[ord.status] } : ord,
      ),
    );
  };

  const handleCreateReservation = (reservation: Reservation) => {
    setReservations((prev) => [reservation, ...prev]);
    showToast(`Stol band qilindi (#${reservation.code})`);
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrdersCount = orders.filter((o) => o.status !== 'completed').length;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      <Navbar
        cartCount={totalCartCount}
        activeOrdersCount={activeOrdersCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTracker={() => {
          if (orders[0] && !selectedOrderId) {
            setSelectedOrderId(orders[0].id);
          }
          setIsTrackerOpen(true);
        }}
      />

      <main>
        <HeroSection />
        <MenuSection onSelectDish={setSelectedDish} onQuickAdd={handleQuickAdd} />
        <ChefStorySection />
        <ReservationSection
          reservations={reservations}
          onCreateReservation={handleCreateReservation}
        />
      </main>

      <Footer
        onOpenTracker={() => {
          if (orders[0] && !selectedOrderId) {
            setSelectedOrderId(orders[0].id);
          }
          setIsTrackerOpen(true);
        }}
      />

      {/* Dish Customization Modal */}
      <DishModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
        onAddToCart={addToCart}
      />

      {/* Slide-over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onSubmitOrder={handleSubmitOrder}
      />

      {/* Order Status Tracking Modal */}
      <OrderTrackerModal
        isOpen={isTrackerOpen}
        orders={orders}
        selectedOrderId={selectedOrderId}
        onSelectOrder={setSelectedOrderId}
        onAdvanceOrderStatus={handleAdvanceOrderStatus}
        onClose={() => setIsTrackerOpen(false)}
      />

      {/* Non-intrusive bottom toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] shadow-lg"
        >
          <Check className="h-4 w-4 text-[#D4A373]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
