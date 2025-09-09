const express = require('express');
const router = express.Router();
const { 
  getCart, 
  addToCart, 
  updateCartItem, 
  removeFromCart,
  clearCart 
} = require('../controllers/cartController');
const { authenticateToken, requireBuyer } = require('../middleware/authMiddleware');

// @route   GET /api/cart
// @desc    Get user's cart
router.get('/', authenticateToken, requireBuyer, getCart);

// @route   POST /api/cart
// @desc    Add item to cart
router.post('/', authenticateToken, requireBuyer, addToCart);

// @route   PUT /api/cart/:bookId
// @desc    Update cart item quantity
router.put('/:bookId', authenticateToken, requireBuyer, updateCartItem);

// @route   DELETE /api/cart/:bookId
// @desc    Remove item from cart
router.delete('/:bookId', authenticateToken, requireBuyer, removeFromCart);

// @route   DELETE /api/cart
// @desc    Clear entire cart
router.delete('/', authenticateToken, requireBuyer, clearCart);

module.exports = router;
