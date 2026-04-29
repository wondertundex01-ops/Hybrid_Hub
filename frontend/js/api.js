// API Module - Handles all backend communication
const API = {
  baseURL: (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:')
    ? 'http://localhost:3000/api'
    : `${window.location.origin}/api`,
  // Mock data for demonstration
  mockData: {
    songs: [
      {
        spotifyId: '5eCGO89kPauL7rE1fGj0W0',
        title: 'Asake - Work Of Art',
        artist: 'Asake',
        album: 'Work Of Art',
        imageUrl: 'https://i.scdn.co/image/ab67616d0000b2736c5624b9e2b8e7e4b7a6b8c2',
        previewUrl: null,
        externalUrl: 'https://open.spotify.com/album/5eCGO89kPauL7rE1fGj0W0',
        popularity: 85,
        duration: 180000,
        tracks: []
      },
      {
        spotifyId: '4BxsH09gZ2bT2oVpBEMgH9',
        title: 'Davido - Timeless',
        artist: 'Davido',
        album: 'Timeless',
        imageUrl: 'https://i.scdn.co/image/ab67616d0000b2738c8c8c8c8c8c8c8c8c8c8c8c',
        previewUrl: null,
        externalUrl: 'https://open.spotify.com/album/4BxsH09gZ2bT2oVpBEMgH9',
        popularity: 90,
        duration: 200000,
        tracks: []
      },
      {
        spotifyId: '48uT3h9uG5Cud91O5B5gWa',
        title: 'Wizkid - Made In Lagos',
        artist: 'Wizkid',
        album: 'Made In Lagos',
        imageUrl: 'https://i.scdn.co/image/ab67616d0000b2738c8c8c8c8c8c8c8c8c8c8c8c',
        previewUrl: null,
        externalUrl: 'https://open.spotify.com/album/48uT3h9uG5Cud91O5B5gWa',
        popularity: 88,
        duration: 190000,
        tracks: []
      }
    ],
    events: [
      {
        _id: '1',
        title: 'Afrobeats Festival Lagos',
        location: 'Lagos, Nigeria',
        date: '2024-05-15T20:00:00Z',
        category: 'music',
        image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
        description: 'The biggest Afrobeats festival featuring top artists from across Africa.',
        tickets: [
          { type: 'VIP', price: 50000, available: 100 },
          { type: 'Regular', price: 25000, available: 500 }
        ],
        views: 1250,
        bookings: 450
      },
      {
        _id: '2',
        title: 'Comedy Night Lagos',
        location: 'Lagos, Nigeria',
        date: '2024-05-20T19:00:00Z',
        category: 'comedy',
        image: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=400',
        description: 'An evening of laughter with Nigeria\'s top comedians.',
        tickets: [
          { type: 'VIP', price: 15000, available: 50 },
          { type: 'Regular', price: 8000, available: 200 }
        ],
        views: 890,
        bookings: 180
      }
    ],
    memes: [
      {
        _id: '1',
        mediaUrl: 'https://i.imgur.com/sample1.jpg',
        mediaType: 'image',
        caption: 'When the beat drops 🔥 #Afrobeats',
        likes: 245,
        category: 'music',
        comments: [
          { user: 'musicfan', text: 'This is fire!', createdAt: new Date() }
        ],
        createdAt: new Date()
      },
      {
        _id: '2',
        mediaUrl: 'https://i.imgur.com/sample2.jpg',
        mediaType: 'image',
        caption: 'Event planning be like... 🎟️',
        likes: 189,
        category: 'events',
        comments: [],
        createdAt: new Date()
      }
    ]
  },

  // Generic fetch wrapper with fallback to mock data
  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.warn('API request failed, using mock data:', error);
      // Return mock data based on endpoint
      return this.getMockData(endpoint);
    }
  },

  // Get mock data based on endpoint
  getMockData(endpoint) {
    if (endpoint.includes('/music/trending') || endpoint.includes('/music/latest')) {
      return { success: true, data: this.mockData.songs, count: this.mockData.songs.length };
    } else if (endpoint.includes('/music/featured-albums')) {
      return { success: true, data: this.mockData.songs.slice(0, 5), count: 5 };
    } else if (endpoint.includes('/events') && !endpoint.includes('/events/')) {
      return { events: this.mockData.events, pagination: { page: 1, limit: 20, total: this.mockData.events.length, pages: 1 } };
    } else if (endpoint.includes('/memes/trending')) {
      return {
        success: true,
        data: this.mockData.memes.map(meme => ({
          id: meme._id,
          mediaUrl: meme.mediaUrl,
          caption: meme.caption,
          likes: meme.likes,
          shares: Math.floor(meme.likes * 0.1),
          category: meme.category,
          createdAt: meme.createdAt,
          author: {
            username: '@user' + meme._id,
            displayName: 'User ' + meme._id,
            avatar: 'https://via.placeholder.com/50x50/1a3d2e/FFFFFF?text=U' + meme._id
          },
          hashtags: ['#Afrobeat', '#Music']
        })),
        count: this.mockData.memes.length,
        source: "Mock Twitter/X API"
      };
    } else if (endpoint.includes('/memes') && !endpoint.includes('/memes/')) {
      return { memes: this.mockData.memes, pagination: { page: 1, limit: 20, total: this.mockData.memes.length, pages: 1 } };
    } else if (endpoint.includes('/discover')) {
      return {
        songs: this.mockData.songs,
        events: this.mockData.events,
        memes: this.mockData.memes
      };
    }
    return {};
  },

  // Music API
  async getTrendingMusic() {
    return this.request('/music/trending');
  },

  async getLatestSongs(limit = 20) {
    return this.request(`/music/latest?limit=${limit}`);
  },

  async getFeaturedAlbums(limit = 10) {
    return this.request(`/music/featured-albums?limit=${limit}`);
  },

  async searchMusic(query) {
    return this.request(`/music/search?q=${encodeURIComponent(query)}`);
  },

  async getAlbum(artist, album) {
    return this.request(`/spotify/album?artist=${encodeURIComponent(artist)}&album=${encodeURIComponent(album)}`);
  },

  async getAlbumTracks(spotifyId) {
    return this.request(`/spotify/tracks/${spotifyId}`);
  },

  async getMusicTrack(id) {
    return this.request(`/music/${id}`);
  },

  async playTrack(id) {
    return this.request(`/music/${id}/play`, { method: 'POST' });
  },

  async likeTrack(id) {
    return this.request(`/music/${id}/like`, { method: 'POST' });
  },

  // Events API
  async getEvents(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/events?${queryString}`);
  },

  async getEvent(id) {
    return this.request(`/events/${id}`);
  },

  async createEvent(eventData) {
    return this.request('/events', {
      method: 'POST',
      body: JSON.stringify(eventData)
    });
  },

  async bookTicket(eventId, bookingData) {
    return this.request(`/events/${eventId}/book-ticket`, {
      method: 'POST',
      body: JSON.stringify(bookingData)
    });
  },

  async getTrendingEvents() {
    return this.request('/events/trending');
  },

  // Memes API
  async getMemes(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/memes?${queryString}`);
  },

  async getMeme(id) {
    return this.request(`/memes/${id}`);
  },

  async createMeme(memeData) {
    return this.request('/memes', {
      method: 'POST',
      body: JSON.stringify(memeData)
    });
  },

  async likeMeme(id) {
    return this.request(`/memes/${id}/like`, { method: 'POST' });
  },

  async commentOnMeme(id, commentData) {
    return this.request(`/memes/${id}/comment`, {
      method: 'POST',
      body: JSON.stringify(commentData)
    });
  },

  async getTrendingMemes(limit = 20) {
    return this.request(`/memes/trending?limit=${limit}`);
  },

  // Discover API - Cross-system intelligence
  async discover(params = {}) {
    try {
      // Call individual endpoints and combine results
      const [latestSongs, featuredAlbums, trendingMemes] = await Promise.all([
        this.getLatestSongs(params.limit || 10).catch(() => ({ data: [] })),
        this.getFeaturedAlbums(params.limit || 10).catch(() => ({ data: [] })),
        this.getTrendingMemes(params.limit || 10).catch(() => ({ data: [] }))
      ]);

      return {
        songs: latestSongs.data || [],
        albums: featuredAlbums.data || [],
        memes: trendingMemes.data || []
      };
    } catch (error) {
      console.error('Error in discover:', error);
      // Fallback to mock data
      return {
        songs: this.mockData.songs.slice(0, params.limit || 10),
        albums: this.mockData.songs.slice(0, params.limit || 10), // Using songs as albums fallback
        memes: this.mockData.memes.slice(0, params.limit || 10)
      };
    }
  },

  async getRelatedContent(type, id) {
    return this.request(`/discover/related/${type}/${id}`);
  }
};

// Export for use in other modules
window.API = API;
