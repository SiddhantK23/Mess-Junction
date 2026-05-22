const express = require("express");
const router = express.Router();
const { getMyLeaves, requestLeave, getMessLeaves, updateLeaveStatus } = require("../controllers/leaveController");
const { authenticate, authorizeAdmin, authorizeStudent } = require("../middleware/auth");

router.get("/my", authenticate, authorizeStudent, getMyLeaves);
router.post("/", authenticate, authorizeStudent, requestLeave);
router.get("/mess/:messId", authenticate, authorizeAdmin, getMessLeaves);
router.put("/:id/status", authenticate, authorizeAdmin, updateLeaveStatus);

module.exports = router;
