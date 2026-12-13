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
    <section className="overflow-hidden rounded-xl border border-gray-100 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/30 p-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Recent Orders</h2>
          <p className="text-sm text-gray-500">Latest orders recorded for this account</p>
        </div>
        <button type="button" onClick={() => navigate('/dashboard/orders')} className="text-sm font-bold text-blue-600 hover:underline">
          View Order History
        </button>
      </div>
      {error ? (
        <p role="alert" className="p-8 text-center text-red-700">{error}</p>
      ) : orders.length === 0 ? (
        <p className="p-8 text-center text-gray-600">No orders have been recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase text-gray-500">Order</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase text-gray-500">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase text-gray-500">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map((order) => {
                const amount = user?.role === 'seller' || user?.role === 'both'
                  ? Number(order.sellerTotal || 0)
                  : Number(order.total_amount || 0);
                return (
                  <tr key={order.id}>
                    <td className="px-6 py-4 font-semibold text-gray-900">#ORD-{order.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-semibold text-gray-900">${amount.toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{order.status}</td>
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
