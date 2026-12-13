import axiosInstance from '../api/axiosConfig';

const wishlistService = {
    getWishlist: async () => {
        const response = await axiosInstance.get('/wishlist');
        if (!Array.isArray(response.data)) {
            throw new Error('The wishlist API returned an invalid response');
        }
        return response.data;
    },

    addItem: async (productId) => {
        const response = await axiosInstance.post('/wishlist/items', { productId });
        return response.data;
    },

    removeItem: async (productId) => {
        const response = await axiosInstance.delete(`/wishlist/items/${productId}`);
        return response.data;
    },

    clear: async () => {
        const response = await axiosInstance.delete('/wishlist');
        return response.data;
    },

    moveToCart: async (productId) => {
        const response = await axiosInstance.post(`/wishlist/items/${productId}/move-to-cart`);
        return response.data;
    }
};

export default wishlistService;
