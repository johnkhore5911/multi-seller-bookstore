const db = require('../config/db');
const { cloudinary } = require('../config/cloudinary');
const streamifier = require('streamifier');
// Get all books for storefront
exports.getAllBooks = async (req, res) => {
  try {
    const [books] = await db.execute(`
      SELECT b.*, u.name as seller_name 
      FROM books b 
      JOIN users u ON b.seller_id = u.id 
      WHERE b.stock > 0
      ORDER BY b.id DESC
    `);
    
    res.json(books);
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get book by ID
exports.getBookById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [books] = await db.execute(`
      SELECT b.*, u.name as seller_name 
      FROM books b 
      JOIN users u ON b.seller_id = u.id 
      WHERE b.id = ?
    `, [id]);
    
    if (books.length === 0) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    
    res.json(books[0]);
  } catch (error) {
    console.error('Get book error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Helper: upload buffer -> Cloudinary
function uploadBufferToCloudinary(buffer, folder = 'bookstore/books') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
}

// Add a new book (sellers only)
exports.addBook = async (req, res) => {
  console.log("Full req.body:", req.body);
  console.log("Full req.file:", req.file);
  console.log("User:", req.user);
  
  // Handle the case where req.body might be undefined
  const { title, description, price, stock } = req.body || {};
  const seller_id = req.user?.userId;

  // Add more detailed logging
  console.log("Extracted values:", { title, description, price, stock, seller_id });

  if (!title || !price || !stock) {
    return res.status(400).json({ 
      message: 'Title, price, and stock are required.',
      received: { title, description, price, stock }
    });
  }

  try {
    let image_url = null;

    if (req.file && req.file.buffer) {
      console.log("Processing image upload...");
      const result = await uploadBufferToCloudinary(req.file.buffer);
      image_url = result.secure_url;
      console.log("Image uploaded to:", image_url);
    } else {
      console.log("No file received or no buffer");
    }

    const [resultDb] = await db.execute(
      'INSERT INTO books (seller_id, title, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)',
      [seller_id, title, description || null, price, stock, image_url]
    );

    res.status(201).json({
      message: 'Book added successfully!',
      bookId: resultDb.insertId,
      image_url
    });
  } catch (error) {
    console.error('Add book error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Helper function to extract Cloudinary public_id from URL
function getCloudinaryPublicId(imageUrl) {
  if (!imageUrl) return null;
  
  try {
    // Extract public_id from Cloudinary URL
    // Example URL: https://res.cloudinary.com/fdliosdnng/image/upload/v1234567890/bookstore/books/abc123.jpg
    const urlParts = imageUrl.split('/');
    const uploadIndex = urlParts.indexOf('upload');
    if (uploadIndex === -1) return null;
    
    // Get everything after 'upload/v{timestamp}/'
    const pathAfterVersion = urlParts.slice(uploadIndex + 2).join('/');
    // Remove file extension
    const publicId = pathAfterVersion.replace(/\.[^/.]+$/, '');
    
    return publicId;
  } catch (error) {
    console.error('Error extracting public_id:', error);
    return null;
  }
}

// Helper function to delete image from Cloudinary
async function deleteImageFromCloudinary(imageUrl) {
  if (!imageUrl) return;
  
  try {
    const publicId = getCloudinaryPublicId(imageUrl);
    if (publicId) {
      const result = await cloudinary.uploader.destroy(publicId);
      console.log('Cloudinary delete result:', result);
      return result;
    }
  } catch (error) {
    console.error('Error deleting image from Cloudinary:', error);
    // Don't throw error - we still want to delete the book record
  }
}

// Updated Delete book function
exports.deleteBook = async (req, res) => {
  const { id } = req.params;
  const seller_id = req.user.userId;

  try {
    // First, get the book to retrieve the image URL
    const [books] = await db.execute(
      'SELECT image_url FROM books WHERE id = ? AND seller_id = ?',
      [id, seller_id]
    );
    
    if (books.length === 0) {
      return res.status(404).json({ message: 'Book not found or not authorized.' });
    }

    const book = books[0];
    
    // Delete the book from database
    const [result] = await db.execute(
      'DELETE FROM books WHERE id = ? AND seller_id = ?',
      [id, seller_id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Book not found or not authorized.' });
    }

    // Delete image from Cloudinary if it exists
    if (book.image_url) {
      console.log('Deleting image from Cloudinary:', book.image_url);
      await deleteImageFromCloudinary(book.image_url);
    }
    
    res.json({ message: 'Book deleted successfully!' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Also update the updateBook function to clean up old images when replacing
// exports.updateBook = async (req, res) => {
//   const { id } = req.params;
//   const { title, description, price, stock, image_url: imageUrlFromBody } = req.body;
//   const seller_id = req.user.userId;

//   try {
//     // Get current book data to check for existing image
//     const [books] = await db.execute(
//       'SELECT image_url FROM books WHERE id = ? AND seller_id = ?',
//       [id, seller_id]
//     );
//     if (books.length === 0) {
//       return res.status(404).json({ message: 'Book not found or not authorized.' });
//     }

//     const currentBook = books[0];
//     let finalImageUrl = imageUrlFromBody || null;
//     let shouldDeleteOldImage = false;

//     // If new file uploaded, use it and mark old image for deletion
//     if (req.file && req.file.buffer) {
//       const result = await uploadBufferToCloudinary(req.file.buffer);
//       finalImageUrl = result.secure_url;
//       shouldDeleteOldImage = true;
//     }

//     // Update the book in database
//     await db.execute(
//       'UPDATE books SET title = ?, description = ?, price = ?, stock = ?, image_url = ? WHERE id = ?',
//       [title, description, price, stock, finalImageUrl, id]
//     );

//     // Delete old image from Cloudinary if a new one was uploaded
//     if (shouldDeleteOldImage && currentBook.image_url && currentBook.image_url !== finalImageUrl) {
//       console.log('Deleting old image from Cloudinary:', currentBook.image_url);
//       await deleteImageFromCloudinary(currentBook.image_url);
//     }

//     res.json({ message: 'Book updated successfully!', image_url: finalImageUrl });
//   } catch (error) {
//     console.error('Update book error:', error);
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

// Update book (optionally replace image)
exports.updateBook = async (req, res) => {
  const { id } = req.params;
  const seller_id = req.user.userId;

  console.log("Update req.body:", req.body);
  console.log("Update req.file:", req.file);
  console.log("Content-Type:", req.headers['content-type']);

  // Handle both JSON and FormData requests
  let title, description, price, stock, imageUrlFromBody;
  
  if (req.body && Object.keys(req.body).length > 0) {
    // Data available in req.body
    ({ title, description, price, stock, image_url: imageUrlFromBody } = req.body);
  } else {
    // Fallback - req.body might be undefined
    return res.status(400).json({ 
      message: 'No data provided for update',
      received: { body: req.body, file: req.file ? 'File received' : 'No file' }
    });
  }

  if (!title || !price || !stock) {
    return res.status(400).json({ 
      message: 'Title, price, and stock are required.',
      received: { title, description, price, stock }
    });
  }

  try {
    // Get current book data to check for existing image
    const [books] = await db.execute(
      'SELECT image_url FROM books WHERE id = ? AND seller_id = ?',
      [id, seller_id]
    );
    if (books.length === 0) {
      return res.status(404).json({ message: 'Book not found or not authorized.' });
    }

    const currentBook = books[0];
    let finalImageUrl = imageUrlFromBody || currentBook.image_url;
    let shouldDeleteOldImage = false;

    // If new file uploaded, use it and mark old image for deletion
    if (req.file && req.file.buffer) {
      console.log("Processing new image upload...");
      const result = await uploadBufferToCloudinary(req.file.buffer);
      finalImageUrl = result.secure_url;
      shouldDeleteOldImage = true;
    }

    // Update the book in database
    await db.execute(
      'UPDATE books SET title = ?, description = ?, price = ?, stock = ?, image_url = ? WHERE id = ?',
      [title, description, price, stock, finalImageUrl, id]
    );

    // Delete old image from Cloudinary if a new one was uploaded
    if (shouldDeleteOldImage && currentBook.image_url && currentBook.image_url !== finalImageUrl) {
      console.log('Deleting old image from Cloudinary:', currentBook.image_url);
      await deleteImageFromCloudinary(currentBook.image_url);
    }

    res.json({ message: 'Book updated successfully!', image_url: finalImageUrl });
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};




// Get books by current seller
exports.getSellerBooks = async (req, res) => {
  const seller_id = req.user.userId;
  
  try {
    const [books] = await db.execute(
      'SELECT * FROM books WHERE seller_id = ? ORDER BY id DESC',
      [seller_id]
    );
    
    res.json(books);
  } catch (error) {
    console.error('Get seller books error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};