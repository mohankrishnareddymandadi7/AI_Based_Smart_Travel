// ============================================================
// server/models/RefreshToken.js
// Stores hashed refresh tokens for rotation-based auth
// Enables server-side token revocation (logout, all-devices)
// ============================================================

const mongoose = require("mongoose");
const crypto = require("crypto");

const refreshTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    // Store a hash of the token — never the raw value
    tokenHash: {
      type: String,
      required: true,
      unique: true
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 } // MongoDB TTL index — auto-deletes expired docs
    },
    userAgent: {
      type: String,
      default: null
    },
    ipAddress: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// ── Static Method: Hash a raw token ──────────────────────────
refreshTokenSchema.statics.hashToken = (rawToken) => {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
};

// ── Static Method: Find token by raw value ────────────────────
refreshTokenSchema.statics.findByRawToken = function (rawToken) {
  const hash = this.hashToken(rawToken);
  return this.findOne({ tokenHash: hash, expiresAt: { $gt: new Date() } });
};

// ── Static Method: Revoke all tokens for a user ───────────────
refreshTokenSchema.statics.revokeAllForUser = function (userId) {
  return this.deleteMany({ userId });
};

const RefreshToken = mongoose.model("RefreshToken", refreshTokenSchema);

module.exports = RefreshToken;
