// ============================================================
// server/middlewares/uploadMiddleware.js
// Multer configuration for vehicle detection image uploads
// Validates file type, size, and storage location
// ============================================================

const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const { MAX_FILE_SIZE, UPLOAD_PATH } = require("../config/env");

// ── Allowed MIME Types ───────────────────────────────────────
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp"
];

// ── Disk Storage Configuration ───────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "..", UPLOAD_PATH));
  },
  filename: (req, file, cb) => {
    // Generate a unique filename: userId_timestamp_random.ext
    const uniqueSuffix = crypto.randomBytes(8).toString("hex");
    const timestamp = Date.now();
    const ext = path.extname(file.originalname).toLowerCase();
    const userId = req.user ? req.user.id : "unknown";
    cb(null, `${userId}_${timestamp}_${uniqueSuffix}${ext}`);
  }
});

// ── File Filter ──────────────────────────────────────────────
const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new multer.MulterError(
        "LIMIT_UNEXPECTED_FILE",
        `Only JPEG, PNG, and WebP images are allowed. Received: ${file.mimetype}`
      ),
      false
    );
  }
};

// ── Multer Instance ──────────────────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,  // 10MB default
    files: 1                  // Only one file per request
  }
});

/**
 * Single image upload middleware.
 * Field name: "image"
 */
const uploadSingle = upload.single("image");

/**
 * Wrap multer to return standardized errors.
 */
const handleUpload = (req, res, next) => {
  uploadSingle(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      err.statusCode = 400;
      return next(err);
    }
    if (err) {
      err.statusCode = 400;
      return next(err);
    }
    next();
  });
};

module.exports = { handleUpload };
