/**
 * Update lock-screen and notification metadata for the current track.
 */
export function syncMediaSessionMetadata(song) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;

  if (!song) {
    navigator.mediaSession.metadata = null;
    return;
  }

  if (typeof MediaMetadata === 'undefined') return;

  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: song.title || 'Unknown Title',
      artist: song.artist || 'Unknown Artist',
      album: song.album || '',
      artwork: song.cover ? [{ src: song.cover }] : [],
    });
  } catch {
    // Ignore browsers that reject artwork or metadata fields.
  }
}

/**
 * Keep the OS media session playback state aligned with player state.
 */
export function syncMediaSessionPlaybackState(song, isPlaying) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  navigator.mediaSession.playbackState = !song
    ? 'none'
    : isPlaying
      ? 'playing'
      : 'paused';
}

/**
 * Sync the OS lock-screen/notification progress bar with the audio element.
 */
export function syncMediaSessionPosition(audio) {
  if (
    typeof navigator === 'undefined' ||
    !('mediaSession' in navigator) ||
    typeof navigator.mediaSession.setPositionState !== 'function'
  ) {
    return;
  }

  if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;

  const position = Math.min(Math.max(0, audio.currentTime || 0), audio.duration);
  try {
    navigator.mediaSession.setPositionState({
      duration: audio.duration,
      playbackRate: audio.playbackRate || 1,
      position,
    });
  } catch {
    // Ignore transient states while audio metadata is loading.
  }
}

/**
 * Register OS/headset/lock-screen media control handlers using a mutable ref.
 */
export function registerMediaSessionHandlers(handlersRef) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
    return function () {};
  }

  const actions = {
    play: () => handlersRef.current.play?.(),
    pause: () => handlersRef.current.pause?.(),
    previoustrack: () => handlersRef.current.prev?.(),
    nexttrack: () => handlersRef.current.next?.(),
    seekto: (details) => handlersRef.current.seekTo?.(details),
    seekbackward: (details) => handlersRef.current.seekBy?.(-(details?.seekOffset || 10)),
    seekforward: (details) => handlersRef.current.seekBy?.(details?.seekOffset || 10),
    stop: () => handlersRef.current.stop?.(),
  };

  const registered = [];
  for (const [action, handler] of Object.entries(actions)) {
    try {
      navigator.mediaSession.setActionHandler(action, handler);
      registered.push(action);
    } catch {
      // Unsupported media session action on this browser.
    }
  }

  return function cleanupMediaSessionHandlers() {
    for (const action of registered) {
      try {
        navigator.mediaSession.setActionHandler(action, null);
      } catch {
        // Ignore cleanup failures.
      }
    }
  };
}
