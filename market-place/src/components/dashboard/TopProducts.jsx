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

  if (loading) return <p className="p-6 text-gray-500">Loading product order data…</p>;
  if (error) return <p role="alert" className="p-6 text-red-700">{error}</p>;
  if (user?.role === 'admin') {
    return <p className="p-6 text-gray-600">Platform product performance reporting is not available yet.</p>;
  }
  if (products.length === 0) {
    return <p className="p-6 text-gray-600">No product sales or purchases have been recorded for this account yet.</p>;
  }

  return (
    <div className="divide-y divide-gray-100">
      {products.map((product, index) => (
        <Link
          key={product.id}
          to={`/product/${product.id}`}
          className="flex items-center gap-4 p-4 transition-colors hover:bg-gray-50"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 font-bold text-blue-700">
            {index + 1}
          </span>
          {product.image ? (
            <img src={product.image} alt="" className="h-12 w-12 rounded-lg bg-gray-100 object-cover" />
          ) : (
            <span className="h-12 w-12 rounded-lg bg-gray-100" aria-hidden="true" />
          )}
          <span className="min-w-0 flex-1 truncate font-semibold text-gray-900">{product.name}</span>
          <span className="shrink-0 text-right text-sm text-gray-600">
            {product.quantity} sold
            <span className="block font-semibold text-gray-900">${product.revenue.toFixed(2)}</span>
          </span>
        </Link>
      ))}
    </div>
  );
};

export default TopProducts;
