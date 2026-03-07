import jwt from 'jsonwebtoken';
import { query } from '../db.js';

// Protect routes - verify JWT token
export const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ 
        status: 'error', 
        message: 'Not authorized to access this route' 
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token
      const users = await query('SELECT * FROM users WHERE id = ?', [decoded.id]);
      
      if (!users || users.length === 0) {
        return res.status(401).json({ 
          status: 'error', 
          message: 'User not found or inactive' 
        });
      }
      
      req.user = users[0];
      
      // Convert SQLite integers back to booleans
      req.user.isActive = req.user.isActive === 1;
      req.user.canManageMenu = req.user.canManageMenu === 1;
      req.user.canManageReservations = req.user.canManageReservations === 1;
      req.user.canViewReports = req.user.canViewReports === 1;
      req.user.canManageUsers = req.user.canManageUsers === 1;

      if (!req.user.isActive) {
        return res.status(401).json({ 
          status: 'error', 
          message: 'User not found or inactive' 
        });
      }

      next();
    } catch (error) {
      return res.status(401).json({ 
        status: 'error', 
        message: 'Invalid or expired token' 
      });
    }
  } catch (error) {
    return res.status(500).json({ 
      status: 'error', 
      message: 'Authentication error' 
    });
  }
};

// Authorize specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        status: 'error', 
        message: `User role '${req.user.role}' is not authorized to access this route` 
      });
    }
    next();
  };
};

// Check specific permissions
export const hasPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(403).json({ 
        status: 'error', 
        message: 'User does not have permission to perform this action' 
      });
    }
    
    // Check if user has the permission (SQLite returns integer as boolean)
    const hasPerm = req.user[permission] === 1 || req.user[permission] === true;
    
    if (!hasPerm) {
      return res.status(403).json({ 
        status: 'error', 
        message: 'User does not have permission to perform this action' 
      });
    }
    next();
  };
};
