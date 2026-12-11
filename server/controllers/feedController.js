import Recipe from '../models/Recipe.js';
import Follow from '../models/Follow.js';
import User from '../models/User.js';

// Helper function to get feed suggestions (internal use only)
const getSuggestions = async (userId, followingIds) => {
  try {
    const limit = 5;
    const suggestions = await User.aggregate([
      { $match: { _id: { $nin: followingIds, $ne: userId }, isActive: true } },
      {
        $lookup: {
          from: 'recipes',
          localField: '_id',
          foreignField: 'createdBy',
          as: 'recipes',
        },
      },
      {
        $addFields: {
          recipeCount: { $size: '$recipes' },
          totalReviews: { $sum: '$recipes.totalReviews' },
        },
      },
      { $sort: { totalReviews: -1, recipeCount: -1 } },
      { $limit: limit },
      { $project: { name: 1, profilePicture: 1, bio: 1, recipeCount: 1 } },
    ]);

    return suggestions;
  } catch (error) {
    console.error('Get suggestions error:', error);
    return [];
  }
};

// @desc    Get personalized recipe feed
// @route   GET /api/feed
// @access  Private
export const getFeed = async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'latest' } = req.query;
    const userId = req.user._id;

    // Get list of users the current user follows
    const following = await Follow.find({ follower: userId })
      .select('following');

    const followingIds = following.map(f => f.following);

    // Check if user is following anyone
    const isFollowingAnyone = followingIds.length > 0;

    // Build sort object
    let sortObj = { createdAt: -1 };
    if (sortBy === 'popular') {
      sortObj = { totalReviews: -1, averageRating: -1 };
    } else if (sortBy === 'trending') {
      sortObj = { createdAt: -1, totalReviews: -1 };
    }

    let recipes = [];
    let total = 0;

    // Only get recipes from people the user follows (not including own recipes)
    if (isFollowingAnyone) {
      // Get recipes ONLY from followed users (excluding own recipes)
      recipes = await Recipe.find({
        createdBy: { $in: followingIds },
        status: 'approved',
      })
        .populate('createdBy', 'name profilePicture')
        .populate('ingredients.ingredient', 'name')
        .sort(sortObj)
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));

      total = await Recipe.countDocuments({
        createdBy: { $in: followingIds },
        status: 'approved',
      });
    }

    // Get feed suggestions (users to follow) - ALWAYS return this
    const suggestions = await getSuggestions(userId, followingIds);

    // If not following anyone, return empty recipes with suggestions
    if (!isFollowingAnyone) {
      return res.json({
        success: true,
        recipes: [],
        totalPages: 0,
        currentPage: parseInt(page),
        total: 0,
        isFallback: true,
        message: 'Follow some users to see their recipes here',
        suggestions,
      });
    }

    res.json({
      success: true,
      recipes,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
      suggestions,
    });
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Get feed suggestions (users to follow) - API endpoint
// @route   GET /api/feed/suggestions
// @access  Private
export const getFeedSuggestionsAPI = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 5 } = req.query;

    // Get users the current user follows
    const following = await Follow.find({ follower: userId })
      .select('following');
    const followingIds = following.map(f => f.following);
    
    // Exclude followed users and self
    const excludeIds = [...followingIds, userId];

    // Get users who create popular recipes, excluding already followed
    const suggestions = await User.aggregate([
      { $match: { _id: { $nin: excludeIds }, isActive: true } },
      {
        $lookup: {
          from: 'recipes',
          localField: '_id',
          foreignField: 'createdBy',
          as: 'recipes',
        },
      },
      {
        $addFields: {
          recipeCount: { $size: '$recipes' },
          totalReviews: { $sum: '$recipes.totalReviews' },
        },
      },
      { $sort: { totalReviews: -1, recipeCount: -1 } },
      { $limit: parseInt(limit) },
      { $project: { name: 1, profilePicture: 1, bio: 1, recipeCount: 1 } },
    ]);

    res.json({
      success: true,
      suggestions,
    });
  } catch (error) {
    console.error('Get feed suggestions error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Get popular recipes (public feed)
// @route   GET /api/feed/popular
// @access  Public
export const getPopularFeed = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const recipes = await Recipe.find({ status: 'approved' })
      .populate('createdBy', 'name profilePicture')
      .populate('ingredients.ingredient', 'name')
      .sort({ totalReviews: -1, averageRating: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Recipe.countDocuments({ status: 'approved' });

    res.json({
      success: true,
      recipes,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    console.error('Get popular feed error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};