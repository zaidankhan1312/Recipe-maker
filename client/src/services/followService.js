import api from './api.js';

const followService = {
  // Follow a user
  followUser: async (userId) => {
    const response = await api.post(`/follow/${userId}`);
    return response.data;
  },

  // Unfollow a user
  unfollowUser: async (userId) => {
    const response = await api.delete(`/follow/${userId}`);
    return response.data;
  },

  // Get user's followers
  getFollowers: async (page = 1, limit = 20) => {
    const response = await api.get(`/follow/followers?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Get users user is following
  getFollowing: async (page = 1, limit = 20) => {
    const response = await api.get(`/follow/following?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Check if following a user
  checkFollowStatus: async (userId) => {
    const response = await api.get(`/follow/status/${userId}`);
    return response.data;
  },

  // Get public followers of a user
  getPublicFollowers: async (userId, page = 1, limit = 20) => {
    const response = await api.get(`/follow/users/${userId}/followers?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Get public following of a user
  getPublicFollowing: async (userId, page = 1, limit = 20) => {
    const response = await api.get(`/follow/users/${userId}/following?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Get follow stats
  getFollowStats: async (userId) => {
    const response = await api.get(`/follow/stats/${userId}`);
    return response.data;
  },
};

export default followService;