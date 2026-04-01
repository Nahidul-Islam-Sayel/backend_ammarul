const mongoose = require("mongoose");

const visitSchema = new mongoose.Schema({
  ip: String,
  country: String,
  city: String,
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Visit", visitSchema);
