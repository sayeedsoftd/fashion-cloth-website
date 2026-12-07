import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  useStore,
  TAX_RATE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../../context/StoreContext';
import { formatPrice } from '../../utils/currency';
import Header from '../../components/Header';
import CartDrawer from '../../components/CartDrawer';

export default function CartPage() {
  const navigate = useNavigate();
  const {
    cartItems,
    wishlistIds,
    currency,
    setCurrency,
    language,
    setLanguage,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    updateCartSize,
    removeCartItem,
  } = useStore();

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const tax = subtotal * TAX_RATE;
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + tax + shipping;

  return (
    <div className="min-h-screen bg-[#0a0a0e] text-white">
      <Header
        activeTab="Shop"
        onTabChange={(tab) => navigate(tab === 'New Arrivals' ? '/' : '/shop')}
        currency={currency}
        onCurrencyChange={setCurrency}
        language={language}
        onLanguageChange={setLanguage}
        wishlistCount={wishlistIds.length}
        cartCount={totalCount}
        onOpenCart={() => setIsCartOpen(true)}
        showSearch={false}
      />

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#8a8f9d] hover:text-white mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Continue Shopping
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Shopping Bag ({totalCount})
            </h1>
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div className="rounded-3xl bg-[#13131a] border border-[#272732] p-14 text-center space-y-4">
            <ShoppingBag className="w-10 h-10 text-[#8a8f9d] mx-auto" />
            <div className="space-y-1">
              <h2 className="text-lg font-bold">Your bag is currently empty</h2>
              <p className="text-xs text-[#8a8f9d]">
                Explore the FW26 collection to add garments to your bag.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold uppercase tracking-[0.14em] text-white"
            >
              Browse Archive
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-8 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={`${item.product.id}-${item.size}`}
                  className="flex flex-col sm:flex-row gap-5 p-5 rounded-3xl bg-[#13131a] border border-[#272732]"
                >
                  <Link
                    to={`/product/${item.product.id}`}
                    className="w-24 h-28 rounded-2xl bg-[#1c1c24] border border-[#272732] flex items-center justify-center p-2 shrink-0"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full h-full object-contain"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          to={`/product/${item.product.id}`}
                          className="text-base font-bold text-white hover:text-[#ff6200] transition-colors"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-xs text-[#8a8f9d]">
                          {item.product.subLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.product.id, item.size)}
                        className="p-1.5 text-[#8a8f9d] hover:text-rose-400 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] uppercase tracking-wider text-[#8a8f9d] mr-1">
                          Size:
                        </span>
                        {item.product.sizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              updateCartSize(item.product.id, item.size, sz)
                            }
                            className={`px-2 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                              item.size === sz
                                ? 'bg-[#ff6200] text-white'
                                : 'bg-[#1c1c24] text-[#8a8f9d] border border-[#272732]'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="inline-flex items-center rounded-xl bg-[#1c1c24] border border-[#272732]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.product.id,
                                item.size,
                                item.quantity - 1
                              )
                            }
                            className="p-2 text-[#8a8f9d] hover:text-white cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.product.id,
                                item.size,
                                item.quantity + 1
                              )
                            }
                            className="p-2 text-[#8a8f9d] hover:text-white cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-base font-extrabold tabular-nums">
                          {formatPrice(
                            item.product.price * item.quantity,
                            currency
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 rounded-3xl bg-[#13131a] border border-[#272732] p-6 space-y-5 sticky top-24">
              <h2 className="text-sm font-extrabold uppercase tracking-[0.16em]">
                Order Summary
              </h2>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-[#8a8f9d]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-white">
                    {formatPrice(subtotal, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-[#8a8f9d]">
                  <span>Estimated Tax (8.5%)</span>
                  <span className="font-semibold text-white">
                    {formatPrice(tax, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-[#8a8f9d]">
                  <span>Express Courier</span>
                  <span className="font-semibold text-white">
                    {shipping === 0
                      ? 'Complimentary'
                      : formatPrice(shipping, currency)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#272732] flex justify-between items-center">
                  <span className="text-sm font-bold">Total</span>
                  <span className="text-xl font-extrabold text-[#ff6200]">
                    {formatPrice(total, currency)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#ff6200] hover:bg-[#f97316] text-white text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(255,98,0,0.4)] cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={updateCartQuantity}
        onUpdateSize={updateCartSize}
        onRemoveItem={removeCartItem}
        currency={currency}
      />
    </div>
  );
}
