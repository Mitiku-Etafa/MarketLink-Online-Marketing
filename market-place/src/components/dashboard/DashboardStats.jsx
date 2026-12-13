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
            { label: 'Total Revenue', value: `$${Number(data.totalRevenue).toFixed(2)}`, icon: <CreditCard size={24} aria-hidden="true" /> },
            { label: 'Orders', value: data.totalOrders, icon: <ShoppingBag size={24} aria-hidden="true" /> },
            { label: 'Items Sold', value: data.itemsSold, icon: <Package size={24} aria-hidden="true" /> },
            { label: 'Active Listings', value: data.activeProducts, icon: <Package size={24} aria-hidden="true" /> }
          ];
        } else if (user?.role === 'admin') {
          const data = await orderService.getAdminStats();
          nextStats = [
            { label: 'Platform Revenue', value: `$${Number(data.totalRevenue).toFixed(2)}`, icon: <CreditCard size={24} aria-hidden="true" /> },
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
          nextStats = [
            { label: 'Total Orders', value: orders.length, icon: <ShoppingBag size={24} aria-hidden="true" /> },
            { label: 'Total Spent', value: `$${totalSpent.toFixed(2)}`, icon: <CreditCard size={24} aria-hidden="true" /> },
            { label: 'Wishlist Items', value: wishlist.length, icon: <Package size={24} aria-hidden="true" /> }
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
    <section className="p-6">
      <h2 className="mb-2 text-2xl font-bold text-gray-900">Overview</h2>
      <p className="mb-6 text-gray-600">Account statistics from your marketplace data</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon }) => (
          <div key={label} className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-4 inline-flex rounded-lg bg-blue-50 p-2 text-blue-600">
              {icon}
            </div>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            <p className="mt-1 text-sm text-gray-600">{label}</p>
          </div>
        ))}
        {stats.length === 0 && <p className="text-gray-600">No statistics are available.</p>}
      </div>
    </section>
  );
};

export default DashboardStats;
