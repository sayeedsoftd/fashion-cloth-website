import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Star,
  Heart,
  ShoppingBag,
  ShieldCheck,
  Check,
  PackageCheck,
} from 'lucide-react';
import { COLOR_PALETTE } from '../../data/products';
import { useStore, getStockStatus } from '../../context/StoreContext';
import { formatPrice } from '../../utils/currency';
import Header from '../../components/Header';
import CartDrawer from '../../components/CartDrawer';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    products,
    wishlistIds,
    cartItems,
    currency,
    setCurrency,
    language,
    setLanguage,
    isCartOpen,
    setIsCartOpen,
    toggleWishlist,
    addToCart,
    updateCartQuantity,
    updateCartSize,
    removeCartItem,
  } = useStore();

  const product = products.find((p) => p.id === id);
  const [selectedSize, setSelectedSize] = useState('M');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
    }
  }, [product]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#0a0a0e] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Piece Not Found</h1>
        <p className="text-xs text-[#8a8f9d]">
          This garment may have been archived or removed from the catalog.
        </p>
        <Link
          to="/shop"
          className="px-5 py-2.5 rounded-full bg-[#ff6200] text-xs font-bold uppercase tracking-wider text-white"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlistIds.includes(product.id);
  const stockStatus = getStockStatus(product.stock);
  const isOutOfStock = product.stock <= 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedSize, 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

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
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        showSearch={false}
      />

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-8">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#8a8f9d] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Archive
          </button>
          <span className="text-[11px] font-mono text-[#8a8f9d]">
            SKU: {product.sku}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Studio Product Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-6 rounded-3xl bg-[#1c1c24] border border-[#272732] p-8 sm:p-12 flex items-center justify-center aspect-[4/4.3]"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-contain drop-shadow-[0_24px_34px_rgba(0,0,0,0.75)]"
            />
          </motion.div>

          {/* Details Panel */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="lg:col-span-6 rounded-3xl bg-[#13131a] border border-[#272732] p-7 sm:p-8 space-y-6"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ff6200]">
                  {product.collection} Capsule · {product.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                    stockStatus === 'In Stock'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : stockStatus === 'Low Stock'
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                  }`}
                >
                  {stockStatus} ({product.stock} units)
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {product.name}
              </h1>
              <p className="text-sm text-[#8a8f9d]">{product.subLabel}</p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#272732]">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-white">
                  {formatPrice(product.price, currency)}
                </span>
                {product.originalPrice && (
                  <span className="text-base text-[#8a8f9d] line-through">
                    {formatPrice(product.originalPrice, currency)}
                  </span>
                )}
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1c1c24] border border-[#272732] text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-[#ff6200] text-[#ff6200]" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
            </div>

            <p className="text-xs text-[#8a8f9d] leading-relaxed">
              {product.description || product.lookbookNote}. Engineered in limited atelier quantities with reinforced seam architecture and matte custom hardware.
            </p>

            {/* Colorways */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8a8f9d]">
                Colorways
              </p>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => {
                  const found = COLOR_PALETTE.find((p) => p.name === c);
                  return (
                    <span
                      key={c}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1c1c24] border border-[#272732] text-xs text-white"
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[#3a3a4a]"
                        style={{ backgroundColor: found ? found.hex : '#333' }}
                      />
                      {c}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8a8f9d]">
                Select Size
              </p>
              <div className="grid grid-cols-4 gap-2.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#ff6200] border-[#ff6200] text-white shadow-[0_0_14px_rgba(255,98,0,0.35)]'
                        : 'bg-[#1c1c24] border-[#272732] text-[#8a8f9d] hover:text-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAdd}
                className={`flex-1 py-3.5 px-6 rounded-2xl text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors ${
                  isOutOfStock
                    ? 'bg-[#272732] text-[#8a8f9d] cursor-not-allowed'
                    : addedFeedback
                    ? 'bg-emerald-500 text-white cursor-pointer'
                    : 'bg-[#ff6200] hover:bg-[#f97316] text-white shadow-[0_8px_24px_rgba(255,98,0,0.4)] cursor-pointer'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    Added to Bag
                  </>
                ) : isOutOfStock ? (
                  'Out of Stock'
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Add to Bag
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="w-14 rounded-2xl bg-[#1c1c24] border border-[#272732] hover:border-[#ff6200] flex items-center justify-center cursor-pointer transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted
                      ? 'fill-[#ff6200] text-[#ff6200]'
                      : 'text-[#8a8f9d]'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#272732] text-[11px] text-[#8a8f9d]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#ff6200]" />
                <span>Serialized authenticity guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-[#ff6200]" />
                <span>Express dispatch from NY Atelier</span>
              </div>
            </div>
          </motion.div>
        </div>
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
