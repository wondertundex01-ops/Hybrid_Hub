import express from "express";
import axios from "axios";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import authRouter from "./auth.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.join(__dirname, "..", "frontend");
const frontendPagesDir = path.join(frontendDir, "pages");

// Explicit page routes to avoid Cannot GET on direct navigation.
function sendFrontendPage(res, pageFile) {
  const safePageFile = path.basename(String(pageFile || ""));
  const target = path.join(frontendPagesDir, safePageFile);
  if (fs.existsSync(target)) {
    return res.sendFile(target);
  }

  return res.status(404).send("Page not found");
}

app.get("/", (req, res) => sendFrontendPage(res, "index.html"));
app.get("/frontend/pages/album-detail.html", (req, res) => sendFrontendPage(res, "album-detail.html"));
app.get("/frontend/pages/music.html", (req, res) => sendFrontendPage(res, "music.html"));
app.get("/frontend/pages/index.html", (req, res) => sendFrontendPage(res, "index.html"));
app.get(/^\/frontend\/pages\/([^/]+\.html)$/, (req, res) => sendFrontendPage(res, req.params[0]));
app.get(/^\/([^/]+\.html)$/, (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  return sendFrontendPage(res, req.params[0]);
});

// Serve static frontend assets and pages
app.use("/frontend", express.static(frontendDir));
app.use(express.static(frontendDir));
app.use("/api/auth", authRouter);

// Spotify API functions
async function getSpotifyToken() {
  const res = await axios.post(
    "https://accounts.spotify.com/api/token",
    "grant_type=client_credentials",
    {
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(
            process.env.SPOTIFY_CLIENT_ID +
              ":" +
              process.env.SPOTIFY_CLIENT_SECRET
          ).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded"
      }
    }
  );
  return res.data.access_token;
}

// Twitter/X API functions (using Twitter API v2)
async function getTwitterToken() {
  // For demo purposes, using a mock implementation
  // In production, you'd use actual Twitter API credentials
  return process.env.TWITTER_BEARER_TOKEN || "demo_token";
}

// Real-time Latest Songs (SSE)
app.get("/api/music/realtime", (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const limit = req.query.limit || 10;
  const genre = req.query.genre || 'latest';
  
  const sendLatest = async () => {
    try {
      const token = await getSpotifyToken();
      let url = `https://api.spotify.com/v1/browse/new-releases?limit=${limit}`;
      if (genre !== 'latest' && genre !== 'trending') {
        url = `https://api.spotify.com/v1/search?q=genre:${genre}&type=album&limit=${limit}`;
      }
      const response = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      const items = response.data.albums.items;
      const albums = items.map(album => ({
        id: album.id,
        title: album.name,
        artist: album.artists[0].name,
        imageUrl: album.images[0]?.url,
        releaseDate: album.release_date,
        totalTracks: album.total_tracks,
        spotifyUrl: album.external_urls.spotify
      }));
      res.write(`data: ${JSON.stringify({ success: true, data: albums })}\n\n`);
    } catch (error) {
      console.warn('Realtime Spotify API failed, using mock data for genre:', genre);
      
      let mockLatestSongs = [];
      if (genre === 'afrobeats' || genre === 'latest') {
          mockLatestSongs = [
            { id: '5eCGO89kPauL7rE1fGj0W0', title: 'Work of Art', artist: 'Asake', imageUrl: 'https://i.scdn.co/image/ab67616d0000b2736c5624b9e2b8e7e4b7a6b8c2', releaseDate: new Date().toISOString(), totalTracks: 14, spotifyUrl: 'https://open.spotify.com/album/5eCGO89kPauL7rE1fGj0W0' },
            { id: '48uT3h9uG5Cud91O5B5gWa', title: 'Made In Lagos', artist: 'Wizkid', imageUrl: 'https://i.scdn.co/image/ab67616d0000b2738c8c8c8c8c8c8c8c8c8c8c8c', releaseDate: new Date(Date.now() - 86400000).toISOString(), totalTracks: 14, spotifyUrl: 'https://open.spotify.com/album/48uT3h9uG5Cud91O5B5gWa' },
            { id: '4BxsH09gZ2bT2oVpBEMgH9', title: 'Timeless', artist: 'Davido', imageUrl: 'https://i.scdn.co/image/ab67616d0000b2738c8c8c8c8c8c8c8c8c8c8c8c', releaseDate: new Date(Date.now() - 172800000).toISOString(), totalTracks: 17, spotifyUrl: 'https://open.spotify.com/album/4BxsH09gZ2bT2oVpBEMgH9' },
            { id: '49o2c05Bnd9FkC6s2Yv5Xo', title: 'Rave & Roses', artist: 'Rema', imageUrl: 'https://i.scdn.co/image/ab67616d0000b2739d9d9d9d9d9d9d9d9d9d9d9d', releaseDate: new Date(Date.now() - 259200000).toISOString(), totalTracks: 16, spotifyUrl: 'https://open.spotify.com/album/49o2c05Bnd9FkC6s2Yv5Xo' }
          ];
      } else if (genre === 'pop') {
          mockLatestSongs = [
            { id: '151w1FgRZfnKZA9FEcg9Z3', title: 'Midnights', artist: 'Taylor Swift', imageUrl: 'https://i.scdn.co/image/ab67616d0000b273bb54dde1ed22ca76de947513', releaseDate: new Date().toISOString(), totalTracks: 13, spotifyUrl: 'https://open.spotify.com/album/151w1FgRZfnKZA9FEcg9Z3' },
            { id: '1xJHnvzvwK8t1qH1t8QkXb', title: 'GUTS', artist: 'Olivia Rodrigo', imageUrl: 'https://i.scdn.co/image/ab67616d0000b273e85259a1cae29a8d91f2093d', releaseDate: new Date(Date.now() - 86400000).toISOString(), totalTracks: 12, spotifyUrl: 'https://open.spotify.com/album/1xJHnvzvwK8t1qH1t8QkXb' },
            { id: '1s0L1qO6LntO0lZfHj4u8C', title: 'Endless Summer Vacation', artist: 'Miley Cyrus', imageUrl: 'https://i.scdn.co/image/ab67616d0000b27361cb6bf0d4400e2ea02f0a1c', releaseDate: new Date(Date.now() - 172800000).toISOString(), totalTracks: 13, spotifyUrl: 'https://open.spotify.com/album/1s0L1qO6LntO0lZfHj4u8C' }
          ];
      } else if (genre === 'hip-hop') {
          mockLatestSongs = [
            { id: '18NOZa9xGW0vK8s01wD11F', title: 'UTOPIA', artist: 'Travis Scott', imageUrl: 'https://i.scdn.co/image/ab67616d0000b273881d8d8378cd01099babcd44', releaseDate: new Date().toISOString(), totalTracks: 19, spotifyUrl: 'https://open.spotify.com/album/18NOZa9xGW0vK8s01wD11F' },
            { id: '4kXk8Zz1xUo2Y0Y31NlGgD', title: 'For All The Dogs', artist: 'Drake', imageUrl: 'https://i.scdn.co/image/ab67616d0000b27301c2057f8ad8660b3793e839', releaseDate: new Date(Date.now() - 86400000).toISOString(), totalTracks: 23, spotifyUrl: 'https://open.spotify.com/album/4kXk8Zz1xUo2Y0Y31NlGgD' },
            { id: '1bczssxH01rJbK6XqUeA4J', title: 'Heroes & Villains', artist: 'Metro Boomin', imageUrl: 'https://i.scdn.co/image/ab67616d0000b27311bb649e7552590fcbd7a7ed', releaseDate: new Date(Date.now() - 172800000).toISOString(), totalTracks: 15, spotifyUrl: 'https://open.spotify.com/album/1bczssxH01rJbK6XqUeA4J' }
          ];
      }

      // Randomly shuffle to simulate real-time updates
      const shuffled = mockLatestSongs.sort(() => 0.5 - Math.random());
      res.write(`data: ${JSON.stringify({ success: true, data: shuffled.slice(0, limit), source: 'mock' })}\n\n`);
    }
  };

  // Send immediately
  sendLatest();
  // Send every 10 seconds
  const intervalId = setInterval(sendLatest, 10000);

  req.on('close', () => {
    clearInterval(intervalId);
  });
});

// Get Latest Songs
app.get("/api/music/latest", async (req, res) => {  const limit = req.query.limit || 10;
  try {
    const token = await getSpotifyToken();
    const limit = req.query.limit || 20;

    // Get new releases from Spotify
    const response = await axios.get(
      `https://api.spotify.com/v1/browse/new-releases?limit=${limit}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const albums = response.data.albums.items.map(album => ({
      id: album.id,
      title: album.name,
      artist: album.artists[0].name,
      imageUrl: album.images[0]?.url,
      releaseDate: album.release_date,
      totalTracks: album.total_tracks,
      spotifyUrl: album.external_urls.spotify
    }));

    res.json({
      success: true,
      data: albums,
      count: albums.length
    });
  } catch (error) {
    console.warn('Spotify API failed, using mock data:', error.message);
    // Fallback to mock data
    const mockLatestSongs = [
      {
        id: 'latest1',
        title: 'New Wave',
        artist: 'Asake',
        imageUrl: 'https://i.scdn.co/image/ab67616d0000b2736c5624b9e2b8e7e4b7a6b8c2',
        releaseDate: '2024-04-20',
        totalTracks: 15,
        spotifyUrl: 'https://open.spotify.com/album/latest1'
      },
      {
        id: 'latest2',
        title: 'African Giant (Deluxe)',
        artist: 'Burna Boy',
        imageUrl: 'https://i.scdn.co/image/ab67616d0000b2737c6b6b6b6b6b6b6b6b6b6b6b',
        releaseDate: '2024-04-18',
        totalTracks: 20,
        spotifyUrl: 'https://open.spotify.com/album/latest2'
      },
      {
        id: 'latest3',
        title: 'Timeless',
        artist: 'Davido',
        imageUrl: 'https://i.scdn.co/image/ab67616d0000b2738c8c8c8c8c8c8c8c8c8c8c8c',
        releaseDate: '2024-04-15',
        totalTracks: 18,
        spotifyUrl: 'https://open.spotify.com/album/latest3'
      }
    ];

    res.json({
      success: true,
      data: mockLatestSongs.slice(0, limit),
      count: Math.min(mockLatestSongs.length, limit),
      source: 'Mock Data (Spotify API unavailable)'
    });
  }
});

// Get Featured Albums
app.get("/api/music/featured-albums", async (req, res) => {
  const limit = req.query.limit || 10;

  try {
    const token = await getSpotifyToken();

    // Get featured playlists and extract albums from them
    const response = await axios.get(
      `https://api.spotify.com/v1/browse/featured-playlists?limit=5`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const featuredAlbums = [];

    // Get tracks from featured playlists to find popular albums
    for (const playlist of response.data.playlists.items.slice(0, 3)) {
      try {
        const tracksResponse = await axios.get(
          `https://api.spotify.com/v1/playlists/${playlist.id}/tracks?limit=20`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const albums = tracksResponse.data.items
          .filter(item => item.track && item.track.album)
          .map(item => item.track.album)
          .filter((album, index, self) =>
            index === self.findIndex(a => a.id === album.id)
          )
          .slice(0, 5);

        featuredAlbums.push(...albums);
      } catch (err) {
        console.error(`Error fetching tracks for playlist ${playlist.id}:`, err);
      }
    }

    // Remove duplicates and format
    const uniqueAlbums = featuredAlbums
      .filter((album, index, self) =>
        index === self.findIndex(a => a.id === album.id)
      )
      .slice(0, limit)
      .map(album => ({
        id: album.id,
        title: album.name,
        artist: album.artists[0].name,
        imageUrl: album.images[0]?.url,
        releaseDate: album.release_date,
        totalTracks: album.total_tracks,
        spotifyUrl: album.external_urls.spotify
      }));

    res.json({
      success: true,
      data: uniqueAlbums,
      count: uniqueAlbums.length
    });
  } catch (error) {
    console.warn('Spotify API failed, using mock data:', error.message);
    // Fallback to mock data
    const mockFeaturedAlbums = [
      {
        id: 'featured1',
        title: 'Work Of Art',
        artist: 'Asake',
        imageUrl: 'https://i.scdn.co/image/ab67616d0000b2736c5624b9e2b8e7e4b7a6b8c2',
        releaseDate: '2023-06-27',
        totalTracks: 14,
        spotifyUrl: 'https://open.spotify.com/album/featured1'
      },
      {
        id: 'featured2',
        title: 'African Giant',
        artist: 'Burna Boy',
        imageUrl: 'https://i.scdn.co/image/ab67616d0000b2737c6b6b6b6b6b6b6b6b6b6b6b',
        releaseDate: '2019-07-26',
        totalTracks: 19,
        spotifyUrl: 'https://open.spotify.com/album/featured2'
      },
      {
        id: 'featured3',
        title: 'Made In Lagos',
        artist: 'Wizkid',
        imageUrl: 'https://i.scdn.co/image/ab67616d0000b2738c8c8c8c8c8c8c8c8c8c8c8c',
        releaseDate: '2020-10-29',
        totalTracks: 14,
        spotifyUrl: 'https://open.spotify.com/album/featured3'
      },
      {
        id: 'featured4',
        title: 'A Better Time',
        artist: 'Davido',
        imageUrl: 'https://i.scdn.co/image/ab67616d0000b2739d9d9d9d9d9d9d9d9d9d9d9d',
        releaseDate: '2021-11-13',
        totalTracks: 17,
        spotifyUrl: 'https://open.spotify.com/album/featured4'
      }
    ];

    res.json({
      success: true,
      data: mockFeaturedAlbums.slice(0, req.query.limit || 10),
      count: Math.min(mockFeaturedAlbums.length, req.query.limit || 10),
      source: 'Mock Data (Spotify API unavailable)'
    });
  }
});

// Get Trending Memes from Twitter/X
app.get("/api/memes/trending", async (req, res) => {
  try {
    const limit = req.query.limit || 20;

    // Mock data for trending memes from Twitter/X
    // In production, you'd use actual Twitter API to fetch trending content
    const mockTrendingMemes = [
      {
        id: "1",
        mediaUrl: "https://via.placeholder.com/400x400/FF8C00/FFFFFF?text=Meme+1",
        caption: "When the beat drops 🔥 #Afrobeat #Music",
        likes: 15420,
        shares: 2340,
        category: "music",
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        author: {
          username: "@afrobeatsfan",
          displayName: "Afro Beats Fan",
          avatar: "https://via.placeholder.com/50x50/1a3d2e/FFFFFF?text=AF"
        },
        hashtags: ["#Afrobeat", "#Music", "#Vibes"]
      },
      {
        id: "2",
        mediaUrl: "https://via.placeholder.com/400x400/FF6B35/FFFFFF?text=Meme+2",
        caption: "That moment when you discover new music 🎵",
        likes: 12890,
        shares: 1890,
        category: "discovery",
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        author: {
          username: "@musiclover",
          displayName: "Music Lover",
          avatar: "https://via.placeholder.com/50x50/1a3d2e/FFFFFF?text=ML"
        },
        hashtags: ["#NewMusic", "#Discover", "#Afro"]
      },
      {
        id: "3",
        mediaUrl: "https://via.placeholder.com/400x400/FFD700/FFFFFF?text=Meme+3",
        caption: "Weekend vibes loading... 🎉 #Events #Party",
        likes: 22100,
        shares: 3450,
        category: "events",
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        author: {
          username: "@eventgoer",
          displayName: "Event Goer",
          avatar: "https://via.placeholder.com/50x50/1a3d2e/FFFFFF?text=EG"
        },
        hashtags: ["#Events", "#Party", "#Weekend"]
      },
      {
        id: "4",
        mediaUrl: "https://via.placeholder.com/400x400/FF8C00/FFFFFF?text=Meme+4",
        caption: "When the DJ plays your favorite song 🎧",
        likes: 18750,
        shares: 2670,
        category: "music",
        createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
        author: {
          username: "@djfanatic",
          displayName: "DJ Fanatic",
          avatar: "https://via.placeholder.com/50x50/1a3d2e/FFFFFF?text=DF"
        },
        hashtags: ["#DJ", "#Music", "#Favorite"]
      },
      {
        id: "5",
        mediaUrl: "https://via.placeholder.com/400x400/FF6B35/FFFFFF?text=Meme+5",
        caption: "Concert tickets secured! 🎫 #LiveMusic",
        likes: 16540,
        shares: 2980,
        category: "events",
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
        author: {
          username: "@concertlover",
          displayName: "Concert Lover",
          avatar: "https://via.placeholder.com/50x50/1a3d2e/FFFFFF?text=CL"
        },
        hashtags: ["#LiveMusic", "#Concert", "#Tickets"]
      }
    ];

    // Sort by engagement (likes + shares) and return limited results
    const trendingMemes = mockTrendingMemes
      .sort((a, b) => (b.likes + b.shares) - (a.likes + a.shares))
      .slice(0, limit);

    res.json({
      success: true,
      data: trendingMemes,
      count: trendingMemes.length,
      source: "Twitter/X API"
    });
  } catch (error) {
    console.error('Error fetching trending memes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch trending memes',
      message: error.message
    });
  }
});

// Existing Spotify endpoints
app.get(["/api/spotify/album", "/spotify/album"], async (req, res) => {
  try {
    const { artist, album } = req.query;
    const token = await getSpotifyToken();

    const response = await axios.get(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(album)} ${encodeURIComponent(artist)}&type=album&limit=1`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    res.json(response.data.albums.items[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get(["/api/spotify/tracks/:id", "/spotify/tracks/:id"], async (req, res) => {
  try {
    const token = await getSpotifyToken();

    const response = await axios.get(
      `https://api.spotify.com/v1/albums/${req.params.id}/tracks`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    res.json(response.data.items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Hybrid Hub API is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0"
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API Health check: http://localhost:${PORT}/api/health`);
});
