import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import feedService from '../../services/feedService';
import followService from '../../services/followService';
import { FaClock, FaStar, FaUser, FaArrowRight, FaFire, FaSpinner, FaUserPlus, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import toast from 'react-hot-toast';

const RecipeFeed = ({ limit = 10 }) => {
  const { user, isAuthenticated } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [suggestions, setSuggestions] = useState([]);
  const [followingUsers, setFollowingUsers] = useState([]);
  
  // Pagination for suggestions
  const [suggestionPage, setSuggestionPage] = useState(1);
  const suggestionsPerPage = 6;

  useEffect(() => {
    fetchFeed();
    if (isAuthenticated) {
      fetchFollowingUsers();
    }
  }, [page, isAuthenticated]);

  const fetchFeed = async () => {
    setLoading(true);
    try {
      const data = await feedService.getFeed(page, limit);
      setRecipes(data.recipes || []);
      setTotalPages(data.totalPages || 1);
      setSuggestions(data.suggestions || []);
    } catch (error) {
      console.error('Fetch feed error:', error);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFollowingUsers = async () => {
    try {
      const data = await followService.getFollowing(1, 100);
      const followingIds = data.following?.map(f => f._id) || [];
      setFollowingUsers(followingIds);
    } catch (error) {
      console.error('Fetch following users error:', error);
    }
  };

  const handleFollowToggle = async (suggestionId, suggestionName, isCurrentlyFollowing) => {
    try {
      if (isCurrentlyFollowing) {
        await followService.unfollowUser(suggestionId);
        setFollowingUsers(prev => prev.filter(id => id !== suggestionId));
        toast.success(`Unfollowed ${suggestionName}`);
      } else {
        await followService.followUser(suggestionId);
        setFollowingUsers(prev => [...prev, suggestionId]);
        toast.success(`Following ${suggestionName}`);
      }
      // Refresh feed to show new recipes
      fetchFeed();
    } catch (error) {
      toast.error('Action failed');
    }
  };

  // Get current suggestions for pagination
  const indexOfLastSuggestion = suggestionPage * suggestionsPerPage;
  const indexOfFirstSuggestion = indexOfLastSuggestion - suggestionsPerPage;
  const currentSuggestions = suggestions.slice(indexOfFirstSuggestion, indexOfLastSuggestion);
  const totalSuggestionPages = Math.ceil(suggestions.length / suggestionsPerPage);

  const goToNextSuggestionPage = () => {
    if (suggestionPage < totalSuggestionPages) {
      setSuggestionPage(suggestionPage + 1);
    }
  };

  const goToPreviousSuggestionPage = () => {
    if (suggestionPage > 1) {
      setSuggestionPage(suggestionPage - 1);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <FaSpinner className="animate-spin text-emerald-500 text-4xl" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center mb-8">
        <div>
          <div className="inline-flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full mb-3">
            <FaFire className="text-emerald-500 text-sm" />
            <span className="text-xs font-medium text-emerald-600">Your Feed</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Recipe Feed
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Recipes from people you follow
          </p>
        </div>
      </div>

      {/* Suggestions - People to follow with pagination */}
      {suggestions.length > 0 && (
        <div className="mb-8 p-4 bg-linear-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100">
          <div className="flex items-center gap-2 mb-3">
            <FaUserPlus className="text-emerald-500" />
            <p className="text-sm font-medium text-gray-700">People you might like to follow:</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {currentSuggestions.map((suggestion) => {
              const isFollowing = followingUsers.includes(suggestion._id);
              return (
                <div key={suggestion._id} className="flex items-center gap-2 bg-white px-3 py-2 rounded-full shadow-sm border border-gray-100">
                  <Link to={`/profile/${suggestion._id}`} className="flex items-center gap-2">
                    {suggestion.profilePicture ? (
                      <img src={suggestion.profilePicture} alt={suggestion.name} className="w-6 h-6 rounded-full object-cover" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">{suggestion.name?.charAt(0)}</span>
                      </div>
                    )}
                    <span className="text-sm font-medium text-gray-700">{suggestion.name}</span>
                  </Link>
                  <button
                    onClick={() => handleFollowToggle(suggestion._id, suggestion.name, isFollowing)}
                    className={`text-xs px-3 py-1 rounded-full transition ${
                      isFollowing 
                        ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                        : 'bg-emerald-500 text-white hover:bg-emerald-600'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
          {/* Pagination for suggestions */}
          {totalSuggestionPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-4">
              <button
                onClick={goToPreviousSuggestionPage}
                disabled={suggestionPage === 1}
                className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-1"
              >
                <FaChevronLeft className="text-xs" /> Previous
              </button>
              <span className="text-sm text-gray-600">
                {suggestionPage} / {totalSuggestionPages}
              </span>
              <button
                onClick={goToNextSuggestionPage}
                disabled={suggestionPage === totalSuggestionPages}
                className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-1"
              >
                Next <FaChevronRight className="text-xs" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Recipes Grid */}
      {recipes.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No recipes in your feed yet</h3>
          <p className="text-gray-500 text-sm">
            Follow some users to see their recipes here
          </p>
          <Link
            to="/recipes"
            className="inline-block mt-4 text-emerald-600 hover:text-emerald-700 font-medium"
          >
            Browse all recipes →
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <motion.div
                key={recipe._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100"
              >
                <Link to={`/recipes/${recipe._id}`}>
                  <div className="relative overflow-hidden h-48 bg-gray-100">
                    {recipe.image ? (
                      <img
                        src={recipe.image}
                        alt={recipe.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-linear-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                        <span className="text-5xl">🍳</span>
                      </div>
                    )}
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-0.5 flex items-center gap-1 shadow-md">
                      <FaStar className="text-yellow-500 text-xs" />
                      <span className="text-xs font-semibold text-gray-700">
                        {recipe.averageRating?.toFixed(1) || 'New'}
                      </span>
                    </div>
                    {recipe.createdBy && (
                      <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
                        {recipe.createdBy.profilePicture ? (
                          <img
                            src={recipe.createdBy.profilePicture}
                            alt={recipe.createdBy.name}
                            className="w-6 h-6 rounded-full object-cover border border-white"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-linear-to-r from-emerald-400 to-teal-400 flex items-center justify-center border border-white">
                            <span className="text-white text-xs font-bold">
                              {recipe.createdBy.name?.charAt(0)}
                            </span>
                          </div>
                        )}
                        <span className="text-white text-xs font-medium">
                          {recipe.createdBy.name}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition line-clamp-1">
                      {recipe.name}
                    </h3>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-3">
                      {recipe.description?.substring(0, 80)}...
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <FaClock className="text-emerald-500 text-xs" />
                        {recipe.prepTime + recipe.cookTime}m
                      </span>
                      <span className="flex items-center gap-1">
                        <FaUser className="text-emerald-500 text-xs" />
                        {recipe.servings}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default RecipeFeed;