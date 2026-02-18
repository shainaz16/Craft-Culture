const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  userRole: {
    type: String,
    enum: ["NORMAL", "ADMIN"],
    default: "NORMAL",
    required: true,
  },
}, {
  timestamps: true
});

// Add indexes for better query performance
userSchema.index({ username: 1 });
userSchema.index({ userRole: 1 });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model("User", userSchema);
