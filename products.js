const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { adminAuth } = require('../middleware/auth');

// GET /api/products - get all products with filters
router.get('/', async (req, res) => {
  try {
    const { category, search, sort, featured, page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (category) {
      query += ' AND c.slug = ?';
      params.push(category);
    }
    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (featured === 'true') {
      query += ' AND p.is_featured = TRUE';
    }

    // Sorting
    switch (sort) {
      case 'price_asc': query += ' ORDER BY p.price ASC'; break;
      case 'price_desc': query += ' ORDER BY p.price DESC'; break;
      case 'rating': query += ' ORDER BY p.rating DESC'; break;
      case 'newest': query += ' ORDER BY p.created_at DESC'; break;
      default: query += ' ORDER BY p.is_featured DESC, p.created_at DESC';
    }

    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [products] = await db.query(query, params);

    // Get total count
    let countQuery = `SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1`;
    const countParams = [];
    if (category) { countQuery += ' AND c.slug = ?'; countParams.push(category); }
    if (search) {
      countQuery += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [[{ total }]] = await db.query(countQuery, countParams);

    res.json({ products, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// GET /api/products/:id - single product
router.get('/:id', async (req, res) => {
  try {
    const [products] = await db.query(
      `SELECT p.*, c.name as category_name FROM products p
       LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?`,
      [req.params.id]
    );
    if (products.length === 0) return res.status(404).json({ error: 'Product not found.' });
    res.json(products[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// POST /api/products - admin only
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, description, price, original_price, stock, category_id, brand, image_url, is_featured } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Name and price are required.' });

    const [result] = await db.query(
      `INSERT INTO products (name, description, price, original_price, stock, category_id, brand, image_url, is_featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, description, price, original_price || null, stock || 0, category_id || null, brand, image_url || '', is_featured || false]
    );
    res.status(201).json({ message: 'Product added successfully!', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// PUT /api/products/:id - admin only
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { name, description, price, original_price, stock, category_id, brand, image_url, is_featured } = req.body;
    await db.query(
      `UPDATE products SET name=?, description=?, price=?, original_price=?, stock=?, category_id=?, brand=?, image_url=?, is_featured=? WHERE id=?`,
      [name, description, price, original_price, stock, category_id, brand, image_url, is_featured, req.params.id]
    );
    res.json({ message: 'Product updated successfully!' });
  } catch (err) {
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

// DELETE /api/products/:id - admin only
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deleted successfully!' });
  } catch (err) {
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

module.exports = router;
