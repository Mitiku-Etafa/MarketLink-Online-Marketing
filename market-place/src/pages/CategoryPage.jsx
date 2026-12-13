import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ProductGrid from '../components/products/ProductGrid';
import LoadingSpinner from '../components/common/LoadingSpinner';
import productService from '../services/productService';

const CategoryPage = () => {
  const { categoryId } = useParams();
  const [categoryResult, setCategoryResult] = useState({ key: null, data: null, error: null });
  const [productResult, setProductResult] = useState({ key: null, data: [], error: null });
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    sortBy: 'newest'
  });

  const categoryLoading = categoryResult.key !== categoryId;
  const category = categoryLoading ? null : categoryResult.data;
  const categoryError = categoryLoading ? null : categoryResult.error;
  const productKey = category
    ? JSON.stringify([categoryId, category.slug, filters])
    : null;
  const productsLoading = Boolean(productKey && productResult.key !== productKey);
  const products = productKey && productResult.key === productKey ? productResult.data : [];
  const productsError = productKey && productResult.key === productKey ? productResult.error : null;

  useEffect(() => {
    let active = true;

    productService.getCategories()
      .then(categories => {
        const selectedCategory = categories.find(item =>
          item.slug === categoryId
          || String(item.id) === categoryId
          || item.name.toLowerCase() === categoryId.toLowerCase().replaceAll('-', ' ')
        );

        if (!selectedCategory) {
          throw new Error('Category not found');
        }

        if (active) {
          setCategoryResult({ key: categoryId, data: selectedCategory, error: null });
        }
      })
      .catch(fetchError => {
        console.error('Failed to load category:', fetchError);
        if (active) {
          setCategoryResult({
            key: categoryId,
            data: null,
            error: fetchError.message === 'Category not found'
              ? 'This category does not exist.'
              : 'Could not load this category. Please try again later.'
          });
        }
      });

    return () => {
      active = false;
    };
  }, [categoryId]);

  useEffect(() => {
    if (!category) return undefined;

    const categoryMatchesRoute = category.slug === categoryId
      || String(category.id) === categoryId
      || category.name.toLowerCase() === categoryId.toLowerCase().replaceAll('-', ' ');
    if (!categoryMatchesRoute) return undefined;

    let active = true;

    const params = {
      category: category.slug || category.name,
      sortBy: filters.sortBy
    };
    if (filters.minPrice !== '') params.minPrice = filters.minPrice;
    if (filters.maxPrice !== '') params.maxPrice = filters.maxPrice;

    productService.getProducts(params)
      .then(data => {
        if (active) {
          setProductResult({ key: productKey, data, error: null });
        }
      })
      .catch(fetchError => {
        console.error('Failed to load category products:', fetchError);
        if (active) {
          setProductResult({
            key: productKey,
            data: [],
            error: 'Could not load products. Please try again later.'
          });
        }
      });

    return () => {
      active = false;
    };
  }, [category, categoryId, filters, productKey]);

  if (categoryLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <LoadingSpinner />
      </div>
    );
  }

  if (categoryError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <p className="text-center text-red-600" role="alert">{categoryError}</p>
      </div>
    );
  }

  if (!category) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="relative min-h-72 overflow-hidden bg-gradient-to-r from-gray-900 to-gray-800">
        {category?.image && (
          <img
            src={category.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        )}
        <div className="relative container mx-auto flex min-h-72 items-center px-4 py-12">
          <h1 className="text-4xl font-bold text-white md:text-6xl">{category.name}</h1>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <aside className="h-fit rounded-xl bg-white p-6 shadow-lg lg:w-1/4">
            <h2 className="mb-5 text-xl font-bold text-gray-800">Filter products</h2>
            <div className="space-y-5">
              <label className="block text-sm font-medium text-gray-700">
                Minimum price
                <input
                  type="number"
                  min="0"
                  value={filters.minPrice}
                  onChange={event => setFilters(current => ({ ...current, minPrice: event.target.value }))}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Maximum price
                <input
                  type="number"
                  min="0"
                  value={filters.maxPrice}
                  onChange={event => setFilters(current => ({ ...current, maxPrice: event.target.value }))}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Sort by
                <select
                  value={filters.sortBy}
                  onChange={event => setFilters(current => ({ ...current, sortBy: event.target.value }))}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => setFilters({ minPrice: '', maxPrice: '', sortBy: 'newest' })}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                Clear filters
              </button>
            </div>
          </aside>

          <main className="min-w-0 flex-1">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold text-gray-900">{category.name} products</h2>
              {!productsLoading && (
                <p className="text-sm text-gray-600">{products.length} products</p>
              )}
            </div>

            {productsError ? (
              <p className="rounded-xl bg-red-50 p-6 text-red-700" role="alert">{productsError}</p>
            ) : productsLoading ? (
              <LoadingSpinner />
            ) : products.length > 0 ? (
              <ProductGrid products={products} />
            ) : (
              <div className="rounded-xl bg-white p-12 text-center shadow">
                <h3 className="text-xl font-semibold text-gray-800">No products in this category yet</h3>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
