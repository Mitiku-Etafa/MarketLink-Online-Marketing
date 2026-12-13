import React, { useState, useEffect, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import { toast } from 'react-hot-toast';
import CartContext from './CartContext';
import { useAuth } from './useAuth';
import cartService from '../services/cartService';
import wishlistService from '../services/wishlistService';

const readStoredCart = () => {
  try {
    const stored = localStorage.getItem('cart');
    const items = stored ? JSON.parse(stored) : [];
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error('Unable to read guest cart:', error);
    return [];
  }
};

const getProductId = (product) => product?.id || product?._id || product?.productId;
const sameProduct = (left, right) => String(left) === String(right);
const createSyncId = () => {
  if (!globalThis.crypto?.randomUUID) {
    throw new Error('Secure cart synchronization is unavailable in this browser');
  }
  return globalThis.crypto.randomUUID();
};

const CartProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [savedItems, setSavedItems] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshUserData = useCallback(async () => {
    const [remoteCart, remoteWishlist] = await Promise.all([
      cartService.getCart(),
      wishlistService.getWishlist()
    ]);
    setCartItems(remoteCart);
    setSavedItems(remoteWishlist);
  }, []);

  useEffect(() => {
    if (authLoading) return undefined;
    let active = true;

    const loadShoppingData = async () => {
      setLoading(true);
      setError(null);
      try {
        if (user) {
          const guestItems = readStoredCart();
          if (guestItems.length > 0) {
            const validItems = guestItems.filter((item) => {
              const productId = Number(getProductId(item));
              const quantity = Number(item?.quantity || 1);
              return Number.isInteger(productId) && productId > 0
                && Number.isInteger(quantity) && quantity > 0 && quantity <= 99;
            });
            const syncId = localStorage.getItem('marketplace_cart_sync_id')
              || createSyncId();
            localStorage.setItem('marketplace_cart_sync_id', syncId);
            const result = validItems.length > 0
              ? await cartService.syncGuestCart(syncId, validItems)
              : { discardedProductIds: [], cappedProductIds: [] };
            localStorage.removeItem('cart');
            localStorage.removeItem('marketplace_cart_sync_id');

            const invalidCount = guestItems.length - validItems.length;
            if (invalidCount > 0 || result.discardedProductIds?.length > 0) {
              toast.error('Unavailable items from your guest cart were not carried over.');
            }
            if (result.cappedProductIds?.length > 0) {
              toast.error('Some guest-cart quantities were reduced to match available stock.');
            }
          }
          await refreshUserData();
        } else {
          setCartItems(readStoredCart());
          setSavedItems([]);
        }
        if (active) setError(null);
      } catch (loadError) {
        console.error('Unable to load shopping data:', loadError);
        if (active) setError(loadError);
      } finally {
        if (active) {
          setLoading(false);
          setIsInitialized(true);
        }
      }
    };

    loadShoppingData();
    return () => {
      active = false;
    };
  }, [authLoading, user, refreshUserData]);

  useEffect(() => {
    if (!isInitialized || user) return;
    try {
      localStorage.setItem('cart', JSON.stringify(cartItems));
    } catch (storageError) {
      console.error('Unable to save guest cart:', storageError);
    }
  }, [cartItems, isInitialized, user]);

  const addToCart = useCallback(async (product, quantity = 1) => {
    const productId = getProductId(product);
    if (!productId || !Number.isInteger(Number(quantity)) || Number(quantity) < 1 || Number(quantity) > 99) {
      throw new Error('Provide a valid product and quantity');
    }

    if (user) {
      await cartService.addItem(productId, quantity);
      await refreshUserData();
      return;
    }

    setCartItems((currentItems) => {
      const existing = currentItems.find(item => sameProduct(getProductId(item), productId));
      if (existing) {
        return currentItems.map(item => sameProduct(getProductId(item), productId)
          ? { ...item, quantity: Number(item.quantity || 0) + quantity }
          : item);
      }
      return [...currentItems, { ...product, quantity }];
    });
  }, [user, refreshUserData]);

  const removeFromCart = useCallback(async (productId) => {
    if (user) {
      await cartService.removeItem(productId);
      await refreshUserData();
      return;
    }
    setCartItems(items => items.filter(item => !sameProduct(getProductId(item), productId)));
  }, [user, refreshUserData]);

  const updateQuantity = useCallback(async (productId, quantity) => {
    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
      throw new Error('Cart quantity must be a positive whole number');
    }
    if (user) {
      await cartService.setQuantity(productId, Number(quantity));
      await refreshUserData();
      return;
    }
    setCartItems(items => items.map(item => sameProduct(getProductId(item), productId)
      ? { ...item, quantity: Number(quantity) }
      : item));
  }, [user, refreshUserData]);

  const clearCart = useCallback(async () => {
    if (user) {
      await cartService.clear();
      setCartItems([]);
      return;
    }
    setCartItems([]);
  }, [user]);

  const addToWishlist = useCallback(async (product) => {
    if (!user) throw new Error('Sign in to save items to your wishlist');
    const productId = getProductId(product);
    if (!productId) throw new Error('A product id is required to update your wishlist');
    await wishlistService.addItem(productId);
    setSavedItems(await wishlistService.getWishlist());
  }, [user]);

  const removeFromWishlist = useCallback(async (productId) => {
    if (!user) throw new Error('Sign in to update your wishlist');
    await wishlistService.removeItem(productId);
    setSavedItems(await wishlistService.getWishlist());
  }, [user]);

  const clearWishlist = useCallback(async () => {
    if (!user) throw new Error('Sign in to update your wishlist');
    await wishlistService.clear();
    setSavedItems([]);
  }, [user]);

  const saveForLater = useCallback(async (productId) => {
    if (!user) throw new Error('Sign in to save items for later');
    await cartService.saveForLater(productId);
    await refreshUserData();
  }, [user, refreshUserData]);

  const moveToCart = useCallback(async (productId) => {
    if (!user) throw new Error('Sign in to move wishlist items to your cart');
    await wishlistService.moveToCart(productId);
    await refreshUserData();
  }, [user, refreshUserData]);

  const getCartTotal = useCallback(() => cartItems.reduce((total, item) =>
    total + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0
  ), [cartItems]);

  const getCartTotals = useCallback(() => {
    const subtotal = getCartTotal();
    const shipping = subtotal > 50 ? 0 : 5.99;
    const tax = subtotal * 0.08;
    return {
      subtotal,
      shipping,
      tax,
      total: subtotal + shipping + tax,
      totalItems: cartItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
    };
  }, [cartItems, getCartTotal]);

  const cartCount = useMemo(() => cartItems.reduce((sum, item) =>
    sum + (Number(item.quantity) || 0), 0
  ), [cartItems]);

  const isInCart = useCallback((productId) =>
    cartItems.some(item => sameProduct(getProductId(item), productId)),
  [cartItems]);

  const value = useMemo(() => ({
    cartItems,
    cartCount,
    addToCart,
    removeFromCart,
    removeItem: removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartTotals,
    isInCart,
    isInitialized,
    loading: authLoading || loading,
    error,
    savedItems,
    wishlistItems: savedItems,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    saveForLater,
    moveToCart
  }), [
    cartItems,
    cartCount,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartTotals,
    isInCart,
    isInitialized,
    authLoading,
    loading,
    error,
    savedItems,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    saveForLater,
    moveToCart
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

CartProvider.propTypes = {
  children: PropTypes.node.isRequired
};

export default CartProvider;
