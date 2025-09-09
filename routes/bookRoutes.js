// // routes/bookRoutes.js
// const express = require('express');
// const router = express.Router();
// const {
//   getAllBooks,
//   getBookById,
//   addBook,
//   getSellerBooks,
//   updateBook,
//   deleteBook
// } = require('../controllers/bookController');
// const { authenticateToken, requireSeller } = require('../middleware/authMiddleware');
// const upload = require('../middleware/upload');

// // Storefront
// router.get('/', getAllBooks);

// // Seller scoped routes FIRST
// router.get('/seller/my-books', authenticateToken, requireSeller, getSellerBooks);

// // Get by id (after seller route to avoid conflicts)
// router.get('/:id', getBookById);

// // Create with image
// router.post('/', authenticateToken, requireSeller, upload.single('image'), addBook);

// // Update with optional new image
// router.put('/:id', authenticateToken, requireSeller, upload.single('image'), updateBook);

// // Delete
// router.delete('/:id', authenticateToken, requireSeller, deleteBook);

// module.exports = router;


const express = require('express');
const router = express.Router();
const {
  getAllBooks,
  getBookById,
  addBook,
  getSellerBooks,
  updateBook,
  deleteBook
} = require('../controllers/bookController');
const { authenticateToken, requireSeller } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// Storefront
router.get('/', getAllBooks);

// Seller scoped routes FIRST
router.get('/seller/my-books', authenticateToken, requireSeller, getSellerBooks);

// Get by id (after seller route to avoid conflicts)
router.get('/:id', getBookById);

// Create with image
router.post('/', authenticateToken, requireSeller, upload.single('image'), addBook);

// Update with optional new image - handle both JSON and FormData
router.put('/:id', authenticateToken, requireSeller, (req, res, next) => {
  // Check content type and apply appropriate middleware
  const contentType = req.headers['content-type'];
  
  if (contentType && contentType.includes('multipart/form-data')) {
    // Use multer for multipart data
    upload.single('image')(req, res, next);
  } else {
    // Apply JSON parser for regular JSON data
    express.json()(req, res, next);
  }
}, updateBook);

// Delete
router.delete('/:id', authenticateToken, requireSeller, deleteBook);

module.exports = router;
