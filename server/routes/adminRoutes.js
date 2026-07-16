// ============================================================
// server/routes/adminRoutes.js
// ============================================================
const express = require("express");
const router  = express.Router();
const {
  getAllUsers, getUserById, updateUser, deleteUser,
  getSystemStats, getLogs
} = require("../controllers/adminController");
const { protect } = require("../middlewares/authMiddleware");
const { adminOnly } = require("../middlewares/adminMiddleware");

// All admin routes require both authentication and admin role
router.use(protect, adminOnly);

router.get("/users",        getAllUsers);
router.get("/users/:id",    getUserById);
router.put("/users/:id",    updateUser);
router.delete("/users/:id", deleteUser);
router.get("/stats",        getSystemStats);
router.get("/logs",         getLogs);

module.exports = router;
