const { pool } = require("../config/db");

// ─────────────── FEEDBACK ───────────────

// @GET /api/feedback?mess_id=X
const getFeedback = async (req, res, next) => {
  try {
    const { mess_id } = req.query;
    const [feedback] = await pool.query(
      `SELECT f.*, u.name AS student_name
       FROM feedback f
       JOIN users u ON f.student_id = u.id
       WHERE f.mess_id = ?
       ORDER BY f.created_at DESC`,
      [mess_id]
    );
    const [avg] = await pool.query(
      "SELECT AVG(rating) AS avg_rating, COUNT(*) AS total FROM feedback WHERE mess_id = ?",
      [mess_id]
    );
    res.json({ success: true, stats: avg[0], data: feedback });
  } catch (err) {
    next(err);
  }
};

// @POST /api/feedback
const addFeedback = async (req, res, next) => {
  try {
    const { mess_id, rating, comment, meal_type, feedback_date } = req.body;
    if (!mess_id || !rating) {
      return res.status(400).json({ success: false, message: "mess_id and rating are required" });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }

    // Verify student has active subscription at this mess
    const [subs] = await pool.query(
      `SELECT s.id FROM subscriptions s
       JOIN meal_plans mp ON s.meal_plan_id = mp.id
       WHERE s.student_id = ? AND mp.mess_id = ? AND s.status = 'active'`,
      [req.user.id, mess_id]
    );
    if (subs.length === 0) {
      return res.status(403).json({ success: false, message: "You must be subscribed to leave feedback" });
    }

    await pool.query(
      "INSERT INTO feedback (student_id, mess_id, rating, comment, meal_type, feedback_date) VALUES (?, ?, ?, ?, ?, ?)",
      [req.user.id, mess_id, rating, comment, meal_type, feedback_date || new Date().toISOString().split("T")[0]]
    );

    res.status(201).json({ success: true, message: "Feedback submitted" });
  } catch (err) {
    next(err);
  }
};

// ─────────────── NOTICES ───────────────

// @GET /api/notices?mess_id=X
const getNotices = async (req, res, next) => {
  try {
    const { mess_id } = req.query;
    const [notices] = await pool.query(
      `SELECT n.*, u.name AS admin_name FROM notices n
       JOIN users u ON n.admin_id = u.id
       WHERE n.mess_id = ? AND n.is_active = TRUE
       ORDER BY n.created_at DESC`,
      [mess_id]
    );
    res.json({ success: true, data: notices });
  } catch (err) {
    next(err);
  }
};

// @POST /api/notices - Admin
const createNotice = async (req, res, next) => {
  try {
    const { mess_id, title, content } = req.body;
    if (!mess_id || !title || !content) {
      return res.status(400).json({ success: false, message: "mess_id, title, and content are required" });
    }

    const [mess] = await pool.query("SELECT admin_id FROM messes WHERE id = ?", [mess_id]);
    if (mess.length === 0 || mess[0].admin_id !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await pool.query(
      "INSERT INTO notices (mess_id, admin_id, title, content) VALUES (?, ?, ?, ?)",
      [mess_id, req.user.id, title, content]
    );
    res.status(201).json({ success: true, message: "Notice posted" });
  } catch (err) {
    next(err);
  }
};

// @DELETE /api/notices/:id - Admin
const deleteNotice = async (req, res, next) => {
  try {
    await pool.query("UPDATE notices SET is_active = FALSE WHERE id = ? AND admin_id = ?", [req.params.id, req.user.id]);
    res.json({ success: true, message: "Notice removed" });
  } catch (err) {
    next(err);
  }
};

module.exports = { getFeedback, addFeedback, getNotices, createNotice, deleteNotice };
