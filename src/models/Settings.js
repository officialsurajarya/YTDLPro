const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  theme: {
    type: String,
    enum: ['light', 'dark', 'system'],
    default: 'dark'
  },
  maxConcurrentDownloads: {
    type: Number,
    default: 3,
    min: 1,
    max: 10
  },
  downloadSpeedLimit: {
    type: Number, // in KB/s, 0 for unlimited
    default: 0
  },
  analyticsEnabled: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Settings', settingsSchema);
