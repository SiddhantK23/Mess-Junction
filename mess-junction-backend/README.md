# 🍱 Mess Junction — Backend API

A full-featured REST API for the **Mess Junction** meal subscription & planning platform, built with **Node.js**, **Express**, and **MySQL**.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
```bash
cp .env.example .env
```
Edit `.env` with your MySQL credentials and a strong JWT secret.

### 3. Set Up the Database
Log into MySQL and run the schema:
```bash
mysql -u root -p < config/schema.sql
```

### 4. Start the Server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`

---

## 📁 Project Structure

```
mess-junction-backend/
├── config/
│   ├── db.js              # MySQL connection pool
│   └── schema.sql         # Full database schema
├── controllers/
│   ├── authController.js
│   ├── messController.js
│   ├── mealPlanController.js
│   ├── subscriptionController.js
│   ├── menuController.js
│   ├── leaveController.js
│   └── feedbackController.js
├── middleware/
│   ├── auth.js            # JWT authentication & role guards
│   └── errorHandler.js    # Global error handler
├── routes/
│   ├── auth.js
│   ├── messes.js
│   ├── mealPlans.js
│   ├── subscriptions.js
│   ├── menu.js
│   ├── leaves.js
│   └── feedback.js
├── .env.example
├── .gitignore
├── package.json
└── server.js              # Entry point
```

---

## 🔐 Authentication

All protected routes require a Bearer token in the `Authorization` header:
```
Authorization: Bearer <your_jwt_token>
```

Tokens are returned on `register` and `login`.

### Roles
| Role | Access |
|------|--------|
| `student` | Browse messes, subscribe to plans, request leaves, give feedback |
| `admin` | Manage their mess, meal plans, menus, approve leaves, post notices |

---

## 📡 API Endpoints

### Auth — `/api/auth`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/register` | ❌ | Register student or admin |
| POST | `/login` | ❌ | Login & get token |
| GET | `/me` | ✅ | Get current user |
| PUT | `/update-profile` | ✅ | Update name, phone, address |
| PUT | `/change-password` | ✅ | Change password |

---

### Messes — `/api/messes`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/` | ❌ | List all active messes |
| GET | `/:id` | ❌ | Get mess details + avg rating |
| GET | `/my-mess` | Admin | Get admin's own mess |
| POST | `/` | Admin | Create a mess |
| PUT | `/:id` | Admin | Update mess info |

---

### Meal Plans — `/api/meal-plans`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/?mess_id=X` | ❌ | List plans (filter by mess) |
| GET | `/:id` | ❌ | Get plan details |
| POST | `/` | Admin | Create a plan |
| PUT | `/:id` | Admin | Update a plan |
| DELETE | `/:id` | Admin | Deactivate a plan |

---

### Subscriptions — `/api/subscriptions`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/my` | Student | My subscriptions |
| GET | `/mess/:messId` | Admin | All subs for a mess |
| POST | `/` | Student | Subscribe to a plan |
| PUT | `/:id/cancel` | Student | Cancel subscription |
| PUT | `/:id/payment` | Admin | Update payment status |

**Subscribe Request Body:**
```json
{
  "meal_plan_id": 1,
  "start_date": "2025-06-01"
}
```

---

### Menu — `/api/menu`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/items?mess_id=X` | ❌ | List menu items |
| POST | `/items` | Admin | Add menu item |
| PUT | `/items/:id` | Admin | Update menu item |
| GET | `/daily?mess_id=X&date=YYYY-MM-DD` | ❌ | Get today's / a specific day's menu |
| POST | `/daily` | Admin | Set daily menu |

---

### Meal Leaves — `/api/leaves`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/my` | Student | My leave requests |
| POST | `/` | Student | Request a leave |
| GET | `/mess/:messId` | Admin | All leaves for a mess |
| PUT | `/:id/status` | Admin | Approve or reject leave |

**Leave Request Body:**
```json
{
  "subscription_id": 1,
  "leave_date": "2025-06-10",
  "meal_type": "all",
  "reason": "Going home for the weekend"
}
```

---

### Feedback & Notices — `/api/feedback`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/?mess_id=X` | ❌ | Get feedback + avg rating |
| POST | `/` | Student | Submit feedback |
| GET | `/notices?mess_id=X` | ❌ | Get notices |
| POST | `/notices` | Admin | Post a notice |
| DELETE | `/notices/:id` | Admin | Remove a notice |

---

## 📦 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL 8+ (via `mysql2`)
- **Auth**: JWT (`jsonwebtoken`) + bcrypt (`bcryptjs`)
- **CORS**: `cors`
- **Env**: `dotenv`

---

## 🛡️ Security Features

- Passwords hashed with **bcrypt** (12 salt rounds)
- **JWT** tokens with configurable expiry
- Role-based route guards (`student` / `admin`)
- Ownership checks — admins can only modify their own mess data
- Duplicate subscription prevention

---

## 🌱 Sample `.env`

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=mess_junction

JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:3000
```
