import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Package,
  TrendingUp,
  ArrowUpRight,
  AlertTriangle,
} from 'lucide-react';
import { useStore, getStockStatus } from '../../context/StoreContext';
import { CATEGORIES } from '../../data/products';
import OrderDetailModal from '../../components/admin/OrderDetailModal';

export default function AdminOverview() {
  const { orders, products, approveOrder, rejectOrder, updateOrderStatus } =
    useStore();
  const [selectedOrder, setSelectedOrder] = useState(null);

  const validOrders = orders.filter(
    (o) =>
      (o.status || o.fulfillmentStatus) !== 'Payment Failed / Rejected' &&
      o.paymentStatus !== 'Failed'
  );
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const activeOrdersCount = orders.filter((o) => {
    const st = o.status || o.fulfillmentStatus;
    return st === 'Pending Approval' || st === 'Confirmed / Processing' || st === 'Shipped';
  }).length;
  const averageOrderValue =
    validOrders.length > 0 ? totalRevenue / validOrders.length : 0;

  const lowOrOutProducts = products.filter((p) => p.stock <= 5);

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: `$${totalRevenue.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      delta: '+18.4% vs last drop',
      icon: DollarSign,
    },
    {
      label: 'Active Orders',
      value: activeOrdersCount,
      delta: `${orders.length} total recorded`,
      icon: ShoppingBag,
    },
    {
      label: 'Products in Catalog',
      value: products.length,
      delta: `${lowOrOutProducts.length} need restock`,
      icon: Package,
    },
    {
      label: 'Average Order Value',
      value: `$${averageOrderValue.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      delta: 'FW26 Atelier tier',
      icon: TrendingUp,
    },
  ];

  // Category distribution across catalog
  const categoryStats = CATEGORIES.map((cat) => {
    const items = products.filter((p) => p.category === cat);
    const stockSum = items.reduce((s, i) => s + i.stock, 0);
    return { category: cat, count: items.length, stockSum };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ff6200]">
            Executive Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Atelier Performance
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/orders"
            className="px-4 py-2 rounded-xl bg-[#13131a] border border-[#272732] hover:border-[#ff6200]/60 text-xs font-semibold text-white transition-colors"
          >
            Manage Orders
          </Link>
          <Link
            to="/admin/inventory"
            className="px-4 py-2 rounded-xl bg-[#ff6200] hover:bg-[#f97316] text-xs font-bold text-white transition-colors"
          >
            Inventory Console
          </Link>
        </div>
      </div>

      {/* Top KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-[#1c1c24] border border-[#272732] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#8a8f9d]">
                  {card.label}
                </span>
                <div className="w-9 h-9 rounded-xl bg-[#13131a] border border-[#272732] flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#ff6200]" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white tabular-nums">
                  {card.value}
                </p>
                <p className="text-[11px] text-[#8a8f9d] mt-1">{card.delta}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Orders & Inventory Health */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="xl:col-span-8 rounded-2xl bg-[#13131a] border border-[#272732] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#272732] flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
              Recent Customer Checkouts
            </h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#ff6200] hover:underline"
            >
              View All
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            {orders.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <ShoppingBag className="w-8 h-8 text-[#8a8f9d] mx-auto opacity-70" />
                <p className="text-xs font-semibold text-white">
                  No customer orders yet. Incoming checkouts will appear here in real-time.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#1c1c24]/60 text-[10px] uppercase tracking-wider text-[#8a8f9d]">
                  <tr>
                    <th className="px-5 py-3">Order</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Items</th>
                    <th className="px-5 py-3">Total</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#272732]">
                  {orders.slice(0, 5).map((ord) => (
                    <tr
                      key={ord.id}
                      onClick={() => setSelectedOrder(ord)}
                      className="hover:bg-[#1c1c24]/60 transition-colors cursor-pointer"
                    >
                      <td className="px-5 py-3.5 font-bold text-white">
                        {ord.id}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-white">
                          {ord.customerName}
                        </p>
                        <p className="text-[11px] text-[#8a8f9d]">
                          {ord.customerEmail}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-[#8a8f9d]">
                        {ord.items.reduce((s, i) => s + i.quantity, 0)} pieces
                      </td>
                      <td className="px-5 py-3.5 font-bold text-white tabular-nums">
                        ${ord.total.toFixed(2)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            (ord.status || ord.fulfillmentStatus) ===
                            'Pending Approval'
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                              : (ord.status || ord.fulfillmentStatus) ===
                                'Payment Failed / Rejected'
                              ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                          }`}
                        >
                          {ord.status || ord.fulfillmentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Low Stock & Category Breakdown */}
        <div className="xl:col-span-4 space-y-5">
          <div className="rounded-2xl bg-[#13131a] border border-[#272732] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-[#ff6200]" />
                Stock Alerts
              </h2>
              <Link
                to="/admin/inventory"
                className="text-[11px] font-semibold text-[#ff6200] hover:underline"
              >
                Restock
              </Link>
            </div>
            {lowOrOutProducts.length === 0 ? (
              <p className="text-xs text-[#8a8f9d]">
                All garments are well-stocked.
              </p>
            ) : (
              <div className="space-y-2.5">
                {lowOrOutProducts.map((item) => {
                  const status = getStockStatus(item.stock);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#1c1c24] border border-[#272732]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-9 h-10 rounded-lg bg-[#13131a] object-contain p-0.5 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">
                            {item.name}
                          </p>
                          <p className="text-[10px] text-[#8a8f9d]">
                            {item.stock} units left
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          status === 'Out of Stock'
                            ? 'bg-rose-500/15 text-rose-400'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#13131a] border border-[#272732] p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
              Catalog Allocation
            </h2>
            <div className="space-y-2.5">
              {categoryStats.map((stat) => (
                <div key={stat.category} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#8a8f9d]">{stat.category}</span>
                    <span className="font-semibold text-white">
                      {stat.count} styles · {stat.stockSum} units
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#272732] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#ff6200]"
                      style={{
                        width: `${Math.min((stat.stockSum / 45) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <OrderDetailModal
        order={
          selectedOrder
            ? orders.find((o) => o.id === selectedOrder.id) || selectedOrder
            : null
        }
        onClose={() => setSelectedOrder(null)}
        onApprove={approveOrder}
        onReject={rejectOrder}
        onUpdateStatus={updateOrderStatus}
      />
    </div>
  );
}
