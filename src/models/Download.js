const mongoose = require('mongoose');

const downloadSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  videoId: {
    type: String,
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  url: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String,
    default: null
  },
  duration: {
    type: Number, // in seconds
    default: 0
  },
  durationFormatted: {
    type: String,
    default: '0:00'
  },
  type: {
    type: String,
    enum: ['video', 'audio', 'video+audio', 'thumbnail', 'subtitle', 'playlist'],
    default: 'video+audio'
  },
  format: {
    type: String,
    default: 'mp4'
  },
  quality: {
    type: String,
    default: '1080p'
  },
  resolution: {
    type: String,
    default: null
  },
  codec: {
    type: String,
    default: null
  },
  fps: {
    type: Number,
    default: null
  },
  hdr: {
    type: Boolean,
    default: false
  },
  audioFormat: {
    type: String,
    default: null
  },
  audioBitrate: {
    type: String,
    default: null
  },
  fileSize: {
    type: Number, // bytes
    default: 0
  },
  fileSizeFormatted: {
    type: String,
    default: null
  },
  filePath: {
    type: String,
    default: null
  },
  fileName: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ['queued', 'fetching', 'downloading', 'processing', 'completed', 'failed', 'cancelled', 'paused'],
    default: 'queued',
    index: true
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  speed: {
    type: String,
    default: null
  },
  eta: {
    type: String,
    default: null
  },
  error: {
    type: String,
    default: null
  },
  downloadUrl: {
    type: String,
    default: null
  },
  expiresAt: {
    type: Date,
    default: null
  },
  subtitleLang: {
    type: String,
    default: null
  },
  metadata: {
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    uploadDate: { type: String, default: null },
    channel: { type: String, default: null },
    channelId: { type: String, default: null },
    description: { type: String, default: null },
    category: { type: String, default: null },
    tags: [{ type: String }],
    isAgeRestricted: { type: Boolean, default: false },
    isLive: { type: Boolean, default: false }
  },
  playlistId: {
    type: String,
    default: null
  },
  playlistIndex: {
    type: Number,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  },
  startedAt: {
    type: Date,
    default: null
  },
  priority: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ─── Indexes ──────────────────────────────────────────────────────────────────
downloadSchema.index({ userId: 1, createdAt: -1 });
downloadSchema.index({ userId: 1, status: 1 });
downloadSchema.index({ status: 1, priority: -1 });

// ─── Virtual Fields ───────────────────────────────────────────────────────────
downloadSchema.virtual('isCompleted').get(function () {
  return this.status === 'completed';
});

downloadSchema.virtual('isFailed').get(function () {
  return this.status === 'failed';
});

downloadSchema.virtual('isActive').get(function () {
  return ['queued', 'fetching', 'downloading', 'processing'].includes(this.status);
});

module.exports = mongoose.model('Download', downloadSchema);
