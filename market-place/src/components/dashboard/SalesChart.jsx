import React, { useEffect, useMemo, useState } from 'react';
import orderService from '../../services/orderService';
import { useAuth } from '../../context/useAuth';

const isSeller = (role) => role === 'seller' || role === 'both';

const SalesChart = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [range, setRange] = useState('30 days');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchOrders = async () => {
      try {
        const data = isSeller(user?.role)
          ? await orderService.getSellerOrders()
          : await orderService.getMyOrders();
        if (active) setOrders(data);
      } catch (fetchError) {
        console.error('Unable to load dashboard order history:', fetchError);
        if (active) setError('Order trends could not be loaded.');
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

  const chartData = useMemo(() => {
    const today = new Date();
    const isYear = range === '12 months';
    const count = isYear ? 12 : range === '7 days' ? 7 : 30;
    const buckets = Array.from({ length: count }, (_, index) => {
      const date = isYear
        ? new Date(today.getFullYear(), today.getMonth() - count + 1 + index, 1)
        : new Date(today.getFullYear(), today.getMonth(), today.getDate() - count + 1 + index);
      const key = isYear
        ? `${date.getFullYear()}-${date.getMonth()}`
        : `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      return { key, label: isYear ? date.toLocaleDateString(undefined, { month: 'short' }) : `${date.getDate()}`, amount: 0, orders: 0 };
    });
    const bucketIndex = new Map(buckets.map((bucket, index) => [bucket.key, index]));

    orders.forEach((order) => {
      const date = new Date(order.created_at);
      if (Number.isNaN(date.getTime())) return;
      const key = isYear
        ? `${date.getFullYear()}-${date.getMonth()}`
        : `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      const index = bucketIndex.get(key);
      if (index === undefined) return;
      const amount = isSeller(user?.role) ? Number(order.sellerTotal || 0) : Number(order.total_amount || 0);
      buckets[index].amount += amount;
      buckets[index].orders += 1;
    });
    return buckets;
  }, [orders, user, range]);

  const maxAmount = Math.max(1, ...chartData.map((bucket) => bucket.amount));
  const totalAmount = chartData.reduce((sum, bucket) => sum + bucket.amount, 0);
  const points = chartData.map((bucket, index) => {
    const x = chartData.length === 1 ? 50 : 4 + (index / (chartData.length - 1)) * 92;
    const y = 88 - (bucket.amount / maxAmount) * 72;
    return `${x},${y}`;
  }).join(' ');
  const areaPoints = `4,96 ${points} 96,96`;

  if (loading) return <div className="rounded-xl bg-white p-8 text-gray-500">Loading order trends…</div>;
  if (error) return <div role="alert" className="rounded-xl bg-white p-8 text-red-700">{error}</div>;
  if (user?.role === 'admin') {
    return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-bold text-slate-900">Order trends</h2>
        <p className="mt-2 text-slate-600">Platform time-series reporting is not available yet.</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="mb-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{isSeller(user?.role) ? 'Sales' : 'Spending'}</h2>
          <p className="mt-1 text-slate-500">{isSeller(user?.role) ? 'Revenue from recorded orders' : 'Spending from your recorded orders'}</p>
        </div>
        <div className="flex rounded-xl bg-slate-100 p-1" aria-label="Chart time range">
          {['7 days', '30 days', '12 months'].map(option => (
            <button key={option} type="button" onClick={() => setRange(option)} aria-pressed={range === option} className={`rounded-lg px-3 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${range === option ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
              {option}
            </button>
          ))}
        </div>
      </div>
      <div className="mb-4 flex flex-wrap gap-x-8 gap-y-2">
        <div><p className="text-2xl font-bold text-slate-900">ETB {totalAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p><p className="text-sm text-slate-500">Total, selected period</p></div>
        <div><p className="text-2xl font-bold text-slate-900">ETB {(totalAmount / Math.max(chartData.length, 1)).toLocaleString(undefined, { maximumFractionDigits: 2 })}</p><p className="text-sm text-slate-500">Average per {range === '12 months' ? 'month' : 'day'}</p></div>
      </div>
      <div className="relative h-64 overflow-hidden">
        <div className="absolute inset-0 flex flex-col justify-between pb-7 pt-2" aria-hidden="true">
          {[0, 1, 2, 3].map(line => <div key={line} className="border-t border-slate-100" />)}
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[calc(100%-1.75rem)] w-full" role="img" aria-label={`${isSeller(user?.role) ? 'Sales' : 'Spending'} trend chart`}>
          <defs><linearGradient id="sales-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#0f8069" stopOpacity="0.25" /><stop offset="100%" stopColor="#0f8069" stopOpacity="0.02" /></linearGradient></defs>
          <polygon points={areaPoints} fill="url(#sales-area)" />
          <polyline points={points} fill="none" stroke="#0f8069" strokeWidth="1.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 flex justify-between px-1 text-xs text-slate-500">
          {chartData.filter((_, index) => index === 0 || index === chartData.length - 1 || index % Math.ceil(chartData.length / 5) === 0).map(bucket => <span key={bucket.key}>{range === '12 months' ? bucket.label : `Day ${bucket.label}`}</span>)}
        </div>
      </div>
      {orders.length === 0 && <p className="mt-4 text-sm text-gray-600">No orders are available for this account yet.</p>}
    </section>
  );
};

export default SalesChart;
