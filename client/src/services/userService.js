// src/services/userService.js
import api from './api.js';

const userService = {
  updateProfile: async (profileData) => {
    const response = await api.put('/user/profile', profileData);
    return response.data;
  },

  getDashboard: async () => {
    const response = await api.get('/user/dashboard');
    return response.data;
  },

  getUserReviews: async () => {
    const response = await api.get('/user/reviews');
    return response.data;
  },

  deleteAccount: async () => {
    const response = await api.delete('/user/account');
    return response.data;
  },
};

export default userService;