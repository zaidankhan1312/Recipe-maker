// src/pages/recipes/FindByIngredientsPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ingredientService from '../../services/ingredientService.js';
import recipeService from '../../services/recipeService.js';
import toast from 'react-hot-toast';
import { 
  FaSearch, 
  FaUtensils, 
  FaClock, 
  FaStar, 
  FaFilter,
  FaTimes,
  FaArrowRight,
  FaCheckCircle,
  FaFire,
  FaSlidersH,
  FaPercentage,
  FaSortAmountDown,
  FaTags
} from 'react-icons/fa';

const FindByIngredientsPage = () => {
  const [ingredients, setIngredients] = useState([]);
  const [filteredIngredients, setFilteredIngredients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [matchingRecipes, setMatchingRecipes] = useState([]);
  const [searching, setSearching] = useState(false);
  const [matchMode, setMatchMode] = useState('flexible');
  const [minMatchPercentage, setMinMatchPercentage] = useState(30);
  const [sortBy, setSortBy] = useState('matchPercentage');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchIngredients();
  }, []);

  useEffect(() => {
    if (searchTerm === '') {
      setFilteredIngredients(ingredients);
    } else {
      const filtered = ingredients.filter(ingredient =>
        ingredient.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredIngredients(filtered);
    }
  }, [searchTerm, ingredients]);

  const fetchIngredients = async () => {
    try {
      const data = await ingredientService.getAvailableIngredients();
      setIngredients(data);
      setFilteredIngredients(data);
    } catch (error) {
      console.error('Failed to fetch ingredients:', error);
      toast.error('Failed to load ingredients');
    }
  };

  const handleIngredientToggle = (ingredientId) => {
    setSelectedIngredients(prev =>
      prev.includes(ingredientId)
        ? prev.filter(id => id !== ingredientId)
        : [...prev, ingredientId]
    );
  };

  const handleSearch = async () => {
    if (selectedIngredients.length === 0) {
      toast.error('Please select at least one ingredient');
      return;
    }
    
    setSearching(true);
    try {
      const data = await recipeService.findRecipesByIngredients(
        selectedIngredients, 
        matchMode, 
        minMatchPercentage
      );
      setMatchingRecipes(data.recipes || []);
      
      if (data.recipes?.length === 0) {
        toast.error('No recipes found. Try a different match mode or add more ingredients!');
      } else {
        toast.success(`Found ${data.recipes?.length} delicious recipes!`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to find recipes');
      setMatchingRecipes([]);
    } finally {
      setSearching(false);
    }
  };

  const getMatchModeDescription = (mode) => {
    const descriptions = {
      strict: 'Only recipes where you have ALL ingredients',
      flexible: 'Show recipes missing up to 3 ingredients (Recommended)',
      partial: 'Show recipes that match at least X% of ingredients',
      any: 'Show any recipe that uses at least one of your ingredients'
    };
    return descriptions[mode] || descriptions.flexible;
  };

  const clearSearch = () => {
    setSearchTerm('');
    setFilteredIngredients(ingredients);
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

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 mt-3">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 bg-emerald-50 px-4 py-1.5 rounded-full mb-3">
            <FaFire className="text-emerald-500 text-sm" />
            <span className="text-sm font-medium text-emerald-600">Smart Recipe Finder</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Find Recipes by{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-600">
              Ingredients
            </span>
          </h1>
          
        </motion.div>

        {/* Search Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
        >
          <div className="flex items-center gap-2 mb-4">
            <FaTags className="text-emerald-500" />
            <h3 className="text-lg font-semibold text-gray-800">Select Your Ingredients</h3>
          </div>
          
          {/* Search Input */}
          <div className="mb-4 relative">
            <input
              type="text"
              placeholder="Search ingredients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 pl-10 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
              autoComplete="off"
            />
            <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 transition"
              >
                <FaTimes />
              </button>
            )}
          </div>
          
          {searchTerm && (
            <p className="text-sm text-gray-500 mb-2">
              Found {filteredIngredients.length} ingredient{filteredIngredients.length !== 1 ? 's' : ''}
            </p>
          )}
          
          {/* Ingredients Grid */}
          <div className="flex flex-wrap gap-2 mb-6 max-h-60 overflow-auto p-1">
            {filteredIngredients.map((ingredient) => (
              <motion.button
                key={ingredient._id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleIngredientToggle(ingredient._id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  selectedIngredients.includes(ingredient._id)
                    ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {ingredient.name}
                {selectedIngredients.includes(ingredient._id) && (
                  <FaCheckCircle className="inline ml-1.5 text-xs" />
                )}
              </motion.button>
            ))}
          </div>
          
          {filteredIngredients.length === 0 && searchTerm && (
            <p className="text-center text-gray-500 py-4">
              No ingredients found matching "{searchTerm}"
            </p>
          )}
          
          {/* Match Mode Selector */}
          <div className="mb-4 p-4 bg-linear-to-r from-gray-50 to-gray-100 rounded-xl">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <FaSlidersH className="text-emerald-500" />
                <label className="font-semibold text-gray-700">Match Mode:</label>
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
              >
                <FaFilter className="text-xs" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
              {['flexible', 'strict', 'partial', 'any'].map(mode => (
                <button
                  key={mode}
                  onClick={() => setMatchMode(mode)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                    matchMode === mode
                      ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-md'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {mode === 'flexible' && '✨ Flexible'}
                  {mode === 'strict' && '🔒 Strict'}
                  {mode === 'partial' && '📊 Partial'}
                  {mode === 'any' && '🎯 Any'}
                </button>
              ))}
            </div>
            
            <p className="text-sm text-gray-600 flex items-center gap-1">
              <FaFire className="text-emerald-500 text-xs" />
              {getMatchModeDescription(matchMode)}
            </p>
            
            {/* Advanced Filters */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-4 pt-4 border-t border-gray-200"
                >
                  {matchMode === 'partial' && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium mb-2 text-gray-700 items-center gap-2">
                        <FaPercentage className="text-emerald-500" />
                        Minimum Match Percentage: {minMatchPercentage}%
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={minMatchPercentage}
                        onChange={(e) => setMinMatchPercentage(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                      />
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700 items-center gap-2">
                      <FaSortAmountDown className="text-emerald-500" />
                      Sort By:
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full p-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                    >
                      <option value="matchPercentage">Best Match</option>
                      <option value="rating">Highest Rated</option>
                      <option value="time">Quickest to Make</option>
                      <option value="name">Name A-Z</option>
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Search Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSearch}
            disabled={searching}
            className="w-full py-3 bg-linear-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {searching ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Searching...
              </>
            ) : (
              <>
                <FaSearch />
                Find Recipes ({selectedIngredients.length} ingredients selected)
              </>
            )}
          </motion.button>
        </motion.div>
        
        {/* Results Section */}
        <AnimatePresence>
          {matchingRecipes.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Recipes You Can Make ({matchingRecipes.length})
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5">Based on your selected ingredients</p>
                </div>
                <div className="text-xs text-gray-500 bg-white px-3 py-1.5 rounded-full shadow">
                  Sorted by: {sortBy === 'matchPercentage' ? 'Best Match' : sortBy === 'rating' ? 'Rating' : 'Time'}
                </div>
              </div>
              
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {matchingRecipes.map((recipe) => (
                  <RecipeCard key={recipe._id} recipe={recipe} />
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Recipe Card Component with Match Info
const RecipeCard = ({ recipe }) => {
  const matchInfo = recipe.matchInfo || {};
  const matchPercentage = matchInfo.matchPercentage || 0;
  
  const getMatchColor = (percentage) => {
    if (percentage >= 80) return 'from-emerald-500 to-teal-500';
    if (percentage >= 50) return 'from-yellow-500 to-orange-500';
    return 'from-orange-500 to-red-500';
  };
  
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
      }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
    >
      <Link to={`/recipes/${recipe._id}`}>
        <div className="relative overflow-hidden h-48">
          {recipe.image ? (
            <img 
              src={recipe.image} 
              alt={recipe.name} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-linear-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              <FaUtensils className="text-white text-5xl" />
            </div>
          )}
          
          {/* Match Percentage Badge */}
          {matchPercentage > 0 && (
            <div className={`absolute top-3 right-3 px-2 py-1 rounded-lg text-xs font-bold text-white bg-linear-to-r ${getMatchColor(matchPercentage)} shadow-lg`}>
              {matchPercentage}% Match
            </div>
          )}
          
          {/* Rating Badge */}
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1 shadow-md">
            <FaStar className="text-yellow-500 text-xs" />
            <span className="text-xs font-semibold text-gray-700">
              {recipe.averageRating?.toFixed(1) || 'New'}
            </span>
          </div>
        </div>
        
        <div className="p-4">
          <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition line-clamp-1">
            {recipe.name}
          </h3>
          
          <p className="text-gray-500 text-sm leading-relaxed mb-3 line-clamp-2">
            {recipe.description?.substring(0, 90)}...
          </p>
          
          {/* Missing Ingredients Warning */}
          {matchInfo.missingCount > 0 && matchInfo.missingCount <= 3 && (
            <div className="mb-3 p-2 bg-yellow-50 rounded-lg flex items-center gap-2">
              <FaFire className="text-yellow-500 text-xs" />
              <span className="text-xs text-yellow-700">
                Missing {matchInfo.missingCount} ingredient{matchInfo.missingCount !== 1 ? 's' : ''}
              </span>
            </div>
          )}
          
          <div className="flex justify-between items-center pt-2 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-gray-500 text-sm">
                <FaClock className="text-emerald-500 text-xs" />
                <span>{recipe.prepTime + recipe.cookTime} min</span>
              </div>
              <div className="flex items-center gap-1 text-gray-500 text-sm">
                <FaUtensils className="text-emerald-500 text-xs" />
                <span>{recipe.servings}</span>
              </div>
            </div>
            
            <div className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity">
              <FaArrowRight />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default FindByIngredientsPage;