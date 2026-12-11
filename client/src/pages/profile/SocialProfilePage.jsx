// src/pages/profile/SocialProfilePage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import profileService from '../../services/profileService';
import followService from '../../services/followService';
import FollowButton from '../../components/social/FollowButton';
import { 
  FaUserCircle, 
  FaMapMarkerAlt, 
  FaLink, 
  FaFacebook, 
  FaTwitter, 
  FaInstagram, 
  FaYoutube,
  FaUtensils,
  FaHeart,
  FaUsers,
  FaClock,
  FaArrowLeft,
  FaCalendarAlt,
  FaEdit,
  FaLock,
  FaUnlock,
  FaStar
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const SocialProfilePage = () => {
  const { userId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('recipes');
  const [userRecipes, setUserRecipes] = useState([]);
  const [recipesPage, setRecipesPage] = useState(1);
  const [recipesTotal, setRecipesTotal] = useState(0);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  useEffect(() => {
    if (profile && activeTab === 'recipes') {
      fetchUserRecipes();
    }
  }, [profile, recipesPage, activeTab]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await profileService.getProfile(userId);
      setProfile(data.data);
      setIsOwnProfile(data.data.isOwnProfile);
      
      const stats = await followService.getFollowStats(userId);
      setProfile(prev => ({
        ...prev,
        stats: {
          ...prev.stats,
          followersCount: stats.followersCount,
          followingCount: stats.followingCount,
        }
      }));
    } catch (error) {
      console.error('Fetch profile error:', error);
      if (error.response?.status === 403) {
        toast.error('This profile is private');
        navigate('/');
      } else {
        toast.error('Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUserRecipes = async () => {
    try {
      const data = await profileService.getUserRecipes(userId, recipesPage);
      setUserRecipes(data.recipes || []);
      setRecipesTotal(data.total || 0);
    } catch (error) {
      console.error('Fetch user recipes error:', error);
    }
  };

  const fetchFollowers = async () => {
    try {
      const data = await followService.getPublicFollowers(userId);
      setFollowers(data.followers || []);
      setShowFollowers(true);
    } catch (error) {
      toast.error('Failed to load followers');
    }
  };

  const fetchFollowing = async () => {
    try {
      const data = await followService.getPublicFollowing(userId);
      setFollowing(data.following || []);
      setShowFollowing(true);
    } catch (error) {
      toast.error('Failed to load following');
    }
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

  if (!profile) {
    return (
      <div className="text-center py-20">
        <h3 className="text-2xl font-semibold text-gray-700">User not found</h3>
        <Link to="/" className="text-emerald-600 hover:text-emerald-700 mt-4 inline-block">
          Go home
        </Link>
      </div>
    );
  }

  const { user: profileUser, stats, recipes, recentFollowers, isFollowing } = profile;

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-emerald-600 transition mb-6"
        >
          <FaArrowLeft className="text-sm" />
          Back
        </Link>

        {/* Profile Header */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          {/* Cover Image */}
          <div className="h-32 bg-linear-to-r from-emerald-500 to-teal-500"></div>

          <div className="relative px-6 pb-6">
            {/* Avatar */}
            <div className="absolute -top-16">
              <div className="w-32 h-32 rounded-full border-4 border-white shadow-xl overflow-hidden bg-white">
                {profileUser.profilePicture ? (
                  <img
                    src={profileUser.profilePicture}
                    alt={profileUser.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-linear-to-r from-emerald-400 to-teal-400 flex items-center justify-center">
                    <FaUserCircle className="text-white text-6xl" />
                  </div>
                )}
              </div>
            </div>

            {/* Profile Info */}
            <div className="pt-20">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                    {profileUser.name}
                  </h1>
                  {profileUser.bio && (
                    <p className="text-gray-600 mt-1 max-w-xl">{profileUser.bio}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    {profileUser.location && (
                      <span className="flex items-center gap-1 text-sm text-gray-500">
                        <FaMapMarkerAlt className="text-emerald-500 text-xs" />
                        {profileUser.location}
                      </span>
                    )}
                    {profileUser.website && (
                      <a
                        href={profileUser.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700"
                      >
                        <FaLink className="text-xs" />
                        Website
                      </a>
                    )}
                    <span className="flex items-center gap-1 text-sm text-gray-400">
                      <FaCalendarAlt className="text-xs" />
                      Joined {new Date(profileUser.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </span>
                  </div>

                  {/* Social Links */}
                  <div className="flex gap-2 mt-2">
                    {profileUser.socialLinks?.facebook && (
                      <a href={profileUser.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700">
                        <FaFacebook className="text-lg" />
                      </a>
                    )}
                    {profileUser.socialLinks?.twitter && (
                      <a href={profileUser.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-500">
                        <FaTwitter className="text-lg" />
                      </a>
                    )}
                    {profileUser.socialLinks?.instagram && (
                      <a href={profileUser.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:text-pink-700">
                        <FaInstagram className="text-lg" />
                      </a>
                    )}
                    {profileUser.socialLinks?.youtube && (
                      <a href={profileUser.socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:text-red-700">
                        <FaYoutube className="text-lg" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 items-center">
                  {isOwnProfile && isAuthenticated && (
                    <>
                      <Link
                        to="/profile/edit"
                        className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition font-medium"
                      >
                        <FaEdit className="text-sm" />
                        Edit Profile
                      </Link>
                      <button
                        onClick={async () => {
                          try {
                            const data = await profileService.togglePrivacy(!profileUser.isPrivate);
                            toast.success(data.message);
                            fetchProfile();
                          } catch (error) {
                            toast.error('Failed to update privacy');
                          }
                        }}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition font-medium ${
                          profileUser.isPrivate
                            ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {profileUser.isPrivate ? <FaLock className="text-sm" /> : <FaUnlock className="text-sm" />}
                        {profileUser.isPrivate ? 'Private' : 'Public'}
                      </button>
                    </>
                  )}
                  {!isOwnProfile && isAuthenticated && (
                    <FollowButton userId={userId} onFollowChange={() => fetchProfile()} />
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="flex gap-8 mt-6 pt-6 border-t border-gray-100">
                <button
                  onClick={() => setActiveTab('recipes')}
                  className={`flex items-center gap-2 ${activeTab === 'recipes' ? 'text-emerald-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <FaUtensils className="text-lg" />
                  <span className="font-semibold">{stats.recipesCount}</span>
                  <span className="text-sm">Recipes</span>
                </button>
                <button
                  onClick={() => { fetchFollowers(); setShowFollowers(true); }}
                  className="flex items-center gap-2 text-gray-500 hover:text-gray-700"
                >
                  <FaUsers className="text-lg" />
                  <span className="font-semibold">{stats.followersCount}</span>
                  <span className="text-sm">Followers</span>
                </button>
                <button
                  onClick={() => { fetchFollowing(); setShowFollowing(true); }}
                  className="flex items-center gap-2 text-gray-500 hover:text-gray-700"
                >
                  <FaUsers className="text-lg" />
                  <span className="font-semibold">{stats.followingCount}</span>
                  <span className="text-sm">Following</span>
                </button>
                <div className="flex items-center gap-2 text-gray-500">
                  <FaHeart className="text-lg" />
                  <span className="font-semibold">{stats.favoritesCount}</span>
                  <span className="text-sm">Favorites</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Followers */}
        {recentFollowers && recentFollowers.length > 0 && (
          <div className="mt-6 bg-white rounded-2xl shadow-md border border-gray-100 p-4">
            <p className="text-sm font-medium text-gray-700 mb-3">Recent Followers</p>
            <div className="flex flex-wrap gap-3">
              {recentFollowers.map((follower) => (
                <Link
                  key={follower._id}
                  to={`/profile/${follower._id}`}
                  className="flex items-center gap-2 hover:bg-gray-50 px-2 py-1 rounded-lg transition"
                >
                  {follower.profilePicture ? (
                    <img src={follower.profilePicture} alt={follower.name} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-linear-to-r from-emerald-400 to-teal-400 flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{follower.name?.charAt(0)}</span>
                    </div>
                  )}
                  <span className="text-sm text-gray-700">{follower.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* User Recipes */}
        <div className="mt-6">
          <div className="flex items-center gap-2 mb-4">
            <FaUtensils className="text-emerald-500 text-xl" />
            <h2 className="text-xl font-bold text-gray-900">Recipes</h2>
            <span className="text-sm text-gray-500">({recipesTotal})</span>
          </div>

          {userRecipes.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-12 text-center">
              <FaUtensils className="text-4xl text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No recipes published yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userRecipes.map((recipe) => (
                <motion.div
                  key={recipe._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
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
                          <FaHeart className="text-emerald-500 text-xs" />
                          {recipe.totalReviews || 0}
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {recipesTotal > 6 && (
            <div className="flex justify-center mt-6">
              <button
                onClick={() => setRecipesPage(p => p + 1)}
                className="px-6 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition text-sm"
              >
                Load More
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Followers Modal */}
      {showFollowers && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Followers</h3>
              <button onClick={() => setShowFollowers(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="overflow-y-auto p-4 max-h-[60vh]">
              {followers.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No followers yet</p>
              ) : (
                followers.map((follower) => (
                  <Link
                    key={follower._id}
                    to={`/profile/${follower._id}`}
                    onClick={() => setShowFollowers(false)}
                    className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition"
                  >
                    {follower.profilePicture ? (
                      <img src={follower.profilePicture} alt={follower.name} className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-linear-to-r from-emerald-400 to-teal-400 flex items-center justify-center">
                        <span className="text-white font-bold">{follower.name?.charAt(0)}</span>
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-800">{follower.name}</p>
                      {follower.bio && <p className="text-xs text-gray-500 line-clamp-1">{follower.bio}</p>}
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Following Modal */}
      {showFollowing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Following</h3>
              <button onClick={() => setShowFollowing(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="overflow-y-auto p-4 max-h-[60vh]">
              {following.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Not following anyone yet</p>
              ) : (
                following.map((followed) => (
                  <Link
                    key={followed._id}
                    to={`/profile/${followed._id}`}
                    onClick={() => setShowFollowing(false)}
                    className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition"
                  >
                    {followed.profilePicture ? (
                      <img src={followed.profilePicture} alt={followed.name} className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-linear-to-r from-emerald-400 to-teal-400 flex items-center justify-center">
                        <span className="text-white font-bold">{followed.name?.charAt(0)}</span>
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-800">{followed.name}</p>
                      {followed.bio && <p className="text-xs text-gray-500 line-clamp-1">{followed.bio}</p>}
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialProfilePage;