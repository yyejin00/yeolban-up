import { useRef, useState } from 'react';
import moktakImage from './assets/moktak.webp';
import './App.css';

function App() {
  const [count, setCount] = useState(0);
  const audioRef = useRef(null);

  function handleMoktakClick() {
    setCount((previousCount) => previousCount + 1);

    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = 0;
    audio.play().catch((error) => {
      console.error('목탁 소리를 재생하지 못했습니다.', error);
    });
  }

  return (
    <main className="welcome">
      <audio ref={audioRef} src="/moctak.wav" preload="auto" />
      <button
        className="welcome__moktak-button"
        type="button"
        aria-label="목탁 두드리기"
        onClick={handleMoktakClick}
      >
        <img
          className="welcome__symbol"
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
