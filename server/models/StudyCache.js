const mongoose = require("mongoose");

const StudyCacheSchema = new mongoose.Schema({
  skillKey: { type: String, required: true, unique: true, index: true },
  skillName: { type: String, required: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  generatedAt: { type: Date, default: Date.now },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    index: { expires: 0 },
  },
});

module.exports = mongoose.model("StudyCache", StudyCacheSchema);