"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  addLineItem,
  createCart,
  deleteLineItem,
  getCart,
  resolveDefaultRegionId,
  type Cart,
  updateLineItem
} from "@/lib/medusa";

type CartActionResult = {
  ok: boolean;
  error?: string;
};

type CartContextValue = {
  cart: Cart | null;
  loading: boolean;
  error?: string;
  addItem: (variantId: string, quantity: number) => Promise<CartActionResult>;
  updateItem: (lineId: string, quantity: number) => Promise<CartActionResult>;
  removeItem: (lineId: string) => Promise<CartActionResult>;
  refresh: () => Promise<void>;
  clearCart: () => Promise<void>;
};

const CART_STORAGE_KEY = "dropshipshop_cart_id";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const resetCart = useCallback(() => {
    localStorage.removeItem(CART_STORAGE_KEY);
    setCart(null);
  }, []);

  const ensureCart = useCallback(async (): Promise<string> => {
    const existingId = localStorage.getItem(CART_STORAGE_KEY);
    if (existingId) {
      try {
        const existingCart = await getCart(existingId);
        if (existingCart?.id) {
          setCart(existingCart);
          return existingId;
        }
      } catch {
        resetCart();
      }
    }
    const regionId = await resolveDefaultRegionId();
    const created = await createCart(regionId);
    localStorage.setItem(CART_STORAGE_KEY, created.id);
    setCart(created);
    return created.id;
  }, [resetCart]);

  const isStaleCartError = (message: string) =>
    message.includes("404") ||
    message.includes("not_found") ||
    message.includes("Cart") ||
    message.includes("line-items");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      const cartId = localStorage.getItem(CART_STORAGE_KEY);
      if (!cartId) {
        setCart(null);
        return;
      }
      const result = await getCart(cartId);
      setCart(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load cart";
      if (isStaleCartError(message)) {
        resetCart();
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [resetCart]);

  const addItem = useCallback(
    async (variantId: string, quantity: number) => {
      setLoading(true);
      setError(undefined);
      try {
        let cartId = await ensureCart();
        let nextCart: Cart;
        try {
          nextCart = await addLineItem(cartId, variantId, quantity);
        } catch (firstErr) {
          const firstMessage =
            firstErr instanceof Error ? firstErr.message : "Failed to add item";
          if (!isStaleCartError(firstMessage)) {
            throw firstErr;
          }
          resetCart();
          cartId = await ensureCart();
          nextCart = await addLineItem(cartId, variantId, quantity);
        }
        setCart(nextCart);
        return { ok: true } satisfies CartActionResult;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to add item";
        setError(message);
        return { ok: false, error: message } satisfies CartActionResult;
      } finally {
        setLoading(false);
      }
    },
    [ensureCart, resetCart]
  );

  const updateItem = useCallback(
    async (lineId: string, quantity: number) => {
      const cartId = localStorage.getItem(CART_STORAGE_KEY);
      if (!cartId) {
        return { ok: false, error: "Cart not found" } satisfies CartActionResult;
      }
      setLoading(true);
      setError(undefined);
      try {
        const nextCart = await updateLineItem(cartId, lineId, quantity);
        setCart(nextCart);
        return { ok: true } satisfies CartActionResult;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to update item";
        if (isStaleCartError(message)) {
          resetCart();
        }
        setError(message);
        return { ok: false, error: message } satisfies CartActionResult;
      } finally {
        setLoading(false);
      }
    },
    [resetCart]
  );

  const removeItem = useCallback(async (lineId: string) => {
    const cartId = localStorage.getItem(CART_STORAGE_KEY);
    if (!cartId) {
      return { ok: false, error: "Cart not found" } satisfies CartActionResult;
    }
    setLoading(true);
    setError(undefined);
    try {
      const nextCart = await deleteLineItem(cartId, lineId);
      setCart(nextCart);
      return { ok: true } satisfies CartActionResult;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to remove item";
      if (isStaleCartError(message)) {
        resetCart();
      }
      setError(message);
      return { ok: false, error: message } satisfies CartActionResult;
    } finally {
      setLoading(false);
    }
  }, [resetCart]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      cart,
      loading,
      error,
      addItem,
      updateItem,
      removeItem,
      refresh,
      clearCart: async () => {
        resetCart();
      }
    }),
    [cart, loading, error, addItem, updateItem, removeItem, refresh, resetCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
