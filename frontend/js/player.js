// Player Module - Handles music playback
const Player = {
  currentTrack: null,
  audio: null,
  isPlaying: false,
  playlist: [],
  currentIndex: 0,

  // Initialize player
  init() {
    this.audio = new Audio();
    this.setupEventListeners();
    this.loadPlayerState();
  },

  // Setup audio event listeners
  setupEventListeners() {
    if (!this.audio) return;

    this.audio.addEventListener('loadedmetadata', () => {
      this.updateDuration();
    });

    this.audio.addEventListener('timeupdate', () => {
      this.updateProgress();
    });

    this.audio.addEventListener('ended', () => {
      this.nextTrack();
    });

    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      this.updatePlayButton();
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this.updatePlayButton();
    });

    // Player controls
    const playPauseBtn = document.getElementById('playPauseBtn');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const progressBar = document.getElementById('progressBar');
    const volumeSlider = document.getElementById('volumeSlider');

    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', () => this.togglePlay());
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.prevTrack());
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.nextTrack());
    }

    if (progressBar) {
      progressBar.addEventListener('click', (e) => this.seek(e));
    }

    if (volumeSlider) {
      volumeSlider.addEventListener('input', (e) => {
        this.audio.volume = e.target.value;
        this.savePlayerState();
      });
    }
  },

  // Play a track
  async playTrack(track) {
    if (!track) return;

    this.currentTrack = track;

    // Update UI
    this.updatePlayerUI(track);

    // Set audio source
    if (track.previewUrl) {
      this.audio.src = track.previewUrl;
    } else {
      // Fallback - could implement full Spotify playback
      console.log('No preview URL available for this track');
      UI.showNotification('Preview not available for this track', 'warning');
      return;
    }

    // Show player
    this.showPlayer();

    // Play
    try {
      await this.audio.play();
      this.isPlaying = true;

      // Track play event
      API.playTrack(track.spotifyId).catch(err => console.error('Failed to track play:', err));
    } catch (error) {
      console.error('Error playing track:', error);
      UI.showNotification('Unable to play this track', 'error');
    }
  },

  // Toggle play/pause
  togglePlay() {
    if (!this.audio.src) return;

    if (this.isPlaying) {
      this.audio.pause();
    } else {
      this.audio.play();
    }
  },

  // Previous track
  prevTrack() {
    if (this.playlist.length > 0) {
      this.currentIndex = Math.max(0, this.currentIndex - 1);
      this.playTrack(this.playlist[this.currentIndex]);
    }
  },

  // Next track
  nextTrack() {
    if (this.playlist.length > 0) {
      this.currentIndex = Math.min(this.playlist.length - 1, this.currentIndex + 1);
      this.playTrack(this.playlist[this.currentIndex]);
    }
  },

  // Seek to position
  seek(e) {
    if (!this.audio.duration) return;

    const progressBar = e.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * this.audio.duration;

    this.audio.currentTime = newTime;
  },

  // Update player UI with track info
  updatePlayerUI(track) {
    const titleEl = document.getElementById('playerTitle');
    const artistEl = document.getElementById('playerArtist');
    const imageEl = document.getElementById('playerImage');

    if (titleEl) titleEl.textContent = track.title || 'Unknown';
    if (artistEl) artistEl.textContent = track.artist || 'Unknown Artist';
    if (imageEl) imageEl.src = track.imageUrl || '/placeholder-album.jpg';
  },

  // Update play/pause button
  updatePlayButton() {
    const playPauseBtn = document.getElementById('playPauseBtn');
    if (playPauseBtn) {
      playPauseBtn.innerHTML = this.isPlaying
        ? '<i class="fi fi-rr-pause"></i>'
        : '<i class="fi fi-rr-play"></i>';
      playPauseBtn.setAttribute('aria-label', this.isPlaying ? 'Pause' : 'Play');
    }
  },

  // Update progress bar
  updateProgress() {
    const progressFill = document.getElementById('progressFill');
    const currentTimeEl = document.getElementById('currentTime');

    if (progressFill && this.audio.duration) {
      const percentage = (this.audio.currentTime / this.audio.duration) * 100;
      progressFill.style.width = `${percentage}%`;
    }

    if (currentTimeEl) {
      currentTimeEl.textContent = UI.formatTime(this.audio.currentTime);
    }
  },

  // Update duration display
  updateDuration() {
    const durationEl = document.getElementById('duration');
    if (durationEl) {
      durationEl.textContent = UI.formatTime(this.audio.duration);
    }
  },

  // Show player
  showPlayer() {
    const player = document.getElementById('musicPlayer');
    if (player) {
      player.classList.remove('hidden');
    }
  },

  // Hide player
  hidePlayer() {
    const player = document.getElementById('musicPlayer');
    if (player) {
      player.classList.add('hidden');
    }
  },

  // Set playlist
  setPlaylist(tracks, startIndex = 0) {
    this.playlist = tracks;
    this.currentIndex = startIndex;
  },

  // Save player state to localStorage
  savePlayerState() {
    const state = {
      volume: this.audio.volume,
      currentTrack: this.currentTrack,
      currentTime: this.audio.currentTime,
      isPlaying: this.isPlaying
    };
    localStorage.setItem('playerState', JSON.stringify(state));
  },

  // Load player state from localStorage
  loadPlayerState() {
    const state = localStorage.getItem('playerState');
    if (state) {
      try {
        const parsed = JSON.parse(state);
        this.audio.volume = parsed.volume || 0.7;

        const volumeSlider = document.getElementById('volumeSlider');
        if (volumeSlider) {
          volumeSlider.value = this.audio.volume;
        }
      } catch (error) {
        console.error('Error loading player state:', error);
      }
    }
  },

  // Like current track
  async likeCurrentTrack() {
    if (this.currentTrack) {
      try {
        await API.likeTrack(this.currentTrack.spotifyId);
        UI.showNotification(`Liked ${this.currentTrack.title}!`, 'success');
      } catch (error) {
        console.error('Error liking track:', error);
        UI.showNotification('Failed to like track', 'error');
      }
    }
  },

  // Get current track info
  getCurrentTrack() {
    return this.currentTrack;
  },

  // Check if playing
  isCurrentlyPlaying() {
    return this.isPlaying;
  }
};

// Initialize player when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  Player.init();
});

// Export for use in other modules
window.Player = Player;
