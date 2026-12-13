import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Star,
  ShoppingBag,
  Eye,
  Heart,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Loader2
} from 'lucide-react';
import { useCart } from '../../context/useCart';
import { useAuth } from '../../context/useAuth';
import toast from 'react-hot-toast';
import LoadingSpinner from '../common/LoadingSpinner';
import productService from '../../services/productService';

const FeaturedProducts = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [favorites, setFavorites] = useState({});
  const [addingToCart, setAddingToCart] = useState({});
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    productService.getProducts({ sortBy: 'newest', limit: 4 })
      .then(data => {
        if (active) setProducts(data);
      })
      .catch(fetchError => {
        console.error('Failed to load featured products:', fetchError);
        if (active) setError('Could not load featured products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === products.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? products.length - 1 : prev - 1));
  };

  const toggleFavorite = (productId) => {
    if (!isAuthenticated) {
      toast.error('Please login to add to favorites');
      navigate('/login');
      return;
    }

    setFavorites(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }));

    toast.success(
      favorites[productId]
        ? 'Removed from favorites'
        : 'Added to favorites!'
    );
  };

  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }

    setAddingToCart(prev => ({ ...prev, [product.id]: true }));

    try {
      await addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1
      });

      toast.success(`${product.name} added to cart!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add item to cart');
    } finally {
      setAddingToCart(prev => ({ ...prev, [product.id]: false }));
    }
  };

  const handleQuickView = (product) => {
    setQuickViewProduct(product);
  };

  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  // Calculate discount percentage
  const calculateDiscount = (price, originalPrice) => {
    return Math.round((1 - price / originalPrice) * 100);
  };

  // Helper function to get button text and styling
  const getButtonState = (product) => {
    if (Number(product.stock) <= 0) {
      return {
        text: 'Out of Stock',
        bgColor: 'bg-gray-300',
        textColor: 'text-gray-500',
        icon: <ShoppingBag size={16} className="mr-1 sm:mr-2" />
      };
    }

    if (addingToCart[product.id]) {
      return {
        text: 'Adding...',
        bgColor: 'bg-green-500',
        textColor: 'text-white',
        icon: <Loader2 size={16} className="mr-1 sm:mr-2 animate-spin" />
      };
    }

    return {
      text: `Add to Cart - $${Number(product.price).toFixed(2)}`,
      bgColor: 'bg-gradient-to-r from-blue-500 to-purple-500',
      textColor: 'text-white',
      icon: <ShoppingBag size={16} className="mr-1 sm:mr-2" />
    };
  };

  if (loading) {
    return <div className="flex justify-center py-12"><LoadingSpinner /></div>;
  }

  if (error) {
    return <p className="py-12 text-center text-red-600" role="alert">{error}</p>;
  }

  if (products.length === 0) {
    return <p className="py-12 text-center text-gray-600">No products are available yet.</p>;
  }

  return (
    <section className="py-12 md:py-16 bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded-full mb-3 md:mb-4">
            <TrendingUp className="text-purple-600 mr-2" size={20} />
            <span className="text-purple-600 font-semibold text-sm md:text-base">From Our Catalog</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4">
            Featured Products
          </h2>
          <p className="text-gray-600 text-sm md:text-base max-w-2xl mx-auto px-4">
            Browse products currently available in our catalog.
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 mb-8 md:mb-12">
          {products.map((product) => {
            const buttonState = getButtonState(product);

            return (
              <div
                key={product.id}
                className="bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col"
              >
                {/* Product Image */}
                <div
                  className="relative overflow-hidden cursor-pointer flex-grow"
                  onClick={() => handleProductClick(product.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleProductClick(product.id);
                    }
                  }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-48 sm:h-56 md:h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />

                  {/* Favorite Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(product.id);
                    }}
                    className="absolute top-3 sm:top-4 right-3 sm:right-4 p-1.5 sm:p-2 bg-white rounded-full shadow-md hover:bg-red-50 transition-colors z-10"
                    aria-label={favorites[product.id] ? "Remove from favorites" : "Add to favorites"}
                  >
                    <Heart
                      size={18}
                      className={favorites[product.id] ? "text-red-500 fill-red-500" : "text-gray-400"}
                    />
                  </button>

                  {/* Quick View Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQuickView(product);
                    }}
                    className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 p-2 sm:p-3 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-blue-50 hover:scale-110 z-10"
                    aria-label="Quick view"
                  >
                    <Eye size={18} className="text-blue-600" />
                  </button>

                  {/* Discount Badge */}
                  {product.originalPrice > product.price && (
                    <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 z-10">
                      <span className="px-2 sm:px-3 py-1 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold rounded-full">
                        -{calculateDiscount(product.price, product.originalPrice)}%
                      </span>
                    </div>
                  )}

                  {/* Stock Status */}
                  {Number(product.stock) <= 0 && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-10">
                      <span className="text-white font-bold text-lg bg-red-600 px-4 py-2 rounded-lg">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4 sm:p-6 flex-grow">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs sm:text-sm text-gray-500">{product.category}</span>
                    {product.rating != null && Number.isFinite(Number(product.rating)) && (
                      <div className="flex items-center">
                        <Star size={14} className="text-yellow-400 fill-yellow-400" />
                        <span className="ml-1 text-xs sm:text-sm font-semibold">{product.rating}</span>
                      </div>
                    )}
                  </div>

                  <h3
                    className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 hover:text-blue-600 cursor-pointer line-clamp-1"
                    onClick={() => handleProductClick(product.id)}
                  >
                    {product.name}
                  </h3>
                  <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">
                    {product.description}
                  </p>

                  {/* Price and Add to Cart Button Container */}
                  <div className="mt-auto">
                    <div className="mb-3">
                      <div className="flex items-center">
                        <span className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                          ${Number(product.price).toFixed(2)}
                        </span>
                        {product.originalPrice > product.price && (
                          <span className="ml-1 sm:ml-2 text-xs sm:text-sm text-gray-400 line-through">
                            ${Number(product.originalPrice).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Add to Cart Button - Always visible at bottom */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product);
                      }}
                      disabled={Number(product.stock) <= 0 || addingToCart[product.id]}
                      className={`w-full flex items-center justify-center px-4 py-3 rounded-lg font-bold text-sm sm:text-base transition-all duration-200 shadow-lg hover:opacity-90 hover:shadow-xl ${buttonState.bgColor} ${buttonState.textColor} ${Number(product.stock) <= 0 || addingToCart[product.id] ? 'cursor-not-allowed' : ''}`}
                    >
                      {buttonState.icon}
                      <span>{buttonState.text}</span>
                    </button>

                    {/* Stock Info */}
                    {Number(product.stock) > 0 && Number(product.stock) < 20 && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                          <span>Only {product.stock} left in stock</span>
                          <span>{Math.round((product.stock / 100) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-gradient-to-r from-green-400 to-green-600 h-1.5 rounded-full"
                            style={{ width: `${(product.stock / 100) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-center space-x-3 sm:space-x-4">
          <button
            onClick={prevSlide}
            className="p-2 sm:p-3 rounded-full bg-white shadow-lg hover:shadow-xl transition-shadow"
            aria-label="Previous slide"
          >
            <ChevronLeft size={20} className="sm:w-6 sm:h-6 text-gray-700" />
          </button>

          {/* Slide Indicators */}
          <div className="flex space-x-1.5 sm:space-x-2">
            {products.map((product, index) => (
              <button
                key={product.id}
                onClick={() => setCurrentSlide(index)}
                className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-colors ${index === currentSlide
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                  : 'bg-gray-300'
                  }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            className="p-2 sm:p-3 rounded-full bg-white shadow-lg hover:shadow-xl transition-shadow"
            aria-label="Next slide"
          >
            <ChevronRight size={20} className="sm:w-6 sm:h-6 text-gray-700" />
          </button>
        </div>

        {/* CTA Section */}
        <div className="mt-12 md:mt-16 text-center">
          <Link
            to="/products"
            className="inline-flex items-center px-6 py-3 sm:px-8 sm:py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg sm:rounded-xl hover:opacity-90 transition-all font-bold text-sm sm:text-lg shadow-lg hover:shadow-xl"
          >
            <span className="hidden sm:inline">View All Products</span>
            <span className="sm:hidden">View All</span>
            <ChevronRight className="ml-2" size={16} />
          </Link>
          <p className="mt-3 sm:mt-4 text-gray-600 text-sm sm:text-base">
            Browse all products in our current catalog.
          </p>
        </div>
      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Quick View</h3>
                <button
                  onClick={() => setQuickViewProduct(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <ChevronLeft size={24} />
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <img
                    src={quickViewProduct.image}
                    alt={quickViewProduct.name}
                    className="w-full h-auto rounded-lg"
                  />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2">{quickViewProduct.name}</h4>
                  <p className="text-gray-600 mb-4">{quickViewProduct.description}</p>
                  {quickViewProduct.rating != null && Number.isFinite(Number(quickViewProduct.rating)) && (
                    <div className="flex items-center mb-4">
                      <Star size={20} className="text-yellow-400 fill-yellow-400" />
                      <span className="ml-2 font-semibold">{quickViewProduct.rating}</span>
                    </div>
                  )}
                  <div className="mb-6">
                    <span className="text-3xl font-bold text-gray-900">${Number(quickViewProduct.price).toFixed(2)}</span>
                    {quickViewProduct.originalPrice > quickViewProduct.price && (
                      <>
                        <span className="ml-2 text-lg text-gray-400 line-through">${Number(quickViewProduct.originalPrice).toFixed(2)}</span>
                        <span className="ml-2 px-2 py-1 bg-red-100 text-red-600 rounded-full text-sm">
                          Save ${(Number(quickViewProduct.originalPrice) - Number(quickViewProduct.price)).toFixed(2)}
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      handleAddToCart(quickViewProduct);
                      setQuickViewProduct(null);
                    }}
                    className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-bold hover:opacity-90 transition-opacity"
                  >
                    Add to Cart - ${Number(quickViewProduct.price).toFixed(2)}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default FeaturedProducts;