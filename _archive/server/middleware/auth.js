import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'student_result_portal_access_token_secret_key_2026_xyz');
    
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User belonging to this token no longer exists' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ success: false, message: 'Token verification failed, not authorized' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this action`
      });
    }
    next();
  };
};

import SystemSettings from '../models/SystemSettings.js';

export const checkSystemLock = async (req, res, next) => {
  try {
    // Manager is exempt from lock
    if (req.user && req.user.role === 'manager') {
      return next();
    }

    const settings = await SystemSettings.findOne();
    if (settings && settings.isSystemLocked) {
      return res.status(423).json({
        success: false,
        code: 'SYSTEM_LOCKED',
        message: settings.lockMessage || 'System-ku waa xiran yahay dhamaadka bisha darteed. Dhammaan adeegyada waa la istaajiyay.',
        paymentNumber: settings.paymentNumber || '*712*616913269*#'
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};
