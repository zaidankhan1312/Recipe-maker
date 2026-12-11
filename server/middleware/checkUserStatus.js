// backend/middleware/checkUserStatus.js
import User from '../models/User.js';

export const checkUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    if (user.isActive === false) {
      return res.status(403).json({ 
        message: 'Your account has been deactivated by an administrator. Please contact support.',
        isActive: false 
      });
    }
    
    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};