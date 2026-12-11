import api from './api.js';

const pantryService = {
  // Get user's pantry
  getPantry: async () => {
    const response = await api.get('/pantry');
    return response.data;
  },

  // Get pantry summary
  getPantrySummary: async () => {
    const response = await api.get('/pantry/summary');
    return response.data;
  },

  // Get expiring soon items
  getExpiringItems: async () => {
    const response = await api.get('/pantry/expiring');
    return response.data;
  },

  // Get low stock items
  getLowStockItems: async () => {
    const response = await api.get('/pantry/low-stock');
    return response.data;
  },

  // Add item to pantry
  addPantryItem: async (itemData) => {
    const response = await api.post('/pantry/item', itemData);
    return response.data;
  },

  // Update pantry item
  updatePantryItem: async (itemId, updates) => {
    const response = await api.put(`/pantry/item/${itemId}`, updates);
    return response.data;
  },

  // Update quantity (add/subtract)
  updateQuantity: async (itemId, change) => {
    const response = await api.patch(`/pantry/item/${itemId}/quantity`, { change });
    return response.data;
  },

  // Delete pantry item
  deletePantryItem: async (itemId) => {
    const response = await api.delete(`/pantry/item/${itemId}`);
    return response.data;
  },

  // Move checked items from shopping list to pantry
  moveFromShoppingListToPantry: async (itemIds) => {
    const response = await api.post('/pantry/move-from-shopping-list', { itemIds });
    return response.data;
  },

  // Clear all pantry items
  clearPantry: async () => {
    const response = await api.delete('/pantry/clear-all');
    return response.data;
  },
};

export default pantryService;