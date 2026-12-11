import api from './api.js';

const statsService = {
  // Get platform statistics
  getPlatformStats: async () => {
    try {
      const response = await api.get('/stats');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch platform stats:', error);
      throw error;
    }
  },

  // Get recent activity
  getRecentActivity: async () => {
    try {
      const response = await api.get('/stats/activity');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch recent activity:', error);
      throw error;
    }
  },

  // Get recipe statistics by category
  getRecipeStatsByCategory: async () => {
    try {
      const response = await api.get('/stats/recipes-by-category');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch recipe stats by category:', error);
      throw error;
    }
  },

  // Get user engagement statistics
  getUserEngagement: async () => {
    try {
      const response = await api.get('/stats/user-engagement');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user engagement:', error);
      throw error;
    }
  },

  // Get top rated recipes
  getTopRatedRecipes: async (limit = 5) => {
    try {
      const response = await api.get(`/stats/top-rated?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch top rated recipes:', error);
      throw error;
    }
  },

  // Get most cooked recipes
  getMostCookedRecipes: async (limit = 5) => {
    try {
      const response = await api.get(`/stats/most-cooked?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch most cooked recipes:', error);
      throw error;
    }
  }
};

export default statsService;