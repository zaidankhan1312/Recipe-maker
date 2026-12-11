// src/services/adminService.js
import api from './api.js';

const adminService = {
  getDashboardStats: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  getAllUsers: async (page = 1, limit = 20) => {
    const response = await api.get(`/admin/users?page=${page}&limit=${limit}`);
    return response.data;
  },

  getUserById: async (id) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  updateUser: async (id, userData) => {
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  getPendingRecipes: async () => {
    const response = await api.get('/admin/recipes/pending');
    return response.data;
  },

  approveRecipe: async (id) => {
    const response = await api.put(`/admin/recipes/${id}/approve`);
    return response.data;
  },

  rejectRecipe: async (id, reason = '') => {
    const response = await api.put(`/admin/recipes/${id}/reject`, { reason });
    return response.data;
  },

  getAllReviews: async () => {
    const response = await api.get('/admin/reviews');
    return response.data;
  },

  deleteReview: async (id) => {
    const response = await api.delete(`/admin/reviews/${id}`);
    return response.data;
  },
};

export default adminService;