import express from 'express';
import {
  getFeed,
  getFeedSuggestionsAPI,
  getPopularFeed,
} from '../controllers/feedController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/popular', getPopularFeed);

// Protected routes
router.use(protect);
router.get('/', getFeed);
router.get('/suggestions', getFeedSuggestionsAPI);

export default router;