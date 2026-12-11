import User from '../models/User.js';
import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';
import Favorite from '../models/Favorite.js';
import CookingHistory from '../models/CookingHistory.js';
import { uploadToCloudinary } from '../config/cloudinary.js';

// @desc    Update user profile
// @route   PUT /api/user/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Check if email is taken
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }
    
    user.name = name || user.name;
    user.email = email || user.email;
    
    // Handle profile picture upload to Cloudinary
    if (req.file && req.file.buffer) {
      try {
        const result = await uploadToCloudinary(req.file.buffer, 'profile-pictures');
        user.profilePicture = result.secure_url;
      } catch (uploadError) {
        console.error('Profile picture upload failed:', uploadError);
        // Continue without updating profile picture
      }
    }
    
    const updatedUser = await user.save();
    
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      isActive: updatedUser.isActive,
      profilePicture: updatedUser.profilePicture,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Add function for uploading profile image only
export const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: 'No image file provided' });
    }
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const result = await uploadToCloudinary(req.file.buffer, 'profile-pictures');
    user.profilePicture = result.secure_url;
    await user.save();
    
    res.json({
      success: true,
      imageUrl: result.secure_url,
      message: 'Profile picture updated successfully'
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

// @desc    Get user's dashboard data
// @route   GET /api/user/dashboard
// @access  Private
export const getUserDashboard = async (req, res) => {
  try {
    const favoritesCount = await Favorite.countDocuments({ user: req.user._id });
    const historyCount = await CookingHistory.countDocuments({ user: req.user._id });
    const myRecipesCount = await Recipe.countDocuments({ createdBy: req.user._id });
    const myReviewsCount = await Review.countDocuments({ user: req.user._id });
    
    const recentFavorites = await Favorite.find({ user: req.user._id })
      .populate('recipe')
      .sort('-createdAt')
      .limit(5);
    
    const recentHistory = await CookingHistory.find({ user: req.user._id })
      .populate('recipe')
      .sort('-cookedDate')
      .limit(5);
    
    res.json({
      stats: {
        favoritesCount,
        historyCount,
        myRecipesCount,
        myReviewsCount,
      },
      recentFavorites,
      recentHistory,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all reviews by user
// @route   GET /api/user/reviews
// @access  Private
export const getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .populate('recipe', 'name image')
      .sort('-createdAt');
    
    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete user account (soft delete)
// @route   DELETE /api/user/account
// @access  Private
export const deleteAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Soft delete - just deactivate
    user.isActive = false;
    await user.save();
    
    res.json({ message: 'Account deactivated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};