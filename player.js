/* Spins the hero vinyl only while the Spotify embed is actually playing.
   The static iframe in index.html is the fallback if Spotify's embed API fails to load. */
(function () {
  'use strict';
  var host = document.getElementById('spotify-player');
  var disc = document.querySelector('.vinyl-disc');
  if (!host || !disc) return;

  window.onSpotifyIframeApiReady = function (IFrameAPI) {
    var target = host.querySelector('iframe') || host;
    IFrameAPI.createController(target, {
      uri: host.dataset.spotifyUri,
      width: '100%',
      height: 152
    }, function (controller) {
      controller.addListener('playback_update', function (event) {
        var data = event && event.data;
        var playing = Boolean(data && !data.isPaused && !data.isBuffering);
        disc.classList.toggle('is-playing', playing);
        var track = document.querySelector('.hero-track');
        if (track) track.classList.toggle('is-playing', playing);
        document.dispatchEvent(new CustomEvent('player:state', { detail: { playing: playing } }));
      });
    });
  };

  var script = document.createElement('script');
  script.src = 'https://open.spotify.com/embed/iframe-api/v1';
  script.async = true;
  document.body.appendChild(script);
})();
