import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import followService from '../services/followService';
import feedService from '../services/feedService';
import { 
  FaUsers, 
  FaUserCircle, 
  FaArrowLeft,
  FaSpinner,
  FaUserPlus,
  FaClock,
  FaMapMarkerAlt,
  FaChevronLeft,
  FaChevronRight,
  FaUserFriends
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const FollowingPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Suggestions/Discover People states (same as RecipeFeed)
  const [suggestions, setSuggestions] = useState([]);
  const [followingUsers, setFollowingUsers] = useState([]);
  
  // Pagination for suggestions
  const [suggestionPage, setSuggestionPage] = useState(1);
  const suggestionsPerPage = 6;

  useEffect(() => {
    if (isAuthenticated) {
      fetchFollowing();
      fetchSuggestions();
      fetchFollowingUsers();
    }
  }, [isAuthenticated, page]);

  const fetchFollowing = async () => {
    setLoading(true);
    try {
      const data = await followService.getFollowing(page, 20);
      setFollowing(data.following || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('Fetch following error:', error);
      toast.error('Failed to load following list');
    } finally {
      setLoading(false);
    }
  };

  // Fetch suggestions using feedService (same as RecipeFeed)
  const fetchSuggestions = async () => {
    try {
      const data = await feedService.getFeedSuggestions(10);
      setSuggestions(data.suggestions || []);
    } catch (error) {
      console.error('Fetch suggestions error:', error);
      setSuggestions([]);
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

  const handleUnfollow = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to unfollow ${userName}?`)) {
      try {
        await followService.unfollowUser(userId);
        toast.success(`Unfollowed ${userName}`);
        // Remove from following list
        setFollowing(prev => prev.filter(f => f._id !== userId));
        setTotal(prev => prev - 1);
        // Refresh suggestions and following users
        fetchSuggestions();
        fetchFollowingUsers();
      } catch (error) {
        toast.error('Failed to unfollow user');
      }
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
      // Refresh both lists
      fetchFollowing();
      fetchSuggestions();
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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Please Login</h2>
          <p className="text-gray-500 mb-4">You need to be logged in to see who you're following</p>
          <Link to="/login" className="bg-emerald-500 text-white px-6 py-2 rounded-lg hover:bg-emerald-600 transition">
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <FaSpinner className="animate-spin text-emerald-500 text-4xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            to="/"
            className="p-2 bg-white rounded-lg shadow-sm hover:shadow-md transition text-gray-600 hover:text-emerald-600"
          >
            <FaArrowLeft className="text-lg" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-linear-to-r from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg">
                <FaUsers className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Following</h1>
                <p className="text-gray-500 text-sm">
                  {total} {total === 1 ? 'person' : 'people'} you follow
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Suggestions - People to follow with pagination */}
        {suggestions.length > 0 && (
          <div className="mb-8 p-4 bg-linear-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100">
            <div className="flex items-center gap-2 mb-3">
              <FaUserFriends className="text-emerald-500" />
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

        {/* Following List */}
        {following.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Not following anyone yet</h3>
            <p className="text-gray-500 text-sm mb-4">
              Start following other users to see their recipes in your feed
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {following.map((person) => (
                <motion.div
                  key={person._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100"
                >
                  <Link to={`/profile/${person._id}`}>
                    <div className="p-6">
                      <div className="flex items-center gap-4">
                        {/* Avatar */}
                        <div className="w-16 h-16 rounded-full overflow-hidden bg-linear-to-r from-emerald-400 to-teal-400 flex items-center justify-center shrink-0">
                          {person.profilePicture ? (
                            <img
                              src={person.profilePicture}
                              alt={person.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FaUserCircle className="text-white text-4xl" />
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-gray-900 truncate hover:text-emerald-600 transition">
                            {person.name}
                          </h3>
                          {person.bio && (
                            <p className="text-sm text-gray-500 truncate">{person.bio}</p>
                          )}
                          {person.location && (
                            <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                              <FaMapMarkerAlt className="text-emerald-500" />
                              <span>{person.location}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <FaClock className="text-emerald-500" />
                          <span>Following</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleUnfollow(person._id, person.name);
                            }}
                            className="px-4 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                          >
                            Unfollow
                          </button>
                          <Link
                            to={`/profile/${person._id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="px-4 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium"
                          >
                            View Profile
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Pagination for Following */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-3 mt-8">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  <FaChevronLeft className="text-xs" /> Previous
                </button>
                <span className="text-sm text-gray-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Next <FaChevronRight className="text-xs" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FollowingPage;