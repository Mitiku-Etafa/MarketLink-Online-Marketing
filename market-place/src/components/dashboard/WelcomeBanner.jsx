import React, { useEffect, useState } from 'react';
import orderService from '../../services/orderService';
import wishlistService from '../../services/wishlistService';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const WelcomeBanner = ({ userName = 'there', userRole = 'user' }) => {
  const [activity, setActivity] = useState({ ordersThisMonth: null, wishlistItems: null, onTheWay: null });
  const firstName = userName.trim().split(/\s+/)[0] || 'there';

  useEffect(() => {
    let active = true;
    Promise.all([orderService.getMyOrders(), wishlistService.getWishlist()])
      .then(([orders, wishlist]) => {
        const now = new Date();
        const currentMonthOrders = orders.filter(order => {
          const createdAt = new Date(order.created_at);
          return !Number.isNaN(createdAt.getTime()) && createdAt.getFullYear() === now.getFullYear() && createdAt.getMonth() === now.getMonth();
        });
        const onTheWay = currentMonthOrders.filter(order => !['delivered', 'cancelled', 'refunded', 'returned'].includes(String(order.status || '').toLowerCase())).length;
        if (active) setActivity({ ordersThisMonth: currentMonthOrders.length, wishlistItems: wishlist.length, onTheWay });
      })
      .catch(error => {
        console.error('Unable to load account summary:', error);
        if (active) setActivity({ ordersThisMonth: null, wishlistItems: null, onTheWay: null });
      });
    return () => { active = false; };
  }, []);

  const countText = (value) => value === null ? '—' : value.toLocaleString();
  const roleLabel = userRole === 'both' ? 'Buyer account' : userRole === 'seller' ? 'Seller account' : 'Buyer account';

  return (
    <section className="relative mb-6 overflow-hidden rounded-3xl bg-[#0d3d33] px-6 py-7 text-white shadow-sm sm:px-8 sm:py-8 lg:flex lg:min-h-[190px] lg:items-center lg:justify-between lg:px-9">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-36 h-[390px] w-[390px] rounded-full border-[48px] border-white/[0.035]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-2 -top-24 h-[300px] w-[300px] rounded-full border-[30px] border-white/[0.035]" />
      <div className="relative z-10 max-w-3xl">
        <span className="inline-flex rounded-full bg-white/10 px-3.5 py-1 text-sm font-medium text-emerald-50">{roleLabel}</span>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{getGreeting()}, {firstName}</h2>
        <p className="mt-2 text-base leading-relaxed text-emerald-100/80 sm:text-lg">
          {activity.onTheWay === null
            ? 'Your orders and saved items, all in one place.'
            : `${activity.onTheWay} ${activity.onTheWay === 1 ? 'order is' : 'orders are'} on the way and ${activity.wishlistItems} ${activity.wishlistItems === 1 ? 'item is' : 'items are'} in your wishlist.`}
        </p>
      </div>
      <div className="relative z-10 mt-6 flex gap-8 sm:gap-10 lg:mt-0 lg:pl-8">
        <div>
          <p className="text-3xl font-bold text-white sm:text-4xl">{countText(activity.ordersThisMonth)}</p>
          <p className="mt-1 text-sm text-emerald-100/75 sm:text-base">Orders this month</p>
        </div>
        <div>
          <p className="text-3xl font-bold text-white sm:text-4xl">{countText(activity.wishlistItems)}</p>
          <p className="mt-1 text-sm text-emerald-100/75 sm:text-base">Wishlist items</p>
        </div>
      </div>
    </section>
  );
};

export default WelcomeBanner;
