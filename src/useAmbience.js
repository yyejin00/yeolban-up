import { useEffect, useRef } from 'react';
import wind from './assets/wind.mp3';
import chime from './assets/chime.mp3';

async function loadSound(context, url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`배경음 요청 실패: ${response.status}`);
  return context.decodeAudioData(await response.arrayBuffer());
}

function createAmbience(context, muted) {
  const output = context.createGain();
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
    source.connect(gain).connect(output);
    source.start(time);
    return source;
  }

  loadSound(context, wind).then((buffer) => {
    if (context.state !== 'closed') play(buffer, windStart(), 0.65, true);
  }).catch(console.error);

  loadSound(context, chime).then((buffer) => {
    function schedule() {
      if (context.state === 'closed') return;
      const next = windStart() + 45 + Math.random() * 45;
      play(buffer, next, 0.35).onended = schedule;
    }
    schedule();
  }).catch(console.error);

  return { context, output };
}

export default function useAmbience(muted) {
  const audio = useRef(null);
  const player = useRef(null);

  useEffect(() => {
    if (player.current) player.current.output.gain.value = muted ? 0 : 1;
  }, [muted]);

  useEffect(() => () => {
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
  }

  return { prepare, start };
}
