import axiosInstance from '../api/axiosConfig';

const cartService = {
    getCart: async () => {
        const response = await axiosInstance.get('/cart');
        if (!Array.isArray(response.data)) {
            throw new Error('The cart API returned an invalid response');
        }
        return response.data;
    },

    addItem: async (productId, quantity = 1) => {
        const response = await axiosInstance.post('/cart/items', { productId, quantity });
        return response.data;
    },

    setQuantity: async (productId, quantity) => {
        const response = await axiosInstance.put(`/cart/items/${productId}`, { quantity });
        return response.data;
    },

    removeItem: async (productId) => {
        const response = await axiosInstance.delete(`/cart/items/${productId}`);
        return response.data;
    },

    clear: async () => {
        const response = await axiosInstance.delete('/cart');
        return response.data;
    },

    syncGuestCart: async (syncId, items) => {
        const response = await axiosInstance.post('/cart/sync', { syncId, items });
        return response.data;
    },

    saveForLater: async (productId) => {
        const response = await axiosInstance.post(`/cart/items/${productId}/save-for-later`);
        return response.data;
    }
};

export default cartService;