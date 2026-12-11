import express from 'express';
import {
  getPantry,
  addPantryItem,
  updatePantryItem,
  deletePantryItem,
  updateQuantity,
  moveFromShoppingListToPantry,
  getPantrySummary,
  getExpiringItems,
  getLowStockItems,
  clearPantry,
} from '../controllers/pantryController.js';
import { protect } from '../middleware/authMiddleware.js';
import { checkUserStatus } from '../middleware/checkUserStatus.js';

const router = express.Router();

// All pantry routes require authentication
router.use(protect);
router.use(checkUserStatus);

// Main routes
router.get('/', getPantry);
router.get('/summary', getPantrySummary);
router.get('/expiring', getExpiringItems);
router.get('/low-stock', getLowStockItems);

// Item management
router.post('/item', addPantryItem);
router.put('/item/:itemId', updatePantryItem);
router.delete('/item/:itemId', deletePantryItem);
router.patch('/item/:itemId/quantity', updateQuantity);

// Shopping list integration
router.post('/move-from-shopping-list', moveFromShoppingListToPantry);

// Clear all
router.delete('/clear-all', clearPantry);

export default router;