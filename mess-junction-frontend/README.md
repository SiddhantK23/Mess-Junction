# 🍱 Mess Junction — Frontend

A professional React frontend for the **Mess Junction** meal subscription platform. Built with React 18, React Router v6, Recharts, and a fully custom dark-themed design system.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set API URL (already set to localhost:5000)
# Edit .env if your backend runs on a different port
REACT_APP_API_URL=http://localhost:5000/api

# 3. Start development server
npm start
```

App runs at: `http://localhost:3000`

---

## 🔗 Connecting Frontend to Backend

### Step 1 — Start the Backend
```bash
cd mess-junction-backend
npm run dev
# Backend runs at http://localhost:5000
```

### Step 2 — Enable CORS in Backend
The backend already has CORS configured. Just make sure your `.env` has:
```env
CLIENT_URL=http://localhost:3000
```

### Step 3 — Set the API URL in Frontend
In `mess-junction-frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 4 — Start the Frontend
```bash
cd mess-junction-frontend
npm start
# Frontend runs at http://localhost:3000
```

That's it! Both apps communicate automatically.

---

## 🌐 Deploying to Production

### Backend (e.g. Railway, Render, EC2)
```env
NODE_ENV=production
CLIENT_URL=https://your-frontend-domain.com
DB_HOST=your-production-db-host
```

### Frontend (e.g. Vercel, Netlify)
```env
REACT_APP_API_URL=https://your-backend-domain.com/api
```

Build for production:
```bash
npm run build
# Upload the /build folder to your hosting
```

---

## 📁 Project Structure

```
src/
├── context/
│   └── AuthContext.js        # Global auth state + JWT management
├── services/
│   └── api.js                # All API calls (axios + interceptors)
├── components/
│   └── Sidebar.js            # Navigation sidebar (role-aware)
├── pages/
│   ├── AuthPage.js           # Login & Register
│   ├── DashboardPage.js      # Dashboard (student & admin views)
│   ├── MessesPage.js         # Browse & subscribe to messes
│   ├── MySubscriptionPage.js # Student's active subscriptions
│   ├── MenuPage.js           # Today's daily menu
│   ├── LeavePage.js          # Request & track meal leaves
│   ├── FeedbackPage.js       # Rate mess & read reviews
│   ├── ProfilePage.js        # Edit profile & change password
│   ├── MyMessPage.js         # Admin: manage mess details
│   ├── MenuManagerPage.js    # Admin: manage items & daily menu
│   └── AdminPages.js         # Admin: plans, subs, leaves, notices
├── App.js                    # Routes & layout
├── index.js                  # Entry point
└── index.css                 # Full design system
```

---

## ✨ Feature Pages

### Student Portal
| Page | What it does |
|------|-------------|
| Dashboard | Overview — active plan, days left, spending, leaves |
| Browse Messes | Explore all messes, subscribe with plan picker |
| My Subscription | Track all subscriptions with progress bars |
| Today's Menu | Daily menu grouped by meal, with notice board |
| Meal Leave | Request leave by date & meal type |
| Feedback | Star ratings, comments, community reviews |
| Profile | Edit info, change password |

### Admin Panel
| Page | What it does |
|------|-------------|
| Dashboard | Subscriber count, revenue, rating overview, charts |
| My Mess | Create/edit mess details |
| Meal Plans | Create pricing plans with meal inclusions |
| Menu Manager | Add food items, schedule daily menus |
| Subscriptions | View all subscribers, mark payments |
| Leave Requests | Approve or reject student leave requests |
| Notices | Post/remove announcements |
| Profile | Edit info, change password |

---

## 🎨 Design System

- **Theme**: Dark mode only (`#0d0d0d` base)
- **Display font**: Syne (headings, numbers)
- **Body font**: DM Sans (readable at all sizes)
- **Accent**: `#e86b2e` (warm orange)
- **Fully responsive** — collapses gracefully on mobile

---

## 📦 Dependencies

| Package | Purpose |
|---------|---------|
| react-router-dom v6 | Client-side routing |
| axios | API calls with JWT interceptor |
| react-hot-toast | Elegant toast notifications |
| recharts | Charts on admin dashboard |
| date-fns | Date formatting |
