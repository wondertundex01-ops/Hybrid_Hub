const express = require('express');
const Event = require('../models/Event');

const router = express.Router();

// GET /api/events - Get all events with filtering
router.get('/', async (req, res) => {
  try {
    const { category, location, limit = 20, page = 1, sort = 'trending' } = req.query;

    let query = {};
    if (category) query.category = category;
    if (location) query.location = new RegExp(location, 'i');

    let sortOptions = {};
    if (sort === 'trending') {
      sortOptions = { views: -1, bookings: -1, date: 1 };
    } else if (sort === 'date') {
      sortOptions = { date: 1 };
    } else if (sort === 'popular') {
      sortOptions = { bookings: -1 };
    }

    const events = await Event.find(query)
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Event.countDocuments(query);

    res.json({
      events,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// GET /api/events/:id - Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Increment views
    event.views += 1;
    await event.save();

    res.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// POST /api/events - Create new event
router.post('/', async (req, res) => {
  try {
    const event = new Event(req.body);
    await event.save();
    res.status(201).json(event);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// POST /api/events/:id/book-ticket
router.post('/:id/book-ticket', async (req, res) => {
  try {
    const { ticketType, quantity = 1 } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const ticket = event.tickets.find(t => t.type === ticketType);
    if (!ticket) {
      return res.status(400).json({ error: 'Ticket type not found' });
    }

    if (ticket.available < quantity) {
      return res.status(400).json({ error: 'Not enough tickets available' });
    }

    // Update availability and bookings
    ticket.available -= quantity;
    event.bookings += quantity;
    await event.save();

    res.json({
      success: true,
      booking: {
        eventId: event._id,
        ticketType,
        quantity,
        totalPrice: ticket.price * quantity
      }
    });
  } catch (error) {
    console.error('Error booking ticket:', error);
    res.status(500).json({ error: 'Failed to book ticket' });
  }
});

// GET /api/events/trending - Get trending events
router.get('/trending', async (req, res) => {
  try {
    const events = await Event.find()
      .sort({ views: -1, bookings: -1 })
      .limit(10);

    res.json(events);
  } catch (error) {
    console.error('Error fetching trending events:', error);
    res.status(500).json({ error: 'Failed to fetch trending events' });
  }
});

module.exports = router;