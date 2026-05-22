const { pool } = require("../config/db");

// @GET /api/subscriptions/my - Student gets their subscriptions
const getMySubscriptions = async (req, res, next) => {
  try {
    const [subs] = await pool.query(
      `SELECT s.*, mp.name AS plan_name, mp.price, mp.duration_days,
        m.name AS mess_name, m.location
       FROM subscriptions s
       JOIN meal_plans mp ON s.meal_plan_id = mp.id
       JOIN messes m ON mp.mess_id = m.id
       WHERE s.student_id = ?
       ORDER BY s.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: subs });
  } catch (err) {
    next(err);
  }
};

// @GET /api/subscriptions/mess/:messId - Admin sees all subs for their mess
const getMessSubscriptions = async (req, res, next) => {
  try {
    const [mess] = await pool.query("SELECT admin_id FROM messes WHERE id = ?", [req.params.messId]);
    if (mess.length === 0) return res.status(404).json({ success: false, message: "Mess not found" });
    if (mess[0].admin_id !== req.user.id) return res.status(403).json({ success: false, message: "Not authorized" });

    const [subs] = await pool.query(
      `SELECT s.*, u.name AS student_name, u.email AS student_email, u.phone,
        mp.name AS plan_name, mp.price
       FROM subscriptions s
       JOIN users u ON s.student_id = u.id
       JOIN meal_plans mp ON s.meal_plan_id = mp.id
       WHERE mp.mess_id = ?
       ORDER BY s.created_at DESC`,
      [req.params.messId]
    );

    res.json({ success: true, count: subs.length, data: subs });
  } catch (err) {
    next(err);
  }
};

// @POST /api/subscriptions - Student subscribes to a plan
const subscribe = async (req, res, next) => {
  try {
    const { meal_plan_id, start_date } = req.body;
    if (!meal_plan_id || !start_date) {
      return res.status(400).json({ success: false, message: "meal_plan_id and start_date are required" });
    }

    const [plans] = await pool.query("SELECT * FROM meal_plans WHERE id = ? AND is_active = TRUE", [meal_plan_id]);
    if (plans.length === 0) return res.status(404).json({ success: false, message: "Meal plan not found" });

    const plan = plans[0];
    const startDate = new Date(start_date);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + plan.duration_days);

    // Check for overlapping active subscription in same mess
    const [existing] = await pool.query(
      `SELECT s.id FROM subscriptions s
       JOIN meal_plans mp ON s.meal_plan_id = mp.id
       WHERE s.student_id = ? AND mp.mess_id = ? AND s.status = 'active'
         AND s.end_date >= CURDATE()`,
      [req.user.id, plan.mess_id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: "You already have an active subscription at this mess" });
    }

    const [result] = await pool.query(
      `INSERT INTO subscriptions (student_id, meal_plan_id, start_date, end_date, total_amount)
       VALUES (?, ?, ?, ?, ?)`,
      [req.user.id, meal_plan_id, start_date, endDate.toISOString().split("T")[0], plan.price]
    );

    res.status(201).json({
      success: true,
      message: "Subscription created successfully",
      subscriptionId: result.insertId,
      endDate: endDate.toISOString().split("T")[0],
      totalAmount: plan.price,
    });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/subscriptions/:id/cancel - Student cancels
const cancelSubscription = async (req, res, next) => {
  try {
    const [subs] = await pool.query("SELECT * FROM subscriptions WHERE id = ? AND student_id = ?", [req.params.id, req.user.id]);
    if (subs.length === 0) return res.status(404).json({ success: false, message: "Subscription not found" });
    if (subs[0].status === "cancelled") return res.status(400).json({ success: false, message: "Already cancelled" });

    await pool.query("UPDATE subscriptions SET status = 'cancelled' WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Subscription cancelled" });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/subscriptions/:id/payment - Update payment status (Admin)
const updatePaymentStatus = async (req, res, next) => {
  try {
    const { payment_status } = req.body;
    const validStatuses = ["pending", "paid", "failed", "refunded"];
    if (!validStatuses.includes(payment_status)) {
      return res.status(400).json({ success: false, message: "Invalid payment status" });
    }
    await pool.query("UPDATE subscriptions SET payment_status = ? WHERE id = ?", [payment_status, req.params.id]);
    res.json({ success: true, message: "Payment status updated" });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMySubscriptions, getMessSubscriptions, subscribe, cancelSubscription, updatePaymentStatus };
