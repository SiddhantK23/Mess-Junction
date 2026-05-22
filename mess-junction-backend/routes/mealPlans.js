// routes/mealPlans.js
const express = require("express");
const router = express.Router();
const { getMealPlans, getMealPlanById, createMealPlan, updateMealPlan, deleteMealPlan } = require("../controllers/mealPlanController");
const { authenticate, authorizeAdmin } = require("../middleware/auth");

router.get("/", getMealPlans);
router.get("/:id", getMealPlanById);
router.post("/", authenticate, authorizeAdmin, createMealPlan);
router.put("/:id", authenticate, authorizeAdmin, updateMealPlan);
router.delete("/:id", authenticate, authorizeAdmin, deleteMealPlan);

module.exports = router;
