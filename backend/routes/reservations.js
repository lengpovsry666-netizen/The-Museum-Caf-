import express from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../db.js';
import { protect, authorize } from '../middleware/auth.js';
import nodemailer from 'nodemailer';

const router = express.Router();

// Email transporter setup (optional - only if EMAIL_USER/PASS are configured)
const transporter = process.env.EMAIL_USER ? nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
}) : null;

// @route   POST /api/reservations
// @desc    Create new reservation
// @access  Public
router.post('/', [
  body('customerName').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('time').trim().notEmpty().withMessage('Time is required'),
  body('partySize').isInt({ min: 1, max: 300 }).withMessage('Party size must be between 1 and 300')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        status: 'error', 
        errors: errors.array() 
      });
    }

    const {
      customerName, email, phone, date, time, partySize,
      specialRequests, eventType, cartItems, estimatedTotal
    } = req.body;

    const result = await query(`
      INSERT INTO reservations (
        customerName, email, phone, date, time, partySize,
        specialRequests, eventType, cartItems, estimatedTotal, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      customerName, email, phone, date, time, partySize,
      specialRequests || null, eventType || 'Regular Dining',
      cartItems ? JSON.stringify(cartItems) : null,
      estimatedTotal || 0, 'pending'
    ]);

    const newReservation = await query('SELECT * FROM reservations WHERE id = ?', [result.lastID]);

    // Send confirmation email (if configured)
    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_FROM,
          to: email,
          subject: 'Reservation Confirmation - The Museum Café',
          html: `
            <h2>Reservation Confirmation</h2>
            <p>Dear ${customerName},</p>
            <p>Thank you for choosing The Museum Café!</p>
            <p>Your reservation details:</p>
            <ul>
              <li><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</li>
              <li><strong>Time:</strong> ${time}</li>
              <li><strong>Party Size:</strong> ${partySize} guests</li>
              <li><strong>Type:</strong> ${eventType || 'Regular Dining'}</li>
            </ul>
            <p>We will confirm your reservation shortly.</p>
            <p>Best regards,<br>The Museum Café Team</p>
          `
        });
      } catch (emailError) {
        console.error('Email sending failed:', emailError.message);
      }
    }

    res.status(201).json({
      status: 'success',
      message: 'Reservation created successfully',
      data: newReservation[0]
    });
  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   GET /api/reservations
// @desc    Get all reservations (or user's reservations)
// @access  Private (Admin/Manager) or Public (for own reservations with email)
router.get('/', async (req, res) => {
  try {
    const { email, status, date } = req.query;
    
    let sql = 'SELECT * FROM reservations WHERE 1=1';
    const params = [];

    if (email) {
      sql += ' AND email = ?';
      params.push(email);
    }

    if (status && ['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (date) {
      const targetDate = new Date(date);
      const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));
      sql += ' AND date >= ? AND date <= ?';
      params.push(startOfDay.toISOString(), endOfDay.toISOString());
    }

    sql += ' ORDER BY date ASC, time ASC';

    const reservations = await query(sql, params);

    res.status(200).json({
      status: 'success',
      count: reservations.length,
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

// @route   GET /api/reservations/:id
// @desc    Get single reservation by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const reservations = await query('SELECT * FROM reservations WHERE id = ?', [req.params.id]);
    
    if (!reservations || reservations.length === 0) {
      return res.status(404).json({ 
        status: 'error', 
        message: 'Reservation not found' 
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: reservations[0]
    });
  } catch (error) {
    console.error('Get reservation error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   PUT /api/reservations/:id
// @desc    Update reservation
// @access  Private (Admin/Manager)
router.put('/:id', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const existing = await query('SELECT * FROM reservations WHERE id = ?', [req.params.id]);
    
    if (!existing || existing.length === 0) {
      return res.status(404).json({ 
        status: 'error', 
        message: 'Reservation not found' 
      });
    }

    const {
      customerName, email, phone, date, time, partySize,
      specialRequests, eventType, status, cartItems,
      estimatedTotal, tableNumber, notes
    } = req.body;

    const oldStatus = existing[0].status;

    await query(`
      UPDATE reservations SET
        customerName = COALESCE(?, customerName),
        email = COALESCE(?, email),
        phone = COALESCE(?, phone),
        date = COALESCE(?, date),
        time = COALESCE(?, time),
        partySize = COALESCE(?, partySize),
        specialRequests = COALESCE(?, specialRequests),
        eventType = COALESCE(?, eventType),
        status = COALESCE(?, status),
        cartItems = COALESCE(?, cartItems),
        estimatedTotal = COALESCE(?, estimatedTotal),
        tableNumber = COALESCE(?, tableNumber),
        notes = COALESCE(?, notes),
        updatedAt = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      customerName, email, phone, date, time, partySize,
      specialRequests, eventType, status,
      cartItems ? JSON.stringify(cartItems) : undefined,
      estimatedTotal, tableNumber, notes, req.params.id
    ]);

    const updated = await query('SELECT * FROM reservations WHERE id = ?', [req.params.id]);

    // Send update notification if status changed
    if (transporter && status && status !== oldStatus) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_FROM,
          to: updated[0].email,
          subject: `Reservation Update - The Museum Café`,
          html: `
            <h2>Reservation Status Update</h2>
            <p>Dear ${updated[0].customerName},</p>
            <p>Your reservation status has been updated to: <strong>${status.toUpperCase()}</strong></p>
            <p>For any questions, please contact us at +855 86 685 665</p>
            <p>Best regards,<br>The Museum Café Team</p>
          `
        });
      } catch (emailError) {
        console.error('Email notification failed:', emailError.message);
      }
    }

    res.status(200).json({
      status: 'success',
      message: 'Reservation updated successfully',
      data: updated[0]
    });
  } catch (error) {
    console.error('Update reservation error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

export default router;
