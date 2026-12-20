import { useEffect, useRef } from 'react';
import useInputRate from './useInputRate.js';
import beadSound from './assets/yeomju.wav';
import './Yeomju.css';
import './css/Yeomju.mobile.css';

const positions = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

export default function Yeomju({ count, onRoll, muted }) {
  const [speed, recordRoll] = useInputRate();
  const wheel = useRef(null);
  const roll = useRef(null);
  const soundPool = useRef(null);

  useEffect(() => {
    roll.current = onRoll;
  }, [onRoll]);

  useEffect(() => {
    const element = wheel.current;
    // 연속으로 굴릴 때 앞 구슬의 잔향이 바로 잘리지 않도록 번갈아 재생한다.
    const sounds = soundPool.current.querySelectorAll('audio');
    let soundIndex = 0;
    function playBead() {
      const sound = sounds[soundIndex];
      soundIndex = (soundIndex + 1) % sounds.length;
      sound.currentTime = 0;
      sound.play().catch((error) => {
        if (error.name !== 'AbortError') console.error('염주 소리 재생 실패', error);
      });
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let pointer = null;
    let startY = 0;
    let moved = false;
    let origin = 0;
    let position = 0;
    let selected = 0;
    let frame;
    let wheelDelta = 0;
    let lastWheel = 0;

    // 한 알 간격을 1로 두고 중앙을 지날 때마다 같은 배열을 재사용한다.
    function draw(value) {
      position = value;
      const nearest = Math.round(value);
      if (nearest !== selected) {
        const steps = Math.abs(nearest - selected);
        roll.current(steps);
        recordRoll(steps);
        selected = nearest;
        playBead();
        navigator.vibrate?.(12);
      }
      element.style.setProperty('--offset', value - nearest);
    }

    function settle(target) {
      cancelAnimationFrame(frame);
      if (reducedMotion.matches) return draw(target);
      const from = position;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, Math.max(0, (now - start) / 180));
        draw(from + (target - from) * (1 - (1 - progress) ** 3));
        if (progress < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }

    let goal = 0;
    function step(direction) {
      if (pointer !== null) return;
      goal += direction;
      settle(goal);
    }

    function startDrag(event) {
      if (pointer !== null || event.button !== 0) return;
      cancelAnimationFrame(frame);
      pointer = event.pointerId;
      element.setPointerCapture(pointer);
      startY = event.clientY;
      moved = false;
      origin = position;
    }
    function drag(event) {
      if (event.pointerId !== pointer) return;
      const delta = event.clientY - startY;
      if (Math.abs(delta) >= 5) moved = true;
      if (moved) draw(origin + delta / element.clientHeight * 5);
    }
    function release(event) {
      if (event.pointerId !== pointer) return;
      pointer = null;
      goal = event.type === 'pointerup' && !moved ? goal + 1 : selected;
      settle(goal);
    }
    function scroll(event) {
      if (event.ctrlKey || !event.deltaY || pointer !== null) return;
      event.preventDefault();
      if (event.timeStamp - lastWheel > 180 || wheelDelta * event.deltaY < 0) wheelDelta = 0;
      lastWheel = event.timeStamp;
      wheelDelta += event.deltaMode ? Math.sign(event.deltaY) * 60 : event.deltaY;
      if (Math.abs(wheelDelta) >= 60) {
        step(-Math.sign(wheelDelta));
        wheelDelta = 0;
      }
    }
    function keydown(event) {
      if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      step(event.key === 'ArrowUp' ? -1 : 1);
    }
    const handlers = {
      pointerdown: startDrag, pointermove: drag, pointerup: release,
      pointercancel: release, lostpointercapture: release, wheel: scroll, keydown,
      click: (event) => { if (event.detail === 0) step(1); },
    };
    for (const [name, handler] of Object.entries(handlers)) {
      element.addEventListener(name, handler, { passive: false });
    }
    return () => {
      cancelAnimationFrame(frame);
      for (const sound of sounds) sound.pause();
      for (const [name, handler] of Object.entries(handlers)) {
        element.removeEventListener(name, handler);
      }
    };
  }, [recordRoll]);

  return (
    <section className="yeomju" aria-label="염주">
      <div hidden ref={soundPool}>
        {[0, 1, 2].map((id) => <audio key={id} muted={muted} src={beadSound} preload="auto" />)}
      </div>
      <button ref={wheel} type="button" className="yeomju__wheel"
        aria-label="염주 한 알 넘기기" aria-describedby="yeomju-help">
        {positions.map((slot) => (
          <span key={slot} className="yeomju__bead" aria-hidden="true" />
        ))}
      </button>
      <div className="yeomju__stats">
        <p className="welcome__count" role="status">굴린 염주 <strong>{count}</strong>알</p>
        <p className="welcome__speed">굴림 속도 · 초당 {speed}알</p>
      </div>
      <p id="yeomju-help">위아래로 끌거나 휠을 굴려보세요.</p>
    </section>
  );
}
