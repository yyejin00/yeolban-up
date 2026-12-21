import { useEffect, useRef, useState } from 'react';
import wind from './assets/wind.mp3';
import chime from './assets/chime.mp3';

async function loadSound(context, url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`배경음 요청 실패: ${response.status}`);
  return context.decodeAudioData(await response.arrayBuffer());
}

function createAmbience(context, muted) {
  const controller = new AbortController();
  const { signal } = controller;
  const sources = new Set();
  const output = context.createGain();
  // 음소거를 바꿔도 진행 중인 페이드의 음량 곡선은 유지한다.
  const fade = context.createGain();
  fade.connect(output);
  output.gain.value = muted ? 0 : 1;
  output.connect(context.destination);
  const deadline = performance.now() + 6000;
  const windStart = () => context.currentTime + Math.max(0, deadline - performance.now()) / 1000;

  function play(buffer, time, volume, loop = false) {
    const source = context.createBufferSource();
    const gain = context.createGain();
    gain.gain.value = volume;
    source.buffer = buffer;
    source.loop = loop;
    source.connect(gain).connect(fade);
    sources.add(source);
    source.addEventListener('ended', () => sources.delete(source));
    source.start(time);
    return source;
  }

  function reportError(error) {
    if (!signal.aborted) console.error('배경음을 불러오지 못했습니다.', error);
  }

  loadSound(context, wind, signal).then((buffer) => {
    if (!signal.aborted) play(buffer, windStart(), 0.65, true);
  }).catch(reportError);

  loadSound(context, chime, signal).then((buffer) => {
    function schedule(first = false) {
      if (signal.aborted) return;
      const delay = first ? 2 + Math.random() * 3 : 10 + Math.random() * 10;
      play(buffer, windStart() + delay, 0.75).onended = () => schedule();
    }
    schedule(true);
  }).catch(reportError);

  function ramp(target, seconds) {
    const now = context.currentTime;
    const gain = fade.gain;
    const current = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(current, now);
    gain.linearRampToValueAtTime(target, now + seconds);
  }

  function stop() {
    controller.abort();
    output.disconnect();
    for (const source of sources) {
      source.onended = null;
      source.stop();
    }
    sources.clear();
  }

  return { output, stop, ramp, deadline };
}

export default function useAmbience(muted, onIdle) {
  const audio = useRef(null);
  const player = useRef(null);
  const idleTimer = useRef(null);
  const stopTimer = useRef(null);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (player.current) player.current.output.gain.value = muted ? 0 : 1;
  }, [muted]);

  useEffect(() => () => {
    clearTimeout(idleTimer.current);
    clearTimeout(stopTimer.current);
    player.current?.stop();
    audio.current?.close();
    audio.current = null;
    player.current = null;
  }, []);

  function prepare() {
    if (!window.AudioContext) return;
    audio.current ??= new AudioContext();
    if (audio.current.state !== 'running') audio.current.resume().catch(console.error);
  }

  function start() {
    prepare();
    if (audio.current) player.current ??= createAmbience(audio.current, muted);
    clearTimeout(idleTimer.current);
    if (stopTimer.current != null) {
      clearTimeout(stopTimer.current);
      stopTimer.current = null;
      player.current?.ramp(1, 0.25);
      setFading(false);
    }
    // 무음이나 오디오 미지원 환경에서도 그림은 같은 시간에 사라진다.
    idleTimer.current = setTimeout(() => {
      if (player.current && performance.now() < player.current.deadline) {
        reset();
        return;
      }
      setFading(true);
      player.current?.ramp(0, 1.5);
      stopTimer.current = setTimeout(reset, 1500);
    }, 5000);
  }

  function reset() {
    clearTimeout(idleTimer.current);
    clearTimeout(stopTimer.current);
    stopTimer.current = null;
    setFading(false);
    onIdle();
    player.current?.stop();
    player.current = null;
  }

  return { prepare, start, reset, fading };
}
