const express = require("express");
const router = express.Router();
const { getMySubscriptions, getMessSubscriptions, subscribe, cancelSubscription, updatePaymentStatus } = require("../controllers/subscriptionController");
const { authenticate, authorizeAdmin, authorizeStudent } = require("../middleware/auth");

router.get("/my", authenticate, authorizeStudent, getMySubscriptions);
router.get("/mess/:messId", authenticate, authorizeAdmin, getMessSubscriptions);
router.post("/", authenticate, authorizeStudent, subscribe);
router.put("/:id/cancel", authenticate, authorizeStudent, cancelSubscription);
router.put("/:id/payment", authenticate, authorizeAdmin, updatePaymentStatus);

module.exports = router;
