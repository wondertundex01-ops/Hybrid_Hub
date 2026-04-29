const express = require('express');
const axios = require('axios');
const Music = require('../models/Music');

const router = express.Router();

// Spotify API credentials (should be in environment variables)
const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;

// Get Spotify access token
async function getSpotifyToken() {
  try {
    const response = await axios.post('https://accounts.spotify.com/api/token', null, {
      params: {
        grant_type: 'client_credentials'
      },
      auth: {
        username: SPOTIFY_CLIENT_ID,
        password: SPOTIFY_CLIENT_SECRET
      }
    });
    return response.data.access_token;
  } catch (error) {
    console.error('Error getting Spotify token:', error);
    throw error;
  }
}

// GET /api/music/trending
router.get('/trending', async (req, res) => {
  try {
    const token = await getSpotifyToken();

    // Get trending tracks from Spotify
    const response = await axios.get('https://api.spotify.com/v1/playlists/37i9dQZEVXbMDoHDwWVNjO/tracks', {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      params: {
        limit: 20
      }
    });

    const tracks = response.data.items.map(item => ({
      spotifyId: item.track.id,
      title: item.track.name,
      artist: item.track.artists[0].name,
      album: item.track.album.name,
      imageUrl: item.track.album.images[0]?.url,
      previewUrl: item.track.preview_url,
      externalUrl: item.track.external_urls.spotify,
      popularity: item.track.popularity,
      duration: item.track.duration_ms
    }));

    // Save to database if not exists
    for (const track of tracks) {
      await Music.findOneAndUpdate(
        { spotifyId: track.spotifyId },
        track,
        { upsert: true, new: true }
      );
    }

    res.json(tracks);
  } catch (error) {
    console.error('Error fetching trending music:', error);
    res.status(500).json({ error: 'Failed to fetch trending music' });
  }
});

// GET /api/music/search?q=query
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const token = await getSpotifyToken();

    const response = await axios.get('https://api.spotify.com/v1/search', {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      params: {
        q: q,
        type: 'track',
        limit: 20
      }
    });

    const tracks = response.data.tracks.items.map(track => ({
      spotifyId: track.id,
      title: track.name,
      artist: track.artists[0].name,
      album: track.album.name,
      imageUrl: track.album.images[0]?.url,
      previewUrl: track.preview_url,
      externalUrl: track.external_urls.spotify,
      popularity: track.popularity,
      duration: track.duration_ms
    }));

    res.json(tracks);
  } catch (error) {
    console.error('Error searching music:', error);
    res.status(500).json({ error: 'Failed to search music' });
  }
});

// POST /api/music/:id/play
router.post('/:id/play', async (req, res) => {
  try {
    const { id } = req.params;
    await Music.findOneAndUpdate(
      { spotifyId: id },
      { $inc: { plays: 1 } }
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating play count:', error);
    res.status(500).json({ error: 'Failed to update play count' });
  }
});

// POST /api/music/:id/like
router.post('/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    await Music.findOneAndUpdate(
      { spotifyId: id },
      { $inc: { likes: 1 } }
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating likes:', error);
    res.status(500).json({ error: 'Failed to update likes' });
  }
});

module.exports = router;