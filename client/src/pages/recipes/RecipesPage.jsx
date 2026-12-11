import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useShoppingList } from '../../context/ShoppingListContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import recipeService from '../../services/recipeService.js';
import toast from 'react-hot-toast';
import { 
  FaStar, 
  FaClock, 
  FaUtensils, 
  FaSearch, 
  FaFire,
  FaArrowLeft,
  FaArrowRight,
  FaShoppingCart,
  FaUser
} from 'react-icons/fa';
import FollowButton from '../../components/social/FollowButton';

const RecipesPage = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const { addRecipeToShoppingList } = useShoppingList();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    fetchRecipes();
  }, [page]);

  useEffect(() => {
    if (searchQuery === '') {
      setFilteredRecipes(recipes);
    } else {
      const filtered = recipes.filter(recipe =>
        recipe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipe.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredRecipes(filtered);
    }
  }, [searchQuery, recipes]);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const data = await recipeService.getAllRecipes(page);
      console.log('RecipesPage - Approved recipes fetched:', data.recipes?.length);
      if (data.recipes && data.recipes.length > 0) {
        console.log('First recipe image:', data.recipes[0].image);
      }
      setRecipes(data.recipes || []);
      setFilteredRecipes(data.recipes || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Failed to fetch recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToShoppingList = async (recipeId, e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to add to shopping list');
      return;
    }
    await addRecipeToShoppingList(recipeId);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-gray-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-12 h-12 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-14">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-6"
        >
          <div className="inline-flex items-center gap-2 bg-emerald-50 px-3 py-1 rounded-full mb-3">
            <FaFire className="text-emerald-500 text-sm" />
            <span className="text-xs font-medium text-emerald-600">Recipe Collection</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            All{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-600">
              Recipes
            </span>
          </h1>
          <p className="text-gray-500 max-w-2xl mx-auto text-sm">
            Discover delicious approved recipes from our community of home cooks
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6"
        >
          <div className="relative max-w-md mx-auto">
            <input
              type="text"
              placeholder="Search recipes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-2.5 pl-10 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition shadow-sm bg-white text-sm"
            />
            <FaSearch className="absolute left-3 top-3 text-gray-400 text-sm" />
          </div>
        </motion.div>

        {/* Results Count */}
        {searchQuery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center mb-4"
          >
            <p className="text-gray-500 text-sm">
              Found {filteredRecipes.length} recipe{filteredRecipes.length !== 1 ? 's' : ''} matching "{searchQuery}"
            </p>
          </motion.div>
        )}

        {/* Recipes Grid */}
        {filteredRecipes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <FaUtensils className="text-gray-400 text-3xl" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">No approved recipes found</h3>
            <p className="text-gray-500 text-sm">Try adjusting your search or check back later</p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="mt-3 text-emerald-600 hover:text-emerald-700 font-medium text-sm"
              >
                Clear search
              </button>
            )}
          </motion.div>
        ) : (
          <>
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {filteredRecipes.map((recipe) => (
                <RecipeCard 
                  key={recipe._id} 
                  recipe={recipe} 
                  onAddToShoppingList={handleAddToShoppingList}
                  currentUser={user}
                />
              ))}
            </motion.div>

            {/* Pagination */}
            {totalPages > 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex justify-center items-center gap-3 mt-8"
              >
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-emerald-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-sm"
                >
                  <FaArrowLeft className="text-xs" />
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }
                    
                    if (pageNum > 0 && pageNum <= totalPages) {
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                            page === pageNum
                              ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-md'
                              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-emerald-300'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                    return null;
                  })}
                </div>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-emerald-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-sm"
                >
                  Next
                  <FaArrowRight className="text-xs" />
                </button>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Recipe Card Component
const RecipeCard = ({ recipe, onAddToShoppingList, currentUser }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [addingToList, setAddingToList] = useState(false);

  const handleAddToList = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAddingToList(true);
    await onAddToShoppingList(recipe._id, e);
    setAddingToList(false);
  };
  
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
      }}
      whileHover={{ y: -4 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
    >
      <Link to={`/recipes/${recipe._id}`}>
        <div className="relative overflow-hidden h-48 bg-gray-100">
          {recipe.image && recipe.image !== '' && !imgError ? (
            <img 
              src={recipe.image} 
              alt={recipe.name} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full bg-linear-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              <FaUtensils className="text-white text-4xl" />
            </div>
          )}
          
          {/* Rating Badge */}
          <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-0.5 flex items-center gap-1 shadow-md">
            <FaStar className="text-yellow-500 text-xs" />
            <span className="text-xs font-semibold text-gray-700">
              {recipe.averageRating?.toFixed(1) || 'New'}
            </span>
          </div>

          {/* Add to Shopping List Button */}
          <button
            onClick={handleAddToList}
            disabled={addingToList}
            className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1.5 flex items-center gap-1 shadow-md text-emerald-600 hover:text-emerald-700 transition text-xs font-medium disabled:opacity-50"
          >
            <FaShoppingCart className="text-xs" />
            {addingToList ? 'Adding...' : 'Add to List'}
          </button>
          
          {/* Hover Overlay */}
          <div className={`absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent flex items-end justify-center transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
            <span className="text-white text-xs font-medium mb-3 flex items-center gap-1">
              View Recipe
              <FaArrowRight className="text-xs" />
            </span>
          </div>
        </div>
        
        <div className="p-4">
          <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition line-clamp-1">
            {recipe.name}
          </h3>
          
          <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2">
            {recipe.description?.substring(0, 80)}...
          </p>
          
          <div className="flex justify-between items-center pt-2 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-gray-500 text-xs">
                <FaClock className="text-emerald-500 text-xs" />
                <span>{recipe.prepTime + recipe.cookTime} min</span>
              </div>
              <div className="flex items-center gap-1 text-gray-500 text-xs">
                <FaUser className="text-emerald-500 text-xs" />
                <span>{recipe.createdBy?.name?.split(' ')[0] || 'Anonymous'}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {recipe.createdBy && recipe.createdBy._id !== currentUser?._id && (
                <FollowButton 
                  userId={recipe.createdBy._id} 
                  size="small"
                  className="px-2! py-0.5! text-[10px]!"
                  onFollowChange={() => {}}
                />
              )}
              <div className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <FaArrowRight className="text-xs" />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default RecipesPage;