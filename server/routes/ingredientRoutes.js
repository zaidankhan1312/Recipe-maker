// ingredientRoutes.js - UPDATED
import express from 'express';
import {
  getAvailableIngredients,
  getAllIngredients,
  createIngredient,
  updateIngredient,
  deleteIngredient,
  searchIngredients, // Add this
} from '../controllers/ingredientController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Public routes (no authentication needed)
router.get('/', getAvailableIngredients);
router.get('/search', searchIngredients); // Add search endpoint

// Admin only routes (keep these)
router.get('/all', protect, adminMiddleware, getAllIngredients);
router.post('/', protect, adminMiddleware, createIngredient);
router.put('/:id', protect, adminMiddleware, updateIngredient);
router.delete('/:id', protect, adminMiddleware, deleteIngredient);

export default router;