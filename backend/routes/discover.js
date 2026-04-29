const express = require('express');
const Event = require('../models/Event');
const Meme = require('../models/Meme');
const Music = require('../models/Music');

const router = express.Router();

// GET /api/discover - Unified discovery endpoint
router.get('/', async (req, res) => {
  try {
    const { query, type } = req.query;

    let results = {
      songs: [],
      events: [],
      memes: []
    };

    if (type === 'music' || !type) {
      // Get trending songs
      const songs = await Music.find()
        .sort({ popularity: -1, plays: -1 })
        .limit(10)
        .select('title artist album imageUrl spotifyId');
      results.songs = songs;
    }

    if (type === 'events' || !type) {
      // Get trending events
      const events = await Event.find()
        .sort({ views: -1, bookings: -1 })
        .limit(10)
        .select('title location date category image');
      results.events = events;
    }

    if (type === 'memes' || !type) {
      // Get trending memes
      const memes = await Meme.find()
        .sort({ likes: -1, createdAt: -1 })
        .limit(10)
        .select('mediaUrl caption likes category');
      results.memes = memes;
    }

    // If there's a search query, filter results
    if (query) {
      if (results.songs.length > 0) {
        results.songs = results.songs.filter(song =>
          song.title.toLowerCase().includes(query.toLowerCase()) ||
          song.artist.toLowerCase().includes(query.toLowerCase())
        );
      }

      if (results.events.length > 0) {
        results.events = results.events.filter(event =>
          event.title.toLowerCase().includes(query.toLowerCase()) ||
          event.category.toLowerCase().includes(query.toLowerCase())
        );
      }

      if (results.memes.length > 0) {
        results.memes = results.memes.filter(meme =>
          meme.caption.toLowerCase().includes(query.toLowerCase()) ||
          meme.category.toLowerCase().includes(query.toLowerCase())
        );
      }
    }

    res.json(results);
  } catch (error) {
    console.error('Error in discovery:', error);
    res.status(500).json({ error: 'Failed to fetch discovery data' });
  }
});

// GET /api/discover/related/:type/:id - Get related content
router.get('/related/:type/:id', async (req, res) => {
  try {
    const { type, id } = req.params;

    let related = {
      songs: [],
      events: [],
      memes: []
    };

    if (type === 'music') {
      const song = await Music.findOne({ spotifyId: id });
      if (song) {
        // Find events related to this artist
        related.events = await Event.find({
          title: new RegExp(song.artist, 'i')
        }).limit(5);

        // Find memes related to this artist or song
        related.memes = await Meme.find({
          $or: [
            { caption: new RegExp(song.artist, 'i') },
            { caption: new RegExp(song.title, 'i') }
          ]
        }).limit(5);
      }
    } else if (type === 'event') {
      const event = await Event.findById(id);
      if (event) {
        // Find songs related to event category or title
        related.songs = await Music.find({
          $or: [
            { genres: event.category },
            { artist: new RegExp(event.title.split(' ')[0], 'i') }
          ]
        }).limit(5);

        // Find memes related to event
        related.memes = await Meme.find({
          $or: [
            { caption: new RegExp(event.title, 'i') },
            { category: event.category }
          ]
        }).limit(5);
      }
    } else if (type === 'meme') {
      const meme = await Meme.findById(id);
      if (meme) {
        // Find songs and events related to meme content
        const keywords = meme.caption.split(' ').slice(0, 3);
        const regex = new RegExp(keywords.join('|'), 'i');

        related.songs = await Music.find({
          $or: [
            { title: regex },
            { artist: regex }
          ]
        }).limit(3);

        related.events = await Event.find({
          $or: [
            { title: regex },
            { category: meme.category }
          ]
        }).limit(3);
      }
    }

    res.json(related);
  } catch (error) {
    console.error('Error fetching related content:', error);
    res.status(500).json({ error: 'Failed to fetch related content' });
  }
});

module.exports = router;