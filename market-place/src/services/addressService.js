import axiosInstance from '../api/axiosConfig';

const addressService = {
    getAddresses: async () => {
        const response = await axiosInstance.get('/addresses');
        if (!Array.isArray(response.data)) {
            throw new Error('The saved addresses API returned an invalid response');
        }
        return response.data;
    },

    createAddress: async (address) => {
        const response = await axiosInstance.post('/addresses', address);
        return response.data;
    },

    updateAddress: async (id, address) => {
        const response = await axiosInstance.put(`/addresses/${id}`, address);
        return response.data;
    },

    deleteAddress: async (id) => {
        const response = await axiosInstance.delete(`/addresses/${id}`);
        return response.data;
    }
};

export default addressService;
