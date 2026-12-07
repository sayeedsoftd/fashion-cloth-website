import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UploadCloud, Link2, Sparkles } from 'lucide-react';
import { CATEGORIES, SIZES } from '../../data/products';

const PRESET_IMAGES = [
  '/images/jacket-obsidian.jpg',
  '/images/trench-monolith.jpg',
  '/images/hoodie-boxy.jpg',
  '/images/denim-cargo.jpg',
  '/images/pants-pleated.jpg',
];

export default function AddProductModal({ isOpen, onClose, onAddProduct }) {
  const fileInputRef = useRef(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [price, setPrice] = useState('450');
  const [stock, setStock] = useState('15');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(PRESET_IMAGES[0]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [sizes, setSizes] = useState(['S', 'M', 'L', 'XL']);
  const [error, setError] = useState('');

  const toggleSize = (sz) => {
    setSizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
    );
  };

  const processImageFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please drop or select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    setError('');
    setUploadedFileName(file.name);
    setImageUrlInput('');

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e) => {
    processImageFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processImageFile(e.dataTransfer.files?.[0]);
  };

  const handleUrlChange = (e) => {
    const val = e.target.value;
    setImageUrlInput(val);
    setUploadedFileName('');
    if (val.trim()) {
      setImage(val.trim());
    }
  };

  const resetForm = () => {
    setName('');
    setCategory(CATEGORIES[0]);
    setPrice('450');
    setStock('15');
    setDescription('');
    setImage(PRESET_IMAGES[0]);
    setImageUrlInput('');
    setUploadedFileName('');
    setSizes(['S', 'M', 'L', 'XL']);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Product title is required.');
      return;
    }
    if (Number(price) <= 0 || Number.isNaN(Number(price))) {
      setError('Enter a valid price greater than $0.');
      return;
    }
    if (Number(stock) < 0 || Number.isNaN(Number(stock))) {
      setError('Enter a valid initial stock quantity (0 or higher).');
      return;
    }
    if (sizes.length === 0) {
      setError('Select at least one available size (S, M, L, XL).');
      return;
    }

    onAddProduct({
      name,
      category,
      price: Number(price),
      stock: Number(stock),
      description,
      image: image || PRESET_IMAGES[0],
      sizes,
    });

    resetForm();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Glass Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-product-modal-title"
              className="pointer-events-auto w-full max-w-xl rounded-3xl bg-[#13131a]/95 backdrop-blur-xl border border-[#272732] p-6 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#272732]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6200]">
                    STORE ADMIN · Real-Time Storefront Sync
                  </p>
                  <h2
                    id="add-product-modal-title"
                    className="text-lg font-extrabold text-white"
                  >
                    Add New Product
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="w-8 h-8 rounded-full bg-[#1c1c24] border border-[#272732] flex items-center justify-center text-[#8a8f9d] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-300"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Drag-and-Drop Image Upload + Thumbnail Preview + External URL */}
                <div className="space-y-3">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
                    Product Image
                  </span>

                  <div className="flex flex-col sm:flex-row gap-3.5 items-stretch">
                    {/* Instant Thumbnail Preview */}
                    <div className="w-full sm:w-28 h-32 rounded-2xl bg-[#1c1c24] border border-[#272732] flex items-center justify-center p-2 shrink-0 overflow-hidden">
                      <img
                        src={image}
                        alt="Product preview"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {/* Drag-and-Drop File Zone */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`flex-1 rounded-2xl border-2 border-dashed p-4 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                        isDragging
                          ? 'border-[#ff6200] bg-[#ff6200]/10'
                          : 'border-[#272732] hover:border-[#ff6200]/60 bg-[#1c1c24]/60'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileInput}
                        className="hidden"
                      />
                      <UploadCloud className="w-6 h-6 text-[#ff6200] mb-1.5" />
                      <p className="text-xs font-bold text-white">
                        {uploadedFileName
                          ? uploadedFileName
                          : 'Drag & drop image here, or click to browse'}
                      </p>
                      <p className="text-[11px] text-[#8a8f9d] mt-0.5">
                        Converts to instant local preview (PNG, JPG, WEBP)
                      </p>
                    </div>
                  </div>

                  {/* External Image URL Input */}
                  <div className="relative">
                    <Link2 className="w-3.5 h-3.5 text-[#8a8f9d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={imageUrlInput}
                      onChange={handleUrlChange}
                      placeholder="Or paste an external image URL (https://... or /images/...)"
                      className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder:text-[#8a8f9d]/70 outline-none"
                    />
                  </div>

                  {/* Studio Preset Quick Picks */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#8a8f9d]">
                      Quick studio presets:
                    </span>
                    {PRESET_IMAGES.map((imgUrl) => (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => {
                          setImage(imgUrl);
                          setImageUrlInput('');
                          setUploadedFileName('');
                        }}
                        className={`w-7 h-7 rounded-lg border overflow-hidden cursor-pointer transition-all ${
                          image === imgUrl && !uploadedFileName
                            ? 'border-[#ff6200] ring-1 ring-[#ff6200]'
                            : 'border-[#272732] opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Product Title & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="modal-product-title"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]"
                    >
                      Product Title
                    </label>
                    <input
                      id="modal-product-title"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Oversized Denim Jacket"
                      className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="modal-product-category"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]"
                    >
                      Category
                    </label>
                    <select
                      id="modal-product-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="modal-product-price"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]"
                    >
                      Price ($)
                    </label>
                    <input
                      id="modal-product-price"
                      type="number"
                      min="1"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="modal-product-stock"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]"
                    >
                      Initial Stock Quantity
                    </label>
                    <input
                      id="modal-product-stock"
                      type="number"
                      min="0"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                </div>

                {/* Sizes Selection Pill Buttons */}
                <div className="space-y-2">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]">
                    Sizes Selection
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {SIZES.map((sz) => {
                      const active = sizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSize(sz)}
                          aria-pressed={active}
                          className={`min-w-[64px] px-5 py-2 rounded-full text-xs font-bold tracking-wider border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#ff6200] border-[#ff6200] text-white shadow-[0_0_14px_rgba(255,98,0,0.4)]'
                              : 'bg-[#1c1c24] border-[#272732] text-[#8a8f9d] hover:text-white'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Multi-line Description */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="modal-product-description"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a8f9d]"
                  >
                    Description (Fabric, Fit & Care)
                  </label>
                  <textarea
                    id="modal-product-description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g., 14oz heavyweight Japanese selvedge denim. Relaxed boxy fit with dropped shoulders. Dry clean only."
                    className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-[#8a8f9d]/70 outline-none resize-none"
                  />
                </div>

                {/* Footer Actions */}
                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-3 rounded-xl bg-[#1c1c24] border border-[#272732] text-xs font-bold uppercase tracking-wider text-[#8a8f9d] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold uppercase tracking-[0.14em] text-white flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(255,98,0,0.4)] transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    Publish to Store
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
