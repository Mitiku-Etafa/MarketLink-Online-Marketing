import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import orderService from '../../services/orderService';
import { useAuth } from '../../context/useAuth';

const RecentOrders = () => {
  const navigate = useNavigate();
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
        if (active) setOrders(data.slice(0, 5));
      } catch (fetchError) {
        console.error('Error fetching recent orders:', fetchError);
        if (active) setError('Recent orders could not be loaded.');
      } finally {
        if (active) setLoading(false);
      }
    };
    if (user) fetchOrders();
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) return <p className="p-8 text-center text-gray-500">Loading recent orders…</p>;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Recent orders</h2>
          <p className="mt-1 text-slate-500">Latest activity from your account</p>
        </div>
        <button type="button" onClick={() => navigate('/dashboard/orders')} className="shrink-0 text-sm font-semibold text-emerald-700 hover:text-emerald-900">
          View all orders
        </button>
      </div>
      {error ? (
        <p role="alert" className="p-8 text-center text-red-700">{error}</p>
      ) : orders.length === 0 ? (
        <p className="p-8 text-center text-gray-600">No orders have been recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-white">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-slate-500">Order</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-slate-500">Date</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-slate-500">Status</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-slate-500">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map((order) => {
                const amount = user?.role === 'seller' || user?.role === 'both'
                  ? Number(order.sellerTotal || 0)
                  : Number(order.total_amount || 0);
                return (
                  <tr key={order.id} className="border-t border-slate-100">
                    <td className="px-6 py-5 font-semibold text-slate-900">#{order.id}</td>
                    <td className="px-6 py-5 text-slate-600">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-5"><span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium capitalize text-emerald-800">{order.status}</span></td>
                    <td className="px-6 py-5 text-right font-semibold text-slate-900">ETB {amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default RecentOrders;
