import User from '../models/User.js';
import Recipe from '../models/Recipe.js';
import Follow from '../models/Follow.js';
import Favorite from '../models/Favorite.js';

// @desc    Get user profile
// @route   GET /api/profile/:userId
// @access  Public
export const getProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user?._id;

    // Get user data
    const user = await User.findById(userId)
      .select('-password -email -__v -favorites -cookingHistory');

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // Check if private profile
    if (user.isPrivate && (!currentUserId || currentUserId.toString() !== userId)) {
      return res.status(403).json({ 
        success: false,
        message: 'This profile is private' 
      });
    }

    // Get stats
    const [recipesCount, followersCount, followingCount, favoritesCount] = await Promise.all([
      Recipe.countDocuments({ createdBy: userId, status: 'approved' }),
      Follow.countDocuments({ following: userId }),
      Follow.countDocuments({ follower: userId }),
      Favorite.countDocuments({ user: userId }),
    ]);

    // Get user's approved recipes
    const recipes = await Recipe.find({ 
      createdBy: userId, 
      status: 'approved' 
    })
      .populate('ingredients.ingredient', 'name')
      .sort('-createdAt')
      .limit(6);

    // Check if current user is following this user
    let isFollowing = false;
    if (currentUserId) {
      const follow = await Follow.findOne({
        follower: currentUserId,
        following: userId,
      });
      isFollowing = !!follow;
    }

    // Get recent followers (for display)
    const recentFollowers = await Follow.find({ following: userId })
      .populate('follower', 'name profilePicture')
      .sort('-createdAt')
      .limit(6);

    res.json({
      success: true,
      data: {
        user: {
          _id: user._id,
          name: user.name,
          profilePicture: user.profilePicture,
          bio: user.bio,
          location: user.location,
          website: user.website,
          socialLinks: user.socialLinks,
          joinedDate: user.joinedDate,
          isPrivate: user.isPrivate,
          role: user.role,
          isActive: user.isActive,
        },
        stats: {
          recipesCount,
          followersCount,
          followingCount,
          favoritesCount,
        },
        recipes,
        recentFollowers: recentFollowers.map(f => f.follower),
        isFollowing,
        isOwnProfile: currentUserId ? currentUserId.toString() === userId : false,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Get user's recipes (paginated)
// @route   GET /api/profile/:userId/recipes
// @access  Public
export const getUserRecipes = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    // Check if private profile
    if (user.isPrivate) {
      const currentUserId = req.user?._id;
      if (!currentUserId || currentUserId.toString() !== userId) {
        return res.status(403).json({ 
          success: false,
          message: 'This profile is private' 
        });
      }
    }

    const recipes = await Recipe.find({ 
      createdBy: userId, 
      status: 'approved' 
    })
      .populate('ingredients.ingredient', 'name')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Recipe.countDocuments({ 
      createdBy: userId, 
      status: 'approved' 
    });

    res.json({
      success: true,
      recipes,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    console.error('Get user recipes error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Update user bio
// @route   PUT /api/profile/bio
// @access  Private
export const updateBio = async (req, res) => {
  try {
    const { bio, location, website, socialLinks } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;
    if (website !== undefined) user.website = website;
    
    if (socialLinks) {
      if (socialLinks.facebook !== undefined) user.socialLinks.facebook = socialLinks.facebook;
      if (socialLinks.twitter !== undefined) user.socialLinks.twitter = socialLinks.twitter;
      if (socialLinks.instagram !== undefined) user.socialLinks.instagram = socialLinks.instagram;
      if (socialLinks.youtube !== undefined) user.socialLinks.youtube = socialLinks.youtube;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        bio: user.bio,
        location: user.location,
        website: user.website,
        socialLinks: user.socialLinks,
      },
    });
  } catch (error) {
    console.error('Update bio error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Toggle private profile
// @route   PUT /api/profile/privacy
// @access  Private
export const togglePrivacy = async (req, res) => {
  try {
    const { isPrivate } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    user.isPrivate = isPrivate !== undefined ? isPrivate : !user.isPrivate;
    await user.save();

    res.json({
      success: true,
      message: `Profile is now ${user.isPrivate ? 'private' : 'public'}`,
      isPrivate: user.isPrivate,
    });
  } catch (error) {
    console.error('Toggle privacy error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};

// @desc    Get profile statistics
// @route   GET /api/profile/:userId/stats
// @access  Public
export const getProfileStats = async (req, res) => {
  try {
    const { userId } = req.params;

    const [recipesCount, followersCount, followingCount, favoritesCount] = await Promise.all([
      Recipe.countDocuments({ createdBy: userId, status: 'approved' }),
      Follow.countDocuments({ following: userId }),
      Follow.countDocuments({ follower: userId }),
      Favorite.countDocuments({ user: userId }),
    ]);

    res.json({
      success: true,
      stats: {
        recipesCount,
        followersCount,
        followingCount,
        favoritesCount,
      },
    });
  } catch (error) {
    console.error('Get profile stats error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server Error' 
    });
  }
};