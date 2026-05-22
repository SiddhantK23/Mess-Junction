require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { testConnection } = require("./config/db");
const { errorHandler, notFound } = require("./middleware/errorHandler");

// Route imports
const authRoutes = require("./routes/auth");
const messRoutes = require("./routes/messes");
const mealPlanRoutes = require("./routes/mealPlans");
const subscriptionRoutes = require("./routes/subscriptions");
const menuRoutes = require("./routes/menu");
const leaveRoutes = require("./routes/leaves");
const feedbackRoutes = require("./routes/feedback");

const app = express();

// ─── Middleware ───────────────────────────────────────────
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));
app.options("*", cors()); // Handle preflight for all routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🍱 Mess Junction API is running",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      messes: "/api/messes",
      mealPlans: "/api/meal-plans",
      subscriptions: "/api/subscriptions",
      menu: "/api/menu",
      leaves: "/api/leaves",
      feedback: "/api/feedback",
    },
  });
});

// ─── API Routes ───────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/messes", messRoutes);
app.use("/api/meal-plans", mealPlanRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/feedback", feedbackRoutes);

// ─── Error Handling ───────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const start = async () => {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`🚀 Mess Junction API running on http://localhost:${PORT}`);
    console.log(`📦 Environment: ${process.env.NODE_ENV || "development"}`);
  });
};

start();
