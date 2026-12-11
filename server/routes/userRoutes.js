import express from 'express';
import {
  updateProfile,
  getUserDashboard,
  getUserReviews,
  deleteAccount,
  uploadProfileImage
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { checkUserStatus } from '../middleware/checkUserStatus.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Apply protect middleware to all routes
router.use(protect);

// GET routes - NO checkUserStatus (deactivated users can VIEW their data)
router.get('/dashboard', getUserDashboard);
router.get('/reviews', getUserReviews);

// POST/PUT/DELETE routes - WITH checkUserStatus (deactivated users cannot MODIFY)
router.put('/profile', checkUserStatus, upload.single('profilePicture'), updateProfile);
router.post('/upload-profile-image', checkUserStatus, upload.single('profilePicture'), uploadProfileImage);
router.delete('/account', checkUserStatus, deleteAccount);

export default router;