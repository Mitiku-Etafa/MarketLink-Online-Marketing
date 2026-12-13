import React, { useState, useCallback } from 'react';
import ProductGrid from './ProductGrid';
import ProductFilters from './ProductFilters';
import Pagination from '../ui/Pagination';
import LoadingSpinner from '../common/LoadingSpinner';
import { useCart } from '../../context/CartContext';
import productService from '../../services/productService';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({});
  const [error, setError] = useState(null);
  const { addToCart } = useCart();
  const productsPerPage = 12;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await productService.getProducts(filters);
      setProducts(data);
    } catch (fetchError) {
      console.error('Failed to load products:', fetchError);
      setError('Could not load products. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  React.useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleAddToCart = (product) => {
    addToCart(product);
    // Show success toast
  };

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="p-8 text-center" role="alert">
        <p className="mb-4 text-red-600">{error}</p>
        <button type="button" onClick={fetchProducts} className="text-blue-600 hover:underline">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="products-page">
      <div className="page-header">
        <h1>Products</h1>
        <p>Browse our collection</p>
      </div>

      <div className="products-container">
        <aside className="filters-sidebar">
          <ProductFilters 
            filters={filters} 
            onFilterChange={setFilters} 
          />
        </aside>

        <main className="products-main">
          <ProductGrid 
            products={currentProducts}
            onAddToCart={handleAddToCart}
          />
          
          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(products.length / productsPerPage)}
            onPageChange={setCurrentPage}
          />
        </main>
      </div>
    </div>
  );
};

export default ProductsPage;