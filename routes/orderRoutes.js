const express = require('express');
const router = express.Router();
const { 
  createOrder, 
  getBuyerOrders, 
  getSellerOrders, 
  updateOrderStatus 
} = require('../controllers/orderController');
const { authenticateToken, requireSeller, requireBuyer } = require('../middleware/authMiddleware');

// @route   POST /api/orders
// @desc    Create order from cart (buyers only)
router.post('/', authenticateToken, requireBuyer, createOrder);

// @route   GET /api/orders/buyer
// @desc    Get buyer's orders
router.get('/buyer', authenticateToken, requireBuyer, getBuyerOrders);

// @route   GET /api/orders/seller
// @desc    Get seller's orders (sales dashboard)
router.get('/seller', authenticateToken, requireSeller, getSellerOrders);

// @route   PUT /api/orders/:orderId/status
// @desc    Update order status (sellers only)
router.put('/:orderId/status', authenticateToken, requireSeller, updateOrderStatus);

module.exports = router;
