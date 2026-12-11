// src/services/recipeService.js
import api from './api.js';

const recipeService = {
  getAllRecipes: async (page = 1, limit = 10) => {
    const response = await api.get(`/recipes?page=${page}&limit=${limit}`);
    return response.data;
  },

  getRecipeById: async (id) => {
    const response = await api.get(`/recipes/${id}`);
    return response.data;
  },

  createRecipe: async (recipeData) => {
    // If recipeData is FormData, send as is, otherwise convert to FormData
    let formData;
    if (recipeData instanceof FormData) {
      formData = recipeData;
    } else {
      formData = new FormData();
      Object.keys(recipeData).forEach(key => {
        if (key === 'ingredients') {
          formData.append(key, JSON.stringify(recipeData[key]));
        } else {
          formData.append(key, recipeData[key]);
        }
      });
    }
    
    const response = await api.post('/recipes', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateRecipe: async (id, recipeData) => {
    const response = await api.put(`/recipes/${id}`, recipeData);
    return response.data;
  },

  deleteRecipe: async (id) => {
    const response = await api.delete(`/recipes/${id}`);
    return response.data;
  },

  findRecipesByIngredients: async (ingredientIds, matchMode = 'flexible', minMatchPercentage = 30) => {
    const response = await api.post('/recipes/find-by-ingredients', { 
      ingredientIds,
      matchMode,
      minMatchPercentage
    });
    return response.data;
  },

  advancedSearch: async (searchParams) => {
    const response = await api.post('/recipes/advanced-search', searchParams);
    return response.data;
  },

  addReview: async (id, rating, comment) => {
    const response = await api.post(`/recipes/${id}/reviews`, { rating, comment });
    return response.data;
  },

  addToFavorites: async (id) => {
    const response = await api.post(`/recipes/${id}/favorite`);
    return response.data;
  },

  removeFromFavorites: async (id) => {
    const response = await api.delete(`/recipes/${id}/favorite`);
    return response.data;
  },

  addToCookingHistory: async (id, notes = '') => {
    const response = await api.post(`/recipes/${id}/cook`, { notes });
    return response.data;
  },

  getMyFavorites: async () => {
    const response = await api.get('/recipes/my/favorites');
    return response.data;
  },

  getMyCookingHistory: async () => {
    const response = await api.get('/recipes/my/history');
    return response.data;
  },

  getMyRecipes: async () => {
    const response = await api.get('/recipes/my/recipes');
    return response.data;
  },

  getRecipeSuggestions: async (ingredientIds) => {
    const response = await api.post('/recipes/suggestions', { ingredientIds });
    return response.data;
  },
};

export default recipeService;