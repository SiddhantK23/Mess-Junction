const express = require("express");
const router = express.Router();
const { getFeedback, addFeedback, getNotices, createNotice, deleteNotice } = require("../controllers/feedbackController");
const { authenticate, authorizeAdmin, authorizeStudent } = require("../middleware/auth");

// Feedback
router.get("/", getFeedback);
router.post("/", authenticate, authorizeStudent, addFeedback);

// Notices
router.get("/notices", getNotices);
router.post("/notices", authenticate, authorizeAdmin, createNotice);
router.delete("/notices/:id", authenticate, authorizeAdmin, deleteNotice);

module.exports = router;
