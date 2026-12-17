import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Box, DollarSign, Gift, Plus, ShoppingCart } from 'lucide-react';
import productService from '../services/productService';
import orderService from '../services/orderService';

const getStockStyle = (stock) => {
  const quantity = Number(stock || 0);
  if (quantity === 0) return 'bg-red-50 text-red-700';
  if (quantity <= 10) return 'bg-amber-100 text-amber-800';
  return 'bg-emerald-50 text-emerald-700';
};

const getOrderStyle = (status) => {
  switch (String(status || '').toLowerCase()) {
    case 'delivered': return 'bg-emerald-50 text-emerald-700';
    case 'shipped': return 'bg-blue-50 text-blue-700';
    case 'processing': return 'bg-amber-100 text-amber-800';
    case 'refunded':
    case 'cancelled': return 'bg-red-50 text-red-700';
    default: return 'bg-slate-100 text-slate-700';
  }
};

const formatAmount = (amount) => `$${Number(amount || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

const SellerDashboardPage = () => {
  const navigate = useNavigate();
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
      setProducts(productsData.slice(0, 5));
      setOrders(ordersData.slice(0, 5));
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

  const statCards = [
    { label: 'Total revenue', value: formatAmount(stats?.totalRevenue), Icon: DollarSign },
    { label: 'Orders', value: Number(stats?.totalOrders || 0).toLocaleString(), Icon: ShoppingCart },
    { label: 'Items sold', value: Number(stats?.itemsSold || 0).toLocaleString(), Icon: Gift },
    { label: 'Listings', value: Number(stats?.activeProducts || 0).toLocaleString(), Icon: Box }
  ];

  if (loading) {
    return (
      <div className="mx-auto max-w-[1600px] animate-pulse space-y-7" aria-label="Loading seller dashboard">
        <div className="h-20 rounded-2xl bg-white/70" />
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">{[1, 2, 3, 4].map(item => <div key={item} className="h-36 rounded-2xl bg-white" />)}</div>
        <div className="grid gap-5 xl:grid-cols-2">{[1, 2].map(item => <div key={item} className="h-[420px] rounded-2xl bg-white" />)}</div>
      </div>
    );
  }

  if (error) {
    return (
      <section role="alert" className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Dashboard data unavailable</h2>
        <p className="mt-2 text-slate-600">{error}</p>
        <button type="button" onClick={loadDashboard} className="mt-5 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800">Try again</button>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-7">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Seller dashboard</h2>
          <p className="mt-2 text-base text-slate-500 sm:text-lg">Manage your shop in real time</p>
        </div>
        <button type="button" onClick={() => navigate('/seller/add-product')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
          <Plus size={21} strokeWidth={2.5} aria-hidden="true" />
          List new item
        </button>
      </section>

      <section aria-label="Store metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, Icon }) => (
          <article key={label} className="flex min-h-36 items-start justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <div>
              <p className="text-sm font-medium text-slate-500 sm:text-base">{label}</p>
              <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{value}</p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              {React.createElement(Icon, { size: 23, 'aria-hidden': true })}
            </span>
          </article>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <header className="flex items-center justify-between border-b border-slate-200 px-5 py-5 sm:px-6">
            <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">My items</h3>
            <Link to="/seller/products" className="font-semibold text-emerald-700 hover:text-emerald-900">View all</Link>
          </header>
          {products.length ? (
            <ul className="divide-y divide-slate-200">
              {products.map((product, index) => (
                <li key={product.id} className="flex min-h-[82px] items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
                  <div className="flex min-w-0 items-center gap-4">
                    {product.image_url || product.image ? (
                      <img src={product.image_url || product.image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-bold text-white ${['bg-emerald-700', 'bg-amber-700', 'bg-violet-700', 'bg-blue-700', 'bg-rose-700'][index % 5]}`} aria-hidden="true">{product.name?.charAt(0)?.toUpperCase() || 'P'}</span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-slate-900">{product.name}</span>
                      <span className="mt-0.5 block text-sm font-semibold text-emerald-700">{formatAmount(product.price)}</span>
                    </span>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold sm:text-sm ${getStockStyle(product.stock)}`}>
                    {Number(product.stock || 0) > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-6 py-16 text-center">
              <Box className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
              <p className="mt-3 font-semibold text-slate-900">No items listed yet</p>
              <p className="mt-1 text-sm text-slate-500">Add your first product to start building your shop.</p>
              <button type="button" onClick={() => navigate('/seller/add-product')} className="mt-4 font-semibold text-emerald-700 hover:text-emerald-900">Add a product</button>
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <header className="flex items-center justify-between border-b border-slate-200 px-5 py-5 sm:px-6">
            <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Customer orders</h3>
            <Link to="/seller/orders" className="font-semibold text-emerald-700 hover:text-emerald-900">View all</Link>
          </header>
          {orders.length ? (
            <ul className="divide-y divide-slate-200">
              {orders.map(order => (
                <li key={order.id} className="flex min-h-[82px] items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">#ORD-{order.id}</p>
                    <p className="mt-0.5 truncate text-sm text-slate-500">{order.customerName || order.customer_name || order.customer?.name || 'Customer'}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize sm:text-sm ${getOrderStyle(order.status)}`}>{order.status || 'Pending'}</span>
                    <p className="mt-1 font-semibold text-slate-900">{formatAmount(order.sellerTotal)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-6 py-16 text-center">
              <ShoppingCart className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
              <p className="mt-3 font-semibold text-slate-900">No orders received yet</p>
              <p className="mt-1 text-sm text-slate-500">Customer orders will appear here when they arrive.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default SellerDashboardPage;
