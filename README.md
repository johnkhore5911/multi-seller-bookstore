📚 MultiSellerBookstore – React Native Mobile App
<div align="center"> <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native"> <img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js"> <img src="https://img.shields.io/badge/Express.js-404D59?style=for-the-badge" alt="Express.js"> <img src="https://img.shields.io/badge/MySQL-00000F?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL"> <img src="https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens" alt="JWT"> <img src="https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=Cloudinary&logoColor=white" alt="Cloudinary"> </div>

MultiSellerBookstore
A modern mobile e-commerce app for buying and selling books

Overview
MultiSellerBookstore is a full-stack React Native mobile application that enables users to buy and sell books in a unified marketplace. Built with role-based access control, users can seamlessly switch between Buyer and Seller modes within the same app.

Features
For Buyers:

Browse books in an Instagram-like feed

View detailed book information

Add items to cart and checkout

Track order status and history

For Sellers:

Add and manage book listings

Upload book cover images

Monitor sales dashboard

Update order fulfillment status

Technical Features:

JWT authentication with role-based access

Dynamic role switching without re-login

Cloudinary image upload integration

Real-time order management

Tech Stack
Frontend: React Native, Expo, React Navigation

Backend: Node.js, Express.js

Database: MySQL

Authentication: JWT

Image Storage: Cloudinary

State Management: React Context API

Project Structure
text
MultiSellerBookstore/
├── frontend/                    # React Native app
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── screens/            # App screens (auth, buyer, seller)
│   │   ├── navigation/         # React Navigation setup
│   │   ├── services/           # API service layer
│   │   └── context/            # Global state management
│   └── package.json
├── backend/                     # Node.js API server
│   ├── config/                 # Database & Cloudinary config
│   ├── controllers/            # Business logic
│   ├── middleware/             # Auth & upload middleware
│   ├── routes/                 # API endpoints
│   └── package.json
└── README.md
Getting Started
Prerequisites
Node.js (v16+)

MySQL (v8+)

React Native CLI or Expo CLI

Android Studio / Xcode (for testing)

Backend Setup
Install dependencies:

bash
cd backend
npm install
Configure environment variables:

bash
# Create .env file with:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=bookstore_db
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
PORT=3000
Setup database:

sql
CREATE DATABASE bookstore_db;
-- Run the provided SQL schema
Start server:

bash
npm start
Frontend Setup
Install dependencies:

bash
cd frontend
npm install
Configure API URL:

javascript
// In src/services/api.js
const API_BASE_URL = 'http://YOUR_IP:3000/api';
Run the app:

bash
npm start
# or
expo start
API Endpoints
Method	Endpoint	Description
POST	/api/auth/register	User registration
POST	/api/auth/login	User login
GET	/api/books	Get all books
POST	/api/books	Add new book
GET	/api/cart	Get user cart
POST	/api/orders	Create order
GET	/api/orders/buyer	Get buyer orders
GET	/api/orders/seller	Get seller orders
Database Schema
sql
-- Users table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('buyer', 'seller') NOT NULL
);

-- Books table
CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seller_id INT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock INT DEFAULT 0,
  image_url VARCHAR(500),
  FOREIGN KEY (seller_id) REFERENCES users(id)
);
Screenshots
Add screenshots of your app here

Contact
Developer: John Khore
Email: johnkhore26@gmail.com
Phone: +91 9056653906

License
This project is built as part of a technical assignment demonstrating full-stack mobile app development capabilities.

⭐ Star this repo if you found it helpful!

This README is much cleaner, easier to read, and GitHub-friendly. It follows best practices with:

Clear sections and headings

Proper code blocks

Table formatting for API endpoints

Professional structure

Contact information

Concise but comprehensive information
