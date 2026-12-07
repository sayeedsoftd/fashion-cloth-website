import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpDown, SlidersHorizontal, Sparkles } from 'lucide-react';
import ProductCard from './ProductCard';

const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function ProductGrid({
  title,
  subtitle,
  products,
  sortBy,
  onSortChange,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onHoverProduct,
  onSelectProduct,
  onOpenMobileFilters,
  onResetFilters,
  currency,
}) {
  return (
    <section className="flex-1 min-w-0">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#272732]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-[1px] w-5 bg-[#ff6200]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ff6200]">
              {subtitle}
            </span>
          </div>
          <div className="flex items-baseline gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {title}
            </h1>
            <span className="text-xs font-semibold text-[#8a8f9d] px-2.5 py-1 rounded-full bg-[#13131a] border border-[#272732]">
              {products.length} {products.length === 1 ? 'product' : 'products'} found
            </span>
          </div>
        </div>

        {/* Mobile Filter Trigger + Sort Dropdown */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileFilters}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#13131a] border border-[#272732] text-xs font-semibold text-white cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#ff6200]" />
            Filters
          </button>

          <div className="relative flex items-center">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#ff6200] absolute left-3 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort products"
              className="appearance-none bg-[#13131a] border border-[#272732] hover:border-[#3c3c4c] focus:border-[#ff6200] rounded-xl pl-8 pr-8 py-2 text-xs font-semibold text-white outline-none cursor-pointer transition-colors"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#13131a]">
                  Sort: {opt.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 text-[10px] text-[#8a8f9d]">
              ▼
            </span>
          </div>
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {products.length > 0 ? (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onHoverProduct={onHoverProduct}
                onSelectProduct={onSelectProduct}
                currency={currency}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-[#13131a] border border-[#272732] p-12 text-center space-y-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#1c1c24] border border-[#272732] flex items-center justify-center mx-auto">
            <Sparkles className="w-5 h-5 text-[#ff6200]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">
              No pieces match your current filters
            </h3>
            <p className="text-xs text-[#8a8f9d] max-w-sm mx-auto">
              Adjust your price ceiling, size, or color swatches to explore more pieces from the FW26 archive.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors cursor-pointer"
          >
            Reset All Filters
          </button>
        </motion.div>
      )}
    </section>
  );
}
