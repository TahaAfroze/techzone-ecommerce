# 🛒 TechZone - Electronics E-Commerce Website

A full-stack electronics e-commerce website built with Node.js, Express, MySQL, and vanilla JavaScript.

---

## 📁 Project Structure

```
ecommerce/
├── backend/
│   ├── config/
│   │   ├── db.js          # MySQL connection
│   │   └── schema.sql     # Database setup file
│   ├── middleware/
│   │   └── auth.js        # JWT authentication
│   ├── routes/
│   │   ├── auth.js        # Login/Signup/Profile
│   │   ├── products.js    # Product CRUD
│   │   ├── cart.js        # Cart management
│   │   ├── orders.js      # Order placement
│   │   └── categories.js  # Categories
│   ├── server.js          # Main Express server
│   ├── package.json
│   └── .env.example       # Environment variables template
└── frontend/
    ├── css/
    │   └── style.css
    ├── js/
    │   └── main.js
    └── index.html
```

---

## 🚀 Setup Instructions (Step by Step)

### Step 1: MySQL Setup

1. Install MySQL (if not already installed): https://dev.mysql.com/downloads/installer/
2. Open MySQL Workbench or terminal
3. Run the `backend/config/schema.sql` file:

```sql
-- In the MySQL terminal:
source /path/to/backend/config/schema.sql
```

Or open the file in Workbench and click "Execute".

### Step 2: Backend Setup

```bash
# Navigate to the backend folder
cd backend

# Install dependencies
npm install

# Create the .env file
cp .env.example .env

# Edit the .env file and add your MySQL password
# DB_PASSWORD=your_mysql_password_here
# JWT_SECRET=any_long_random_string
```

### Step 3: Start the Server

```bash
# In the backend folder (development mode)
npm run dev

# Or production mode
npm start
```

The server will run at: http://localhost:5000

### Step 4: Open the Website

Go to your browser: **http://localhost:5000**

---

## 🔑 Default Admin Account

```
Email: admin@techzone.pk
Password: admin123
```

Log in as admin, then the "⚙️ Admin" button will appear in the navbar.

---

## ✨ Features

### Customer Side
- 🏠 Homepage with hero banner
- 📱 Category-wise product browsing
- 🔍 Real-time search
- 📦 Product detail view
- 🛒 Cart (add/remove/update quantity)
- 🔐 Login / Signup
- 💳 Checkout (COD, Easypaisa, JazzCash, Bank)
- 📋 Order history

### Admin Side
- 📊 Dashboard with stats (products, orders, revenue, users)
- 📦 Product management (add/edit/delete)
- 🛍️ Recent orders view
- 🔐 Role-based access (JWT)

---

## 🔌 API Endpoints

### Auth
```
POST /api/auth/signup     - Register
POST /api/auth/login      - Login
GET  /api/auth/profile    - Get profile (auth required)
PUT  /api/auth/profile    - Update profile (auth required)
```

### Products
```
GET    /api/products               - Get all (filters: category, search, sort, page)
GET    /api/products/:id           - Single product
POST   /api/products               - Add product (admin only)
PUT    /api/products/:id           - Update product (admin only)
DELETE /api/products/:id           - Delete product (admin only)
```

### Cart (auth required)
```
GET    /api/cart           - Get cart
POST   /api/cart           - Add to cart
PUT    /api/cart/:id       - Update quantity
DELETE /api/cart/:id       - Remove item
DELETE /api/cart           - Clear cart
```

### Orders (auth required)
```
POST /api/orders           - Place order
GET  /api/orders           - My orders
GET  /api/orders/all       - All orders (admin only)
PUT  /api/orders/:id/status - Update status (admin only)
```

### Categories
```
GET    /api/categories     - Get all categories
POST   /api/categories     - Add category (admin only)
DELETE /api/categories/:id - Delete category (admin only)
```

---

## 🛠️ Tech Stack

| Layer     | Technology          |
|-----------|---------------------|
| Frontend  | HTML5, CSS3, Vanilla JS |
| Backend   | Node.js + Express   |
| Database  | MySQL + mysql2      |
| Auth      | JWT + bcryptjs      |
| Styling   | Custom CSS (no frameworks) |

---

## 📝 Notes

- Product images can be sourced online or hosted locally
- Payments are demo-only (integrate the JazzCash/Easypaisa API for real transactions)
- For production, set `NODE_ENV=production` in `.env` and use a strong JWT secret