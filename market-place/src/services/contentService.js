import axiosInstance from '../api/axiosConfig';

const contentService = {
    getPublishedContent: async (type) => {
        const response = await axiosInstance.get('/content', { params: { type } });
        if (!Array.isArray(response.data)) {
            throw new Error('The content API returned an invalid response');
        }
        return response.data;
    }
};

export default contentService;
