import api from './api.js';

const profileService = {
  // Get user profile
  getProfile: async (userId) => {
    const response = await api.get(`/profile/${userId}`);
    return response.data;
  },

  // Get user's recipes
  getUserRecipes: async (userId, page = 1, limit = 10) => {
    const response = await api.get(`/profile/${userId}/recipes?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Get profile stats
  getProfileStats: async (userId) => {
    const response = await api.get(`/profile/${userId}/stats`);
    return response.data;
  },

  // Update bio
  updateBio: async (data) => {
    const response = await api.put('/profile/bio', data);
    return response.data;
  },

  // Toggle privacy
  togglePrivacy: async (isPrivate) => {
    const response = await api.put('/profile/privacy', { isPrivate });
    return response.data;
  },
};

export default profileService;