const MAX_GAP = 1000;
const START_HITS = 10;
const SLOWDOWN = 1.5;
const FADE_MS = 1500;

export default function createSutraPlayer(audio) {
  let context;
  let gain;
  let idleTimer;
  let stopTimer;
  let count = 0;
  let firstHit = 0;
  let lastHit = 0;
  let beat = 0;
  let recentGap = 0;

  function reset() {
    clearTimeout(idleTimer);
    clearTimeout(stopTimer);
    stopTimer = null;
    count = 0;
    audio.pause();
    if (audio.currentTime > 0) audio.currentTime = 0;
  }

  function ramp(target, ms) {
    const now = context.currentTime;
    const current = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(current, now);
    gain.linearRampToValueAtTime(target, now + ms / 1000);
  }

  function fadeOut() {
    // 느린 타격이 계속돼도 페이드 종료 시점은 미루지 않는다.
    if (stopTimer != null || audio.paused) return;
    ramp(0, FADE_MS);
    stopTimer = setTimeout(reset, FADE_MS);
  }

  async function start() {
    try {
      if (!context) {
        context = new AudioContext();
        const node = context.createGain();
        context.createMediaElementSource(audio).connect(node).connect(context.destination);
        gain = node.gain;
      }
      gain.cancelScheduledValues(context.currentTime);
      gain.setValueAtTime(1, context.currentTime);
      await Promise.all([context.resume(), audio.play()]);
    } catch (error) {
      if (error.name !== 'AbortError') {
        reset();
        console.error('반야심경을 재생하지 못했습니다.', error);
      }
    }
  }

  function hit() {
    const now = performance.now();
    const gap = now - lastHit;
    lastHit = now;

    if (audio.paused) {
      if (gap > MAX_GAP) count = 0;
      if (count === 0) firstHit = now;
      if (++count < START_HITS) return;
      beat = (now - firstHit) / (START_HITS - 1);
      recentGap = beat;
      count = 0;
      start();
    } else if (gap > MAX_GAP || gap >= beat * SLOWDOWN) {
      fadeOut();
      return;
    } else {
      // 더 빠른 박자에 적응하되 느린 타격이 기준을 계속 늦추지 않게 한다.
      recentGap = recentGap * 0.8 + gap * 0.2;
      beat = Math.min(beat, recentGap);
      if (stopTimer != null) {
        clearTimeout(stopTimer);
        stopTimer = null;
        ramp(1, 250);
      }
    }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(fadeOut, MAX_GAP);
  }

  audio.addEventListener('ended', reset);
  return {
    hit,
    reset,
    dispose() {
      audio.removeEventListener('ended', reset);
      reset();
      context?.close();
    },
  };
}
