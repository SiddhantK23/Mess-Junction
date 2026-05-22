const { pool } = require("../config/db");

// @GET /api/leaves/my - Student views their leaves
const getMyLeaves = async (req, res, next) => {
  try {
    const [leaves] = await pool.query(
      "SELECT * FROM meal_leaves WHERE student_id = ? ORDER BY leave_date DESC",
      [req.user.id]
    );
    res.json({ success: true, data: leaves });
  } catch (err) {
    next(err);
  }
};

// @POST /api/leaves - Student requests leave
const requestLeave = async (req, res, next) => {
  try {
    const { subscription_id, leave_date, meal_type, reason } = req.body;
    if (!subscription_id || !leave_date) {
      return res.status(400).json({ success: false, message: "subscription_id and leave_date are required" });
    }

    const [subs] = await pool.query(
      "SELECT * FROM subscriptions WHERE id = ? AND student_id = ? AND status = 'active'",
      [subscription_id, req.user.id]
    );
    if (subs.length === 0) return res.status(404).json({ success: false, message: "Active subscription not found" });

    // Can't apply leave for past dates
    if (new Date(leave_date) < new Date()) {
      return res.status(400).json({ success: false, message: "Cannot apply leave for past dates" });
    }

    const [result] = await pool.query(
      "INSERT INTO meal_leaves (subscription_id, student_id, leave_date, meal_type, reason) VALUES (?, ?, ?, ?, ?)",
      [subscription_id, req.user.id, leave_date, meal_type || "all", reason]
    );

    res.status(201).json({ success: true, message: "Leave request submitted", leaveId: result.insertId });
  } catch (err) {
    next(err);
  }
};

// @GET /api/leaves/mess/:messId - Admin views all leaves for their mess
const getMessLeaves = async (req, res, next) => {
  try {
    const [mess] = await pool.query("SELECT admin_id FROM messes WHERE id = ?", [req.params.messId]);
    if (mess.length === 0 || mess[0].admin_id !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const [leaves] = await pool.query(
      `SELECT ml.*, u.name AS student_name, u.email AS student_email
       FROM meal_leaves ml
       JOIN users u ON ml.student_id = u.id
       JOIN subscriptions s ON ml.subscription_id = s.id
       JOIN meal_plans mp ON s.meal_plan_id = mp.id
       WHERE mp.mess_id = ?
       ORDER BY ml.leave_date DESC`,
      [req.params.messId]
    );
    res.json({ success: true, data: leaves });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/leaves/:id/status - Admin approves/rejects
const updateLeaveStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be approved or rejected" });
    }
    await pool.query("UPDATE meal_leaves SET status = ? WHERE id = ?", [status, req.params.id]);
    res.json({ success: true, message: `Leave ${status}` });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyLeaves, requestLeave, getMessLeaves, updateLeaveStatus };
