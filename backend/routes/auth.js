import express from 'express';
import { body, validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register new user (admin only)
// @access  Private (Admin only)
router.post('/register', protect, async (req, res) => {
  try {
    const { name, email, password, role, permissions } = req.body;

    // Check if user already exists
    const existingUsers = await query('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUsers && existingUsers.length > 0) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'User with this email already exists' 
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const result = await query(`
      INSERT INTO users (name, email, password, role, canManageMenu, canManageReservations, canViewReports, canManageUsers)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      name, email, hashedPassword, role || 'staff',
      permissions?.canManageMenu ? 1 : 0,
      permissions?.canManageReservations ? 1 : 0,
      permissions?.canViewReports ? 1 : 0,
      permissions?.canManageUsers ? 1 : 0
    ]);

    const newUser = await query('SELECT * FROM users WHERE id = ?', [result.lastID]);
    
    // Generate token
    const token = jwt.sign({ id: result.lastID }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      data: {
        user: {
          id: result.lastID,
          name: newUser[0].name,
          email: newUser[0].email,
          role: newUser[0].role
        },
        token
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        status: 'error', 
        errors: errors.array() 
      });
    }

    const { email, password } = req.body;

    // Find user and include password
    const users = await query('SELECT * FROM users WHERE email = ?', [email]);

    if (!users || users.length === 0) {
      return res.status(401).json({ 
        status: 'error', 
        message: 'Invalid credentials' 
      });
    }

    const user = users[0];

    // Check if user is active
    if (user.isActive === 0) {
      return res.status(401).json({ 
        status: 'error', 
        message: 'Account is deactivated' 
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ 
        status: 'error', 
        message: 'Invalid credentials' 
      });
    }

    // Update last login
    await query('UPDATE users SET lastLogin = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

    // Generate token
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          permissions: {
            canManageMenu: user.canManageMenu === 1,
            canManageReservations: user.canManageReservations === 1,
            canViewReports: user.canViewReports === 1,
            canManageUsers: user.canManageUsers === 1
          }
        },
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const users = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    
    if (!users || users.length === 0) {
      return res.status(404).json({ 
        status: 'error', 
        message: 'User not found' 
      });
    }

    const user = users[0];

    res.status(200).json({
      status: 'success',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: {
          canManageMenu: user.canManageMenu === 1,
          canManageReservations: user.canManageReservations === 1,
          canViewReports: user.canViewReports === 1,
          canManageUsers: user.canManageUsers === 1
        },
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   PUT /api/auth/updateprofile
// @desc    Update user profile
// @access  Private
router.put('/updateprofile', protect, async (req, res) => {
  try {
    const { name, email } = req.body;

    const users = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    
    if (!users || users.length === 0) {
      return res.status(404).json({ 
        status: 'error', 
        message: 'User not found' 
      });
    }

    const user = users[0];
    const newName = name || user.name;
    const newEmail = email || user.email;

    await query('UPDATE users SET name = ?, email = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?', [newName, newEmail, req.user.id]);

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: {
        id: user.id,
        name: newName,
        email: newEmail
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

export default router;
