const API_BASE_URL = process.env.MARKETLINK_API_URL || 'http://localhost:5000/api';

async function getProducts() {
  const response = await fetch(`${API_BASE_URL}/products`);

  if (!response.ok) {
    throw new Error(`Products API request failed with status ${response.status}`);
  }

  const products = await response.json();
  if (!Array.isArray(products)) {
    throw new Error('Products API returned an invalid response');
  }

  return products;
}

async function showProducts() {
  const products = await getProducts();
  console.log('=== MarketLink Products ===');
  products.forEach((product) => {
    console.log(`${product.id}. ${product.name} - ${product.category_name || product.category || 'Uncategorized'} - $${product.price}`);
  });
}

module.exports = { getProducts, showProducts };

if (require.main === module) {
  showProducts().catch((error) => {
    console.error('Unable to load MarketLink products:', error.message);
    process.exitCode = 1;
  });
}
