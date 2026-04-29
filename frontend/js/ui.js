// UI Module - Handles rendering and DOM manipulation
const UI = {
  // Show loading indicator
  showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.classList.remove('hidden');
    }
  },

  // Hide loading indicator
  hideLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.classList.add('hidden');
    }
  },

  // Render music grid
  renderMusicGrid(tracks, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!Array.isArray(tracks) || tracks.length === 0) {
      container.innerHTML = `
        <div class="empty-state-card animate-fade-in">
          <h4>No albums found yet</h4>
          <p>Try another search or switch to another music perspective.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = tracks.map(track => {
      const albumName = track.album || track.title || 'Unknown Album';
      const artistName = track.artist || 'Unknown Artist';
      const trackCount = track.totalTracks ? `${track.totalTracks} tracks` : '';
      const releaseYear = track.releaseDate ? String(track.releaseDate).slice(0, 4) : '';

      return `
        <div class="music-card animate-fade-in reveal-on-scroll" data-track-id="${track.spotifyId || track.id || ''}">
          <img src="${track.imageUrl || '/placeholder-album.jpg'}" alt="${albumName}" class="album-art" loading="lazy">
          <div class="card-content">
            <h4><i class="fi fi-rr-disc"></i> ${albumName}</h4>
            <p><i class="fi fi-rr-user"></i> ${artistName}</p>
            <div class="music-meta">
              ${releaseYear ? `<span class="music-chip"><i class="fi fi-rr-calendar"></i> ${releaseYear}</span>` : ''}
              ${trackCount ? `<span class="music-chip"><i class="fi fi-rr-list-music"></i> ${trackCount}</span>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Add stagger animation
    container.classList.add('stagger-children');
  },

  // Render events grid
  renderEventsGrid(events, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = events.map(event => `
      <div class="event-card animate-fade-in reveal-on-scroll" data-event-id="${event._id}">
        <img src="${event.image || '/placeholder-event.jpg'}" alt="${event.title}" class="event-image" loading="lazy">
        <div class="card-content">
          <h4><i class="fi fi-rr-calendar"></i> ${event.title}</h4>
          <div class="event-meta">
            <span><i class="fi fi-rr-marker"></i> ${event.location}</span>
            <span><i class="fi fi-rr-clock-three"></i> ${new Date(event.date).toLocaleDateString()}</span>
          </div>
          <p class="event-price">
            ${event.tickets && event.tickets.length > 0 ? `<i class="fi fi-rr-ticket"></i> From NGN ${event.tickets[0].price}` : '<i class="fi fi-rr-gift"></i> Free'}
          </p>
        </div>
      </div>
    `).join('');

    container.classList.add('stagger-children');
  },

  // Render memes feed
  renderMemesFeed(memes, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';
    const fragment = document.createDocumentFragment();

    memes.forEach(meme => {
      const memeElement = document.createElement('div');
      memeElement.className = 'meme-card animate-fade-in reveal-on-scroll';
      memeElement.setAttribute('data-meme-id', meme._id || meme.id || '');
      memeElement.innerHTML = `
        ${meme.mediaType === 'video'
          ? `<video src="${meme.mediaUrl}" class="meme-media" muted loop loading="lazy"></video>`
          : `<img src="${meme.mediaUrl}" alt="Meme" class="meme-media" loading="lazy">`
        }
        <div class="card-content">
          <p class="meme-caption">${meme.caption}</p>
          <div class="meme-actions">
            <button class="like-btn btn-ripple" data-meme-id="${meme._id || meme.id || ''}">
              <i class="fi fi-rr-heart"></i> Like ${meme.likes || 0}
            </button>
            <span class="meme-category"><i class="fi fi-rr-hashtag"></i> ${meme.category || 'general'}</span>
          </div>
        </div>
      `;
      fragment.appendChild(memeElement);
    });

    container.appendChild(fragment);
    container.classList.add('stagger-children');
  },

  // Append memes to existing feed (for infinite scroll)
  appendMemes(memes, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const fragment = document.createDocumentFragment();
    memes.forEach(meme => {
      const memeElement = document.createElement('div');
      memeElement.className = 'meme-card animate-fade-in reveal-on-scroll';
      memeElement.setAttribute('data-meme-id', meme._id || meme.id || '');
      memeElement.innerHTML = `
        ${meme.mediaType === 'video'
          ? `<video src="${meme.mediaUrl}" class="meme-media" muted loop loading="lazy"></video>`
          : `<img src="${meme.mediaUrl}" alt="Meme" class="meme-media" loading="lazy">`
        }
        <div class="card-content">
          <p class="meme-caption">${meme.caption}</p>
          <div class="meme-actions">
            <button class="like-btn btn-ripple" data-meme-id="${meme._id || meme.id || ''}">
              <i class="fi fi-rr-heart"></i> Like ${meme.likes || 0}
            </button>
            <span class="meme-category"><i class="fi fi-rr-hashtag"></i> ${meme.category || 'general'}</span>
          </div>
        </div>
      `;
      fragment.appendChild(memeElement);
    });

    container.appendChild(fragment);
  },

  // Render event details modal
  renderEventDetails(event, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="event-details">
        <img src="${event.image || '/placeholder-event.jpg'}" alt="${event.title}" class="event-detail-image">
        <div class="event-info">
          <h3>${event.title}</h3>
          <div class="event-meta-details">
            <p><strong><i class="fi fi-rr-marker"></i> Location:</strong> ${event.location}</p>
            <p><strong><i class="fi fi-rr-calendar"></i> Date:</strong> ${new Date(event.date).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
            <p><strong><i class="fi fi-rr-apps"></i> Category:</strong> ${event.category}</p>
            <p><strong><i class="fi fi-rr-eye"></i> Views:</strong> ${event.views}</p>
          </div>
          <div class="event-description">
            <h4>Description</h4>
            <p>${event.description}</p>
          </div>
          <div class="tickets-section">
            <h4>Tickets</h4>
            <div class="tickets-grid">
              ${(event.tickets || []).map(ticket => `
                <div class="ticket-option">
                  <h5>${ticket.type}</h5>
                  <p class="ticket-price">NGN ${ticket.price}</p>
                  <p class="ticket-availability">${ticket.available} available</p>
                  <button class="book-btn btn-ripple" data-ticket-type="${ticket.type}">
                    <i class="fi fi-rr-ticket"></i> Book Now
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // Render meme full view modal
  renderMemeFullView(meme, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="meme-full-view">
        ${meme.mediaType === 'video'
          ? `<video src="${meme.mediaUrl}" controls autoplay class="meme-full-media"></video>`
          : `<img src="${meme.mediaUrl}" alt="Meme" class="meme-full-media">`
        }
        <div class="meme-full-content">
          <p class="meme-full-caption">${meme.caption}</p>
          <div class="meme-full-actions">
            <button class="like-btn-full btn-ripple heart-animation" data-meme-id="${meme._id}">
              <i class="fi fi-rr-heart"></i> Like ${meme.likes || 0}
            </button>
            <span class="meme-full-category"><i class="fi fi-rr-hashtag"></i> ${meme.category}</span>
          </div>
          <div class="meme-comments">
            <h4>Comments</h4>
            ${meme.comments && meme.comments.length > 0
              ? meme.comments.map(comment => `
                <div class="comment">
                  <strong>${comment.user}:</strong> ${comment.text}
                </div>
              `).join('')
              : '<p>No comments yet</p>'
            }
            <div class="add-comment">
              <input type="text" placeholder="Add a comment..." class="comment-input">
              <button class="comment-btn btn-ripple">Post</button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // Show notification
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type} notification-enter`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add('notification-exit');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  },

  // Add ripple effect to buttons
  addRippleEffect(button) {
    button.addEventListener('click', function onRippleClick(e) {
      const ripple = document.createElement('span');
      ripple.className = 'ripple-effect';
      ripple.style.left = `${e.offsetX}px`;
      ripple.style.top = `${e.offsetY}px`;

      this.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  },

  // Initialize scroll reveal animations
  initScrollReveal() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, observerOptions);

    document.querySelectorAll('.scroll-reveal').forEach(el => {
      observer.observe(el);
    });
  },

  // Format time (for music player)
  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
};

// Initialize UI when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  UI.initScrollReveal();
});

// Export for use in other modules
window.UI = UI;
