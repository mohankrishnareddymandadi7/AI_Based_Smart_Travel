// ============================================================
// server/models/User.js
// Mongoose schema for application users
// Includes password hashing hook and comparison method
// ============================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"]
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email address"
      ]
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false  // Never returned in queries by default
    },
    role: {
      type: String,
      enum: {
        values: ["user", "admin"],
        message: "Role must be either 'user' or 'admin'"
      },
      default: "user"
    },
    avatar: {
      type: String,
      default: null  // URL to avatar image
    },
    isActive: {
      type: Boolean,
      default: true
    },
    lastLogin: {
      type: Date,
      default: null
    },
    preferences: {
      theme: {
        type: String,
        enum: ["light", "dark", "system"],
        default: "dark"
      },
      defaultLocation: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null },
        name: { type: String, default: null }
      },
      notifications: {
        type: Boolean,
        default: true
      }
    }
  },
  {
    timestamps: true,   // Adds createdAt and updatedAt automatically
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;  // Never serialize password to JSON
        return ret;
      }
    }
  }
);

// ── Indexes ──────────────────────────────────────────────────
// email index is already created by unique:true on the field — skip re-declaring it here
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });

// ── Pre-save Hook: Hash password before saving ───────────────
userSchema.pre("save", async function (next) {
  // Only hash if password was modified
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// ── Instance Method: Compare plain password with hash ────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ── Instance Method: Get public profile (no sensitive data) ──
userSchema.methods.toPublicJSON = function () {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    avatar: this.avatar,
    isActive: this.isActive,
    lastLogin: this.lastLogin,
    preferences: this.preferences,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

const User = mongoose.model("User", userSchema);

module.exports = User;
