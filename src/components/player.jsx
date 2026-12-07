import { useEffect, useRef, useState } from 'react';
import pauseImage from '../assets/images/pause-button.svg';
import playImage from '../assets/images/play-button.svg';
import {
  registerMediaSessionHandlers,
  syncMediaSessionMetadata,
  syncMediaSessionPlaybackState,
  syncMediaSessionPosition,
} from '../utils/mediaSession.js';

export function Player({
  song,
  isPlaying,
  audioRef,
  onToggle,
  onNext,
  onPrev,
  onPlayingChange,
  canPrev = false,
}) {
  let [currentTime, setCurrentTime] = useState(0);
  let [duration, setDuration] = useState(0);
  let isSwitchingRef = useRef(false);
  let lastPositionSecRef = useRef(-1);
  let handlersRef = useRef({});

  function seekToTime(targetSeconds) {
    let audio = audioRef.current;
    if (!audio || typeof targetSeconds !== 'number' || Number.isNaN(targetSeconds)) return;
    let maxDuration = Number.isFinite(audio.duration) ? audio.duration : 0;
    let clamped = Math.min(Math.max(0, targetSeconds), maxDuration);
    audio.currentTime = clamped;
    setCurrentTime(clamped);
    syncMediaSessionPosition(audio);
  }

  handlersRef.current = {
    play: () => {
      let audio = audioRef.current;
      if (!audio) return;
      audio.play()?.then(() => {
        onPlayingChange?.(true);
        syncMediaSessionPosition(audio);
      }).catch(() => {});
    },
    pause: () => {
      let audio = audioRef.current;
      if (!audio) return;
      audio.pause();
      onPlayingChange?.(false);
      syncMediaSessionPosition(audio);
    },
    prev: () => {
      if (canPrev) {
        onPrev();
      } else {
        seekToTime(0);
      }
    },
    next: () => onNext(),
    seekTo: (details) => seekToTime(details?.seekTime),
    seekBy: (offset) => {
      let audio = audioRef.current;
      if (!audio) return;
      seekToTime((audio.currentTime || 0) + offset);
    },
    stop: () => {
      let audio = audioRef.current;
      if (!audio) return;
      audio.pause();
      seekToTime(0);
      onPlayingChange?.(false);
    },
  };

  useEffect(function () {
    isSwitchingRef.current = Boolean(song?.src);
    lastPositionSecRef.current = -1;
    setCurrentTime(0);
    setDuration(0);
  }, [song?.src]);

  useEffect(function () {
    syncMediaSessionMetadata(song);
  }, [song]);

  useEffect(function () {
    syncMediaSessionPlaybackState(song, isPlaying);
  }, [song, isPlaying]);

  useEffect(function () {
    return registerMediaSessionHandlers(handlersRef);
  }, []);

  function formatTime(seconds) {
    if (!seconds) return '0:00';
    let minutes = Math.floor(seconds / 60);
    let rest = Math.floor(seconds % 60);
    return minutes + ':' + (rest < 10 ? '0' + rest : rest);
  }

  function seek(e) {
    seekToTime(Number(e.target.value));
  }

  return (
    <div className='player js-player'>
      <div className='nowPlaying1'>
        <div className='playingTitle'>{song?.title}</div>
        <div className='artist'>{song?.artist}</div>
      </div>

      <div className='nowPlaying2'>
        <button className='playerButton' onClick={onToggle}>
          <img className='playerImage2' src={isPlaying ? pauseImage : playImage} alt='' />
        </button>
      </div>

      <div className='nowPlaying3'>
        <div className='seekRow'>
          <input
            type='range'
            className='progress'
            min='0'
            max={duration || 0}
            step='0.1'
            value={currentTime}
            onChange={seek}
          />
          <span className='time'>{formatTime(currentTime)} / {formatTime(duration)}</span>
        </div>

        <div className='skipRow'>
          <button className='playerButton prevButton' onClick={onPrev}>
            <svg width='16' height='16' viewBox='0 0 24 24'>
              <rect x='4' y='5' width='3' height='14' fill='white' />
              <polygon points='20,5 20,19 8,12' fill='white' />
            </svg>
          </button>

          <button className='nextButton' onClick={onNext}>
            <svg width='16' height='16' viewBox='0 0 24 24'>
              <rect x='17' y='5' width='3' height='14' fill='white' />
              <polygon points='4,5 4,19 16,12' fill='white' />
            </svg>
          </button>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={song?.src}
        preload='auto'
        autoPlay={isPlaying}
        onCanPlay={(e) => {
          isSwitchingRef.current = false;
          if (isPlaying && e.currentTarget.paused) {
            e.currentTarget.play()?.catch(() => {});
          }
        }}
        onPlay={(e) => {
          isSwitchingRef.current = false;
          onPlayingChange?.(true);
          syncMediaSessionPosition(e.currentTarget);
        }}
        onPause={(e) => {
          if (!e.currentTarget.ended && !isSwitchingRef.current) {
            onPlayingChange?.(false);
            syncMediaSessionPosition(e.currentTarget);
          }
        }}
        onTimeUpdate={(e) => {
          let t = e.currentTarget.currentTime;
          setCurrentTime(t);
          let wholeSec = Math.floor(t);
          if (wholeSec !== lastPositionSecRef.current) {
            lastPositionSecRef.current = wholeSec;
            syncMediaSessionPosition(e.currentTarget);
          }
        }}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          syncMediaSessionPosition(e.currentTarget);
        }}
        onSeeked={(e) => syncMediaSessionPosition(e.currentTarget)}
        onRateChange={(e) => syncMediaSessionPosition(e.currentTarget)}
        onEnded={onNext}
      />
    </div>
  );
}
