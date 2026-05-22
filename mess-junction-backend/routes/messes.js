const express = require("express");
const router = express.Router();
const { getAllMesses, getMessById, createMess, updateMess, getMyMess } = require("../controllers/messController");
const { authenticate, authorizeAdmin } = require("../middleware/auth");

router.get("/", getAllMesses);
router.get("/my-mess", authenticate, authorizeAdmin, getMyMess);
router.get("/:id", getMessById);
router.post("/", authenticate, authorizeAdmin, createMess);
router.put("/:id", authenticate, authorizeAdmin, updateMess);

module.exports = router;
