const { pool } = require("../config/db");

// @GET /api/menu/items?mess_id=X&meal_type=lunch
const getMenuItems = async (req, res, next) => {
  try {
    const { mess_id, meal_type } = req.query;
    let query = "SELECT * FROM menu_items WHERE 1=1";
    const params = [];
    if (mess_id) { query += " AND mess_id = ?"; params.push(mess_id); }
    if (meal_type) { query += " AND meal_type = ?"; params.push(meal_type); }
    query += " AND is_available = TRUE ORDER BY name";

    const [items] = await pool.query(query, params);
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
};

// @POST /api/menu/items - Admin
const addMenuItem = async (req, res, next) => {
  try {
    const { mess_id, name, description, meal_type, is_veg, image_url } = req.body;
    if (!mess_id || !name || !meal_type) {
      return res.status(400).json({ success: false, message: "mess_id, name, and meal_type are required" });
    }
    const [mess] = await pool.query("SELECT admin_id FROM messes WHERE id = ?", [mess_id]);
    if (mess.length === 0 || mess[0].admin_id !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }
    const [result] = await pool.query(
      "INSERT INTO menu_items (mess_id, name, description, meal_type, is_veg, image_url) VALUES (?, ?, ?, ?, ?, ?)",
      [mess_id, name, description, meal_type, is_veg ?? true, image_url]
    );
    res.status(201).json({ success: true, message: "Menu item added", itemId: result.insertId });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/menu/items/:id - Admin
const updateMenuItem = async (req, res, next) => {
  try {
    const { name, description, meal_type, is_veg, image_url, is_available } = req.body;
    await pool.query(
      "UPDATE menu_items SET name=?, description=?, meal_type=?, is_veg=?, image_url=?, is_available=? WHERE id=?",
      [name, description, meal_type, is_veg, image_url, is_available, req.params.id]
    );
    res.json({ success: true, message: "Menu item updated" });
  } catch (err) {
    next(err);
  }
};

// @GET /api/menu/daily?mess_id=X&date=YYYY-MM-DD
const getDailyMenu = async (req, res, next) => {
  try {
    const { mess_id, date } = req.query;
    const menuDate = date || new Date().toISOString().split("T")[0];

    const [menu] = await pool.query(
      `SELECT dm.meal_type, mi.name, mi.description, mi.is_veg, mi.image_url
       FROM daily_menus dm
       JOIN menu_items mi ON dm.menu_item_id = mi.id
       WHERE dm.mess_id = ? AND dm.menu_date = ?
       ORDER BY dm.meal_type`,
      [mess_id, menuDate]
    );

    // Group by meal type
    const grouped = menu.reduce((acc, item) => {
      if (!acc[item.meal_type]) acc[item.meal_type] = [];
      acc[item.meal_type].push(item);
      return acc;
    }, {});

    res.json({ success: true, date: menuDate, data: grouped });
  } catch (err) {
    next(err);
  }
};

// @POST /api/menu/daily - Admin sets daily menu
const setDailyMenu = async (req, res, next) => {
  try {
    const { mess_id, menu_date, meal_type, menu_item_ids } = req.body;
    if (!mess_id || !menu_date || !meal_type || !menu_item_ids?.length) {
      return res.status(400).json({ success: false, message: "mess_id, menu_date, meal_type, menu_item_ids required" });
    }

    const [mess] = await pool.query("SELECT admin_id FROM messes WHERE id = ?", [mess_id]);
    if (mess.length === 0 || mess[0].admin_id !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    // Remove old entries for this date + meal_type
    await pool.query(
      "DELETE FROM daily_menus WHERE mess_id = ? AND menu_date = ? AND meal_type = ?",
      [mess_id, menu_date, meal_type]
    );

    // Insert new entries
    const values = menu_item_ids.map((id) => [mess_id, menu_date, meal_type, id]);
    await pool.query("INSERT INTO daily_menus (mess_id, menu_date, meal_type, menu_item_id) VALUES ?", [values]);

    res.json({ success: true, message: "Daily menu updated" });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMenuItems, addMenuItem, updateMenuItem, getDailyMenu, setDailyMenu };
