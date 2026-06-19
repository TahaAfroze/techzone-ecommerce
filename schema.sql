-- ============================================
-- TechZone E-Commerce Database Schema
-- Run this file in MySQL to set up the database
-- ============================================

CREATE DATABASE IF NOT EXISTS techzone_db;
USE techzone_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  phone VARCHAR(20),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  icon VARCHAR(50) DEFAULT '📦',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  stock INT DEFAULT 0,
  category_id INT,
  image_url VARCHAR(500) DEFAULT '',
  brand VARCHAR(100),
  rating DECIMAL(3,1) DEFAULT 0,
  reviews_count INT DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Cart Table
CREATE TABLE IF NOT EXISTS cart (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_cart_item (user_id, product_id)
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
  shipping_address TEXT NOT NULL,
  payment_method VARCHAR(50) DEFAULT 'cod',
  payment_status ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ============================================
-- Sample Data
-- ============================================

-- Categories
INSERT INTO categories (name, slug, icon) VALUES
('Smartphones', 'smartphones', '📱'),
('Laptops', 'laptops', '💻'),
('Headphones', 'headphones', '🎧'),
('Cameras', 'cameras', '📷'),
('Gaming', 'gaming', '🎮'),
('Smart Home', 'smart-home', '🏠');

-- Sample Products
INSERT INTO products (name, description, price, original_price, stock, category_id, brand, rating, reviews_count, is_featured, image_url) VALUES
('iPhone 15 Pro', 'Latest Apple flagship with A17 Pro chip, titanium design, and advanced camera system.', 249999, 279999, 50, 1, 'Apple', 4.8, 1240, TRUE, 'https://images.unsplash.com/photo-1697635614574-4e97d7e6d93d?w=400'),
('Samsung Galaxy S24 Ultra', 'Flagship Android phone with S Pen, 200MP camera, and AI features.', 219999, 239999, 35, 1, 'Samsung', 4.7, 890, TRUE, 'https://images.unsplash.com/photo-1706896284426-f2e0da1a9d82?w=400'),
('MacBook Air M3', '13-inch laptop with Apple M3 chip, 18-hour battery life, ultra-thin design.', 149999, 169999, 20, 2, 'Apple', 4.9, 567, TRUE, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400'),
('Dell XPS 15', 'Premium Windows laptop with 4K OLED display and NVIDIA RTX 4060.', 189999, 209999, 15, 2, 'Dell', 4.6, 432, FALSE, 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400'),
('Sony WH-1000XM5', 'Industry-leading noise cancelling wireless headphones with 30hr battery.', 34999, 39999, 80, 3, 'Sony', 4.8, 2100, TRUE, 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400'),
('AirPods Pro 2nd Gen', 'Active Noise Cancellation, Transparency mode, Personalized Spatial Audio.', 24999, 29999, 100, 3, 'Apple', 4.7, 3400, FALSE, 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400'),
('Sony Alpha A7 IV', 'Full-frame mirrorless camera with 33MP sensor, 4K 60fps video.', 279999, 299999, 10, 4, 'Sony', 4.9, 234, TRUE, 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400'),
('PlayStation 5', 'Next-gen gaming console with ultra-high speed SSD and 4K gaming.', 89999, 99999, 25, 5, 'Sony', 4.9, 5600, TRUE, 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400'),
('Xbox Series X', '4K gaming at up to 120 FPS, 1TB SSD, Xbox Game Pass compatible.', 79999, 84999, 30, 5, 'Microsoft', 4.8, 3200, FALSE, 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=400'),
('Amazon Echo Show 10', 'Smart display with motion that follows you, HD video calling, Alexa.', 24999, 29999, 60, 6, 'Amazon', 4.5, 1100, FALSE, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400');

-- Admin user (password: admin123)
INSERT INTO users (name, email, password, role) VALUES
('Admin', 'admin@techzone.pk', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
