import express from 'express';
import { query } from '../db.js';
import { protect, authorize, hasPermission } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/menu
// @desc    Get all menu items (with optional filtering)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, available, popular, seasonal, search } = req.query;
    
    // Build query
    let sql = 'SELECT * FROM menu_items WHERE 1=1';
    const params = [];
    
    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (available !== undefined) {
      sql += ' AND isAvailable = ?';
      params.push(available === 'true' ? 1 : 0);
    }
    if (popular === 'true') {
      sql += ' AND isPopular = 1';
    }
    if (seasonal === 'true') {
      sql += ' AND isSeasonal = 1';
    }
    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    sql += ' ORDER BY category ASC, name ASC';
    
    const menuItems = await query(sql, params);
    
    res.status(200).json({
      status: 'success',
      count: menuItems.length,
      data: menuItems
    });
  } catch (error) {
    console.error('Error fetching menu:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Failed to fetch menu items' 
    });
  }
});

// @route   GET /api/menu/:id
// @desc    Get single menu item by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const menuItem = await query('SELECT * FROM menu_items WHERE id = ?', [req.params.id]);
    
    if (!menuItem || menuItem.length === 0) {
      return res.status(404).json({ 
        status: 'error', 
        message: 'Menu item not found' 
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: menuItem[0]
    });
  } catch (error) {
    console.error('Error fetching menu item:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Failed to fetch menu item' 
    });
  }
});

// @route   POST /api/menu
// @desc    Create new menu item
// @access  Private (Admin/Manager with menu permission)
router.post('/', protect, authorize('admin', 'manager'), hasPermission('canManageMenu'), async (req, res) => {
  try {
    const {
      name, nameKhmer, description, descriptionKhmer, price, category,
      image, isAvailable, isPopular, isSeasonal, dietaryInfo,
      preparationTime, calories
    } = req.body;
    
    const result = await query(`
      INSERT INTO menu_items (
        name, nameKhmer, description, descriptionKhmer, price, category,
        image, isAvailable, isPopular, isSeasonal, dietaryInfo,
        preparationTime, calories
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      name, nameKhmer || null, description, descriptionKhmer || null, price, category,
      image, isAvailable !== false ? 1 : 0, isPopular ? 1 : 0, isSeasonal ? 1 : 0,
      dietaryInfo ? JSON.stringify(dietaryInfo) : null,
      preparationTime || 15, calories || null
    ]);
    
    const newItem = await query('SELECT * FROM menu_items WHERE id = ?', [result.lastID]);
    
    res.status(201).json({
      status: 'success',
      message: 'Menu item created successfully',
      data: newItem[0]
    });
  } catch (error) {
    console.error('Error creating menu item:', error);
    res.status(400).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   PUT /api/menu/:id
// @desc    Update menu item
// @access  Private (Admin/Manager with menu permission)
router.put('/:id', protect, authorize('admin', 'manager'), hasPermission('canManageMenu'), async (req, res) => {
  try {
    const existing = await query('SELECT * FROM menu_items WHERE id = ?', [req.params.id]);
    
    if (!existing || existing.length === 0) {
      return res.status(404).json({ 
        status: 'error', 
        message: 'Menu item not found' 
      });
    }
    
    const {
      name, nameKhmer, description, descriptionKhmer, price, category,
      image, isAvailable, isPopular, isSeasonal, dietaryInfo,
      preparationTime, calories
    } = req.body;
    
    await query(`
      UPDATE menu_items SET
        name = COALESCE(?, name),
        nameKhmer = COALESCE(?, nameKhmer),
        description = COALESCE(?, description),
        descriptionKhmer = COALESCE(?, descriptionKhmer),
        price = COALESCE(?, price),
        category = COALESCE(?, category),
        image = COALESCE(?, image),
        isAvailable = COALESCE(?, isAvailable),
        isPopular = COALESCE(?, isPopular),
        isSeasonal = COALESCE(?, isSeasonal),
        dietaryInfo = COALESCE(?, dietaryInfo),
        preparationTime = COALESCE(?, preparationTime),
        calories = COALESCE(?, calories),
        updatedAt = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      name, nameKhmer, description, descriptionKhmer, price, category,
      image, isAvailable !== undefined ? (isAvailable ? 1 : 0) : undefined,
      isPopular ? 1 : 0, isSeasonal ? 1 : 0,
      dietaryInfo ? JSON.stringify(dietaryInfo) : undefined,
      preparationTime, calories, req.params.id
    ]);
    
    const updatedItem = await query('SELECT * FROM menu_items WHERE id = ?', [req.params.id]);
    
    res.status(200).json({
      status: 'success',
      message: 'Menu item updated successfully',
      data: updatedItem[0]
    });
  } catch (error) {
    console.error('Error updating menu item:', error);
    res.status(400).json({ 
      status: 'error', 
      message: error.message 
    });
  }
});

// @route   DELETE /api/menu/:id
// @desc    Delete menu item
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const existing = await query('SELECT * FROM menu_items WHERE id = ?', [req.params.id]);
    
    if (!existing || existing.length === 0) {
      return res.status(404).json({ 
        status: 'error', 
        message: 'Menu item not found' 
      });
    }
    
    await query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
    
    res.status(200).json({
      status: 'success',
      message: 'Menu item deleted successfully',
      data: {}
    });
  } catch (error) {
    console.error('Error deleting menu item:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Failed to delete menu item' 
    });
  }
});

export default router;
