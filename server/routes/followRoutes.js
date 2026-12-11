import express from 'express';
import {
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  checkFollowStatus,
  getPublicFollowers,
  getPublicFollowing,
  getFollowStats,
} from '../controllers/followController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected routes
router.use(protect);

// Follow/Unfollow
router.post('/:userId', followUser);
router.delete('/:userId', unfollowUser);

// Get followers/following
router.get('/followers', getFollowers);
router.get('/following', getFollowing);
router.get('/status/:userId', checkFollowStatus);

// Public routes (no auth required)
router.get('/users/:userId/followers', getPublicFollowers);
router.get('/users/:userId/following', getPublicFollowing);
router.get('/stats/:userId', getFollowStats);

export default router;