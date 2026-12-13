import axiosInstance from '../api/axiosConfig';

const productService = {
    getProducts: async (params = {}) => {
        try {
            const response = await axiosInstance.get('/products', { params });
            if (!Array.isArray(response.data)) {
                throw new Error('The products API returned an invalid response');
            }
            return response.data.map(product => normalizeProduct(product));
        } catch (error) {
            console.error('Error fetching products:', error);
            throw error;
        }
    },

    getProductById: async (id) => {
        try {
            const response = await axiosInstance.get(`/products/${id}`);
            return normalizeProduct(response.data);
        } catch (error) {
            console.warn(`Could not load product ${id} from the API; checking the local catalog:`, error.message);
            const products = await productService.getProducts();
            const product = products.find(item => String(item.id) === String(id));

            if (!product) {
                throw error;
            }

            return normalizeProduct(product);
        }
    },

    createProduct: async (productData) => {
        try {
            const response = await axiosInstance.post('/products', productData);
            return response.data;
        } catch (error) {
            console.error('Error creating product:', error);
            throw error;
        }
    },

    getCategories: async () => {
        try {
            const response = await axiosInstance.get('/products/categories');
            if (!Array.isArray(response.data)) {
                throw new Error('The categories API returned an invalid response');
            }
            return response.data.map(category => ({
                ...category,
                image: category.image_url ? normalizeImageUrl(category.image_url) : null
            }));
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw error;
        }
    },

    createCategory: async (categoryData) => {
        try {
            const response = await axiosInstance.post('/products/categories', categoryData);
            return response.data;
        } catch (error) {
            console.error('Error creating category:', error);
            throw error;
        }
    },

    updateCategory: async (id, categoryData) => {
        try {
            const response = await axiosInstance.put(`/products/categories/${id}`, categoryData);
            return response.data;
        } catch (error) {
            console.error('Error updating category:', error);
            throw error;
        }
    },

    deleteCategory: async (id) => {
        try {
            const response = await axiosInstance.delete(`/products/categories/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting category:', error);
            throw error;
        }
    },

    uploadImage: async (formData) => {
        try {
            const response = await axiosInstance.post('/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error uploading image:', error);
            throw error;
        }
    },

    searchProducts: async (params) => {
        try {
            const response = await axiosInstance.get('/products', { params });
            return response.data.map(product => normalizeProduct(product));
        } catch (error) {
            console.error('Error searching products:', error);
            throw error;
        }
    },

    getSellerProducts: async () => {
        try {
            const response = await axiosInstance.get('/products/seller');
            return response.data.map(product => normalizeProduct(product));
        } catch (error) {
            console.error('Error fetching seller products:', error);
            throw error.response?.data || { message: 'Failed to fetch your products' };
        }
    },

    updateProduct: async (id, productData) => {
        try {
            const response = await axiosInstance.put(`/products/${id}`, productData);
            return response.data;
        } catch (error) {
            console.error('Error updating product:', error);
            throw error.response?.data || { message: 'Failed to update product' };
        }
    },

    deleteProduct: async (id) => {
        try {
            const response = await axiosInstance.delete(`/products/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting product:', error);
            throw error.response?.data || { message: 'Failed to delete product' };
        }
    },

    normalizeProduct
};

const normalizeImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    // Handle cases where path might be stored with or without leading slash
    const cleanPath = url.startsWith('/') ? url : `/${url}`;
    // If it starts with /uploads, it's a backend file
    if (cleanPath.startsWith('/uploads')) {
        return `http://localhost:5000${cleanPath}`;
    }
    return url;
};

const normalizeProduct = (product) => {
    const mainImage = normalizeImageUrl(product.image_url || product.image);
    return {
        ...product,
        image: mainImage,
        images: Array.isArray(product.image_url)
            ? product.image_url.map(url => normalizeImageUrl(url))
            : [mainImage],
        category: product.category_name || product.category
    };
};

export default productService;
