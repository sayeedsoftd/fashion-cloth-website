import { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Check,
  X,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, getStockStatus } from '../../context/StoreContext';
import { CATEGORIES } from '../../data/products';
import AddProductModal from '../../components/admin/AddProductModal';

export default function ProductInventory() {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handlePublish = (productData) => {
    addProduct(productData);
    setToastMessage('Product published successfully');
    setTimeout(() => setToastMessage(''), 3200);
  };

  // Inline editing state
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
  });

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const st = getStockStatus(p.stock);
      if (stockFilter !== 'All' && st !== stockFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [products, searchQuery, stockFilter]);

  const startEdit = (product) => {
    setEditingId(product.id);
    setEditDraft({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
    });
  };

  const saveEdit = (productId) => {
    if (!editDraft.name.trim()) return;
    updateProduct(productId, {
      name: editDraft.name.trim(),
      category: editDraft.category,
      price: Math.max(1, Number(editDraft.price) || 1),
      stock: Math.max(0, Number(editDraft.stock) || 0),
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ff6200]">
            Inventory & Catalog
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Product Inventory ({products.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_6px_20px_rgba(255,98,0,0.35)] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl bg-[#13131a] border border-[#272732]">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#8a8f9d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search product title, SKU, category..."
            className="w-full bg-[#1c1c24] border border-[#272732] focus:border-[#ff6200] rounded-xl pl-10 pr-4 py-2 text-xs text-white outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStockFilter(st)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                stockFilter === st
                  ? 'bg-[#ff6200] text-white'
                  : 'bg-[#1c1c24] text-[#8a8f9d] hover:text-white border border-[#272732]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="rounded-2xl bg-[#13131a] border border-[#272732] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[840px]">
            <thead className="bg-[#1c1c24] border-b border-[#272732] text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a8f9d]">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Sizes</th>
                <th className="px-5 py-3.5">Price ($)</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272732]">
              {filteredProducts.map((product) => {
                const isEditing = editingId === product.id;
                const stockStatus = getStockStatus(product.stock);
                return (
                  <tr
                    key={product.id}
                    className="hover:bg-[#1c1c24]/50 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-11 h-12 rounded-xl bg-[#1c1c24] border border-[#272732] object-contain p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editDraft.name}
                              onChange={(e) =>
                                setEditDraft((d) => ({
                                  ...d,
                                  name: e.target.value,
                                }))
                              }
                              className="bg-[#0a0a0e] border border-[#ff6200] rounded-lg px-2.5 py-1 text-xs font-bold text-white outline-none w-48"
                            />
                          ) : (
                            <p className="font-bold text-white truncate max-w-[220px]">
                              {product.name}
                            </p>
                          )}
                          <p className="text-[10px] font-mono text-[#8a8f9d] mt-0.5">
                            {product.sku}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      {isEditing ? (
                        <select
                          value={editDraft.category}
                          onChange={(e) =>
                            setEditDraft((d) => ({
                              ...d,
                              category: e.target.value,
                            }))
                          }
                          className="bg-[#0a0a0e] border border-[#ff6200] rounded-lg px-2 py-1 text-xs text-white outline-none"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-[#1c1c24] border border-[#272732] text-[11px] font-semibold text-[#8a8f9d]">
                          {product.category}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-[11px] text-[#8a8f9d]">
                      {product.sizes.join(', ')}
                    </td>

                    <td className="px-5 py-3.5 font-bold text-white tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          min="1"
                          value={editDraft.price}
                          onChange={(e) =>
                            setEditDraft((d) => ({
                              ...d,
                              price: e.target.value,
                            }))
                          }
                          className="bg-[#0a0a0e] border border-[#ff6200] rounded-lg px-2 py-1 text-xs font-bold text-white outline-none w-20"
                        />
                      ) : (
                        `$${product.price}`
                      )}
                    </td>

                    <td className="px-5 py-3.5 font-bold text-white tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          value={editDraft.stock}
                          onChange={(e) =>
                            setEditDraft((d) => ({
                              ...d,
                              stock: e.target.value,
                            }))
                          }
                          className="bg-[#0a0a0e] border border-[#ff6200] rounded-lg px-2 py-1 text-xs font-bold text-white outline-none w-16"
                        />
                      ) : (
                        product.stock
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          stockStatus === 'In Stock'
                            ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400'
                            : stockStatus === 'Low Stock'
                            ? 'bg-amber-500/10 border-amber-500/35 text-amber-300'
                            : 'bg-rose-500/10 border-rose-500/35 text-rose-400'
                        }`}
                      >
                        {stockStatus}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => saveEdit(product.id)}
                            aria-label="Save changes"
                            className="p-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            aria-label="Cancel edit"
                            className="p-1.5 rounded-lg bg-[#1c1c24] border border-[#272732] text-[#8a8f9d] hover:text-white cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(product)}
                            aria-label={`Edit ${product.name}`}
                            className="p-1.5 rounded-lg bg-[#1c1c24] border border-[#272732] text-[#8a8f9d] hover:text-white hover:border-[#ff6200]/60 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="p-1.5 rounded-lg bg-[#1c1c24] border border-[#272732] text-[#8a8f9d] hover:text-rose-400 hover:border-rose-500/50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddProduct={handlePublish}
      />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            role="status"
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#13131a] border border-emerald-500/40 shadow-2xl text-xs font-bold text-white"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
