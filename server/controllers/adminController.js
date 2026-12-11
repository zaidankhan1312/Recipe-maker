import User from '../models/User.js';
import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';
import Ingredient from '../models/Ingredient.js';
import Favorite from '../models/Favorite.js';
import CookingHistory from '../models/CookingHistory.js';

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalRecipes = await Recipe.countDocuments();
    const pendingRecipes = await Recipe.countDocuments({ status: 'pending' });
    const approvedRecipes = await Recipe.countDocuments({ status: 'approved' });
    const totalReviews = await Review.countDocuments();
    const reportedReviews = await Review.countDocuments({ isReported: true });
    const totalIngredients = await Ingredient.countDocuments();
    
    // Get recent users
    const recentUsers = await User.find()
      .select('-password')
      .sort('-createdAt')
      .limit(10);
    
    // Get recent pending recipes
    const recentPendingRecipes = await Recipe.find({ status: 'pending' })
      .populate('createdBy', 'name email')
      .sort('-createdAt')
      .limit(10);
    
    res.json({
      stats: {
        totalUsers,
        totalRecipes,
        pendingRecipes,
        approvedRecipes,
        totalReviews,
        reportedReviews,
        totalIngredients,
      },
      recentUsers,
      recentPendingRecipes,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all users (admin only)
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const users = await User.find()
      .select('-password')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await User.countDocuments();
    
    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get single user (admin only)
// @route   GET /api/admin/users/:id
// @access  Private/Admin
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('favorites')
      .populate('cookingHistory');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update user (admin only)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
export const updateUserByAdmin = async (req, res) => {
  try {
    const { name, email, role, isActive } = req.body;
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;
    user.isActive = isActive !== undefined ? isActive : user.isActive;
    
    const updatedUser = await user.save();
    
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      isActive: updatedUser.isActive,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete user (admin only)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUserByAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Delete all user's data
    await Review.deleteMany({ user: req.params.id });
    await Favorite.deleteMany({ user: req.params.id });
    await CookingHistory.deleteMany({ user: req.params.id });
    
    // Delete user's recipes
    await Recipe.deleteMany({ createdBy: req.params.id });
    
    await user.deleteOne();
    
    res.json({ message: 'User and all associated data deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all pending recipes (admin only)
// @route   GET /api/admin/recipes/pending
// @access  Private/Admin
export const getPendingRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ status: 'pending' })
      .populate('createdBy', 'name email')
      .populate('ingredients.ingredient', 'name')
      .sort('-createdAt');
    
    res.json(recipes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Approve recipe (admin only)
// @route   PUT /api/admin/recipes/:id/approve
// @access  Private/Admin
export const approveRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    
    recipe.status = 'approved';
    await recipe.save();
    
    res.json({ message: 'Recipe approved successfully', recipe });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Reject recipe (admin only)
// @route   PUT /api/admin/recipes/:id/reject
// @access  Private/Admin
export const rejectRecipe = async (req, res) => {
  try {
    const { reason } = req.body;
    const recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    
    recipe.status = 'rejected';
    await recipe.save();
    
    res.json({ message: `Recipe rejected. Reason: ${reason || 'No reason provided'}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all reviews (admin only)
// @route   GET /api/admin/reviews
// @access  Private/Admin
export const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('user', 'name email')
      .populate('recipe', 'name')
      .sort('-createdAt');
    
    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete review (admin only)
// @route   DELETE /api/admin/reviews/:id
// @access  Private/Admin
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Update recipe rating
    const recipe = await Recipe.findById(review.recipe);
    if (recipe) {
      const remainingReviews = await Review.find({ recipe: recipe._id });
      if (remainingReviews.length > 0) {
        const totalRating = remainingReviews.reduce((sum, rev) => sum + rev.rating, 0);
        recipe.averageRating = totalRating / remainingReviews.length;
        recipe.totalReviews = remainingReviews.length;
      } else {
        recipe.averageRating = 0;
        recipe.totalReviews = 0;
      }
      await recipe.save();
    }
    
    await review.deleteOne();
    
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};