import api from './api.js';

const aboutService = {
  getAboutData: async () => {
    const response = await api.get('/about');
    return response.data;
  },
};

export default aboutService;