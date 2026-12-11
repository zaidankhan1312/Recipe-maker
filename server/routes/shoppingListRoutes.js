import express from 'express';
import {
  getShoppingList,
  addRecipeToShoppingList,
  addRecipesToShoppingList,
  addCustomItem,
  updateShoppingListItem,
  toggleItemChecked,
  deleteShoppingListItem,
  clearCheckedItems,
  clearAllItems,
  updateShoppingListName,
  getShoppingListSummary,
  moveCheckedToPantry
} from '../controllers/shoppingListController.js';
import { protect } from '../middleware/authMiddleware.js';
import { checkUserStatus } from '../middleware/checkUserStatus.js';

const router = express.Router();

// All shopping list routes require authentication
router.use(protect);
router.use(checkUserStatus);

// Main routes
router.get('/', getShoppingList);
router.get('/summary', getShoppingListSummary);
router.put('/name', updateShoppingListName);

// Item management
router.post('/add-recipe', addRecipeToShoppingList);
router.post('/add-recipes', addRecipesToShoppingList);
router.post('/item', addCustomItem);
router.put('/item/:itemId', updateShoppingListItem);
router.patch('/item/:itemId/toggle', toggleItemChecked);
router.delete('/item/:itemId', deleteShoppingListItem);
router.post('/move-to-pantry', moveCheckedToPantry);
// Clear routes
router.delete('/clear-checked', clearCheckedItems);
router.delete('/clear-all', clearAllItems);

export default router;