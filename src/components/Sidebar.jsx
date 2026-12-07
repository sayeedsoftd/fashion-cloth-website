import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Sparkles, Check } from 'lucide-react';
import { CATEGORIES, SIZES, COLOR_PALETTE } from '../data/products';
import { formatPrice } from '../utils/currency';

export default function Sidebar({
  selectedCategories,
  onToggleCategory,
  priceRange,
  onPriceChange,
  selectedSizes,
  onToggleSize,
  selectedColors,
  onToggleColor,
  onResetFilters,
  activeFilterCount,
  hoveredProduct,
  previewProduct,
  categoryCounts,
  currency,
}) {
  const minBound = 50;
  const maxBound = 1000;
  const minPercent = ((priceRange[0] - minBound) / (maxBound - minBound)) * 100;
  const maxPercent = ((priceRange[1] - minBound) / (maxBound - minBound)) * 100;

  // Determine what to display in the Lookbook / Mannequin Box:
  // Hovered product takes priority, else first filtered product if a filter is active, else editorial mannequin.
  const activeLookbookItem = hoveredProduct || previewProduct;
  const lookbookImage = activeLookbookItem
    ? activeLookbookItem.image
    : '/images/lookbook-editorial.jpg';

  const handleMinSlider = (e) => {
    const val = Math.min(Number(e.target.value), priceRange[1] - 50);
    onPriceChange([val, priceRange[1]]);
  };

  const handleMaxSlider = (e) => {
    const val = Math.max(Number(e.target.value), priceRange[0] + 50);
    onPriceChange([priceRange[0], val]);
  };

  return (
    <aside className="w-full lg:w-[300px] xl:w-[320px] shrink-0 space-y-5">
      {/* Lookbook / Mannequin Box */}
      <div className="relative rounded-2xl bg-[#13131a] border border-[#272732] overflow-hidden group">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#272732]/80">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#ff6200]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white">
              Lookbook Preview
            </span>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 rounded-full bg-[#1c1c24] border border-[#272732] text-[#8a8f9d]">
            {hoveredProduct ? 'Hover Fit' : activeLookbookItem ? 'Filtered Fit' : 'FW26 Editorial'}
          </span>
        </div>

        <div className="relative aspect-[4/5] w-full bg-[#1c1c24] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.img
              key={lookbookImage}
              src={lookbookImage}
              alt={activeLookbookItem ? activeLookbookItem.name : 'FW26 Mannequin Lookbook'}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-full h-full object-cover object-center"
            />
          </AnimatePresence>

          {/* Subtle gradient overlay + caption */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a0a0e] via-[#0a0a0e]/75 to-transparent p-4 pt-12">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6200]">
              {activeLookbookItem
                ? `${activeLookbookItem.collection} Capsule`
                : 'Atelier Silhouette 01'}
            </p>
            <p className="text-sm font-bold text-white mt-0.5 truncate">
              {activeLookbookItem
                ? activeLookbookItem.name
                : 'Monolith Layered Ensemble'}
            </p>
            <p className="text-xs text-[#8a8f9d] mt-1 line-clamp-2 leading-relaxed">
              {activeLookbookItem
                ? activeLookbookItem.lookbookNote
                : 'Hover any garment or refine filters to preview silhouette styling.'}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Controls Card */}
      <div className="rounded-2xl bg-[#13131a] border border-[#272732] p-5 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
            Refine Archive
          </h2>
          {activeFilterCount > 0 && (
            <span className="text-[11px] font-semibold text-[#ff6200]">
              {activeFilterCount} active
            </span>
          )}
        </div>

        {/* Categories */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8a8f9d]">
            Categories
          </p>
          <div className="space-y-1.5">
            {CATEGORIES.map((category) => {
              const checked = selectedCategories.includes(category);
              const count = categoryCounts[category] || 0;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onToggleCategory(category)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                    checked
                      ? 'bg-[#ff6200]/12 border-[#ff6200]/70 text-white'
                      : 'bg-[#1c1c24]/60 border-[#272732] text-[#8a8f9d] hover:text-white hover:border-[#383848]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-xs font-medium">
                    <span
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-colors ${
                        checked
                          ? 'bg-[#ff6200] border-[#ff6200] text-white'
                          : 'border-[#3a3a4a] bg-[#0a0a0e]'
                      }`}
                    >
                      {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                    {category}
                  </span>
                  <span className="text-[11px] font-semibold text-[#8a8f9d]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dual-Range Dynamic Price Slider */}
        <div className="space-y-3 pt-2 border-t border-[#272732]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8a8f9d]">
              Price Range
            </p>
            <span className="text-xs font-bold text-white tabular-nums">
              {formatPrice(priceRange[0], currency)} – {formatPrice(priceRange[1], currency)}
            </span>
          </div>

          <div className="relative h-6 flex items-center">
            {/* Base track */}
            <div className="w-full h-1.5 rounded-full bg-[#272732] relative">
              {/* Active orange track */}
              <div
                className="absolute h-full rounded-full bg-gradient-to-r from-[#ff6200] to-[#f97316]"
                style={{
                  left: `${minPercent}%`,
                  width: `${Math.max(maxPercent - minPercent, 0)}%`,
                }}
              />
            </div>

            <input
              type="range"
              min={minBound}
              max={maxBound}
              step={10}
              value={priceRange[0]}
              onChange={handleMinSlider}
              aria-label="Minimum price"
              className="range-slider-input absolute inset-0 w-full z-20"
            />
            <input
              type="range"
              min={minBound}
              max={maxBound}
              step={10}
              value={priceRange[1]}
              onChange={handleMaxSlider}
              aria-label="Maximum price"
              className="range-slider-input absolute inset-0 w-full z-30"
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-medium text-[#8a8f9d]">
            <span>{formatPrice(minBound, currency)}</span>
            <span>{formatPrice(maxBound, currency)}</span>
          </div>
        </div>

        {/* Size Selectors */}
        <div className="space-y-2.5 pt-2 border-t border-[#272732]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8a8f9d]">
            Size
          </p>
          <div className="grid grid-cols-4 gap-2">
            {SIZES.map((size) => {
              const active = selectedSizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onToggleSize(size)}
                  className={`py-2 rounded-xl text-xs font-bold tracking-wider border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#ff6200] border-[#ff6200] text-white shadow-[0_0_14px_rgba(255,98,0,0.35)]'
                      : 'bg-[#1c1c24] border-[#272732] text-[#8a8f9d] hover:text-white hover:border-[#3c3c4c]'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Color Swatch Circles */}
        <div className="space-y-2.5 pt-2 border-t border-[#272732]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8a8f9d]">
              Color Palette
            </p>
            {selectedColors.length > 0 && (
              <span className="text-[10px] text-[#8a8f9d]">
                {selectedColors.join(', ')}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {COLOR_PALETTE.map((swatch) => {
              const active = selectedColors.includes(swatch.name);
              return (
                <button
                  key={swatch.name}
                  type="button"
                  title={swatch.name}
                  aria-label={`Filter by color ${swatch.name}`}
                  onClick={() => onToggleColor(swatch.name)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                    active
                      ? 'ring-2 ring-[#ff6200] ring-offset-2 ring-offset-[#13131a] scale-110'
                      : 'ring-1 ring-[#272732] hover:scale-110'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                >
                  {active && (
                    <Check className="w-3.5 h-3.5 text-white drop-shadow" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reset Filters Button */}
        <button
          type="button"
          onClick={onResetFilters}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#1c1c24] hover:bg-[#242430] border border-[#272732] hover:border-[#3e3e4e] text-xs font-semibold uppercase tracking-[0.14em] text-[#8a8f9d] hover:text-white transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#ff6200]" />
          Reset Filters
        </button>
      </div>
    </aside>
  );
}
