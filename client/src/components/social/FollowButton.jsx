import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import followService from '../../services/followService';
import toast from 'react-hot-toast';

const FollowButton = ({ userId, onFollowChange, className = '' }) => {
  const { user, isAuthenticated } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && userId && userId !== user?._id) {
      checkFollowStatus();
    }
  }, [userId, isAuthenticated, user]);

  const checkFollowStatus = async () => {
    try {
      const data = await followService.checkFollowStatus(userId);
      setIsFollowing(data.isFollowing);
    } catch (error) {
      console.error('Check follow status error:', error);
    }
  };

  const handleFollowToggle = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to follow users');
      return;
    }

    if (userId === user?._id) {
      toast.error('You cannot follow yourself');
      return;
    }

    setLoading(true);
    try {
      if (isFollowing) {
        await followService.unfollowUser(userId);
        setIsFollowing(false);
        toast.success('Unfollowed successfully');
      } else {
        await followService.followUser(userId);
        setIsFollowing(true);
        toast.success('Followed successfully');
      }
      if (onFollowChange) onFollowChange(!isFollowing);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated || userId === user?._id) {
    return null;
  }

  return (
    <button
      onClick={handleFollowToggle}
      disabled={loading}
      className={`px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 ${
        isFollowing
          ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          : 'bg-linear-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg hover:scale-105'
      } disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {loading ? 'Loading...' : isFollowing ? 'Unfollow' : 'Follow'}
    </button>
  );
};

export default FollowButton;