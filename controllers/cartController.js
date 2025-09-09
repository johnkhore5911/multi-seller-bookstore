const db = require('../config/db');

// Get user's cart
exports.getCart = async (req, res) => {
  const buyer_id = req.user.userId;
  
  try {
    const [cartItems] = await db.execute(`
      SELECT c.*, b.title, b.price, b.image_url, u.name as seller_name
      FROM cart c
      JOIN books b ON c.book_id = b.id
      JOIN users u ON b.seller_id = u.id
      WHERE c.buyer_id = ?
    `, [buyer_id]);
    
    // Calculate total
    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    res.json({ items: cartItems, total });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add item to cart
exports.addToCart = async (req, res) => {
  const { book_id, quantity = 1 } = req.body;
  const buyer_id = req.user.userId;

  if (!book_id) {
    return res.status(400).json({ message: 'Book ID is required.' });
  }

  try {
    // Check if book exists and has stock
    const [books] = await db.execute(
      'SELECT id, stock FROM books WHERE id = ?',
      [book_id]
    );
    
    if (books.length === 0) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    
    if (books[0].stock < quantity) {
      return res.status(400).json({ message: 'Not enough stock available.' });
    }

    // Check if item already in cart
    const [existingItems] = await db.execute(
      'SELECT id, quantity FROM cart WHERE buyer_id = ? AND book_id = ?',
      [buyer_id, book_id]
    );
    
    if (existingItems.length > 0) {
      // Update quantity
      const newQuantity = existingItems[0].quantity + quantity;
      await db.execute(
        'UPDATE cart SET quantity = ? WHERE id = ?',
        [newQuantity, existingItems[0].id]
      );
    } else {
      // Add new item
      await db.execute(
        'INSERT INTO cart (buyer_id, book_id, quantity) VALUES (?, ?, ?)',
        [buyer_id, book_id, quantity]
      );
    }
    
    res.json({ message: 'Item added to cart successfully!' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update cart item quantity
exports.updateCartItem = async (req, res) => {
  const { bookId } = req.params;
  const { quantity } = req.body;
  const buyer_id = req.user.userId;

  if (!quantity || quantity < 1) {
    return res.status(400).json({ message: 'Valid quantity is required.' });
  }

  try {
    const [result] = await db.execute(
      'UPDATE cart SET quantity = ? WHERE buyer_id = ? AND book_id = ?',
      [quantity, buyer_id, bookId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Cart item not found.' });
    }
    
    res.json({ message: 'Cart updated successfully!' });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Remove item from cart
exports.removeFromCart = async (req, res) => {
  const { bookId } = req.params;
  const buyer_id = req.user.userId;

  try {
    const [result] = await db.execute(
      'DELETE FROM cart WHERE buyer_id = ? AND book_id = ?',
      [buyer_id, bookId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Cart item not found.' });
    }
    
    res.json({ message: 'Item removed from cart successfully!' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Clear entire cart
exports.clearCart = async (req, res) => {
  const buyer_id = req.user.userId;

  try {
    await db.execute('DELETE FROM cart WHERE buyer_id = ?', [buyer_id]);
    res.json({ message: 'Cart cleared successfully!' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
