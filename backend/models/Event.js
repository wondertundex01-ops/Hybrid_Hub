const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['music', 'comedy', 'sports', 'art', 'tech', 'food', 'other']
  },
  image: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  tickets: [{
    type: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    available: {
      type: Number,
      default: 100
    }
  }],
  views: {
    type: Number,
    default: 0
  },
  bookings: {
    type: Number,
    default: 0
  },
  organizer: {
    type: String,
    required: true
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
eventSchema.index({ category: 1, date: 1 });
eventSchema.index({ views: -1, bookings: -1 });
eventSchema.index({ location: 1 });

module.exports = mongoose.model('Event', eventSchema);