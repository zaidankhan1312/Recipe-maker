import api from './api.js';

const mealPlanService = {
  // Get all meal plans
  getMealPlans: async () => {
    const response = await api.get('/meal-plans');
    return response.data;
  },

  // Get single meal plan
  getMealPlanById: async (id) => {
    const response = await api.get(`/meal-plans/${id}`);
    return response.data;
  },

  // Create meal plan
  createMealPlan: async (data) => {
    const response = await api.post('/meal-plans', data);
    return response.data;
  },

  // Update meal plan
  updateMealPlan: async (id, data) => {
    const response = await api.put(`/meal-plans/${id}`, data);
    return response.data;
  },

  // Delete meal plan
  deleteMealPlan: async (id) => {
    const response = await api.delete(`/meal-plans/${id}`);
    return response.data;
  },

  // Add meal to plan
  addMealToPlan: async (planId, mealData) => {
    const response = await api.post(`/meal-plans/${planId}/meals`, mealData);
    return response.data;
  },

  // Update meal in plan
  updateMealInPlan: async (planId, mealId, data) => {
    const response = await api.put(`/meal-plans/${planId}/meals/${mealId}`, data);
    return response.data;
  },

  // Remove meal from plan
  removeMealFromPlan: async (planId, mealId) => {
    const response = await api.delete(`/meal-plans/${planId}/meals/${mealId}`);
    return response.data;
  },

  // Generate shopping list
  generateShoppingList: async (planId) => {
    const response = await api.post(`/meal-plans/${planId}/shopping-list`);
    return response.data;
  },

  // Copy meal plan
  copyMealPlan: async (planId, name) => {
    const response = await api.post(`/meal-plans/${planId}/copy`, { name });
    return response.data;
  },

  // Get meal plan summary
  getMealPlanSummary: async () => {
    const response = await api.get('/meal-plans/summary');
    return response.data;
  },
};

export default mealPlanService;