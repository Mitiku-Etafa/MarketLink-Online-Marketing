import React, { useEffect, useState } from 'react';
import { CreditCard, Package, ShoppingBag, Users } from 'lucide-react';
import orderService from '../../services/orderService';
import wishlistService from '../../services/wishlistService';
import { useAuth } from '../../context/useAuth';

const DashboardStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchStats = async () => {
      setLoading(true);
      setError('');
      try {
        let nextStats;
        if (user?.role === 'seller' || user?.role === 'both') {
          const data = await orderService.getSellerStats();
          nextStats = [
            { label: 'Total Revenue', value: `ETB ${Number(data.totalRevenue).toLocaleString()}`, icon: <CreditCard size={24} aria-hidden="true" /> },
            { label: 'Orders', value: data.totalOrders, icon: <ShoppingBag size={24} aria-hidden="true" /> },
            { label: 'Items Sold', value: data.itemsSold, icon: <Package size={24} aria-hidden="true" /> },
            { label: 'Active Listings', value: data.activeProducts, icon: <Package size={24} aria-hidden="true" /> }
          ];
        } else if (user?.role === 'admin') {
          const data = await orderService.getAdminStats();
          nextStats = [
            { label: 'Platform Revenue', value: `ETB ${Number(data.totalRevenue).toLocaleString()}`, icon: <CreditCard size={24} aria-hidden="true" /> },
            { label: 'Orders', value: data.totalOrders, icon: <ShoppingBag size={24} aria-hidden="true" /> },
            { label: 'Users', value: data.totalUsers, icon: <Users size={24} aria-hidden="true" /> },
            { label: 'Products', value: data.totalProducts, icon: <Package size={24} aria-hidden="true" /> }
          ];
        } else {
          const [orders, wishlist] = await Promise.all([
            orderService.getMyOrders(),
            wishlistService.getWishlist()
          ]);
          const totalSpent = orders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
          const returns = orders.filter(order => ['returned', 'refunded'].includes(String(order.status || '').toLowerCase())).length;
          nextStats = [
            { label: 'Total spent', value: `ETB ${totalSpent.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, detail: 'Across all recorded orders', icon: <CreditCard size={24} aria-hidden="true" /> },
            { label: 'Orders', value: orders.length.toLocaleString(), detail: 'All time', icon: <ShoppingBag size={24} aria-hidden="true" /> },
            { label: 'Wishlist', value: wishlist.length.toLocaleString(), detail: 'Saved items', icon: <Package size={24} aria-hidden="true" /> },
            { label: 'Returns', value: returns.toLocaleString(), detail: 'Returned or refunded', icon: <Users size={24} aria-hidden="true" /> }
          ];
        }
        if (active) setStats(nextStats);
      } catch (fetchError) {
        console.error('Error fetching dashboard statistics:', fetchError);
        if (active) setError('Dashboard statistics could not be loaded.');
      } finally {
        if (active) setLoading(false);
      }
    };

    if (user) fetchStats();
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) return <p className="p-6 text-gray-500">Loading metrics…</p>;
  if (error) return <p role="alert" className="p-6 text-red-700">{error}</p>;

  return (
    <section aria-label="Account metrics">
      <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 lg:grid-cols-4 lg:divide-y-0">
        {stats.map(({ label, value, detail, icon }) => (
          <div key={label} className="min-w-0 p-5 sm:p-6">
            <p className="truncate text-sm font-medium text-slate-500 sm:text-base">{label}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{value}</p>
            {detail ? <p className="mt-2 text-sm text-slate-500">{detail}</p> : <span className="mt-2 inline-flex text-emerald-700">{icon}</span>}
          </div>
        ))}
        {stats.length === 0 && <p className="text-gray-600">No statistics are available.</p>}
      </div>
    </section>
  );
};

export default DashboardStats;
