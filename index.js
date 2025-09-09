// const express = require('express');
// require('dotenv').config();
// const cors = require('cors');

// const { cloudinaryConnect } = require('./config/cloudinary');
// const authRoutes = require('./routes/authRoutes');
// const bookRoutes = require('./routes/bookRoutes');
// const cartRoutes = require('./routes/cartRoutes');
// const orderRoutes = require('./routes/orderRoutes');

// const app = express();

// cloudinaryConnect();

// app.use(cors());

// // Apply express.json() to routes that need it
// app.use('/api/auth', express.json());
// app.use('/api/cart', express.json()); 
// app.use('/api/orders', express.json());

// app.get('/', (req, res) => res.json({ message: 'Bookstore API is running!' }));

// // Mount all route handlers
// app.use('/api/auth', authRoutes);     // ✅ Auth routes
// app.use('/api/books', bookRoutes);    // ✅ Book routes (already working)
// app.use('/api/cart', cartRoutes);     // ❌ This was missing!
// app.use('/api/orders', orderRoutes);  // ❌ This was missing!

// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => console.log(`Server running on ${PORT}`));


const express = require('express');
require('dotenv').config();
const cors = require('cors');

const { cloudinaryConnect } = require('./config/cloudinary');
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

cloudinaryConnect();

app.use(cors());
app.use(express.json()); // Apply globally - multer will override when needed
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => res.json({ message: 'Bookstore API is running!' }));

// Mount all route handlers
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
