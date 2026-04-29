# Hybrid Entertainment Hub

A full-stack web platform that combines music streaming, event discovery, memes, and editorial content into a unified entertainment experience.

## 🚀 Features

- **🎵 Music Streaming**: Real-time music discovery with Spotify API integration
- **🎟️ Event Discovery**: Browse and book tickets for events
- **😂 Meme Feed**: Viral content with engagement features
- **🔗 Cross-System Intelligence**: Smart recommendations across all content types
- **📱 Mobile-First Design**: Responsive UI with smooth animations
- **⚡ Real-Time Updates**: Dynamic content loading and interactions

## 🏗️ Architecture

### Backend (Node.js + Express + MongoDB)
- RESTful API with modular routes
- MongoDB models for Events, Memes, and Music metadata
- Spotify API integration for music data
- Cloudinary integration for media storage
- Redis caching for performance

### Frontend (Vanilla JavaScript)
- Modular component-based architecture
- CSS Grid and Flexbox layouts
- Custom animations and transitions
- Progressive enhancement
- Mobile-first responsive design

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Spotify Developer Account (for music features)
- Cloudinary Account (for media storage)

## 🛠️ Installation

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Configure your environment variables in `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/hybrid-entertainment
   SPOTIFY_CLIENT_ID=your_spotify_client_id
   SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

5. Start MongoDB service (if running locally)

6. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup

The frontend is static and served directly from the `frontend/` directory. No build process required.

## 🚀 Running the Application

1. Start the backend server (as above)
2. Open `frontend/pages/index.html` in your browser
3. Or serve the frontend directory with a local server:
   ```bash
   # Using Python
   cd frontend
   python -m http.server 3000

   # Using Node.js
   npx serve frontend -p 3000
   ```

4. Navigate to `http://localhost:3000/pages/index.html`

## 📊 API Endpoints

### Music
- `GET /api/music/trending` - Get trending tracks
- `GET /api/music/search?q=query` - Search music
- `POST /api/music/:id/play` - Track play event
- `POST /api/music/:id/like` - Like a track

### Events
- `GET /api/events` - Get events (with filtering)
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create event
- `POST /api/events/:id/book-ticket` - Book ticket

### Memes
- `GET /api/memes` - Get memes (with pagination)
- `POST /api/memes` - Create meme
- `POST /api/memes/:id/like` - Like meme
- `POST /api/memes/:id/comment` - Comment on meme

### Discover
- `GET /api/discover` - Unified discovery feed
- `GET /api/discover/related/:type/:id` - Related content

## 🎨 Design System

### Colors
- Primary Dark: `#1a1a2e`
- Primary Purple: `#6c5ce7`
- Primary Gold: `#ffd700`
- Accent Red: `#e74c3c`
- Text Light: `#ffffff`
- Text Dark: `#2c3e50`

### Typography
- Primary Font: Inter
- Heading Font: Poppins
- Responsive scaling with fluid typography

### Components
- Cards with hover effects
- Gradient backgrounds
- Ripple button effects
- Smooth animations
- Mobile-optimized touch targets

## 📱 Mobile Experience

- **Music**: Sticky bottom player with controls
- **Events**: Swipeable card layouts
- **Memes**: Infinite scroll feed with autoplay videos
- **Navigation**: Collapsible mobile menu

## 🔧 Development

### Project Structure
```
/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── middleware/      # Custom middleware
│   ├── config/          # Configuration files
│   └── server.js        # Main server file
├── frontend/
│   ├── pages/           # HTML pages
│   ├── css/             # Stylesheets
│   └── js/              # JavaScript modules
└── README.md
```

### Adding New Features

1. **Backend**: Create new routes in `routes/` and models in `models/`
2. **Frontend**: Add new components in `js/` and styles in `css/`
3. **API Integration**: Update `api.js` with new endpoints
4. **UI Components**: Extend `ui.js` with new rendering functions

## 🚀 Deployment

### Backend Deployment
- Use services like Heroku, Railway, or Vercel
- Set environment variables in deployment platform
- Ensure MongoDB connection string is configured

### Frontend Deployment
- Static hosting on Netlify, Vercel, or GitHub Pages
- Configure CORS in backend for cross-origin requests
- Use CDN for static assets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project for learning and development.

## 🙏 Acknowledgments

- Spotify for music API
- Unsplash/Pexels for placeholder images
- Font Awesome for icons
- The open-source community for inspiration

---

**Built with ❤️ for the West African youth culture**