/* Local portfolio player: the record itself is the accessible play/pause control. */
(function () {
  'use strict';

  var audio = document.getElementById('track-audio');
  var track = document.querySelector('.hero-track');
  var disc = document.querySelector('.vinyl-disc');
  var recordButton = document.getElementById('record-button');
  var currentTime = document.getElementById('current-time');
  var totalTime = document.getElementById('total-time');
  var status = document.getElementById('player-status');
  if (!audio || !track || !disc || !recordButton || !status) return;

  var autoplayAttempted = false;

  function formatTime(value) {
    var seconds = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }

  function updateTime() {
    var duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    var position = Number.isFinite(audio.currentTime) ? Math.max(0, audio.currentTime) : 0;
    if (duration > 0) {
      position = Math.min(position, duration);
      if (totalTime) totalTime.textContent = formatTime(duration);
    }
    if (currentTime) currentTime.textContent = formatTime(position);
  }

  function setPlaying(playing) {
    track.classList.toggle('is-playing', playing);
    disc.classList.toggle('is-playing', playing);
    recordButton.setAttribute('aria-label', playing ? 'Pause Bunny girl' : 'Play Bunny girl');
    recordButton.setAttribute('aria-pressed', playing ? 'true' : 'false');
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function startPlayback(isAutoplay) {
    if (audio.ended) {
      try { audio.currentTime = 0; } catch (error) {}
    }
    setStatus('Starting audio…');
    var result;
    try { result = audio.play(); } catch (error) {
      setStatus('Audio could not start. Tap the record to try again.');
      return;
    }
    if (result && typeof result.catch === 'function') {
      result.catch(function (error) {
        setStatus(isAutoplay && error && error.name === 'NotAllowedError'
          ? 'Tap the record to start the music.'
          : 'Audio could not start. Tap the record to try again.');
      });
    }
  }

  function attemptAutoplay() {
    if (autoplayAttempted || audio.error) return;
    autoplayAttempted = true;
    startPlayback(true);
  }

  recordButton.addEventListener('click', function () {
    if (audio.paused || audio.ended) startPlayback(false);
    else audio.pause();
  });

  audio.addEventListener('loadedmetadata', updateTime);
  audio.addEventListener('durationchange', updateTime);
  audio.addEventListener('timeupdate', updateTime);
  audio.addEventListener('playing', function () {
    setPlaying(true);
    setStatus('Now playing');
  });
  audio.addEventListener('pause', function () {
    setPlaying(false);
    if (audio.ended) setStatus('Finished — tap the record to replay.');
    else if (audio.currentTime > 0) setStatus('Paused — tap the record to resume.');
    else if (autoplayAttempted) setStatus('Tap the record to start the music.');
    else setStatus('Loading audio…');
  });
  audio.addEventListener('ended', function () {
    setPlaying(false);
    setStatus('Finished — tap the record to replay.');
    updateTime();
  });
  audio.addEventListener('error', function () {
    setPlaying(false);
    setStatus('Could not load this audio.');
  });

  audio.addEventListener('canplay', attemptAutoplay, { once: true });
  if (audio.readyState >= 3) attemptAutoplay();
  updateTime();
})();
