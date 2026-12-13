import axiosInstance from '../api/axiosConfig';
import productService from './productService';

const sellerService = {
    getSellers: async () => {
        const response = await axiosInstance.get('/sellers');
        if (!Array.isArray(response.data)) {
            throw new Error('The sellers API returned an invalid response');
        }
        return response.data;
    },

    getStore: async (sellerId) => {
        const response = await axiosInstance.get(`/sellers/${encodeURIComponent(sellerId)}`);
        const store = response.data;
        if (!store?.seller || !Array.isArray(store.products)) {
            throw new Error('The seller store API returned an invalid response');
        }
        return {
            ...store,
            products: store.products.map(productService.normalizeProduct)
        };
    }
};

export default sellerService;
