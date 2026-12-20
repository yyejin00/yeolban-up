import { useCallback, useState, useRef, useSyncExternalStore } from 'react';
import SoundDrawer from './SoundDrawer.jsx';
import createSutraPlayer from './createSutraPlayer.js';
import moktakImage from './assets/moktak.webp';
import './App.css';
import Yeomju from './Yeomju.jsx';
import useInputRate from './useInputRate.js';
import useAmbience from './useAmbience.js';

function subscribeSettings(notify) {
  window.addEventListener('storage', notify);
  window.addEventListener('yeolban:mute-change', notify);
  return () => {
    window.removeEventListener('storage', notify);
    window.removeEventListener('yeolban:mute-change', notify);
  };
}

function readSettings() {
  try {
    return localStorage.getItem('yeolban:muted');
  } catch {
    return null;
  }
}

function parseSettings(value) {
  try {
    const saved = JSON.parse(value);
    return { chant: saved?.chant === true, background: saved?.background === true };
  } catch {
    return { chant: false, background: false };
  }
}

function App() {
  const [mode, setMode] = useState('moktak');
  const saved = useSyncExternalStore(subscribeSettings, readSettings, () => null);
  const [temporary, setTemporary] = useState(null);
  const muted = temporary ?? parseSettings(saved);
  const ambience = useAmbience(muted.background);

  function toggleMute(channel) {
    const next = { ...muted, [channel]: !muted[channel] };
    try {
      localStorage.setItem('yeolban:muted', JSON.stringify(next));
      setTemporary(null);
      window.dispatchEvent(new Event('yeolban:mute-change'));
    } catch {
      setTemporary(next);
    }
  }
  const [beadCount, setBeadCount] = useState(0);
  const [count, setCount] = useState(0);
  const [speed, recordHit, resetHits] = useInputRate();
  const audioRef = useRef(null);
  const sutraRef = useRef(null);
  const moktakRef = useRef(null);

  const attachSutra = useCallback((audio) => {
    const player = createSutraPlayer(audio);
    sutraRef.current = player;
    return () => {
      player.dispose();
      sutraRef.current = null;
    };
  }, []);

  function switchToYeomju() {
    // 첫 구슬 이동은 애니메이션 중 발생하므로 탭할 때 오디오를 먼저 활성화한다.
    ambience.prepare();
    resetHits();
    setMode('yeomju');
  }

  function handleMoktakClick() {
    ambience.start();
    setCount((previousCount) => previousCount + 1);
    recordHit(1);
    sutraRef.current?.hit();

    const pulse = moktakRef.current?.getAnimations?.().find(
      (animation) => animation.animationName === 'pulse',
    );
    if (pulse) {
      pulse.currentTime = 0;
      pulse.play();
    }

    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = 0;
    audio.play().catch((error) => {
      console.error('목탁 소리를 재생하지 못했습니다.', error);
    });
  }

  return (
    <main className="welcome">
      <SoundDrawer muted={muted} onToggle={toggleMute} />
      <div className="mode-switch" role="group" aria-label="활동 선택">
        <button type="button" aria-pressed={mode === 'moktak'} onClick={() => setMode('moktak')}>목탁</button>
        <button type="button" aria-pressed={mode === 'yeomju'} onClick={switchToYeomju}>염주</button>
      </div>
      {mode === 'yeomju' ? (
        <Yeomju muted={muted.background} count={beadCount} onRoll={(steps) => {
          ambience.start();
          setBeadCount((n) => n + steps);
        }} />
      ) : (
        <>
          <audio ref={audioRef} muted={muted.background} src="/moctak.wav" preload="auto" />
          <audio ref={attachSutra} muted={muted.chant} src="/realbanya.mp3" preload="auto" />
          <button
            className="welcome__moktak-button"
            type="button"
            aria-label="목탁 두드리기"
            onClick={handleMoktakClick}
          >
            <img
              ref={moktakRef}
              className="welcome__symbol animate__animated animate__pulse"
              src={moktakImage}
              alt="연한 갈색 나무 목탁"
              width="160"
              height="160"
              decoding="async"
              draggable={false}
            />
          </button>

          <p className="welcome__count" role="status">
            두드린 횟수 <strong>{count}</strong>회
          </p>
          <p className="welcome__speed">두드림 속도 · {speed}회/s</p>
        </>
      )}
      <p className="welcome__name">열반업~</p>
      <h1>잠깐, 마음을 쉬어가요.</h1>
      <p className="welcome__description">
        목탁을 두드리고, 염주를 굴리며
        <br />
        나만의 속도로 머무는 시간.
      </p>
    </main>
  );
}

export default App;
