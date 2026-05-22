-- ============================================================
-- MESS JUNCTION - MySQL Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS mess_junction;
USE mess_junction;

-- ─────────────────────────────────────────
-- USERS TABLE (Students & Admins)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'admin') DEFAULT 'student',
  phone VARCHAR(15),
  address TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────
-- MESS (Canteen/Kitchen) TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS messes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  location VARCHAR(255),
  image_url VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- MEAL PLANS TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS meal_plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mess_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  duration_days INT NOT NULL DEFAULT 30,
  price DECIMAL(10, 2) NOT NULL,
  meals_per_day INT DEFAULT 3,
  includes_breakfast BOOLEAN DEFAULT TRUE,
  includes_lunch BOOLEAN DEFAULT TRUE,
  includes_dinner BOOLEAN DEFAULT TRUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (mess_id) REFERENCES messes(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- MENU ITEMS TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mess_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  meal_type ENUM('breakfast', 'lunch', 'dinner', 'snack') NOT NULL,
  is_veg BOOLEAN DEFAULT TRUE,
  image_url VARCHAR(500),
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (mess_id) REFERENCES messes(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- DAILY MENU TABLE (Weekly schedule)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS daily_menus (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mess_id INT NOT NULL,
  menu_date DATE NOT NULL,
  meal_type ENUM('breakfast', 'lunch', 'dinner') NOT NULL,
  menu_item_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_daily_menu (mess_id, menu_date, meal_type, menu_item_id),
  FOREIGN KEY (mess_id) REFERENCES messes(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- SUBSCRIPTIONS TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  meal_plan_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status ENUM('active', 'paused', 'cancelled', 'expired') DEFAULT 'active',
  total_amount DECIMAL(10, 2) NOT NULL,
  payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (meal_plan_id) REFERENCES meal_plans(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- MEAL SKIP / LEAVE TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS meal_leaves (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subscription_id INT NOT NULL,
  student_id INT NOT NULL,
  leave_date DATE NOT NULL,
  meal_type ENUM('breakfast', 'lunch', 'dinner', 'all') DEFAULT 'all',
  reason VARCHAR(255),
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- FEEDBACK TABLE
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  mess_id INT NOT NULL,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  meal_type ENUM('breakfast', 'lunch', 'dinner'),
  feedback_date DATE DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (mess_id) REFERENCES messes(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────
-- NOTICES TABLE (Admin Announcements)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mess_id INT NOT NULL,
  admin_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (mess_id) REFERENCES messes(id) ON DELETE CASCADE,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255),
  password VARCHAR(255)
);
