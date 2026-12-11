import Recipe from '../models/Recipe.js';
import Ingredient from '../models/Ingredient.js';
import User from '../models/User.js';
import Review from '../models/Review.js';

// @desc    Get platform statistics
// @route   GET /api/stats
// @access  Public
export const getPlatformStats = async (req, res) => {
  try {
    // Get total approved recipes
    const totalRecipes = await Recipe.countDocuments({ status: 'approved' });
    
    // Get total pending recipes
    const pendingRecipes = await Recipe.countDocuments({ status: 'pending' });
    
    // Get total ingredients
    const totalIngredients = await Ingredient.countDocuments();
    
    // Get total users
    const totalUsers = await User.countDocuments();
    
    // Get total reviews
    const totalReviews = await Review.countDocuments();
    
    // Get average rating across all recipes
    const recipes = await Recipe.find({ status: 'approved', averageRating: { $gt: 0 } });
    const avgRating = recipes.length > 0 
      ? (recipes.reduce((sum, r) => sum + (r.averageRating || 0), 0) / recipes.length).toFixed(1)
      : 0;
    
    // Get most popular ingredients (ingredients used in most recipes)
    const popularIngredients = await Recipe.aggregate([
      { $match: { status: 'approved' } },
      { $unwind: '$ingredients' },
      { $group: { _id: '$ingredients.ingredient', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'ingredients',
          localField: '_id',
          foreignField: '_id',
          as: 'ingredientInfo'
        }
      },
      { $unwind: '$ingredientInfo' },
      { $project: { name: '$ingredientInfo.name', count: 1 } }
    ]);
    
    res.json({
      success: true,
      data: {
        totalRecipes,
        pendingRecipes,
        totalIngredients,
        totalUsers,
        totalReviews,
        averageRating: avgRating,
        popularIngredients: popularIngredients.map(p => ({ name: p.name, count: p.count }))
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get recent activity
// @route   GET /api/stats/activity
// @access  Public
export const getRecentActivity = async (req, res) => {
  try {
    // Get recent recipes
    const recentRecipes = await Recipe.find({ status: 'approved' })
      .sort('-createdAt')
      .limit(5)
      .populate('createdBy', 'name');
    
    // Get recent reviews
    const recentReviews = await Review.find()
      .sort('-createdAt')
      .limit(5)
      .populate('user', 'name')
      .populate('recipe', 'name');
    
    const activity = [
      ...recentRecipes.map(r => ({
        type: 'recipe',
        title: `New recipe added: ${r.name}`,
        user: r.createdBy?.name || 'Anonymous',
        time: r.createdAt
      })),
      ...recentReviews.map(r => ({
        type: 'review',
        title: `${r.user?.name} reviewed ${r.recipe?.name}`,
        rating: r.rating,
        time: r.createdAt
      }))
    ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5);
    
    res.json({
      success: true,
      data: activity
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};