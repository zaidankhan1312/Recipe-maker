import express from 'express';
import {
  getDashboardStats,
  getAllUsers,
  getUserById,
  updateUserByAdmin,
  deleteUserByAdmin,
  getPendingRecipes,
  approveRecipe,
  rejectRecipe,
  getAllReviews,
  deleteReview,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(adminMiddleware);

// Dashboard
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUserByAdmin);
router.delete('/users/:id', deleteUserByAdmin);

// Recipe management
router.get('/recipes/pending', getPendingRecipes);
router.put('/recipes/:id/approve', approveRecipe);
router.put('/recipes/:id/reject', rejectRecipe);

// Review management
router.get('/reviews', getAllReviews);
router.delete('/reviews/:id', deleteReview);

export default router;