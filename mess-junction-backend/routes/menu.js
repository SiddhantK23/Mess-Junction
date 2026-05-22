const express = require("express");
const router = express.Router();
const { getMenuItems, addMenuItem, updateMenuItem, getDailyMenu, setDailyMenu } = require("../controllers/menuController");
const { authenticate, authorizeAdmin } = require("../middleware/auth");

router.get("/items", getMenuItems);
router.post("/items", authenticate, authorizeAdmin, addMenuItem);
router.put("/items/:id", authenticate, authorizeAdmin, updateMenuItem);
router.get("/daily", getDailyMenu);
router.post("/daily", authenticate, authorizeAdmin, setDailyMenu);

module.exports = router;
