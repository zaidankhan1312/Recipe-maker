import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext.jsx';
import userService from '../../services/userService.js';
import uploadService from '../../services/uploadService.js';
import followService from '../../services/followService.js';
import toast from 'react-hot-toast';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FaUpload, 
  FaSpinner, 
  FaUserCircle, 
  FaTrash, 
  FaEnvelope, 
  FaUser, 
  FaShieldAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaUsers,
  FaTimes
} from 'react-icons/fa';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || '');
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const fileInputRef = useRef(null);
  
  // Follow stats
  const [followStats, setFollowStats] = useState({ followersCount: 0, followingCount: 0 });
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [loadingFollowers, setLoadingFollowers] = useState(false);
  const [loadingFollowing, setLoadingFollowing] = useState(false);

  useEffect(() => {
    if (user?._id) {
      fetchFollowStats();
    }
  }, [user]);

  const fetchFollowStats = async () => {
    try {
      const stats = await followService.getFollowStats(user._id);
      setFollowStats(stats);
    } catch (error) {
      console.error('Failed to fetch follow stats:', error);
    }
  };

  const fetchFollowers = async () => {
    setLoadingFollowers(true);
    try {
      const data = await followService.getPublicFollowers(user._id);
      setFollowers(data.followers || []);
      setShowFollowersModal(true);
    } catch (error) {
      toast.error('Failed to load followers');
    } finally {
      setLoadingFollowers(false);
    }
  };

  const fetchFollowing = async () => {
    setLoadingFollowing(true);
    try {
      const data = await followService.getPublicFollowing(user._id);
      setFollowing(data.following || []);
      setShowFollowingModal(true);
    } catch (error) {
      toast.error('Failed to load following');
    } finally {
      setLoadingFollowing(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingImage(true);
    
    try {
      const response = await uploadService.uploadProfileImage(file);
      setProfilePicture(response.imageUrl);
      toast.success('Profile picture updated');
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error(error.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await userService.updateProfile({ name, email, profilePicture });
      toast.success('Profile updated successfully');
      window.location.reload();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setLoading(true);
    try {
      await userService.deleteAccount();
      toast.success('Account deactivated');
      logout();
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="relative mb-8">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg mb-4"
            >
              <FaUserCircle className="text-white text-3xl" />
            </motion.div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Profile</h1>
            <p className="text-gray-500">Manage your personal information and account settings</p>
          </div>
        </div>

        {/* Deactivation Warning */}
        {user?.isActive === false && (
          <div className="mb-6 p-4 bg-red-50 rounded-xl border border-red-200">
            <div className="flex items-center gap-3">
              <FaExclamationTriangle className="text-red-500 text-xl" />
              <div>
                <h3 className="font-semibold text-red-700">Account Deactivated</h3>
                <p className="text-sm text-red-600">
                  Your account has been deactivated by an administrator. You cannot add recipes, reviews, or favorites.
                  Please contact support for assistance.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 mb-8"
        >
          {/* Cover Image Area */}
          <div className="h-32 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
          
          {/* Profile Picture - Overlapping */}
          <div className="relative px-6">
            <div className="absolute -top-16 left-1/2 transform -translate-x-1/2">
              <div className="relative group">
                {profilePicture ? (
                  <div className="relative">
                    <img 
                      src={profilePicture} 
                      alt={name} 
                      className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-xl"
                    />
                    <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage}
                        className="bg-white rounded-full p-2 hover:bg-gray-100 transition"
                      >
                        {uploadingImage ? <FaSpinner className="w-5 h-5 animate-spin text-emerald-500" /> : <FaUpload className="w-5 h-5 text-emerald-500" />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center border-4 border-white shadow-xl">
                      <FaUserCircle className="text-white text-6xl" />
                    </div>
                    <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage}
                        className="bg-white rounded-full p-2 hover:bg-gray-100 transition"
                      >
                        {uploadingImage ? <FaSpinner className="w-5 h-5 animate-spin text-emerald-500" /> : <FaUpload className="w-5 h-5 text-emerald-500" />}
                      </button>
                    </div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Profile Info Form */}
          <div className="pt-20 pb-6 px-6">
            {/* Follow Stats - Added below the profile picture area */}
            <div className="flex justify-center gap-8 mb-6 pb-6 border-b border-gray-100">
              <button 
                onClick={fetchFollowers}
                className="text-center hover:scale-105 transition-transform duration-200"
              >
                <p className="text-2xl font-bold text-gray-900">{followStats.followersCount}</p>
                <p className="text-sm text-gray-500">Followers</p>
              </button>
              <button 
                onClick={fetchFollowing}
                className="text-center hover:scale-105 transition-transform duration-200"
              >
                <p className="text-2xl font-bold text-gray-900">{followStats.followingCount}</p>
                <p className="text-sm text-gray-500">Following</p>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <FaUser className="text-emerald-500" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition bg-gray-50 hover:bg-white"
                    placeholder="Your full name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <FaEnvelope className="text-emerald-500" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition bg-gray-50 hover:bg-white"
                    placeholder="your@email.com"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <FaShieldAlt className="text-emerald-500" />
                  Account Type
                </label>
                <div className="px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-gray-700 capitalize">{user?.role || 'User'}</span>
                  <span className="ml-2 text-xs text-gray-400">• {user?.isActive !== false ? 'Active' : 'Inactive'}</span>
                </div>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <FaCheckCircle />
                    Update Profile
                  </>
                )}
              </button>
            </form>
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden border border-red-100"
        >
          <div className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <FaExclamationTriangle className="text-red-500 text-lg" />
              </div>
              <h2 className="text-xl font-bold text-red-600">Danger Zone</h2>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              Once you delete your account, all your data will be permanently removed. This action cannot be undone.
            </p>
            
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-5 py-2.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition shadow-md flex items-center gap-2"
              >
                <FaTrash className="text-sm" />
                Delete Account
              </button>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-red-700 text-sm font-medium mb-3">
                    ⚠️ Are you absolutely sure? This action cannot be undone.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={handleDeleteAccount}
                      className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
                    >
                      Yes, delete my account
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Followers Modal */}
      <AnimatePresence>
        {showFollowersModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-hidden"
            >
              <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FaUsers className="text-emerald-500" />
                  <h3 className="text-lg font-bold text-gray-900">Followers</h3>
                  <span className="text-sm text-gray-500">({followers.length})</span>
                </div>
                <button 
                  onClick={() => setShowFollowersModal(false)} 
                  className="text-gray-400 hover:text-gray-600 transition p-1"
                >
                  <FaTimes className="text-xl" />
                </button>
              </div>
              <div className="overflow-y-auto p-4 max-h-[60vh]">
                {loadingFollowers ? (
                  <div className="flex justify-center items-center py-8">
                    <FaSpinner className="animate-spin text-emerald-500 text-2xl" />
                  </div>
                ) : followers.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No followers yet</p>
                ) : (
                  followers.map((follower) => (
                    <Link
                      key={follower._id}
                      to={`/profile/${follower._id}`}
                      onClick={() => setShowFollowersModal(false)}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition"
                    >
                      {follower.profilePicture ? (
                        <img src={follower.profilePicture} alt={follower.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 flex items-center justify-center">
                          <span className="text-white font-bold">{follower.name?.charAt(0)}</span>
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{follower.name}</p>
                        {follower.bio && <p className="text-xs text-gray-500 line-clamp-1">{follower.bio}</p>}
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Following Modal */}
      <AnimatePresence>
        {showFollowingModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-hidden"
            >
              <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FaUsers className="text-emerald-500" />
                  <h3 className="text-lg font-bold text-gray-900">Following</h3>
                  <span className="text-sm text-gray-500">({following.length})</span>
                </div>
                <button 
                  onClick={() => setShowFollowingModal(false)} 
                  className="text-gray-400 hover:text-gray-600 transition p-1"
                >
                  <FaTimes className="text-xl" />
                </button>
              </div>
              <div className="overflow-y-auto p-4 max-h-[60vh]">
                {loadingFollowing ? (
                  <div className="flex justify-center items-center py-8">
                    <FaSpinner className="animate-spin text-emerald-500 text-2xl" />
                  </div>
                ) : following.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Not following anyone yet</p>
                ) : (
                  following.map((followed) => (
                    <Link
                      key={followed._id}
                      to={`/profile/${followed._id}`}
                      onClick={() => setShowFollowingModal(false)}
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition"
                    >
                      {followed.profilePicture ? (
                        <img src={followed.profilePicture} alt={followed.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 flex items-center justify-center">
                          <span className="text-white font-bold">{followed.name?.charAt(0)}</span>
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{followed.name}</p>
                        {followed.bio && <p className="text-xs text-gray-500 line-clamp-1">{followed.bio}</p>}
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProfilePage;