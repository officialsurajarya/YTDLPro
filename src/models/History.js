const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  query: {
    type: String,
    default: null
  },
  type: {
    type: String,
    enum: ['search', 'download'],
    default: 'download'
  },
  downloadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Download',
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('History', historySchema);
