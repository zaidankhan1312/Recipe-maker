import express from 'express';
import {
  getProfile,
  getUserRecipes,
  updateBio,
  togglePrivacy,
  getProfileStats,
} from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/:userId', getProfile);
router.get('/:userId/recipes', getUserRecipes);
router.get('/:userId/stats', getProfileStats);

// Protected routes
router.use(protect);
router.put('/bio', updateBio);
router.put('/privacy', togglePrivacy);

export default router;