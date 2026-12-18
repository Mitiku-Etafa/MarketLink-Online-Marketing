import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/useCart';
import orderService from '../services/orderService';
import addressService from '../services/addressService';
import { Button, Input, Alert, Badge, Avatar } from '../components/ui';
import LoadingSpinner from '../components/common/LoadingSpinner';
import {
  User, Mail, Phone, MapPin, Edit2, Save, X,
  Lock, Bell, Shield, Package, Heart, Settings,
  CreditCard, LogOut, Calendar, CheckCircle, Eye, EyeOff,
  Star, TrendingUp, ShoppingCart, Award, Download,
  ShieldCheck, MessageSquare, HelpCircle,
  Camera, Trash2, Globe, Bell as BellIcon, UserCheck
} from 'lucide-react';

const ProfilePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dashboardBase = location.pathname.startsWith('/dashboard') ? '/dashboard' : '';
  const dashboardBackground = dashboardBase ? 'bg-[#f3f7fd]' : 'bg-[#f8faf9]';
  const { user, updateProfile, logout, switchToSeller } = useAuth();
  const { savedItems = [] } = useCart();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    orderService.getMyOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((error) => {
        console.error('Unable to load account orders:', error);
        if (active) setMessage({ type: 'error', text: 'Order history could not be loaded.' });
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const refreshAddresses = async () => {
    const data = await addressService.getAddresses();
    setAddresses(data);
  };

  useEffect(() => {
    let active = true;
    addressService.getAddresses()
      .then((data) => {
        if (active) setAddresses(data);
      })
      .catch((error) => {
        console.error('Unable to load account addresses:', error);
        if (active) setMessage({ type: 'error', text: 'Saved addresses could not be loaded.' });
      });

    return () => {
      active = false;
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const result = await updateProfile(formData);
      if (!result.success) {
        throw new Error(result.message || 'Profile update failed');
      }
      setMessage({
        type: 'success',
        text: '✅ Profile updated successfully!'
      });
      setTimeout(() => {
        setIsEditing(false);
        setMessage({ type: '', text: '' });
      }, 3000);
    } catch {
      setMessage({
        type: 'error',
        text: '❌ Failed to update profile. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <User size={18} />, color: 'blue' },
    { id: 'orders', label: 'Orders', icon: <Package size={18} />, color: 'green' },
    { id: 'security', label: 'Security', icon: <Shield size={18} />, color: 'red' },
    { id: 'settings', label: 'Settings', icon: <Settings size={18} />, color: 'purple' },
  ];

  const totalSpent = orders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
  const stats = [
    { label: 'Total Orders', value: orders.length, icon: <ShoppingCart size={24} />, color: 'blue' },
    { label: 'Total Spent', value: `$${totalSpent.toFixed(2)}`, icon: <CreditCard size={24} />, color: 'green' },
    { label: 'Wishlist Items', value: savedItems.length, icon: <Heart size={24} />, color: 'pink' },
    { label: 'Saved Addresses', value: addresses.length, icon: <MapPin size={24} />, color: 'purple' },
  ];

  const getStatusBadgeVariant = (status) => {
    switch (String(status).toLowerCase()) {
      case 'delivered':
        return 'success';
      case 'shipped':
        return 'info';
      case 'processing':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <div className={`min-h-screen ${dashboardBackground}`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-6">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              My Account
            </h1>
            <p className="text-gray-600 mt-2">
              Manage your profile, orders, and preferences
            </p>
          </div>

          <Button
            variant="danger"
            onClick={handleLogout}
            className="flex items-center gap-2 hover:scale-105 transition-transform shadow-md hover:shadow-lg"
          >
            <LogOut size={18} />
            Logout
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-3xl font-bold mt-2 text-gray-900">{stat.value}</p>
                  {stat.change && (
                    <div className="flex items-center gap-2 mt-2">
                      <TrendingUp size={16} className="text-green-500" />
                      <span className="text-sm text-green-600">{stat.change}</span>
                      <span className="text-sm text-gray-500">from last month</span>
                    </div>
                  )}
                </div>
                <div className={`p-4 rounded-full bg-${stat.color}-100`}>
                  <div className={`text-${stat.color}-500`}>
                    {stat.icon}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile & Tabs */}
          <div className="lg:col-span-2 space-y-8">
            {/* Profile Card with Tabs */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              {/* Tab Navigation */}
              <div className="border-b border-gray-200">
                <div className="flex overflow-x-auto">
                  {tabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                        flex items-center gap-3 px-6 py-4 font-medium whitespace-nowrap transition-all duration-300
                        ${activeTab === tab.id
                          ? `bg-${tab.color}-50 text-${tab.color}-600 border-b-2 border-${tab.color}-500`
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                        }
                      `}
                    >
                      {tab.icon}
                      {tab.label}
                      {activeTab === tab.id && (
                        <div className="ml-2 w-2 h-2 rounded-full bg-current animate-pulse"></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="p-8">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-8 animate-fade-in">
                    {/* Profile Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                      <div className="relative group">
                        <Avatar
                          size="2xl"
                          src={user?.avatar}
                          name={formData.name}
                          className="border-4 border-white shadow-2xl"
                        />
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-3">
                          <h2 className="text-2xl font-bold text-gray-900">{formData.name}</h2>
                          {user?.is_verified && (
                            <Badge variant="success" className="flex items-center gap-2">
                              <UserCheck size={14} /> Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-gray-600 mb-4">{formData.email}</p>
                        <p className="text-gray-700 max-w-2xl">{formData.bio}</p>
                      </div>

                      <Button
                        onClick={() => setIsEditing(!isEditing)}
                        variant={isEditing ? "outline" : "primary"}
                        className="flex items-center gap-2"
                      >
                        {isEditing ? (
                          <>
                            <X size={18} /> Cancel
                          </>
                        ) : (
                          <>
                            <Edit2 size={18} /> Edit Profile
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Message Alert */}
                    {message.text && (
                      <Alert
                        type={message.type}
                        message={message.text}
                        className="animate-slide-down"
                      />
                    )}

                    {/* Edit Form / View Details */}
                    {isEditing ? (
                      <form onSubmit={handleSubmit} className="space-y-6 mt-8 animate-slide-down">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <Input
                              label="Full Name"
                              name="name"
                              value={formData.name}
                              onChange={handleInputChange}
                              required
                              icon={<User size={18} />}
                              className="hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            />
                            <Input
                              label="Email Address"
                              name="email"
                              type="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              required
                              disabled
                              icon={<Mail size={18} />}
                            />
                          </div>
                          <div className="space-y-4">
                            <Input
                              label="Phone Number"
                              name="phone"
                              value={formData.phone}
                              onChange={handleInputChange}
                              icon={<Phone size={18} />}
                              className="hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Input
                              label="Address"
                              name="address"
                              value={formData.address}
                              onChange={handleInputChange}
                              multiline
                              rows={3}
                              icon={<MapPin size={18} />}
                              className="hover:border-orange-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Input
                              label="Bio"
                              name="bio"
                              value={formData.bio}
                              onChange={handleInputChange}
                              multiline
                              rows={2}
                              icon={<MessageSquare size={18} />}
                              className="hover:border-pink-400 focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
                            />
                          </div>
                        </div>
                        <div className="flex gap-4 pt-4">
                          <Button
                            type="submit"
                            className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300"
                            disabled={loading}
                          >
                            {loading ? (
                              <LoadingSpinner size="small" />
                            ) : (
                              <>
                                <Save size={18} className="mr-2" />
                                Save Changes
                              </>
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsEditing(false)}
                            className="flex-1"
                          >
                            <X size={18} className="mr-2" />
                            Cancel
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <div className="mt-8">
                        <h3 className="text-xl font-semibold mb-6 text-gray-900 flex items-center gap-3">
                          <User size={20} /> Personal Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {[
                            { label: 'Full Name', value: formData.name, icon: <User className="text-blue-500" /> },
                            { label: 'Email Address', value: formData.email, icon: <Mail className="text-green-500" /> },
                            { label: 'Phone Number', value: formData.phone, icon: <Phone className="text-purple-500" /> },
                            ...(user?.is_verified ? [{ label: 'Email Status', value: 'Verified', icon: <CheckCircle className="text-green-500" /> }] : []),
                          ].map((item) => (
                            <div
                              key={item.label}
                              className="group p-4 bg-gray-50 rounded-xl hover:bg-white transition-all duration-300 hover:shadow-md cursor-pointer animate-fade-in"
                            >
                              <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 rounded-lg bg-white shadow-sm group-hover:shadow transition-shadow">
                                  {item.icon}
                                </div>
                                <span className="text-sm text-gray-500">{item.label}</span>
                              </div>
                              <p className="text-lg font-semibold text-gray-900">{item.value}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Saved Addresses */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                          <MapPin size={20} /> Saved Addresses
                        </h3>
                        <Link to="/checkout" className="text-sm font-semibold text-blue-600 hover:underline">
                          Add at checkout
                        </Link>
                      </div>
                      {addresses.length === 0 ? (
                        <p className="text-gray-600">No saved addresses yet. You can save one during checkout.</p>
                      ) : (
                        <div className="space-y-3">
                          {addresses.map((address) => (
                            <div key={address.id} className="rounded-xl bg-white/80 p-4">
                              <div className="flex items-start justify-between gap-4">
                                <div>
                                  <div className="flex items-center gap-2 font-semibold text-gray-900">
                                    <span>{address.label}</span>
                                    {address.is_default ? <Badge variant="success">Default</Badge> : null}
                                  </div>
                                  <p className="mt-1 text-sm text-gray-700">{address.full_name} · {address.phone}</p>
                                  <p className="text-sm text-gray-600">
                                    {[address.street_address, address.apartment, address.city, address.state, address.zip_code, address.country]
                                      .filter(Boolean).join(', ')}
                                  </p>
                                </div>
                                <div className="flex shrink-0 gap-2">
                                  {!address.is_default && (
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={async () => {
                                        try {
                                          await addressService.updateAddress(address.id, {
                                            label: address.label,
                                            fullName: address.full_name,
                                            phone: address.phone,
                                            streetAddress: address.street_address,
                                            apartment: address.apartment || '',
                                            city: address.city,
                                            state: address.state,
                                            zipCode: address.zip_code,
                                            country: address.country,
                                            isDefault: true
                                          });
                                          await refreshAddresses();
                                        } catch (error) {
                                          console.error('Unable to set default address:', error);
                                          setMessage({ type: 'error', text: 'Default address could not be updated.' });
                                        }
                                      }}
                                    >
                                      Make default
                                    </Button>
                                  )}
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={async () => {
                                      try {
                                        await addressService.deleteAddress(address.id);
                                        await refreshAddresses();
                                      } catch (error) {
                                        console.error('Unable to delete saved address:', error);
                                        setMessage({ type: 'error', text: 'Address could not be deleted.' });
                                      }
                                    }}
                                  >
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Orders Tab */}
                {activeTab === 'orders' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold text-gray-900">Order History</h3>
                    </div>

                    <div className="space-y-4">
                      {ordersLoading ? <LoadingSpinner /> : orders.length === 0 ? (
                        <div className="rounded-xl bg-gray-50 p-8 text-center text-gray-600">
                          No orders have been placed yet.
                        </div>
                      ) : orders.map((order) => (
                        <div
                          key={order.id}
                          className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-3 mb-2">
                                <Package size={20} className="text-blue-500" />
                                <span className="font-semibold text-gray-900">#ORD-{order.id}</span>
                                <Badge
                                  variant={getStatusBadgeVariant(order.status)}
                                  className="capitalize"
                                >
                                  {order.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600">
                                {new Date(order.created_at).toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold text-gray-900">${Number(order.total_amount).toFixed(2)}</p>
                              <p className="text-sm text-gray-600">{order.products?.reduce((count, item) => count + Number(item.quantity || 0), 0) || 0} items</p>
                            </div>
                          </div>
                          <Link to={`${dashboardBase}/orders`} className="mt-5 inline-block text-sm font-semibold text-blue-600 hover:underline">
                            View order details
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Security Tab */}
                {activeTab === 'security' && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-semibold text-gray-900">Security Settings</h3>
                    <p className="text-gray-600">
                      Two-factor authentication, login history, and device management are not available yet.
                    </p>
                    <Link to="/forgot-password" className="inline-block font-semibold text-blue-600 hover:underline">
                      Request a password reset
                    </Link>
                  </div>
                )}

                {/* Settings Tab */}
                {activeTab === 'settings' && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-semibold text-gray-900">Account Settings</h3>
                    <p className="text-gray-600">
                      Notification preferences and account export are not stored or supported yet.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-8">
            {/* Wishlist Preview */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Heart size={20} className="text-pink-500" />
                  Wishlist
                </h3>
                <Badge variant="pink">{savedItems.length} items</Badge>
              </div>

              <div className="space-y-4">
                {savedItems.length === 0 ? (
                  <p className="py-4 text-sm text-gray-600">Your wishlist is empty.</p>
                ) : savedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors group"
                  >
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                      {item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" /> : <Package size={20} className="text-gray-400" />}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                        {item.name}
                      </p>
                      <p className="text-sm text-gray-600">${Number(item.price).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Link to={`${dashboardBase}/wishlist`} className="mt-6 block w-full rounded-lg border border-gray-300 px-4 py-2 text-center text-sm font-medium hover:bg-gray-50">
                View All Wishlist
              </Link>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h3>

              {orders.slice(0, 4).length === 0 ? (
                <p className="text-sm text-gray-600">No recent account activity.</p>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 4).map((order) => (
                    <div key={order.id} className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3 last:border-0">
                      <div>
                        <p className="font-medium text-gray-900">Order #ORD-{order.id}</p>
                        <p className="text-sm text-gray-600">{order.status}</p>
                      </div>
                      <time className="text-xs text-gray-500">
                        {new Date(order.created_at).toLocaleDateString()}
                      </time>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-6">Account Summary</h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Orders Completed</span>
                  <span className="font-bold">{orders.filter((order) => String(order.status).toLowerCase() === 'delivered').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Total Spent</span>
                  <span className="font-bold">${totalSpent.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Wishlist Items</span>
                  <span className="font-bold">{savedItems.length}</span>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/20">
                <div className="flex items-center gap-2">
                  <Award size={20} />
                  <span className="text-sm">Account role: {user?.role || 'user'}</span>
                </div>
              </div>
            </div>

            {/* Become a Seller Section */}
            {user?.role === 'buyer' && (
              <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl shadow-xl p-6 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 -m-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-white/20 rounded-lg text-white">
                      <TrendingUp size={20} />
                    </div>
                    <h3 className="text-lg font-bold">Start Selling</h3>
                  </div>
                  <p className="text-blue-100 text-sm mb-6 leading-relaxed">
                    Open your shop today and reach thousands of customers. Easy setup, low fees.
                  </p>
                  <Button
                    onClick={async () => {
                      if (globalThis.confirm('Are you sure you want to upgrade your account to a Seller account?')) {
                        setLoading(true);
                        try {
                          const result = await switchToSeller();
                          if (result.success) {
                            setMessage({ type: 'success', text: '🎉 Congratulations! You are now a seller!' });
                            globalThis.scrollTo({ top: 0, behavior: 'smooth' });
                          } else {
                            setMessage({ type: 'error', text: result.message });
                          }
                        } catch {
                          setMessage({ type: 'error', text: 'Failed to upgrade account' });
                        } finally {
                          setLoading(false);
                        }
                      }
                    }}
                    className="w-full bg-white text-indigo-600 hover:bg-blue-50 font-bold border-none py-3"
                    disabled={loading}
                  >
                    {loading ? <LoadingSpinner size="small" /> : 'Become a Seller'}
                  </Button>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <Link to={`${dashboardBase}/orders`} className="rounded-lg border border-gray-200 p-4 text-center text-sm font-medium hover:bg-gray-50">Orders</Link>
                <Link to={`${dashboardBase}/wishlist`} className="rounded-lg border border-gray-200 p-4 text-center text-sm font-medium hover:bg-gray-50">Wishlist</Link>
                <Link to="/help" className="rounded-lg border border-gray-200 p-4 text-center text-sm font-medium hover:bg-gray-50">Help</Link>
                <Link to={`${dashboardBase}/settings`} className="rounded-lg border border-gray-200 p-4 text-center text-sm font-medium hover:bg-gray-50">Settings</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
