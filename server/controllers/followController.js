import Follow from '../models/Follow.js';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';

// @desc    Follow a user
// @route   POST /api/follow/:userId
// @access  Private
export const followUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.user._id;

    // Prevent self-follow
    if (userId === followerId.toString()) {
      return res.status(400).json({ 
        success: false,
        message: 'You cannot follow yourself' 
      });
    }

    // Check if user exists
    const userToFollow = await User.findById(userId);
    if (!userToFollow) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // Check if already following
    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: userId,
    });

    if (existingFollow) {
      return res.status(400).json({ 
        success: false,
        message: 'Already following this user' 
      });
    }

    // Create follow relationship
    const follow = await Follow.create({
      follower: followerId,
      following: userId,
    });

    // Log activity
    await ActivityLog.create({
      user: followerId,
      type: 'followed',
      targetType: 'user',
      targetId: userId,
      metadata: { followedUserName: userToFollow.name },
    });

   

    res.status(201).json({
      success: true,
      message: 'User followed successfully',
      data: follow,
    });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Unfollow a user
// @route   DELETE /api/follow/:userId
// @access  Private
export const unfollowUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.user._id;

    const follow = await Follow.findOneAndDelete({
      follower: followerId,
      following: userId,
    });

    if (!follow) {
      return res.status(404).json({ 
        success: false,
        message: 'Not following this user' 
      });
    }

    // Log activity
    await ActivityLog.create({
      user: followerId,
      type: 'unfollowed',
      targetType: 'user',
      targetId: userId,
    });

    res.json({
      success: true,
      message: 'User unfollowed successfully',
    });
  } catch (error) {
    console.error('Unfollow user error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Get user's followers
// @route   GET /api/follow/followers
// @access  Private
export const getFollowers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user._id;

    const followers = await Follow.find({ following: userId })
      .populate('follower', 'name email profilePicture bio')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Follow.countDocuments({ following: userId });

    res.json({
      success: true,
      followers: followers.map(f => f.follower),
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Get users a user is following
// @route   GET /api/follow/following
// @access  Private
export const getFollowing = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user._id;

    const following = await Follow.find({ follower: userId })
      .populate('following', 'name email profilePicture bio')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Follow.countDocuments({ follower: userId });

    res.json({
      success: true,
      following: following.map(f => f.following),
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Check if following a user
// @route   GET /api/follow/status/:userId
// @access  Private
export const checkFollowStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.user._id;

    const follow = await Follow.findOne({
      follower: followerId,
      following: userId,
    });

    res.json({
      success: true,
      isFollowing: !!follow,
    });
  } catch (error) {
    console.error('Check follow status error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Get followers for a specific user (public)
// @route   GET /api/follow/users/:userId/followers
// @access  Public
export const getPublicFollowers = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const followers = await Follow.find({ following: userId })
      .populate('follower', 'name profilePicture bio')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Follow.countDocuments({ following: userId });

    res.json({
      success: true,
      followers: followers.map(f => f.follower),
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    console.error('Get public followers error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Get following for a specific user (public)
// @route   GET /api/follow/users/:userId/following
// @access  Public
export const getPublicFollowing = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const following = await Follow.find({ follower: userId })
      .populate('following', 'name profilePicture bio')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Follow.countDocuments({ follower: userId });

    res.json({
      success: true,
      following: following.map(f => f.following),
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    console.error('Get public following error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Get follow stats (followers/following count)
// @route   GET /api/follow/stats/:userId
// @access  Public
export const getFollowStats = async (req, res) => {
  try {
    const { userId } = req.params;

    const [followersCount, followingCount] = await Promise.all([
      Follow.countDocuments({ following: userId }),
      Follow.countDocuments({ follower: userId }),
    ]);

    res.json({
      success: true,
      followersCount,
      followingCount,
    });
  } catch (error) {
    console.error('Get follow stats error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};