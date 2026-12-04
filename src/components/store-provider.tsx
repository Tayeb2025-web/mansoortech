"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "@/components/ui/icons";
import type { Product } from "@/lib/products";
import type { Entity, Settings } from "@/types/admin";
import { storeService } from "@/services/cloud.service";
type CartItem = { id: string; quantity: number };
type Store = {
  products: Product[];
  shipping: number;
  brands: Entity[];
  content: Entity[];
  settings: Settings | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  cart: CartItem[];
  ready: boolean;
  add: (p: Product) => void;
  update: (id: string, quantity: number) => void;
  clear: () => void;
  count: number;
  total: number;
};
const StoreContext = createContext<Store | null>(null);
export function StoreProvider({
  children,
  initialProducts = [],
}: {
  children: React.ReactNode;
  initialProducts?: Product[];
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [shipping, setShipping] = useState(0);
  const [brands, setBrands] = useState<Entity[]>([]);
  const [content, setContent] = useState<Entity[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(initialProducts.length === 0);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [toast, setToast] = useState("");
  const pending = useRef(false);
  const refresh = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    try {
      const data = await storeService.load();
      setProducts(data.products);
      setShipping(data.shipping);
      setBrands(data.brands);
      setContent(data.content);
      setSettings(data.settings);
      setLoaded(true);
      setError("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "دریافت اطلاعات فروشگاه انجام نشد.",
      );
    } finally {
      setLoading(false);
      pending.current = false;
    }
  }, []);
  useEffect(() => {
    void refresh();
    const focus = () => void refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 15000);
    window.addEventListener("focus", focus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", focus);
    };
  }, [refresh]);
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("mansoortech-cart") || "[]");
      if (Array.isArray(raw))
        setCart(
          raw
            .filter(
              (x) =>
                typeof x.id === "string" &&
                Number.isInteger(x.quantity) &&
                x.quantity > 0,
            )
            .map((x) => ({ id: x.id, quantity: Math.min(5, x.quantity) })),
        );
    } catch {}
    setCartReady(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    setCart((items) => {
      const visible = items.filter((x) => products.some((p) => p.id === x.id));
      return visible.length === items.length ? items : visible;
    });
  }, [products, loaded]);
  useEffect(() => {
    if (cartReady)
      localStorage.setItem("mansoortech-cart", JSON.stringify(cart));
  }, [cart, cartReady]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);
  const add = useCallback((p: Product) => {
    if (!p.available) return;
    setCart((items) =>
      items.some((x) => x.id === p.id)
        ? items.map((x) =>
            x.id === p.id ? { ...x, quantity: Math.min(x.quantity + 1, 5) } : x,
          )
        : [...items, { id: p.id, quantity: 1 }],
    );
    setToast("به سبد خرید اضافه شد");
  }, []);
  const update = (id: string, quantity: number) =>
    setCart((items) =>
      quantity <= 0
        ? items.filter((x) => x.id !== id)
        : items.map((x) =>
            x.id === id ? { ...x, quantity: Math.min(quantity, 5) } : x,
          ),
    );
  return (
    <StoreContext.Provider
      value={{
        products,
        shipping,
        brands,
        content,
        settings,
        loading,
        error,
        refresh,
        cart,
        ready: cartReady && !loading,
        add,
        update,
        clear: () => setCart([]),
        count: cart.reduce((n, x) => n + x.quantity, 0),
        total: cart.reduce(
          (n, x) =>
            n + (products.find((p) => p.id === x.id)?.price || 0) * x.quantity,
          0,
        ),
      }}
    >
      {children}
      <div aria-live="polite" className="toast-region">
        <AnimatePresence>
          {toast && (
            <motion.div
              className="toast"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
            >
              <Check size={18} />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </StoreContext.Provider>
  );
}
export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("StoreProvider missing");
  return store;
}
export function StoreStatus() {
  const { loading, error, refresh } = useStore();
  return loading ? (
    <p role="status" className="section-shell" style={{ paddingBlock: 16 }}>
      در حال دریافت اطلاعات فروشگاه…
    </p>
  ) : error ? (
    <div className="notice section-shell" role="alert">
      {error}{" "}
      <button className="text-link" onClick={() => void refresh()}>
        تلاش دوباره
      </button>
    </div>
  ) : null;
}
