import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Clock3,
  DollarSign,
  Gift,
  Package,
  Plus,
  ShoppingCart
} from 'lucide-react';
import productService from '../services/productService';
import orderService from '../services/orderService';
import { useAuth } from '../context/useAuth';

const formatAmount = (amount) => `$${Number(amount || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const formatNumber = (value) => Number(value || 0).toLocaleString();

const getStockStatus = (stock) => {
  const quantity = Number(stock || 0);
  if (quantity === 0) return { label: 'Out of stock', style: 'bg-red-50 text-red-700' };
  if (quantity <= 10) return { label: 'Low stock', style: 'bg-amber-50 text-amber-700' };
  return { label: 'Active', style: 'bg-emerald-50 text-emerald-700' };
};

const getOrderStatusStyle = (status) => {
  switch (String(status || '').toLowerCase()) {
    case 'delivered': return 'bg-emerald-50 text-emerald-700';
    case 'shipped': return 'bg-blue-50 text-blue-700';
    case 'processing': return 'bg-amber-50 text-amber-700';
    case 'refunded':
    case 'cancelled': return 'bg-red-50 text-red-700';
    default: return 'bg-slate-100 text-slate-700';
  }
};

const makeWeekBuckets = (orders) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const buckets = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return { date, label: date.toLocaleDateString(undefined, { weekday: 'short' }), revenue: 0, orders: 0 };
  });

  orders.forEach((order) => {
    const orderDate = new Date(order.created_at || order.createdAt);
    if (Number.isNaN(orderDate.getTime())) return;
    const bucket = buckets.find(({ date }) => date.toDateString() === orderDate.toDateString());
    if (bucket) {
      bucket.revenue += Number(order.sellerTotal || 0);
      bucket.orders += 1;
    }
  });

  return buckets;
};

const makeLinePoints = (values) => {
  const width = 760;
  const height = 190;
  const inset = 14;
  const max = Math.max(...values, 1);
  return values.map((value, index) => ({
    x: inset + (index * (width - inset * 2)) / Math.max(values.length - 1, 1),
    y: height - inset - (Number(value || 0) / max) * (height - inset * 2)
  }));
};

const toLinePath = (points) => points.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

const RevenueOverview = ({ buckets }) => {
  const revenuePoints = makeLinePoints(buckets.map(bucket => bucket.revenue));
  const orderPoints = makeLinePoints(buckets.map(bucket => bucket.orders));
  const revenuePath = toLinePath(revenuePoints);
  const orderPath = toLinePath(orderPoints);
  const areaPath = `${revenuePath} L 746 190 L 14 190 Z`;

  return (
    <section className="rounded-[22px] border border-[#e5ecf8] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">Revenue overview</h3>
          <p className="mt-1 text-sm text-slate-500">Last 7 days</p>
        </div>
        <div className="flex items-center gap-4 pt-1 text-sm text-slate-500">
          <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-blue-600" />Revenue</span>
          <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-blue-200" />Orders</span>
        </div>
      </div>
      <div className="mt-5 overflow-hidden">
        <svg viewBox="0 0 760 210" className="h-[190px] w-full overflow-visible sm:h-[220px]" role="img" aria-label="Revenue and order trends for the last seven days">
          {[20, 65, 110, 155, 200].map(y => <line key={y} x1="10" x2="750" y1={y} y2={y} stroke="#e8eef8" strokeWidth="1" />)}
          <path d={areaPath} fill="#2563eb" fillOpacity="0.09" />
          <path d={orderPath} fill="none" stroke="#9cc4ff" strokeWidth="3" strokeDasharray="6 7" strokeLinecap="round" strokeLinejoin="round" />
          <path d={revenuePath} fill="none" stroke="#2864ed" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {revenuePoints.map(({ x, y }, index) => <circle key={index} cx={x} cy={y} r="5.5" fill="white" stroke="#2864ed" strokeWidth="3.5" />)}
        </svg>
        <div className="mt-1 grid grid-cols-7 text-center text-xs text-slate-500 sm:text-sm">
          {buckets.map(bucket => <span key={bucket.date.toISOString()}>{bucket.label}</span>)}
        </div>
      </div>
    </section>
  );
};

const OrderStatusPanel = ({ orders }) => {
  const statuses = [
    { key: 'delivered', label: 'Delivered', color: '#2864ed' },
    { key: 'processing', label: 'Processing', color: '#b8d5ff' },
    { key: 'shipped', label: 'Shipped', color: '#68c8f5' },
    { key: 'cancelled', label: 'Cancelled', color: '#e7edf7' },
    { key: 'other', label: 'Other', color: '#9aa9c1' }
  ];
  const counts = Object.fromEntries(statuses.map(status => [status.key, 0]));
  orders.forEach(order => {
    const value = String(order.status || '').toLowerCase();
    const key = value === 'refunded' || value === 'cancelled'
      ? 'cancelled'
      : statuses.some(status => status.key === value) ? value : 'other';
    counts[key] += 1;
  });

  const total = orders.length;
  let accumulated = 0;
  const stops = statuses.map(status => {
    const percentage = total ? (counts[status.key] / total) * 100 : 0;
    const start = accumulated;
    accumulated += percentage;
    return `${status.color} ${start}% ${accumulated}%`;
  }).join(', ');
  const background = total ? `conic-gradient(${stops})` : '#e7edf7';

  return (
    <section className="rounded-[22px] border border-[#e5ecf8] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-7">
      <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">Order status</h3>
      <p className="mt-1 text-sm text-slate-500">All customer orders</p>
      <div className="mt-5 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-8 xl:flex-col 2xl:flex-row">
        <div className="relative flex h-44 w-44 shrink-0 items-center justify-center rounded-full" style={{ background }} role="img" aria-label={`Order status distribution across ${total} orders`}>
          <div className="flex h-[116px] w-[116px] flex-col items-center justify-center rounded-full bg-white text-center">
            <span className="text-3xl font-bold tracking-tight text-slate-900">{formatNumber(total)}</span>
            <span className="text-sm text-slate-500">Total orders</span>
          </div>
        </div>
        <ul className="w-full max-w-xs space-y-3">
          {statuses.filter(status => status.key !== 'other' || counts.other > 0).map(status => {
            const percentage = total ? Math.round((counts[status.key] / total) * 100) : 0;
            return (
              <li key={status.key} className="flex items-center gap-3 text-sm">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: status.color }} />
                <span className="min-w-0 flex-1 truncate text-slate-600">{status.label}</span>
                <span className="w-10 text-right font-semibold text-slate-900">{percentage}%</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

const SellerDashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, productsData, ordersData] = await Promise.all([
        orderService.getSellerStats(),
        productService.getSellerProducts(),
        orderService.getSellerOrders()
      ]);
      setStats(statsData);
      setProducts(productsData);
      setOrders(ordersData);
    } catch (loadError) {
      console.error('Error fetching seller dashboard data:', loadError);
      setError(loadError.message || 'Seller dashboard data could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const weekBuckets = useMemo(() => makeWeekBuckets(orders), [orders]);
  const topProducts = useMemo(() => {
    const salesByProduct = new Map();
    orders.forEach(order => (order.products || []).forEach(item => {
      const productId = String(item.product_id ?? item.productId ?? item.id);
      const current = salesByProduct.get(productId) || 0;
      salesByProduct.set(productId, current + Number(item.quantity || 0));
    }));

    return products
      .map(product => ({ ...product, unitsSold: salesByProduct.get(String(product.id)) || 0 }))
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 4);
  }, [orders, products]);

  const statCards = [
    { label: 'Total revenue', value: formatAmount(stats?.totalRevenue), Icon: DollarSign, tone: 'bg-blue-50 text-blue-600' },
    { label: 'Total orders', value: formatNumber(stats?.totalOrders), Icon: ShoppingCart, tone: 'bg-sky-400 text-white' },
    { label: 'Items sold', value: formatNumber(stats?.itemsSold), Icon: Gift, tone: 'bg-emerald-500 text-white' },
    { label: 'Active listings', value: formatNumber(stats?.activeProducts), Icon: Box, tone: 'bg-violet-500 text-white' }
  ];

  if (loading) {
    return (
      <div className="mx-auto max-w-[1800px] animate-pulse space-y-6" aria-label="Loading seller dashboard">
        <div className="h-44 rounded-[24px] bg-blue-200/70" />
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[1, 2, 3, 4].map(item => <div key={item} className="h-32 rounded-[20px] bg-white" />)}</div>
        <div className="grid gap-5 2xl:grid-cols-[1.5fr_1fr]"><div className="h-[390px] rounded-[22px] bg-white" /><div className="h-[390px] rounded-[22px] bg-white" /></div>
      </div>
    );
  }

  if (error) {
    return (
      <section role="alert" className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Dashboard data unavailable</h2>
        <p className="mt-2 text-slate-600">{error}</p>
        <button type="button" onClick={loadDashboard} className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700">Try again</button>
      </section>
    );
  }

  const recentOrders = orders.slice(0, 3);

  return (
    <div className="mx-auto max-w-[1800px] space-y-6">
      <section className="relative isolate flex min-h-[190px] overflow-hidden rounded-[24px] bg-gradient-to-r from-blue-600 via-blue-600 to-blue-500 px-6 py-7 text-white shadow-sm sm:px-9 sm:py-8 lg:min-h-[195px] lg:px-12">
        <div className="relative z-10 flex max-w-3xl flex-col items-start justify-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-100">Your store at a glance</p>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">Ready to boost your sales?</h2>
          <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-lg">Add new products and keep your shop ready for shoppers across the marketplace.</p>
          <button type="button" onClick={() => navigate('/seller/add-product')} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            List a new item <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-40 right-[12%] h-72 w-72 rounded-full bg-blue-300/20" />
        <div className="pointer-events-none absolute right-[18%] top-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-400/70"><Package size={24} aria-hidden="true" /></div>
        <div className="pointer-events-none absolute right-[7%] top-[72px] flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-300/70"><Gift size={30} aria-hidden="true" /></div>
      </section>

      <section aria-label="Store metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statCards.map(({ label, value, Icon, tone }) => (
          <article key={label} className="flex min-h-[124px] items-center justify-between rounded-[20px] border border-[#e5ecf8] bg-white p-4 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-5 xl:p-4 2xl:p-5">
            <div>
              <p className="text-sm font-medium text-slate-500 sm:text-base">{label}</p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 2xl:text-3xl">{value}</p>
            </div>
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
              <Icon size={21} strokeWidth={2.1} aria-hidden="true" />
            </span>
          </article>
        ))}
      </section>

      <div className="grid gap-5 2xl:grid-cols-[1.45fr_1fr]">
        <RevenueOverview buckets={weekBuckets} />
        <OrderStatusPanel orders={orders} />
      </div>

      <div className="grid gap-5 2xl:grid-cols-[1.45fr_1fr]">
        <section className="overflow-hidden rounded-[22px] border border-[#e5ecf8] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-7">
          <header className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">Top products</h3>
              <p className="mt-1 text-sm text-slate-500">Best performing items by units sold</p>
            </div>
            <Link to="/seller/products" className="inline-flex shrink-0 items-center gap-1.5 pt-2 text-sm font-semibold text-blue-700 hover:text-blue-900">View all <ArrowRight size={16} aria-hidden="true" /></Link>
          </header>
          {topProducts.length ? (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="text-xs font-semibold uppercase text-slate-400">
                  <tr><th className="py-3 pr-4">Product</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Stock</th><th className="px-3 py-3">Sales</th><th className="py-3 pl-3 text-right">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topProducts.map(product => {
                    const stockStatus = getStockStatus(product.stock);
                    return (
                      <tr key={product.id}>
                        <td className="py-3 pr-4">
                          <div className="flex min-w-0 items-center gap-3">
                            {product.image_url || product.image ? <img src={product.image_url || product.image} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover" /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Package size={18} aria-hidden="true" /></span>}
                            <span className="max-w-56 truncate font-semibold text-slate-800">{product.name}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-slate-600">{formatAmount(product.price)}</td>
                        <td className="px-3 py-3 text-slate-600">{formatNumber(product.stock)}</td>
                        <td className="px-3 py-3 font-medium text-slate-700">{formatNumber(product.unitsSold)}</td>
                        <td className="py-3 pl-3 text-right"><span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${stockStatus.style}`}>{stockStatus.label}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center">
              <Box className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
              <p className="mt-3 font-semibold text-slate-900">No products listed yet</p>
              <button type="button" onClick={() => navigate('/seller/add-product')} className="mt-2 font-semibold text-blue-700 hover:text-blue-900">Add your first product</button>
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-[22px] border border-[#e5ecf8] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,80,0.02)] sm:p-7">
          <header className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">Recent orders</h3>
              <p className="mt-1 text-sm text-slate-500">Latest customer activity</p>
            </div>
            <Link to="/seller/orders" className="inline-flex shrink-0 items-center gap-1.5 pt-2 text-sm font-semibold text-blue-700 hover:text-blue-900">View all <ArrowRight size={16} aria-hidden="true" /></Link>
          </header>
          {recentOrders.length ? (
            <ul className="divide-y divide-slate-100">
              {recentOrders.map((order, index) => {
                const customerName = order.customerName || order.customer_name || order.customer?.name || 'Customer';
                const status = String(order.status || 'Pending');
                return (
                  <li key={order.id} className="flex min-h-[82px] items-center gap-3 py-4">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${['bg-blue-100 text-blue-700', 'bg-sky-100 text-sky-700', 'bg-violet-100 text-violet-700'][index % 3]}`}>{customerName.charAt(0).toUpperCase()}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-slate-800">#ORD-{order.id}</p>
                      <p className="truncate text-sm text-slate-500">{customerName}</p>
                    </div>
                    <div className="hidden min-w-24 text-right sm:block">
                      <p className="font-semibold text-slate-800">{formatAmount(order.sellerTotal)}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400"><Clock3 size={12} aria-hidden="true" />{order.created_at ? new Date(order.created_at).toLocaleDateString() : 'Recent'}</p>
                    </div>
                    <span className={`min-w-24 rounded-full px-3 py-1.5 text-center text-xs font-semibold capitalize ${getOrderStatusStyle(status)}`}>{status}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="py-12 text-center">
              <ShoppingCart className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
              <p className="mt-3 font-semibold text-slate-900">No customer orders yet</p>
              <p className="mt-1 text-sm text-slate-500">Orders will appear here when customers buy your products.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default SellerDashboardPage;