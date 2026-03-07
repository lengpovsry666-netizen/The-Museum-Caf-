import express from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../db.js';
import nodemailer from 'nodemailer';

const router = express.Router();

// Email transporter (optional - only if EMAIL_USER/PASS are configured)
const transporter = process.env.EMAIL_USER ? nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
}) : null;

// @route   POST /api/contact
// @desc    Submit contact form
// @access  Public
router.post('/', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('message').trim().isLength({ max: 2000 }).withMessage('Message must be less than 2000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        status: 'error', 
        errors: errors.array() 
      });
    }

    const { name, email, phone, subject, message } = req.body;

    const result = await query(`
      INSERT INTO contact_messages (name, email, phone, subject, message, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [name, email, phone || null, subject, message, 'new']);

    const newMessage = await query('SELECT * FROM contact_messages WHERE id = ?', [result.lastID]);

    // Send auto-reply to customer (if configured)
    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_FROM,
          to: email,
          subject: 'Thank you for contacting The Museum Café',
          html: `
            <h2>Thank You for Your Message</h2>
            <p>Dear ${name},</p>
            <p>Thank you for contacting The Museum Café. We have received your message and will get back to you within 24-48 hours.</p>
            <p><strong>Your message:</strong></p>
            <blockquote>${message}</blockquote>
            <p>For urgent inquiries, please call us at +855 86 685 665</p>
            <p>Best regards,<br>The Museum Café Team</p>
          `
        });
      } catch (emailError) {
        console.error('Auto-reply email failed:', emailError.message);
      }

      // Send notification to admin
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_FROM,
          to: process.env.EMAIL_USER,
          subject: `New Contact Form Submission: ${subject}`,
          html: `
            <h2>New Contact Form Submission</h2>
            <p><strong>From:</strong> ${name} (${email})</p>
            <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Message:</strong></p>
            <p>${message}</p>
            <hr>
            <p><small>Submitted on ${new Date(newMessage[0].createdAt).toLocaleString()}</small></p>
          `
        });
      } catch (emailError) {
        console.error('Admin notification email failed:', emailError.message);
      }
    }

    res.status(201).json({
      status: 'success',
      message: 'Contact form submitted successfully',
      data: newMessage[0]
    });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

export default router;
