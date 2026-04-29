const mongoose = require('mongoose');

const memeSchema = new mongoose.Schema({
  mediaUrl: {
    type: String,
    required: true
  },
  mediaType: {
    type: String,
    enum: ['image', 'video', 'gif'],
    default: 'image'
  },
  caption: {
    type: String,
    required: true,
    trim: true
  },
  likes: {
    type: Number,
    default: 0
  },
  comments: [{
    user: String,
    text: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  category: {
    type: String,
    required: true,
    enum: ['music', 'events', 'viral', 'local', 'international', 'other']
  },
  tags: [String],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
memeSchema.index({ category: 1, createdAt: -1 });
memeSchema.index({ likes: -1, createdAt: -1 });
memeSchema.index({ tags: 1 });

module.exports = mongoose.model('Meme', memeSchema);