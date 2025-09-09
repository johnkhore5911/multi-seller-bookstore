# 📚 MultiSellerBookstore – Backend API

![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)
![MySQL](https://img.shields.io/badge/MySQL-00000F?style=for-the-badge&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=Cloudinary&logoColor=white)

---

## 🎯 Project Overview

This repository contains the backend server for the **MultiSellerBookstore** mobile application. It is a robust REST API built with **Node.js** and **Express.js**, designed to handle all business logic, data storage, and authentication for the app.

The API facilitates a complete e-commerce workflow, allowing users to register as either buyers or sellers, manage book listings, handle shopping carts, and process orders. It uses a **MySQL** database for data persistence, **bcrypt.js** for secure password hashing, and integrates with **Cloudinary** for seamless image asset management.

---

## ✨ Key Features

-   **Secure User Authentication**: Robust user registration and login system using **bcrypt** for password hashing and **JSON Web Tokens (JWT)** for session management. Tokens expire after 24 hours.
-   **Role-Based Access Control (RBAC)**: Middleware protects routes by differentiating between `Buyer` and `Seller` roles, ensuring users can only access authorized endpoints.
-   **Full Book Management (for Sellers)**: Complete CRUD (Create, Read, Update, Delete) functionality for book listings.
-   **Cloudinary Image Uploads**: Handles `multipart/form-data` for book image uploads via `multer`, storing them efficiently in the cloud. It also manages image deletion from Cloudinary when a book is deleted or its image is updated.
-   **Complete Shopping Cart System (for Buyers)**: Full cart functionality, including adding, updating quantities, removing items, and clearing the cart.
-   **Transactional Order Processing**: End-to-end order management using SQL transactions to ensure data integrity. When an order is placed, stock is updated and the cart is cleared atomically.
-   **Segregated Data Views**: Provides dedicated endpoints for sellers to view their sales dashboard and for buyers to view their order history.

---


## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v14 or higher)
-   [npm](https://www.npmjs.com/)
-   A running [MySQL](https://www.mysql.com/) database instance
-   A [Cloudinary](https://cloudinary.com/) account for API keys

### Installation

1.  **Clone the repository**
    ```
    git clone https://github.com/johnkhore5911/multi-seller-bookstore.git
    cd multi-seller-bookstore
    ```

2.  **Install NPM packages**
    ```
    npm install
    ```

3.  **Create and configure the environment file**
    Create a `.env` file in the root of the project and add the necessary environment variables. See the section below for the required format.

4.  **Start the server**
    ```
    npm start
    ```
    The server will start running on the port defined in your `.env` file (e.g., `http://localhost:3000`).

---

## 🔧 Environment Variables
--- Database Configuration ---
```
DB_HOST=your_database_host
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=your_database_name
DB_PORT=3306

--- JWT Configuration ---
JWT_SECRET=your_super_secret_jwt_key

--- Server Port ---
PORT=3000

--- Cloudinary Configuration ---
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```
---

## 📖 API Endpoints

The base URL for all API endpoints is `/api`.

### Authentication (`/api/auth`)

| Method | Endpoint      | Description                          | Auth Required |
| :----- | :------------ | :----------------------------------- | :------------ |
| `POST` | `/register`   | Register a new user (buyer or seller). | No            |
| `POST` | `/login`      | Authenticate a user and get a JWT.     | No            |

### Books (`/api/books`)

| Method   | Endpoint           | Description                                    | Auth Required | Role     |
| :------- | :----------------- | :--------------------------------------------- | :------------ | :------- |
| `GET`    | `/`                | Get all available books for the storefront.    | No            | N/A      |
| `GET`    | `/seller/my-books` | Get all books listed by the logged-in seller.  | Yes (JWT)     | Seller   |
| `GET`    | `/:id`             | Get a single book by its ID.                   | No            | N/A      |
| `POST`   | `/`                | Add a new book (requires `multipart/form-data`). | Yes (JWT)     | Seller   |
| `PUT`    | `/:id`             | Update a book's details (optional new image).  | Yes (JWT)     | Seller   |
| `DELETE` | `/:id`             | Delete a book from the listings.               | Yes (JWT)     | Seller   |

### Cart (`/api/cart`)

| Method   | Endpoint   | Description                           | Auth Required | Role   |
| :------- | :--------- | :------------------------------------ | :------------ | :----- |
| `GET`    | `/`        | Get the logged-in buyer's cart.       | Yes (JWT)     | Buyer  |
| `POST`   | `/`        | Add a book to the cart.               | Yes (JWT)     | Buyer  |
| `PUT`    | `/:bookId` | Update a cart item's quantity.        | Yes (JWT)     | Buyer  |
| `DELETE` | `/:bookId` | Remove a specific item from the cart. | Yes (JWT)     | Buyer  |
| `DELETE` | `/`        | Clear the entire cart.                | Yes (JWT)     | Buyer  |

### Orders (`/api/orders`)

| Method | Endpoint             | Description                                | Auth Required | Role   |
| :----- | :------------------- | :----------------------------------------- | :------------ | :----- |
| `POST` | `/`                  | Create an order from the user's cart.      | Yes (JWT)     | Buyer  |
| `GET`  | `/buyer`             | Get all orders placed by the logged-in buyer. | Yes (JWT)     | Buyer  |
| `GET`  | `/seller`            | Get all sales received by the logged-in seller.| Yes (JWT)     | Seller |
| `PUT`  | `/:orderId/status`   | Update the status of a specific order.     | Yes (JWT)     | Seller |

---

## 📁 File Structure
```text
├── config/
│ ├── cloudinary.js # Cloudinary configuration and connection
│ └── db.js # MySQL database connection pool
├── controllers/
│ ├── authController.js # Logic for user registration and login
│ ├── bookController.js # Logic for book CRUD and image handling
│ ├── cartController.js # Logic for all shopping cart operations
│ └── orderController.js # Logic for order creation and management
├── middleware/
│ ├── authMiddleware.js # JWT validation and role-based access control
│ └── upload.js # Multer configuration for file uploads
├── routes/
│ ├── authRoutes.js # Defines authentication endpoints
│ ├── bookRoutes.js # Defines book-related endpoints
│ ├── cartRoutes.js # Defines cart-related endpoints
│ └── orderRoutes.js # Defines order-related endpoints
├── .env # Environment variables (ignored by git)
├── .gitignore # Specifies files for git to ignore
├── index.js # Main server entry point
├── package.json # Project dependencies and scripts
└── README.md # Project documentation
```

To run this project, you will need to create a `.env` file in the project's root directory and add the following variables.




## 📞 Contact

👨‍💻 Developer: John Khore
📧 Email: johnkhore26@gmail.com

📱 Phone: +91 9056653906

📄 License

Developed as an assignment project to demonstrate full-stack React Native + Node.js skills.

<div align="center"> <h3>⭐ If you found this project helpful, please give it a star! ⭐</h3> </div>
