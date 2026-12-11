// src/services/ingredientService.js
import api from './api.js';

const ingredientService = {
  getAvailableIngredients: async () => {
    const response = await api.get('/ingredients');
    return response.data;
  },

  getAllIngredients: async () => {
    const response = await api.get('/ingredients/all');
    return response.data;
  },

  createIngredient: async (ingredientData) => {
    const response = await api.post('/ingredients', ingredientData);
    return response.data;
  },

  updateIngredient: async (id, ingredientData) => {
    const response = await api.put(`/ingredients/${id}`, ingredientData);
    return response.data;
  },

  deleteIngredient: async (id) => {
    const response = await api.delete(`/ingredients/${id}`);
    return response.data;
  },
};

export default ingredientService;