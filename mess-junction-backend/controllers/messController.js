const { pool } = require("../config/db");

// @GET /api/messes - All active messes (public)
const getAllMesses = async (req, res, next) => {
  try {
    const [messes] = await pool.query(
      `SELECT m.*, u.name AS admin_name, u.email AS admin_email,
        AVG(f.rating) AS avg_rating, COUNT(f.id) AS total_reviews
       FROM messes m
       JOIN users u ON m.admin_id = u.id
       LEFT JOIN feedback f ON f.mess_id = m.id
       WHERE m.is_active = TRUE
       GROUP BY m.id
       ORDER BY m.created_at DESC`
    );
    res.json({ success: true, count: messes.length, data: messes });
  } catch (err) {
    next(err);
  }
};

// @GET /api/messes/:id
const getMessById = async (req, res, next) => {
  try {
    const [messes] = await pool.query(
      `SELECT m.*, u.name AS admin_name,
        AVG(f.rating) AS avg_rating, COUNT(f.id) AS total_reviews
       FROM messes m
       JOIN users u ON m.admin_id = u.id
       LEFT JOIN feedback f ON f.mess_id = m.id
       WHERE m.id = ?
       GROUP BY m.id`,
      [req.params.id]
    );
    if (messes.length === 0) {
      return res.status(404).json({ success: false, message: "Mess not found" });
    }
    res.json({ success: true, data: messes[0] });
  } catch (err) {
    next(err);
  }
};

// @POST /api/messes - Admin creates their mess
const createMess = async (req, res, next) => {
  try {
    const { name, description, location, image_url } = req.body;
    if (!name) return res.status(400).json({ success: false, message: "Mess name is required" });

    const [result] = await pool.query(
      "INSERT INTO messes (admin_id, name, description, location, image_url) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, name, description, location, image_url]
    );

    res.status(201).json({ success: true, message: "Mess created", messId: result.insertId });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/messes/:id
const updateMess = async (req, res, next) => {
  try {
    const [messes] = await pool.query("SELECT admin_id FROM messes WHERE id = ?", [req.params.id]);
    if (messes.length === 0) return res.status(404).json({ success: false, message: "Mess not found" });
    if (messes[0].admin_id !== req.user.id) return res.status(403).json({ success: false, message: "Not authorized" });

    const { name, description, location, image_url, is_active } = req.body;
    await pool.query(
      "UPDATE messes SET name=?, description=?, location=?, image_url=?, is_active=? WHERE id=?",
      [name, description, location, image_url, is_active, req.params.id]
    );
    res.json({ success: true, message: "Mess updated" });
  } catch (err) {
    next(err);
  }
};

// @GET /api/messes/my-mess - Admin gets their own mess
const getMyMess = async (req, res, next) => {
  try {
    const [messes] = await pool.query("SELECT * FROM messes WHERE admin_id = ?", [req.user.id]);
    res.json({ success: true, data: messes[0] || null });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllMesses, getMessById, createMess, updateMess, getMyMess };
