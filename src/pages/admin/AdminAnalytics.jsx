import { Users, Crown, Repeat, Layers } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CATEGORIES } from '../../data/products';

export default function AdminAnalytics() {
  const { orders, products } = useStore();

  // Aggregate customer spend from live orders
  const customerMap = new Map();
  orders.forEach((ord) => {
    const st = ord.status || ord.fulfillmentStatus;
    if (st === 'Payment Failed / Rejected' || st === 'Cancelled') return;
    const key =
      ord.customer?.phone || ord.customerPhone || ord.customerEmail || ord.customerName;
    const prev = customerMap.get(key) || {
      name: ord.customer?.name || ord.customerName,
      email: ord.customer?.phone || ord.customerPhone || ord.customerEmail || '—',
      ordersCount: 0,
      totalSpent: 0,
    };
    prev.ordersCount += 1;
    prev.totalSpent += ord.total;
    customerMap.set(key, prev);
  });

  const topCustomers = Array.from(customerMap.values()).sort(
    (a, b) => b.totalSpent - a.totalSpent
  );

  // Category revenue calculation
  const categoryRevenue = CATEGORIES.map((cat) => {
    let revenue = 0;
    orders.forEach((ord) => {
      const st = ord.status || ord.fulfillmentStatus;
      if (st === 'Payment Failed / Rejected' || st === 'Cancelled') return;
      ord.items.forEach((item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (prod?.category === cat) {
          revenue += item.unitPrice * item.quantity;
        }
      });
    });
    return { category: cat, revenue };
  });
  const maxCatRev = Math.max(...categoryRevenue.map((c) => c.revenue), 1);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ff6200]">
          Customer Intelligence
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Customer Analytics
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#1c1c24] border border-[#272732] p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a8f9d]">
              Active Clients
            </span>
            <Users className="w-4 h-4 text-[#ff6200]" />
          </div>
          <p className="text-2xl font-extrabold text-white">
            {topCustomers.length}
          </p>
          <p className="text-[11px] text-[#8a8f9d]">Verified checkout profiles</p>
        </div>

        <div className="rounded-2xl bg-[#1c1c24] border border-[#272732] p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a8f9d]">
              VIP Retention Rate
            </span>
            <Repeat className="w-4 h-4 text-[#ff6200]" />
          </div>
          <p className="text-2xl font-extrabold text-white">68.4%</p>
          <p className="text-[11px] text-[#8a8f9d]">FW26 drop return rate</p>
        </div>

        <div className="rounded-2xl bg-[#1c1c24] border border-[#272732] p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a8f9d]">
              Top Performing Line
            </span>
            <Layers className="w-4 h-4 text-[#ff6200]" />
          </div>
          <p className="text-2xl font-extrabold text-white">
            {[...categoryRevenue].sort((a, b) => b.revenue - a.revenue)[0]
              ?.category || 'Jackets'}
          </p>
          <p className="text-[11px] text-[#8a8f9d]">Highest grossing category</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Customers Leaderboard */}
        <div className="lg:col-span-7 rounded-2xl bg-[#13131a] border border-[#272732] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-[#ff6200]" />
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
              Top Clients by Lifetime Spend
            </h2>
          </div>

          <div className="space-y-2.5">
            {topCustomers.map((client, idx) => (
              <div
                key={client.email}
                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#1c1c24] border border-[#272732]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#13131a] border border-[#272732] text-xs font-extrabold text-[#ff6200] flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {client.name}
                    </p>
                    <p className="text-[11px] text-[#8a8f9d] truncate">
                      {client.email}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold text-white tabular-nums">
                    ${client.totalSpent.toFixed(2)}
                  </p>
                  <p className="text-[10px] text-[#8a8f9d]">
                    {client.ordersCount}{' '}
                    {client.ordersCount === 1 ? 'order' : 'orders'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue by Category */}
        <div className="lg:col-span-5 rounded-2xl bg-[#13131a] border border-[#272732] p-5 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
            Revenue by Category
          </h2>
          <div className="space-y-4">
            {categoryRevenue.map((item) => (
              <div key={item.category} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-white">
                    {item.category}
                  </span>
                  <span className="font-bold text-[#ff6200] tabular-nums">
                    ${item.revenue.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#1c1c24] border border-[#272732] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#ff6200] to-[#f97316]"
                    style={{
                      width: `${Math.max((item.revenue / maxCatRev) * 100, 4)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
