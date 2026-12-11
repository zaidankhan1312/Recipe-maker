import api from './api.js';

const commentService = {
  // Get comments for a recipe
  getComments: async (recipeId, page = 1, limit = 20) => {
    const response = await api.get(`/comments/recipe/${recipeId}?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Get comment count for a recipe
  getCommentCount: async (recipeId) => {
    const response = await api.get(`/comments/recipe/${recipeId}/count`);
    return response.data;
  },

  // Get replies for a comment
  getReplies: async (commentId, page = 1, limit = 20) => {
    const response = await api.get(`/comments/${commentId}/replies?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Add a comment
  addComment: async (recipeId, content, parentComment = null) => {
    const response = await api.post(`/comments/recipe/${recipeId}`, {
      content,
      parentComment,
    });
    return response.data;
  },

  // Edit a comment
  editComment: async (commentId, content) => {
    const response = await api.put(`/comments/${commentId}`, { content });
    return response.data;
  },

  // Delete a comment
  deleteComment: async (commentId) => {
    const response = await api.delete(`/comments/${commentId}`);
    return response.data;
  },

  // Like a comment
  likeComment: async (commentId) => {
    const response = await api.post(`/comments/${commentId}/like`);
    return response.data;
  },
};

export default commentService;