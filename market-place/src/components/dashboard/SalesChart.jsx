import React, { useEffect, useMemo, useState } from 'react';
import orderService from '../../services/orderService';
import { useAuth } from '../../context/useAuth';

const isSeller = (role) => role === 'seller' || role === 'both';

const SalesChart = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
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

  const monthlyData = useMemo(() => {
    const today = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);
      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString(undefined, { month: 'short' }),
        amount: 0,
        orders: 0
      };
    });
    const monthIndex = new Map(months.map((month, index) => [month.key, index]));

    orders.forEach((order) => {
      const date = new Date(order.created_at);
      if (Number.isNaN(date.getTime())) return;
      const index = monthIndex.get(`${date.getFullYear()}-${date.getMonth()}`);
      if (index === undefined) return;
      const amount = isSeller(user?.role) ? Number(order.sellerTotal || 0) : Number(order.total_amount || 0);
      months[index].amount += amount;
      months[index].orders += 1;
    });
    return months;
  }, [orders, user]);

  const maxAmount = Math.max(1, ...monthlyData.map((month) => month.amount));
  const totalAmount = monthlyData.reduce((sum, month) => sum + month.amount, 0);

  if (loading) return <div className="rounded-xl bg-white p-8 text-gray-500">Loading order trends…</div>;
  if (error) return <div role="alert" className="rounded-xl bg-white p-8 text-red-700">{error}</div>;
  if (user?.role === 'admin') {
    return (
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-xl font-bold text-gray-900">Order Trends</h2>
        <p className="mt-2 text-gray-600">Platform time-series reporting is not available yet.</p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{isSeller(user?.role) ? 'Sales Overview' : 'Your Orders'}</h2>
          <p className="text-sm text-gray-600">Based on order records from the last six calendar months</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-gray-900">${totalAmount.toFixed(2)}</p>
          <p className="text-sm text-gray-600">Recorded total</p>
        </div>
      </div>
      <div className="flex h-56 items-end gap-3 border-b border-l border-gray-200 px-2 pb-2">
        {monthlyData.map((month) => (
          <div key={month.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-xs text-gray-600">${month.amount.toFixed(0)}</span>
            <div
              className="w-full max-w-12 rounded-t bg-blue-600"
              style={{ height: `${Math.max(month.amount > 0 ? 4 : 0, (month.amount / maxAmount) * 70)}%` }}
              title={`${month.orders} orders`}
            />
            <span className="text-xs text-gray-600">{month.label}</span>
          </div>
        ))}
      </div>
      {orders.length === 0 && <p className="mt-4 text-sm text-gray-600">No orders are available for this account yet.</p>}
    </section>
  );
};

export default SalesChart;
