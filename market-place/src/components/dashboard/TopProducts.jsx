import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import orderService from '../../services/orderService';
import { useAuth } from '../../context/useAuth';

const TopProducts = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchOrders = async () => {
      try {
        const data = user?.role === 'seller' || user?.role === 'both'
          ? await orderService.getSellerOrders()
          : await orderService.getMyOrders();
        if (active) setOrders(data);
      } catch (fetchError) {
        console.error('Unable to load product order data:', fetchError);
        if (active) setError('Product order data could not be loaded.');
      } finally {
        if (active) setLoading(false);
      }
    };
    if (user && user.role !== 'admin') fetchOrders();
    else setLoading(false);
    return () => {
      active = false;
    };
  }, [user]);

  const products = useMemo(() => {
    const totals = new Map();
    orders.forEach((order) => {
      (order.products || []).forEach((item) => {
        const id = item.product_id || item.id;
        if (!id) return;
        const existing = totals.get(String(id)) || {
          id,
          name: item.name || 'Unavailable product',
          image: item.image_url,
          quantity: 0,
          revenue: 0
        };
        const quantity = Number(item.quantity || 0);
        existing.quantity += quantity;
        existing.revenue += quantity * Number(item.price || 0);
        totals.set(String(id), existing);
      });
    });
    return [...totals.values()].sort((left, right) => right.quantity - left.quantity).slice(0, 5);
  }, [orders]);
  const maxRevenue = Math.max(1, ...products.map(product => product.revenue));

  if (loading) return <p className="p-6 text-gray-500">Loading product order data…</p>;
  if (error) return <p role="alert" className="p-6 text-red-700">{error}</p>;
  if (user?.role === 'admin') {
    return <p className="p-6 text-gray-600">Platform product performance reporting is not available yet.</p>;
  }
  if (products.length === 0) {
    return <p className="p-6 text-gray-600">No product sales or purchases have been recorded for this account yet.</p>;
  }

  return (
    <div className="divide-y divide-slate-100 px-5 sm:px-6">
      {products.map((product, index) => (
        <Link
          key={product.id}
          to={`/product/${product.id}`}
          className="group flex items-center gap-3 py-4 transition-colors hover:bg-emerald-50/50 sm:gap-4"
        >
          {product.image ? (
            <img src={product.image} alt="" className="h-12 w-12 shrink-0 rounded-xl bg-slate-100 object-cover" />
          ) : (
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-semibold text-white ${['bg-emerald-700', 'bg-amber-700', 'bg-violet-700', 'bg-blue-700', 'bg-rose-700'][index % 5]}`} aria-hidden="true">{product.name.charAt(0).toUpperCase()}</span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-slate-900 group-hover:text-emerald-800">{product.name}</span>
            <span className="mt-1 block text-sm text-slate-500">{product.quantity} {user?.role === 'seller' || user?.role === 'both' ? 'sold' : 'purchased'}</span>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-emerald-700" style={{ width: `${Math.max(4, (product.revenue / maxRevenue) * 100)}%` }} /></span>
          </span>
          <span className="shrink-0 text-right font-semibold text-slate-900">ETB {product.revenue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
        </Link>
      ))}
    </div>
  );
};

export default TopProducts;
