import { DollarSign, Heart, Package, ShoppingBag } from 'lucide-react';

const formatNumber = (value) => Number(value || 0).toLocaleString();

const DashboardStats = ({ orders = [], wishlist = [] }) => {
  const itemsBought = orders.reduce((total, order) => total + (order.products || []).reduce((count, item) => count + Number(item.quantity || 0), 0), 0);
  const totalSpent = orders.reduce((total, order) => total + Number(order.total_amount || 0), 0);
  const stats = [
    { label: 'Total orders', value: formatNumber(orders.length), detail: 'Recorded purchases', Icon: ShoppingBag, tone: 'bg-blue-50 text-blue-600' },
    { label: 'Items bought', value: formatNumber(itemsBought), detail: 'Across your orders', Icon: Package, tone: 'bg-sky-50 text-sky-600' },
    { label: 'Wishlist', value: formatNumber(wishlist.length), detail: 'Saved products', Icon: Heart, tone: 'bg-violet-50 text-violet-600' },
    { label: 'Total spent', value: `ETB ${totalSpent.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, detail: 'Across all orders', Icon: DollarSign, tone: 'bg-emerald-50 text-emerald-600' }
  ];

  return (
    <section aria-label="Account metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {stats.map(({ label, value, detail, Icon, tone }) => (
        <article key={label} className="flex min-h-[124px] items-start justify-between gap-3 rounded-[20px] border border-[#e5ecf8] bg-white p-4 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-500 sm:text-base">{label}</p>
            <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{value}</p>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">{detail}</p>
          </div>
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}><Icon size={21} aria-hidden="true" /></span>
        </article>
      ))}
    </section>
  );
};

export default DashboardStats;