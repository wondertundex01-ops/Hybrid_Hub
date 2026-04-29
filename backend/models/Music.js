const mongoose = require('mongoose');

const musicSchema = new mongoose.Schema({
  spotifyId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  artist: {
    type: String,
    required: true
  },
  album: {
    type: String,
    required: true
  },
  imageUrl: String,
  previewUrl: String,
  externalUrl: String,
  popularity: {
    type: Number,
    default: 0
  },
  genres: [String],
  releaseDate: Date,
  duration: Number,
  plays: {
    type: Number,
    default: 0
  },
  likes: {
    type: Number,
    default: 0
  },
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
musicSchema.index({ artist: 1, title: 1 });
musicSchema.index({ popularity: -1 });
musicSchema.index({ plays: -1 });
musicSchema.index({ genres: 1 });

module.exports = mongoose.model('Music', musicSchema);