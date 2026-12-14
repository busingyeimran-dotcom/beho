import React from 'react';
import { X, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { Product } from '../data/mockData';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) => {
  if (!isOpen) return null;

  const totalRaw = items.reduce((acc, item) => acc + item.product.priceRaw * item.quantity, 0);
  const formattedTotal = 'UGX ' + totalRaw.toLocaleString();

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 dark:bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md bg-[#fcfaf5] dark:bg-[#0a0d15] border-l border-stone-200/90 dark:border-white/10 h-full flex flex-col justify-between p-5 text-left shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Cart Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-white/10">
          <div>
            <h2 className="text-base font-bold text-stone-900 dark:text-white tracking-tight">Your 3D Shopping Cart</h2>
            <p className="text-xs text-stone-500 dark:text-neutral-400 mt-0.5">{items.length} items selected</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/70 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-stone-500 dark:text-neutral-400">
              <p className="text-sm font-semibold text-stone-900 dark:text-white">Your cart is empty</p>
              <p className="text-xs mt-1">Explore our 3D marketplace and add items.</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.product.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-white/5 border border-stone-200/90 dark:border-white/10 shadow-[0_4px_12px_rgba(32,22,8,0.04)] dark:shadow-none"
              >
                <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 mkt-media-stage border border-stone-200/80 dark:border-white/10">
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    className="w-full h-full object-cover mkt-dark-card-img"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-stone-900 dark:text-white truncate">{item.product.title}</h4>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold mt-0.5">{item.product.price}</p>

                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                      className="w-5 h-5 rounded bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-800 dark:text-white flex items-center justify-center text-xs"
                    >
                      -
                    </button>
                    <span className="text-xs text-stone-900 dark:text-white font-semibold px-1">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                      className="w-5 h-5 rounded bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-800 dark:text-white flex items-center justify-center text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => onRemoveItem(item.product.id)}
                  aria-label="Remove item"
                  className="p-1.5 text-stone-400 dark:text-neutral-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Cart Footer */}
        {items.length > 0 && (
          <div className="pt-4 border-t border-stone-200 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-500 dark:text-neutral-400">Total</span>
              <span className="text-lg font-extrabold text-stone-900 dark:text-white">{formattedTotal}</span>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] text-stone-500 dark:text-neutral-400">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>Protected by beho Escrow & Instant MoMo Verification</span>
            </div>

            <button
              onClick={onCheckout}
              className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(234,179,8,0.3)] hover:opacity-95 transition-all"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
