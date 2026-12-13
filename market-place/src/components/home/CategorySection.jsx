import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

const CategorySection = ({ categories }) => {
  const featuredCategories = [...categories]
    .sort((left, right) => Number(right.product_count || 0) - Number(left.product_count || 0))
    .slice(0, 3);

  if (featuredCategories.length === 0) return null;

  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Featured Categories
          </h2>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {featuredCategories.map((category) => (
            <Link
              key={category.id}
              to={`/category/${category.slug || category.id}`}
              className="overflow-hidden rounded-xl bg-white shadow-lg transition-shadow hover:shadow-xl"
            >
              {category.image && (
                <img
                  src={category.image}
                  alt=""
                  className="h-48 w-full object-cover"
                  loading="lazy"
                />
              )}
              <div className="flex items-center justify-between p-6">
                <h3 className="text-xl font-bold text-gray-900">{category.name}</h3>
                <span className="text-sm text-gray-500">
                  {Number(category.product_count) || 0} products
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

CategorySection.propTypes = {
  categories: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    slug: PropTypes.string,
    image: PropTypes.string,
    product_count: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
  })).isRequired
};

export default CategorySection;
