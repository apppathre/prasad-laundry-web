"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartLine = {
  item_id: number;
  service_id: number;
  quantity: number;
  item?: { id: number; name: string };
  service?: { id: number; name: string };
  unitPrice?: number;
};

type CartContextValue = {
  lines: CartLine[];
  lineCount: number;
  selectedServiceId: number | null;
  setSelectedServiceId: (id: number | null) => void;
  addLine: (line: CartLine) => void;
  updateQuantity: (itemId: number, serviceId: number, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);

  const addLine = useCallback((line: CartLine) => {
    setLines((prev) => {
      const idx = prev.findIndex(
        (l) => l.item_id === line.item_id && l.service_id === line.service_id,
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + line.quantity };
        return next;
      }
      return [...prev, line];
    });
  }, []);

  const updateQuantity = useCallback((itemId: number, serviceId: number, quantity: number) => {
    setLines((prev) => {
      if (quantity <= 0) {
        return prev.filter((l) => !(l.item_id === itemId && l.service_id === serviceId));
      }
      return prev.map((l) =>
        l.item_id === itemId && l.service_id === serviceId ? { ...l, quantity } : l,
      );
    });
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({
      lines,
      lineCount: lines.reduce((s, l) => s + l.quantity, 0),
      selectedServiceId,
      setSelectedServiceId,
      addLine,
      updateQuantity,
      clear,
    }),
    [lines, selectedServiceId, addLine, updateQuantity, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
