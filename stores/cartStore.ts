"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: CartItem, openDrawer?: boolean) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  mergeGuestCart: (serverItems: CartItem[]) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      addItem: (incoming, openDrawer = true) => {
        const existing = get().items.find(
          (i) => i.productId === incoming.productId
        );
        if (existing) {
          const nextQty = Math.min(
            incoming.stock || 99,
            existing.qty + incoming.qty
          );
          set({
            items: get().items.map((i) =>
              i.productId === incoming.productId ? { ...i, qty: nextQty } : i
            ),
            isOpen: openDrawer ? true : get().isOpen,
          });
        } else {
          set({
            items: [...get().items, incoming],
            isOpen: openDrawer ? true : get().isOpen,
          });
        }
      },

      removeItem: (productId) =>
        set({
          items: get().items.filter((i) => i.productId !== productId),
        }),

      updateQty: (productId, qty) => {
        if (qty <= 0) {
          set({
            items: get().items.filter((i) => i.productId !== productId),
          });
          return;
        }
        set({
          items: get().items.map((i) =>
            i.productId === productId
              ? { ...i, qty: Math.min(i.stock || 99, qty) }
              : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      mergeGuestCart: (serverItems) => {
        if (!serverItems || serverItems.length === 0) return;
        const current = [...get().items];
        for (const sItem of serverItems) {
          const idx = current.findIndex((c) => c.productId === sItem.productId);
          if (idx === -1) {
            current.push(sItem);
          } else {
            current[idx] = {
              ...current[idx],
              qty: Math.min(
                current[idx].stock || 99,
                Math.max(current[idx].qty, sItem.qty)
              ),
            };
          }
        }
        set({ items: current });
      },
    }),
    {
      name: "beautiful-crochets-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
