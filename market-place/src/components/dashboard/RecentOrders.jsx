import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const getStatusStyle = (status) => {
  switch (String(status || '').toLowerCase()) {
    case 'delivered': return 'bg-emerald-50 text-emerald-700';
    case 'shipped': return 'bg-blue-50 text-blue-700';
    case 'processing': return 'bg-amber-50 text-amber-700';
    case 'cancelled': return 'bg-red-50 text-red-700';
    default: return 'bg-slate-100 text-slate-700';
  }
};

const RecentOrders = ({ orders = [] }) => {
  const recentOrders = orders.slice(0, 4);

  return (
    <section className="overflow-hidden rounded-[22px] border border-[#e5ecf8] bg-white shadow-[0_1px_2px_rgba(20,40,80,0.02)]">
      <header className="flex items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">Recent orders</h2>
          <p className="mt-1 text-sm text-slate-500">Latest activity from your account</p>
        </div>
        <Link to="/dashboard/orders" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900">View all <ArrowRight size={16} aria-hidden="true" /></Link>
      </header>
      {recentOrders.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-500">Your orders will appear here after checkout.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead className="text-left text-xs font-semibold uppercase text-slate-400">
              <tr><th className="px-5 py-3 sm:px-6">Order</th><th className="px-5 py-3 sm:px-6">Date</th><th className="px-5 py-3 sm:px-6">Items</th><th className="px-5 py-3 sm:px-6">Total</th><th className="px-5 py-3 text-right sm:px-6">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map(order => (
                <tr key={order.id}>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900 sm:px-6">#ORD-{order.id}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600 sm:px-6">{order.created_at ? new Date(order.created_at).toLocaleDateString() : '—'}</td>
                  <td className="px-5 py-4 text-slate-600 sm:px-6">{(order.products || []).reduce((count, item) => count + Number(item.quantity || 0), 0)}</td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900 sm:px-6">ETB {Number(order.total_amount || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                  <td className="px-5 py-4 text-right sm:px-6"><span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}>{order.status || 'Pending'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default RecentOrders;