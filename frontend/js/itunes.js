// iTunes API utility to fetch album details and tracks
const iTunesAPI = {
  async fetchAlbum(artist, albumName) {
    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(albumName + ' ' + artist)}&entity=album&limit=1`
    );
    const data = await response.json();
    return data.results[0];
  },

  async fetchTracks(collectionId) {
    const response = await fetch(
      `https://itunes.apple.com/lookup?id=${collectionId}&entity=song`
    );
    const data = await response.json();
    // Filter out the album itself and return tracks
    return data.results.slice(1).map(track => ({
      title: track.trackName,
      artist: track.artistName,
      duration: track.trackTimeMillis,
      previewUrl: track.previewUrl
    }));
  }
};

window.iTunesAPI = iTunesAPI;
