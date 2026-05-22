const { pool } = require("../config/db");

// @GET /api/meal-plans?mess_id=X
const getMealPlans = async (req, res, next) => {
  try {
    const { mess_id } = req.query;
    let query = "SELECT mp.*, m.name AS mess_name FROM meal_plans mp JOIN messes m ON mp.mess_id = m.id WHERE mp.is_active = TRUE";
    const params = [];
    if (mess_id) { query += " AND mp.mess_id = ?"; params.push(mess_id); }
    query += " ORDER BY mp.price ASC";

    const [plans] = await pool.query(query, params);
    res.json({ success: true, count: plans.length, data: plans });
  } catch (err) {
    next(err);
  }
};

// @GET /api/meal-plans/:id
const getMealPlanById = async (req, res, next) => {
  try {
    const [plans] = await pool.query(
      "SELECT mp.*, m.name AS mess_name FROM meal_plans mp JOIN messes m ON mp.mess_id = m.id WHERE mp.id = ?",
      [req.params.id]
    );
    if (plans.length === 0) return res.status(404).json({ success: false, message: "Meal plan not found" });
    res.json({ success: true, data: plans[0] });
  } catch (err) {
    next(err);
  }
};

// @POST /api/meal-plans - Admin
const createMealPlan = async (req, res, next) => {
  try {
    const { mess_id, name, description, duration_days, price, meals_per_day,
      includes_breakfast, includes_lunch, includes_dinner } = req.body;

    if (!mess_id || !name || !price) {
      return res.status(400).json({ success: false, message: "mess_id, name, and price are required" });
    }

    // Verify admin owns this mess
    const [mess] = await pool.query("SELECT admin_id FROM messes WHERE id = ?", [mess_id]);
    if (mess.length === 0 || mess[0].admin_id !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized for this mess" });
    }

    const [result] = await pool.query(
      `INSERT INTO meal_plans (mess_id, name, description, duration_days, price, meals_per_day,
        includes_breakfast, includes_lunch, includes_dinner)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [mess_id, name, description, duration_days || 30, price, meals_per_day || 3,
        includes_breakfast ?? true, includes_lunch ?? true, includes_dinner ?? true]
    );

    res.status(201).json({ success: true, message: "Meal plan created", planId: result.insertId });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/meal-plans/:id - Admin
const updateMealPlan = async (req, res, next) => {
  try {
    const [plans] = await pool.query(
      "SELECT mp.*, m.admin_id FROM meal_plans mp JOIN messes m ON mp.mess_id = m.id WHERE mp.id = ?",
      [req.params.id]
    );
    if (plans.length === 0) return res.status(404).json({ success: false, message: "Plan not found" });
    if (plans[0].admin_id !== req.user.id) return res.status(403).json({ success: false, message: "Not authorized" });

    const { name, description, duration_days, price, meals_per_day,
      includes_breakfast, includes_lunch, includes_dinner, is_active } = req.body;

    await pool.query(
      `UPDATE meal_plans SET name=?, description=?, duration_days=?, price=?, meals_per_day=?,
        includes_breakfast=?, includes_lunch=?, includes_dinner=?, is_active=? WHERE id=?`,
      [name, description, duration_days, price, meals_per_day,
        includes_breakfast, includes_lunch, includes_dinner, is_active, req.params.id]
    );
    res.json({ success: true, message: "Meal plan updated" });
  } catch (err) {
    next(err);
  }
};

// @DELETE /api/meal-plans/:id - Admin
const deleteMealPlan = async (req, res, next) => {
  try {
    const [plans] = await pool.query(
      "SELECT mp.id, m.admin_id FROM meal_plans mp JOIN messes m ON mp.mess_id = m.id WHERE mp.id = ?",
      [req.params.id]
    );
    if (plans.length === 0) return res.status(404).json({ success: false, message: "Plan not found" });
    if (plans[0].admin_id !== req.user.id) return res.status(403).json({ success: false, message: "Not authorized" });

    await pool.query("UPDATE meal_plans SET is_active = FALSE WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Meal plan deactivated" });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMealPlans, getMealPlanById, createMealPlan, updateMealPlan, deleteMealPlan };
