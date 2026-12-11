import User from '../models/User.js';
import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';
import Ingredient from '../models/Ingredient.js';

// @desc    Get about page data
// @route   GET /api/about
// @access  Public
export const getAboutData = async (req, res) => {
  try {
    // Get total counts from database
    const [totalUsers, totalRecipes, totalReviews, totalIngredients] = await Promise.all([
      User.countDocuments(),
      Recipe.countDocuments({ status: 'approved' }),
      Review.countDocuments(),
      Ingredient.countDocuments(),
    ]);

    // Get top 5 most active users (by recipe count)
    const topUsers = await User.aggregate([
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
        },
      },
      { $sort: { recipeCount: -1 } },
      { $limit: 5 },
      { $project: { name: 1, profilePicture: 1, recipeCount: 1, bio: 1 } },
    ]);

    // Get top 5 most popular recipes
    const popularRecipes = await Recipe.find({ status: 'approved' })
      .sort({ totalReviews: -1, averageRating: -1 })
      .limit(5)
      .populate('createdBy', 'name profilePicture')
      .select('name image averageRating totalReviews createdBy');

    // Get recent activity (last 10 actions)
    const recentRecipes = await Recipe.find({ status: 'approved' })
      .sort('-createdAt')
      .limit(5)
      .populate('createdBy', 'name')
      .select('name createdAt createdBy');

    const recentReviews = await Review.find()
      .sort('-createdAt')
      .limit(5)
      .populate('user', 'name')
      .populate('recipe', 'name')
      .select('rating comment createdAt user recipe');

    // Get category distribution
    const categoryStats = await Ingredient.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Get total pending recipes
    const pendingRecipes = await Recipe.countDocuments({ status: 'pending' });

    // Calculate average rating across all recipes
    const avgRatingResult = await Recipe.aggregate([
      { $match: { status: 'approved', averageRating: { $gt: 0 } } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$averageRating' },
        },
      },
    ]);

    const averageRating = avgRatingResult.length > 0 
      ? parseFloat(avgRatingResult[0].avgRating.toFixed(1))
      : 0;

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalRecipes,
          totalReviews,
          totalIngredients,
          pendingRecipes,
          averageRating,
        },
        topUsers: topUsers.map(user => ({
          _id: user._id,
          name: user.name,
          profilePicture: user.profilePicture,
          recipeCount: user.recipeCount,
          bio: user.bio,
        })),
        popularRecipes: popularRecipes.map(recipe => ({
          _id: recipe._id,
          name: recipe.name,
          image: recipe.image,
          averageRating: recipe.averageRating,
          totalReviews: recipe.totalReviews,
          createdBy: recipe.createdBy,
        })),
        recentActivity: {
          recipes: recentRecipes.map(r => ({
            _id: r._id,
            name: r.name,
            user: r.createdBy?.name || 'Anonymous',
            time: r.createdAt,
          })),
          reviews: recentReviews.map(r => ({
            _id: r._id,
            user: r.user?.name || 'Anonymous',
            recipe: r.recipe?.name || 'Unknown Recipe',
            rating: r.rating,
            comment: r.comment,
            time: r.createdAt,
          })),
        },
        categoryStats,
      },
    });
  } catch (error) {
    console.error('Get about data error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};