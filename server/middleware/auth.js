const { verifyAccessToken } = require('../utils/jwt');
const User = require('../model/User');
const auditUser = require('../utils/auditUserUtil.js');

const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    const token = authHeader.split(' ')[1];
    
    // Verify token
    const decoded = verifyAccessToken(token);
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-password -refreshToken');
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
    }


    //audit user
    const auditData = {
      ...user._doc,
      url:req.originalUrl,
      method:req.method
    };
    if (!auditUser(auditData)) {
      return res.status(401).json({
        success: false,
        message: 'Auditing failed'
      });
    }

    // Add user to request object
    req.user = user;
    next();
    
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid access token',
      error: error.message
    });
  }
};

module.exports = authMiddleware;
