import express from 'express';
import {
  getRecipes,
  getRecipeById,
  findRecipesByIngredients,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  addReview,
  saveToFavorites,
  removeFromFavorites,
  addToCookingHistory,
  getMyFavorites,
  getMyCookingHistory,
  getMyRecipes,
  advancedRecipeSearch,
  getRecipeSuggestions,
  uploadRecipeImage
} from '../controllers/recipeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { checkUserStatus } from '../middleware/checkUserStatus.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Public routes
router.get('/', getRecipes);
router.post('/find-by-ingredients', findRecipesByIngredients);
router.post('/advanced-search', advancedRecipeSearch);
router.get('/:id', getRecipeById);
router.post('/suggestions', getRecipeSuggestions);

// Image upload route (requires active user)
router.post('/upload-image', protect, checkUserStatus, upload.single('image'), uploadRecipeImage);

// Protected routes (require login)
// GET routes - NO checkUserStatus (deactivated users can VIEW their data)
router.get('/my/favorites', protect, getMyFavorites);
router.get('/my/history', protect, getMyCookingHistory);
router.get('/my/recipes', protect, getMyRecipes);

// POST/PUT/DELETE routes - WITH checkUserStatus (deactivated users cannot MODIFY)
router.post('/', protect, checkUserStatus, upload.single('image'), createRecipe);
router.put('/:id', protect, checkUserStatus, updateRecipe);
router.delete('/:id', protect, checkUserStatus, adminMiddleware, deleteRecipe);

// Reviews
router.post('/:id/reviews', protect, checkUserStatus, addReview);

// Favorites
router.post('/:id/favorite', protect, checkUserStatus, saveToFavorites);
router.delete('/:id/favorite', protect, checkUserStatus, removeFromFavorites);

// Cooking history
router.post('/:id/cook', protect, checkUserStatus, addToCookingHistory);

export default router;