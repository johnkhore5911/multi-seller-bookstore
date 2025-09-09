const db = require('../config/db');

// Create order from cart
exports.createOrder = async (req, res) => {
  const buyer_id = req.user.userId;

  try {
    // Get cart items
    const [cartItems] = await db.execute(`
      SELECT c.*, b.seller_id, b.price, b.stock
      FROM cart c
      JOIN books b ON c.book_id = b.id
      WHERE c.buyer_id = ?
    `, [buyer_id]);

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty.' });
    }

    // Start transaction - use query() instead of execute()
    await db.query('START TRANSACTION');

    try {
      // Create orders for each cart item
      for (const item of cartItems) {
        // Check stock availability
        if (item.stock < item.quantity) {
          throw new Error(`Not enough stock for book ID: ${item.book_id}`);
        }

        // Create order - use execute() for parameterized queries
        await db.execute(
          'INSERT INTO orders (buyer_id, seller_id, book_id, quantity, status) VALUES (?, ?, ?, ?, ?)',
          [buyer_id, item.seller_id, item.book_id, item.quantity, 'Pending']
        );

        // Update book stock
        await db.execute(
          'UPDATE books SET stock = stock - ? WHERE id = ?',
          [item.quantity, item.book_id]
        );
      }

      // Clear cart
      await db.execute('DELETE FROM cart WHERE buyer_id = ?', [buyer_id]);

      // Commit transaction - use query() instead of execute()
      await db.query('COMMIT');

      res.status(201).json({ message: 'Order created successfully!' });
    } catch (error) {
      // Rollback transaction - use query() instead of execute()
      await db.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};



// Get buyer's orders
exports.getBuyerOrders = async (req, res) => {
  const buyer_id = req.user.userId;

  try {
    const [orders] = await db.execute(`
      SELECT o.*, b.title, b.price, b.image_url, u.name as seller_name
      FROM orders o
      JOIN books b ON o.book_id = b.id
      JOIN users u ON o.seller_id = u.id
      WHERE o.buyer_id = ?
      ORDER BY o.id DESC
    `, [buyer_id]);

    res.json(orders);
  } catch (error) {
    console.error('Get buyer orders error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get seller's orders (sales dashboard)
exports.getSellerOrders = async (req, res) => {
  const seller_id = req.user.userId;

  try {
    const [orders] = await db.execute(`
      SELECT o.*, b.title, b.price, b.image_url, u.name as buyer_name
      FROM orders o
      JOIN books b ON o.book_id = b.id
      JOIN users u ON o.buyer_id = u.id
      WHERE o.seller_id = ?
      ORDER BY o.id DESC
    `, [seller_id]);

    res.json(orders);
  } catch (error) {
    console.error('Get seller orders error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update order status (sellers only)
exports.updateOrderStatus = async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;
  const seller_id = req.user.userId;

  if (!status || !['Pending', 'Shipped', 'Delivered'].includes(status)) {
    return res.status(400).json({ message: 'Valid status is required (Pending, Shipped, Delivered).' });
  }

  try {
    const [result] = await db.execute(
      'UPDATE orders SET status = ? WHERE id = ? AND seller_id = ?',
      [status, orderId, seller_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order not found or not authorized.' });
    }

    res.json({ message: 'Order status updated successfully!' });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
