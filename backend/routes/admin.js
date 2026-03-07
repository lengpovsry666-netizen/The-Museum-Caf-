import express from 'express';
import { query } from '../db.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and admin/manager role
router.use(protect);
router.use(authorize('admin', 'manager'));

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Private (Admin/Manager)
router.get('/dashboard', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Count statistics using raw SQL
    const totalReservationsResult = await query('SELECT COUNT(*) as count FROM reservations');
    const totalReservations = totalReservationsResult[0].count;

    const pendingResult = await query("SELECT COUNT(*) as count FROM reservations WHERE status = 'pending'");
    const pendingReservations = pendingResult[0].count;

    const confirmedTodayResult = await query(
      "SELECT COUNT(*) as count FROM reservations WHERE status = 'confirmed' AND date >= ? AND date < ?",
      [today.toISOString(), tomorrow.toISOString()]
    );
    const confirmedToday = confirmedTodayResult[0].count;

    const totalMenuItemsResult = await query('SELECT COUNT(*) as count FROM menu_items');
    const totalMenuItems = totalMenuItemsResult[0].count;

    const availableItemsResult = await query('SELECT COUNT(*) as count FROM menu_items WHERE isAvailable = 1');
    const availableItems = availableItemsResult[0].count;

    const totalContactsResult = await query("SELECT COUNT(*) as count FROM contact_messages WHERE status = 'new'");
    const totalContacts = totalContactsResult[0].count;

    const totalUsersResult = await query('SELECT COUNT(*) as count FROM users');
    const totalUsers = totalUsersResult[0].count;

    // Recent reservations
    const recentReservations = await query(
      'SELECT customerName, date, time, partySize, status FROM reservations ORDER BY createdAt DESC LIMIT 5'
    );

    // Upcoming reservations
    const upcomingReservations = await query(
      `SELECT customerName, email, date, time, partySize, phone 
       FROM reservations 
       WHERE status = 'confirmed' AND date >= ? 
       ORDER BY date ASC, time ASC 
       LIMIT 5`,
      [today.toISOString()]
    );

    res.status(200).json({
      status: 'success',
      data: {
        statistics: {
          totalReservations,
          pendingReservations,
          confirmedToday,
          totalMenuItems,
          availableItems,
          totalContacts,
          totalUsers
        },
        recentReservations,
        upcomingReservations
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   GET /api/admin/reservations
// @desc    Get all reservations with advanced filtering
// @access  Private (Admin/Manager)
router.get('/reservations', async (req, res) => {
  try {
    const { status, date, startDate, endDate, page = 1, limit = 20 } = req.query;
    
    let sql = 'SELECT * FROM reservations WHERE 1=1';
    const params = [];
    
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    
    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      sql += ' AND date >= ? AND date < ?';
      params.push(targetDate.toISOString(), nextDay.toISOString());
    }
    
    if (startDate && endDate) {
      sql += ' AND date >= ? AND date <= ?';
      params.push(new Date(startDate).toISOString(), new Date(endDate).toISOString());
    }

    const skip = (page - 1) * limit;
    
    sql += ' ORDER BY date DESC, time DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), skip);

    const reservations = await query(sql, params);

    // Get total count
    let countSql = 'SELECT COUNT(*) as count FROM reservations WHERE 1=1';
    const countParams = [];
    
    if (status) {
      countSql += ' AND status = ?';
      countParams.push(status);
    }
    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      countSql += ' AND date >= ? AND date < ?';
      countParams.push(targetDate.toISOString(), nextDay.toISOString());
    }
    if (startDate && endDate) {
      countSql += ' AND date >= ? AND date <= ?';
      countParams.push(new Date(startDate).toISOString(), new Date(endDate).toISOString());
    }

    const totalResult = await query(countSql, countParams);
    const total = totalResult[0].count;

    res.status(200).json({
      status: 'success',
      count: reservations.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: reservations
    });
  } catch (error) {
    console.error('Get reservations error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   GET /api/admin/contacts
// @desc    Get all contact messages
// @access  Private (Admin/Manager)
router.get('/contacts', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    let sql = 'SELECT * FROM contact_messages WHERE 1=1';
    const params = [];
    
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    const skip = (page - 1) * limit;
    
    sql += ' ORDER BY createdAt DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), skip);

    const messages = await query(sql, params);

    // Get total count
    let countSql = 'SELECT COUNT(*) as count FROM contact_messages WHERE 1=1';
    const countParams = [];
    
    if (status) {
      countSql += ' AND status = ?';
      countParams.push(status);
    }

    const totalResult = await query(countSql, countParams);
    const total = totalResult[0].count;

    res.status(200).json({
      status: 'success',
      count: messages.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: messages
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   PUT /api/admin/contacts/:id
// @desc    Update contact message status
// @access  Private (Admin/Manager)
router.put('/contacts/:id', async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    
    const existing = await query('SELECT * FROM contact_messages WHERE id = ?', [req.params.id]);
    
    if (!existing || existing.length === 0) {
      return res.status(404).json({ 
        status: 'error', 
        message: 'Message not found' 
      });
    }

    await query(`
      UPDATE contact_messages SET
        status = COALESCE(?, status),
        adminNotes = COALESCE(?, adminNotes),
        updatedAt = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [status, adminNotes, req.params.id]);

    const updated = await query('SELECT * FROM contact_messages WHERE id = ?', [req.params.id]);

    res.status(200).json({
      status: 'success',
      message: 'Contact message updated',
      data: updated[0]
    });
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/users', authorize('admin'), async (req, res) => {
  try {
    const users = await query('SELECT id, name, email, role, isActive, lastLogin, createdAt FROM users ORDER BY createdAt DESC');

    res.status(200).json({
      status: 'success',
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

export default router;
