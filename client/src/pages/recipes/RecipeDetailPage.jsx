import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext.jsx'
import { useShoppingList } from '../../context/ShoppingListContext.jsx';
import recipeService from '../../services/recipeService.js';
import toast from 'react-hot-toast';
import { 
  FaHeart, 
  FaRegHeart, 
  FaCheckCircle, 
  FaClock, 
  FaUtensils, 
  FaStar, 
  FaUser,
  FaArrowLeft,
  FaShare,
  FaBookmark,
  FaFire,
  FaShoppingBasket,
  FaListUl,
  FaComment,
  FaStarHalfAlt,
  FaShoppingCart
} from 'react-icons/fa';
import FollowButton from '../../components/social/FollowButton';

const RecipeDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { addRecipeToShoppingList } = useShoppingList();
  const [recipe, setRecipe] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [addingToShoppingList, setAddingToShoppingList] = useState(false);

  useEffect(() => {
    fetchRecipe();
  }, [id]);

  const fetchRecipe = async () => {
    try {
      const data = await recipeService.getRecipeById(id);
      setRecipe(data.recipe);
      setReviews(data.reviews);
      
      if (isAuthenticated) {
        const favorites = await recipeService.getMyFavorites();
        setIsFavorite(favorites.some(f => f.recipe?._id === id));
      }
    } catch (error) {
      console.error('Failed to fetch recipe:', error);
      toast.error('Recipe not found');
      navigate('/recipes');
    } finally {
      setLoading(false);
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to review');
      navigate('/login');
      return;
    }
    
    setSubmitting(true);
    try {
      await recipeService.addReview(id, rating, comment);
      toast.success('Review added successfully');
      setComment('');
      setRating(5);
      fetchRecipe();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to save favorites');
      navigate('/login');
      return;
    }
    
    try {
      if (isFavorite) {
        await recipeService.removeFromFavorites(id);
        toast.success('Removed from favorites');
      } else {
        await recipeService.addToFavorites(id);
        toast.success('Added to favorites');
      }
      setIsFavorite(!isFavorite);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleMarkAsCooked = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to mark as cooked');
      navigate('/login');
      return;
    }
    
    try {
      await recipeService.addToCookingHistory(id);
      toast.success('Added to cooking history');
    } catch (error) {
      toast.error('Failed to mark as cooked');
    }
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: recipe.name,
        text: recipe.description,
        url: window.location.href,
      });
    } catch (error) {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  const handleAddToShoppingList = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to shopping list');
      navigate('/login');
      return;
    }
    
    setAddingToShoppingList(true);
    await addRecipeToShoppingList(recipe._id);
    setAddingToShoppingList(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-gray-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-16 h-16 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!recipe) return <div>Recipe not found</div>;

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      {/* Back Button */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Link
          to="/recipes"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 text-gray-700 hover:text-emerald-600 group border border-gray-200"
        >
          <FaArrowLeft className="text-sm group-hover:-translate-x-1 transition-transform" />
          Back to Recipes
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Hero Image Section */}
          <div className="relative h-80 md:h-96 overflow-hidden">
            {recipe.image ? (
              <img 
                src={recipe.image} 
                alt={recipe.name} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center">
                <FaUtensils className="text-white text-8xl" />
              </div>
            )}
            <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent"></div>
            
            {/* Floating Action Buttons */}
            <div className="absolute top-4 right-4 flex gap-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleShare}
                className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-700 hover:text-emerald-600 transition shadow-lg"
              >
                <FaShare />
              </motion.button>
            </div>
          </div>

          <div className="p-6 md:p-8">
            {/* Title and Actions */}
            <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
              <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                  {recipe.name}
                </h1>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-1">
                    <FaStar className="text-yellow-500" />
                    <span className="font-semibold text-gray-700">
                      {recipe.averageRating?.toFixed(1) || 'No ratings'}
                    </span>
                    <span className="text-gray-500 text-sm">
                      ({recipe.totalReviews} reviews)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <FaUser className="text-emerald-500 text-sm" />
                      <span className="text-gray-600 text-sm">by {recipe.createdBy?.name}</span>
                    </div>
                    {recipe.createdBy && recipe.createdBy._id !== user?._id && (
                      <FollowButton 
                        userId={recipe.createdBy._id} 
                        size="small"
                        className="px-3! py-1! text-xs!"
                        onFollowChange={() => {}}
                      />
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3 flex-wrap">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleToggleFavorite}
                  className={`px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 shadow-md ${
                    isFavorite 
                      ? 'bg-linear-to-r from-rose-500 to-pink-500 text-white' 
                      : 'bg-white border-2 border-rose-500 text-rose-500 hover:bg-rose-50'
                  }`}
                >
                  {isFavorite ? <FaHeart /> : <FaRegHeart />}
                  {isFavorite ? 'Favorited' : 'Save'}
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleMarkAsCooked}
                  className="px-5 py-2.5 bg-linear-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-md flex items-center gap-2"
                >
                  <FaCheckCircle />
                  Cooked It!
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAddToShoppingList}
                  disabled={addingToShoppingList}
                  className="px-5 py-2.5 bg-linear-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-md flex items-center gap-2 disabled:opacity-50"
                >
                  <FaShoppingCart />
                  {addingToShoppingList ? 'Adding...' : 'Add to List'}
                </motion.button>
              </div>
            </div>

            {/* Recipe Info Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl p-4 text-center">
                <FaClock className="text-emerald-600 text-xl mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-800">{recipe.prepTime + recipe.cookTime}</p>
                <p className="text-sm text-gray-600">Total Minutes</p>
              </div>
              <div className="bg-linear-to-br from-blue-50 to-cyan-50 rounded-xl p-4 text-center">
                <FaUtensils className="text-blue-600 text-xl mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-800">{recipe.prepTime}</p>
                <p className="text-sm text-gray-600">Prep Time</p>
              </div>
              <div className="bg-linear-to-br from-orange-50 to-amber-50 rounded-xl p-4 text-center">
                <FaFire className="text-orange-600 text-xl mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-800">{recipe.cookTime}</p>
                <p className="text-sm text-gray-600">Cook Time</p>
              </div>
              <div className="bg-linear-to-br from-purple-50 to-pink-50 rounded-xl p-4 text-center">
                <FaShoppingBasket className="text-purple-600 text-xl mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-800">{recipe.servings}</p>
                <p className="text-sm text-gray-600">Servings</p>
              </div>
            </div>

            {/* Description */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                <FaBookmark className="text-emerald-500" />
                Description
              </h2>
              <p className="text-gray-700 leading-relaxed">{recipe.description}</p>
            </div>

            {/* Ingredients */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FaShoppingBasket className="text-emerald-500" />
                Ingredients
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recipe.ingredients?.map((ing, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition"
                  >
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    <span className="text-gray-700">
                      {ing.quantity} {ing.unit} {ing.ingredient?.name}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Instructions */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FaListUl className="text-emerald-500" />
                Instructions
              </h2>
              <div className="bg-gray-50 rounded-xl p-6">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {recipe.instructions}
                </p>
              </div>
            </div>

            {/* Reviews Section */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FaComment className="text-emerald-500" />
                Reviews ({reviews.length})
              </h2>
              
              {isAuthenticated && (
                <form onSubmit={handleAddReview} className="mb-8 p-6 bg-linear-to-r from-gray-50 to-gray-100 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Share Your Experience</h3>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="focus:outline-none"
                        >
                          <FaStar 
                            className={`text-2xl transition ${
                              (hoverRating || rating) >= star 
                                ? 'text-yellow-500' 
                                : 'text-gray-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Comment</label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                      rows="4"
                      placeholder="What did you think about this recipe? Share your experience..."
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-linear-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-md disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
              
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-xl">
                    <FaStarHalfAlt className="text-gray-400 text-5xl mx-auto mb-3" />
                    <p className="text-gray-500">No reviews yet. Be the first to review!</p>
                  </div>
                ) : (
                  reviews.map((review, idx) => (
                    <motion.div
                      key={review._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-5 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center">
                            <FaUser className="text-white text-sm" />
                          </div>
                          <div>
                            <strong className="text-gray-800">{review.user?.name}</strong>
                            <div className="flex items-center gap-1 mt-1">
                              {[...Array(5)].map((_, i) => (
                                <FaStar
                                  key={i}
                                  className={`text-xs ${
                                    i < review.rating ? 'text-yellow-500' : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <small className="text-gray-400 text-sm">
                          {new Date(review.createdAt).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </small>
                      </div>
                      <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeDetailPage;