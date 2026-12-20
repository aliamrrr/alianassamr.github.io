import { useEffect, useRef, useState } from 'react';
import { asset } from '../utils/asset';
import './WorkSound.css';

// Microsoft Teams default incoming call, attenuated by 16.5 dB in the file
// so the level also stays low on devices that ignore HTMLMediaElement.volume.
// Source: https://github.com/AustinOliverHaskell/ms-teams-sounds-strudel/tree/main/Ringtones

export default function WorkSound({ reading }) {
  const audio = useRef(null);
  const [mode, setMode] = useState('on');
  const enabled = mode === 'on';
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = audio.current;
    if (reading || mode === 'off') return;
    if (mode === 'waiting') {
      // A direct visit may need a gesture before the browser permits playback.
      const section = player.closest('section');
      function retry(event) {
        if (!event.target.closest('a')) setMode('on');
      }
      section.addEventListener('click', retry);
      return () => section.removeEventListener('click', retry);
    }

    // A second window can take focus while this tab is still visible.
    let disposed = false;
    function pause() {
      player.pause();
    }
    function syncPlayback() {
      if (document.hidden || !document.hasFocus()) return pause();
      if (!player.paused) return;
      player.play().catch((error) => {
        if (disposed || error.name === 'AbortError') return;
        setMode(error.name === 'NotAllowedError' ? 'waiting' : 'off');
      });
    }

    document.addEventListener('visibilitychange', syncPlayback);
    window.addEventListener('blur', pause);
    window.addEventListener('focus', syncPlayback);
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', syncPlayback);
    syncPlayback();
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', syncPlayback);
      window.removeEventListener('blur', pause);
      window.removeEventListener('focus', syncPlayback);
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('pageshow', syncPlayback);
      pause();
    };
  }, [mode, reading]);

  function toggle() {
    if (enabled) audio.current.currentTime = 0;
    setMode(enabled ? 'off' : 'on');
  }

  return (
    <>
      <audio
        ref={audio}
        src={asset('/media/teams-ring.mp3')}
        loop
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
        <span>{mode === 'waiting' ? 'Play sound' : enabled ? 'Sound on' : 'Sound off'}</span>
      </button>
    </>
  );
}
