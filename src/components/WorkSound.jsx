import { useEffect, useRef, useState } from 'react';
import { asset } from '../utils/asset';
import './WorkSound.css';

// Microsoft Teams default incoming call, attenuated by 16.5 dB in the file
// so the level also stays low on devices that ignore HTMLMediaElement.volume.
// Source: https://github.com/AustinOliverHaskell/ms-teams-sounds-strudel/tree/main/Ringtones
const pauseBetweenCalls = 18000;
const muteKey = 'work-sound-muted';
function initiallyEnabled() {
  try {
    return localStorage.getItem(muteKey) !== 'yes';
  } catch {
    return true;
  }
}

export default function WorkSound({ reading }) {
  const audio = useRef(null);
  const [enabled, setEnabled] = useState(initiallyEnabled);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = audio.current;
    if (!enabled || reading) return;

    let disposed = false;
    let timer;
    function play() {
      if (document.hidden || disposed) return;
      player.play().catch((error) => {
        // Direct visits can require an explicit click. Keep the button usable.
        if (!disposed && error.name !== 'AbortError') setEnabled(false);
      });
    }
    function schedule() {
      timer = setTimeout(play, pauseBetweenCalls);
    }
    function syncVisibility() {
      clearTimeout(timer);
      if (document.hidden) player.pause();
      else if (player.ended) schedule();
      else play();
    }

    player.addEventListener('ended', schedule);
    document.addEventListener('visibilitychange', syncVisibility);
    syncVisibility();
    return () => {
      disposed = true;
      clearTimeout(timer);
      player.removeEventListener('ended', schedule);
      document.removeEventListener('visibilitychange', syncVisibility);
      player.pause();
    };
  }, [enabled, reading]);

  function toggle() {
    if (enabled) audio.current.currentTime = 0;
    setEnabled(!enabled);
    try {
      localStorage.setItem(muteKey, enabled ? 'yes' : 'no');
    } catch {
      // The control still works without storage.
    }
  }

  return (
    <>
      <audio
        ref={audio}
        src={asset('/media/teams-ring.mp3')}
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className="work-sound"
        aria-label="Teams ringtone"
        aria-pressed={enabled}
        title={enabled ? 'Mute Teams ringtone' : 'Play Teams ringtone'}
        onClick={toggle}
      >
        <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true"
          className={enabled && playing ? 'ringing' : undefined}>
          {[6, 14, 20, 10, 16, 6].map((height, i) => (
            <rect key={i} x={2 + i * 4} y={11 - height / 2} width="2.5" height={height}
              style={{ animationDelay: -i * 0.13 + 's' }} />
          ))}
          {!enabled && <path d="M3 21 23 1" stroke="currentColor" strokeWidth="2" />}
        </svg>
        <span>Sound {enabled ? 'on' : 'off'}</span>
      </button>
    </>
  );
}
