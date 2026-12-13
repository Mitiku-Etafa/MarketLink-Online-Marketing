import axiosInstance from '../api/axiosConfig';

const supportService = {
    submitMessage: async (message) => {
        const response = await axiosInstance.post('/support/contact', message);
        return response.data;
    }
};

export default supportService;
