import api from './api.js';

const feedService = {
  // Get personalized feed
  getFeed: async (page = 1, limit = 10, sortBy = 'latest') => {
    const response = await api.get(`/feed?page=${page}&limit=${limit}&sortBy=${sortBy}`);
    return response.data;
  },

  // Get popular recipes (public)
  getPopularFeed: async (page = 1, limit = 10) => {
    const response = await api.get(`/feed/popular?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Get feed suggestions
  getFeedSuggestions: async (limit = 5) => {
    const response = await api.get(`/feed/suggestions?limit=${limit}`);
    return response.data;
  },
};

export default feedService;