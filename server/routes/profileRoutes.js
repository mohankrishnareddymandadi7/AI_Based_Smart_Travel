// ============================================================
// server/routes/profileRoutes.js
// ============================================================
const express = require("express");
const router  = express.Router();
const { getProfile, updateProfile, changePassword, updateAvatar } = require("../controllers/profileController");
const { protect } = require("../middlewares/authMiddleware");
const { handleUpload } = require("../middlewares/uploadMiddleware");
const { updateProfileValidators, changePasswordValidators } = require("../validators/profileValidators");

router.get("/",           protect, getProfile);
router.put("/",           protect, updateProfileValidators, updateProfile);
router.put("/password",   protect, changePasswordValidators, changePassword);
router.put("/avatar",     protect, handleUpload, updateAvatar);

module.exports = router;
