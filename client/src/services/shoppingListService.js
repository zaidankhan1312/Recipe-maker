import api from './api.js';

const shoppingListService = {
  // Get user's shopping list
  getShoppingList: async () => {
    const response = await api.get('/shopping-list');
    return response.data;
  },

  // Get shopping list summary by category
  getShoppingListSummary: async () => {
    const response = await api.get('/shopping-list/summary');
    return response.data;
  },

  // Add recipe to shopping list
  addRecipeToShoppingList: async (recipeId, consolidate = true) => {
    const response = await api.post('/shopping-list/add-recipe', { recipeId, consolidate });
    return response.data;
  },

  // Add multiple recipes to shopping list
  addRecipesToShoppingList: async (recipeIds, consolidate = true) => {
    const response = await api.post('/shopping-list/add-recipes', { recipeIds, consolidate });
    return response.data;
  },

  // Add custom item
  addCustomItem: async (itemData) => {
    const response = await api.post('/shopping-list/item', itemData);
    return response.data;
  },

  // Update shopping list item
  updateShoppingListItem: async (itemId, updates) => {
    const response = await api.put(`/shopping-list/item/${itemId}`, updates);
    return response.data;
  },

  // Toggle item checked status
  toggleItemChecked: async (itemId) => {
    const response = await api.patch(`/shopping-list/item/${itemId}/toggle`);
    return response.data;
  },

  // Delete shopping list item
  deleteShoppingListItem: async (itemId) => {
    const response = await api.delete(`/shopping-list/item/${itemId}`);
    return response.data;
  },

  // Clear all checked items
  clearCheckedItems: async () => {
    const response = await api.delete('/shopping-list/clear-checked');
    return response.data;
  },

  // Clear entire shopping list
  clearAllItems: async () => {
    const response = await api.delete('/shopping-list/clear-all');
    return response.data;
  },

  // Update shopping list name
  updateShoppingListName: async (name) => {
    const response = await api.put('/shopping-list/name', { name });
    return response.data;
  },


  moveCheckedToPantry: async () => {
  const response = await api.post('/shopping-list/move-to-pantry');
  return response.data;
},
};

export default shoppingListService;