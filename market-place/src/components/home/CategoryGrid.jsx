import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import LoadingSpinner from '../common/LoadingSpinner';

const CategoryGrid = ({ categories, loading, error }) => {
  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <p className="py-12 text-center text-red-600" role="alert">
        {error}
      </p>
    );
  }

  if (categories.length === 0) {
    return (
      <p className="py-12 text-center text-gray-600">
        No categories are available yet.
      </p>
    );
  }

  return (
    <section className="py-12">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-gray-900">Shop by Category</h2>
        <p className="mt-3 text-gray-600">Browse categories in our catalog.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/category/${category.slug || category.id}`}
            className="group overflow-hidden rounded-xl bg-white shadow hover:shadow-lg transition-shadow"
          >
            {category.image && (
              <img
                src={category.image}
                alt=""
                className="h-48 w-full object-cover transition-transform group-hover:scale-105"
                loading="lazy"
              />
            )}
            <div className="flex items-center justify-between p-5">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {Number(category.product_count) || 0} products
                </p>
              </div>
              <ArrowRight size={20} className="text-blue-600" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

CategoryGrid.propTypes = {
  categories: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    slug: PropTypes.string,
    image: PropTypes.string,
    product_count: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
  })),
  loading: PropTypes.bool,
  error: PropTypes.string
};

CategoryGrid.defaultProps = {
  categories: [],
  loading: false,
  error: null
};

export default CategoryGrid;
