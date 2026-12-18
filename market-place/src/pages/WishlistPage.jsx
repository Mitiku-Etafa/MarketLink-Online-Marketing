import React, { useState } from 'react';
import { ShoppingCart, Trash2, Heart, ArrowRight, PackageX, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/useCart';
import LoadingSpinner from '../components/common/LoadingSpinner';

const WishlistPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dashboardBackground = location.pathname.startsWith('/dashboard') ? 'bg-[#f3f7fd]' : 'bg-[#f8faf9]';
  const {
    savedItems: wishlistItems,
    loading,
    error,
    removeFromWishlist,
    moveToCart,
    clearWishlist
  } = useCart();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleRemove = async (item) => {
    setIsUpdating(true);
    try {
      await removeFromWishlist(item.id);
      toast.success(`${item.name} removed from wishlist`);
    } catch (requestError) {
      console.error('Failed to remove wishlist item:', requestError);
      toast.error(requestError.message || 'Unable to update wishlist');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleMoveToCart = async (item) => {
    setIsUpdating(true);
    try {
      await moveToCart(item.id);
      toast.success(`${item.name} moved to cart`);
    } catch (requestError) {
      console.error('Failed to move wishlist item to cart:', requestError);
      toast.error(requestError.response?.data?.message || requestError.message || 'Unable to move item to cart');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleMoveAvailable = async () => {
    const availableItems = wishlistItems.filter(item => item.inStock);
    if (availableItems.length === 0) {
      toast.error('There are no available items to move');
      return;
    }

    setIsUpdating(true);
    let movedCount = 0;
    try {
      for (const item of availableItems) {
        await moveToCart(item.id);
        movedCount += 1;
      }
      toast.success(`${movedCount} item(s) moved to cart`);
      navigate('/cart');
    } catch (requestError) {
      console.error('Failed to move all wishlist items:', requestError);
      toast.error(`${movedCount} item(s) moved; the rest could not be moved.`);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleClear = async () => {
    if (!globalThis.confirm('Clear all items from your wishlist?')) return;
    setIsUpdating(true);
    try {
      await clearWishlist();
      toast.success('Wishlist cleared');
    } catch (requestError) {
      console.error('Failed to clear wishlist:', requestError);
      toast.error(requestError.message || 'Unable to clear wishlist');
    } finally {
      setIsUpdating(false);
    }
  };

  const totalValue = wishlistItems.reduce((sum, item) => sum + Number(item.price || 0), 0);

  if (loading) {
    return <div className={`min-h-screen flex items-center justify-center ${dashboardBackground}`}><LoadingSpinner /></div>;
  }

  if (error) {
    return (
      <div className={`min-h-screen p-8 text-center ${dashboardBackground}`}>
        <p className="text-red-700" role="alert">{error.message || 'Unable to load your wishlist'}</p>
        <button type="button" onClick={() => globalThis.location.reload()} className="mt-4 text-blue-600">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${dashboardBackground} p-4 md:p-6 lg:p-8 font-sans`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">My Wishlist</h1>
          <p className="text-gray-600 mt-1">Items saved to your account</p>
        </div>
        {wishlistItems.length > 0 && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={handleClear}
            className="px-4 py-2.5 bg-white border border-gray-200 text-red-600 rounded-xl font-semibold hover:bg-red-50 disabled:opacity-50"
          >
            Clear List
          </button>
        )}
      </div>

      {wishlistItems.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          <div className="xl:col-span-3 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
              {wishlistItems.map(item => (
                <div key={item.id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-6 hover:bg-gray-50/50 transition-colors">
                  <img
                    src={item.image || '/placeholder-image.jpg'}
                    alt={item.name}
                    className="w-24 h-24 sm:w-28 sm:h-28 object-cover bg-gray-100 rounded-2xl shrink-0"
                  />
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">{item.name}</h3>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-3">
                      <span className="text-xl font-black text-blue-600">${Number(item.price).toFixed(2)}</span>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${item.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {item.inStock ? <CheckCircle size={12} /> : <PackageX size={12} />}
                        {item.inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">Added on: {item.addedDate || '—'}</p>
                  </div>
                  <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      disabled={!item.inStock || isUpdating}
                      onClick={() => handleMoveToCart(item)}
                      className={`flex-1 sm:w-40 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold transition-all ${item.inStock ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                    >
                      <ShoppingCart size={18} />
                      <span>Move to Cart</span>
                    </button>
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleRemove(item)}
                      className="p-2.5 bg-white border border-gray-200 text-red-500 rounded-xl hover:bg-red-50 disabled:opacity-50"
                      aria-label={`Remove ${item.name} from wishlist`}
                    >
                      <Trash2 size={18} className="mx-auto" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={isUpdating}
              onClick={handleMoveAvailable}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gray-800 text-white rounded-2xl font-bold hover:bg-gray-900 disabled:opacity-50"
            >
              <ShoppingCart size={20} />
              Move Available Items to Cart
            </button>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total Items</span>
                  <span className="font-bold text-gray-800">{wishlistItems.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Available</span>
                  <span className="font-bold text-green-600">{wishlistItems.filter(item => item.inStock).length}</span>
                </div>
                <div className="border-t border-gray-50 pt-4 flex justify-between items-center">
                  <span className="text-base font-bold text-gray-800">Total Value</span>
                  <span className="text-xl font-black text-blue-600 font-mono">${totalValue.toFixed(2)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700"
              >
                View Cart
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-16 text-center">
          <div className="w-24 h-24 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-8">
            <Heart size={48} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Your wishlist is empty</h2>
          <p className="text-gray-600 max-w-sm mx-auto mb-8 text-lg">
            Save products to your wishlist and they will appear here.
          </p>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 flex items-center gap-2 mx-auto"
          >
            Explore Products
            <ArrowRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
