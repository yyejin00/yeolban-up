# 열반업 코드 리뷰와 심화 학습 요청

React를 배우는 개발자에게 코드 리뷰를 해주는 시니어 프론트엔드 개발자 역할을 해줘. 아래에 첨부한 실제 변경 내역을 읽고 내가 구현 원리를 이해한 뒤 직접 개선할 수 있도록 도와줘. 먼저 설명하고, 내가 요청하기 전까지 파일을 수정하지 마.

## 프로젝트와 목적

열반업은 화가 나거나 잠깐 쉬고 싶을 때 링크를 열어 목탁을 두드리거나 염주를 굴리는 모바일 중심 웹앱이다. React, JavaScript/JSX, Vite 프리렌더, Node.js 24, pnpm, Web Audio API를 쓴다. 입력이 바로 반응하고 소리와 화면이 자연스럽게 이어지는 것이 중요하다. 음소거 설정은 localStorage에 저장하고, 목탁과 염주 횟수는 아직 React 상태로만 관리한다.

## 이번 작업의 변화

비교 기준은 Git 커밋 f6928a5이다. 아래 표에 작업 중간의 시행착오도 별도로 적었다.

| 영역 | 변경 전 | 현재 구현과 의도 |
| --- | --- | --- |
| 초기화 | 새로고침으로 두 횟수가 함께 사라짐 | App.jsx의 resetActivity에서 현재 활동의 카운트와 속도만 초기화. 공통 배경음은 정지. 목탁에서는 독경과 타격음까지 초기화하고 염주에서는 key를 바꿔 동작과 잔향을 정리 |
| 화면 피드백 | 초기화 UI 없음. 첫 시도에서는 흰 레이어의 z-index가 -1이어서 배경만 하얘짐 | z-index 10의 흰 레이어가 전체 화면을 덮은 뒤 1.4초간 사라짐. 토스트는 11로 두고 2.8초 뒤 제거. 반복 클릭하면 resetId로 효과와 타이머를 다시 시작 |
| 풍경 | 바람이 시작된 뒤 45~90초 대기, 게인 0.35 | 바람은 첫 조작 6초 뒤, 첫 풍경은 그로부터 2~5초 뒤 재생. 이후 풍경이 끝나면 10~20초 대기. 게인 0.75 |
| 음소거 | 목탁과 염주에도 muted.background를 사용해 배경을 끄면 효과음도 꺼짐 | muted.chant, muted.background, muted.effects로 분리. 기존 설정에 effects가 없으면 효과음 켜짐 |
| 예약 정리 | 출력 노드만 제어하고 이전 예약을 취소할 방법이 부족함 | AbortController로 다운로드를 중단하고 디코딩 후에도 취소 여부를 확인. Set으로 재생 중이거나 예약된 소스를 관리하고 stop에서 onended를 해제해 재예약 방지 |
| 불상 | 표시 기능 없음. 첫 구현에서는 한 번 나타나면 수동 초기화까지 유지 | 같은 활동에서 1초 이하 간격으로 10초 이상 입력하면 그림을 2초간 불투명도 60%까지 표시 |
| 미사용 처리 | 중간 구현에서는 오디오 재생기 내부에만 타이머가 있었음 | useAmbience에서 마지막 조작 5초 후 그림과 바람·풍경을 함께 1.5초간 페이드아웃. 도중 재입력 시 0.25초간 복귀. 완료 후에는 처음부터 다시 집계. 횟수는 유지. 독경은 별도의 박자 규칙 적용 |

## 검증한 범위

- 코드 검사와 프리렌더 포함 빌드 통과. Edge 모바일 크기에서 개별 초기화, 흰색 전환, 토스트, 음소거 분리, 풍경 반복과 배경음 정지 확인.
- 마지막 불상 테스트는 Edge에서 프로그래밍 방식으로 클릭했다. 두 화면에서 중간 불투명도 약 0.24~0.25와 최종 제거를 확인했다. 배경 음소거 중 염주 재입력 시 0.6으로 복귀했다. 실제 iPhone Safari 터치와 음향은 미검증이다.

## 리뷰해 줬으면 하는 순서

1. 먼저 한 번의 입력이 App.jsx, Yeomju.jsx, useAmbience.js, createSutraPlayer.js, App.css로 전달되는 경로를 그려줘. 마지막 입력 후 0초, 5초, 5.7초 재입력, 6.5초까지 미입력의 두 갈래를 시간표로 설명해 줘.
2. 변경 전후 핵심 코드를 짧게 인용하고 각 기능의 문제, 원인, 선택한 방법, 대안, 검증 방법을 설명해 줘. 특히 useState와 useRef의 역할, 타이머 클로저와 정리, React key 재마운트의 비용, CSS transition과 animation의 차이를 다뤄줘.
3. Web Audio의 source → 개별 gain → fade → output → destination 흐름을 설명해 줘. 음소거와 페이드가 동시에 발생할 때, 초기화 직후 fetch나 decodeAudioData가 완료될 때, 풍경이 페이드 도중 시작될 때 생길 수 있는 문제를 점검해 줘.
4. 실제 버그와 잠재 위험을 구분해서 재현 순서와 우선순위를 제시해 줘. 첫 입력 후 6초 예약과 5초 미사용 규칙, 탭 전환, 접근성 설정, 모바일 Safari, 백그라운드 탭도 포함해 줘.
5. 다음 단계인 각 횟수의 localStorage 저장·복원·개별 초기화를 설계해 줘. 프리렌더 hydration 불일치, 초기값 덮어쓰기, 연타 중 동기 저장 비용을 고려해 줘.
6. 끝에는 내가 스스로 답할 질문 3개와 실제 측정한 결과만 담은 개발 회고 초안을 작성해 줘. 사용자의 심리적 효과나 성능 개선 수치는 추측하지 마.

## 실제 코드 변경 내역

아래 diff에서 빼기 기호는 이전 코드, 더하기 기호는 추가된 코드다. 그림 파일은 src/assets/buddha.png이며 바이너리는 생략했다.

```diff
diff --git a/src/App.css b/src/App.css
index b419c0f..6b9f135 100644
--- a/src/App.css
+++ b/src/App.css
@@ -18,18 +18,103 @@
   background: #42634d;
   color: white;
   font-weight: 700;
 }
 .welcome {
+  isolation: isolate;
   display: flex;
   min-height: 100svh;
   flex-direction: column;
   align-items: center;
   justify-content: center;
-  padding: 2rem 1.5rem;
+  padding: calc(max(1rem, env(safe-area-inset-top)) + 4rem) 1.5rem 2rem;
   text-align: center;
 }
+.welcome__reset {
+  -webkit-tap-highlight-color: transparent;
+  position: absolute;
+  top: max(1rem, env(safe-area-inset-top));
+  left: clamp(12px, 4vw, 32px);
+  min-height: 46px;
+  padding: 0 14px;
+  border: 1px solid #78263338;
+  border-radius: 24px;
+  background: transparent;
+  color: #701f2c;
+  font-size: .9rem;
+  font-weight: 600;
+  cursor: pointer;
+  touch-action: manipulation;
+}
+.welcome__reset:hover,
+.welcome__reset:active {
+  background: #7826330a;
+}
+.welcome__buddha {
+  position: fixed;
+  inset: 0;
+  z-index: -1;
+  pointer-events: none;
+  background: url('./assets/buddha.png') no-repeat;
+  background-size: min(78svh, 56vw) auto;
+  background-position: left -4vw bottom;
+  opacity: .6;
+  animation: reveal-buddha 2s ease-out;
+  transition: opacity .25s linear;
+}
+.welcome__buddha[data-fading="true"] {
+  opacity: 0;
+  transition-duration: 1.5s;
+}
+@keyframes reveal-buddha {
+  from { opacity: 0; }
+  to { opacity: .6; }
+}
+@media (max-width: 760px) {
+  .welcome__buddha {
+    background-size: min(76svh, 118vw) auto;
+    background-position: left -41vw bottom;
+  }
+}
+@media (prefers-reduced-motion: reduce) {
+  .welcome__buddha { animation: none; transition: none; }
+}
+.welcome__flash {
+  position: fixed;
+  inset: 0;
+  z-index: 10;
+  pointer-events: none;
+  background: white;
+  opacity: 0;
+  animation: reset-screen 1.4s ease-out;
+}
+@keyframes reset-screen {
+  0%, 12% { opacity: 1; }
+  100% { opacity: 0; }
+}
+.welcome__toast {
+  position: fixed;
+  inset-inline: 12px;
+  bottom: calc(24px + env(safe-area-inset-bottom));
+  z-index: 11;
+  pointer-events: none;
+}
+.welcome__toast span {
+  display: inline-block;
+  padding: 12px 18px;
+  border-radius: 24px;
+  background: rgb(36 51 41 / 60%);
+  color: white;
+  font-size: .583rem;
+  line-height: 1.5;
+  word-break: keep-all;
+  animation: reset-toast 2.8s ease both;
+}
+@keyframes reset-toast {
+  0%, 6%, 100% { opacity: 0; }
+  16%, 88% { opacity: 1; }
+}
 .welcome__moktak-button {
   padding: 0;
   border: 0;
   border-radius: 1rem;
   background: transparent;
diff --git a/src/App.jsx b/src/App.jsx
index 20357a8..d6900d8 100644
--- a/src/App.jsx
+++ b/src/App.jsx
@@ -1,6 +1,6 @@
-import { useCallback, useState, useRef, useSyncExternalStore } from 'react';
+import { useCallback, useEffect, useState, useRef, useSyncExternalStore } from 'react';
 import SoundDrawer from './SoundDrawer.jsx';
 import createSutraPlayer from './createSutraPlayer.js';
 import moktakImage from './assets/moktak.webp';
 import './App.css';
 import Yeomju from './Yeomju.jsx';
@@ -25,22 +25,25 @@ function readSettings() {
 }

 function parseSettings(value) {
   try {
     const saved = JSON.parse(value);
-    return { chant: saved?.chant === true, background: saved?.background === true };
+    return {
+      chant: saved?.chant === true,
+      background: saved?.background === true,
+      effects: saved?.effects === true,
+    };
   } catch {
-    return { chant: false, background: false };
+    return { chant: false, background: false, effects: false };
   }
 }

 function App() {
   const [mode, setMode] = useState('moktak');
   const saved = useSyncExternalStore(subscribeSettings, readSettings, () => null);
   const [temporary, setTemporary] = useState(null);
   const muted = temporary ?? parseSettings(saved);
-  const ambience = useAmbience(muted.background);

   function toggleMute(channel) {
     const next = { ...muted, [channel]: !muted[channel] };
     try {
       localStorage.setItem('yeolban:muted', JSON.stringify(next));
@@ -50,10 +53,23 @@ function App() {
       setTemporary(next);
     }
   }
   const [beadCount, setBeadCount] = useState(0);
   const [count, setCount] = useState(0);
+  const [resetId, setResetId] = useState(0);
+  const [showBuddha, setShowBuddha] = useState(false);
+  const activity = useRef(null);
+  const ambience = useAmbience(muted.background, () => {
+    activity.current = null;
+    setShowBuddha(false);
+  });
+  const [showToast, setShowToast] = useState(false);
+  useEffect(() => {
+    if (!resetId) return;
+    const timer = setTimeout(() => setShowToast(false), 2800);
+    return () => clearTimeout(timer);
+  }, [resetId]);
   const [speed, recordHit, resetHits] = useInputRate();
   const audioRef = useRef(null);
   const sutraRef = useRef(null);
   const moktakRef = useRef(null);

@@ -64,19 +80,51 @@ function App() {
       player.dispose();
       sutraRef.current = null;
     };
   }, []);

+  function recordActivity() {
+    ambience.start();
+    if (showBuddha) return;
+
+    const now = performance.now();
+    const previous = activity.current;
+    if (!previous || previous.mode !== mode || now - previous.last > 1000) {
+      activity.current = { mode, start: now, last: now };
+      return;
+    }
+    previous.last = now;
+    if (now - previous.start >= 10000) setShowBuddha(true);
+  }
+
+  function resetActivity() {
+    ambience.reset();
+    if (mode === 'moktak') {
+      const audio = audioRef.current;
+      if (audio) {
+        audio.pause();
+        audio.currentTime = 0;
+      }
+      setCount(0);
+      resetHits();
+      sutraRef.current?.reset();
+    } else {
+      setBeadCount(0);
+    }
+    setResetId((id) => id + 1);
+    setShowToast(true);
+  }
+
   function switchToYeomju() {
     // 첫 구슬 이동은 애니메이션 중 발생하므로 탭할 때 오디오를 먼저 활성화한다.
     ambience.prepare();
     resetHits();
     setMode('yeomju');
   }

   function handleMoktakClick() {
-    ambience.start();
+    recordActivity();
     setCount((previousCount) => previousCount + 1);
     recordHit(1);
     sutraRef.current?.hit();

     const pulse = moktakRef.current?.getAnimations?.().find(
@@ -90,29 +138,38 @@ function App() {
     const audio = audioRef.current;
     if (!audio) return;

     audio.currentTime = 0;
     audio.play().catch((error) => {
-      console.error('목탁 소리를 재생하지 못했습니다.', error);
+      if (error.name !== 'AbortError') console.error('목탁 소리를 재생하지 못했습니다.', error);
     });
   }

   return (
     <main className="welcome">
+      {showBuddha && <div className="welcome__buddha" data-fading={ambience.fading} aria-hidden="true" />}
+      {resetId > 0 && <div key={resetId} className="welcome__flash" aria-hidden="true" />}
+      <div role="status" aria-atomic="true" className="welcome__toast">
+        {showToast && <span key={resetId}>카운팅이 공(空)으로 되돌아왔습니다.</span>}
+      </div>
+      <button type="button" className="welcome__reset" onClick={resetActivity}
+        title={mode === 'moktak' ? '목탁 횟수 초기화' : '염주 횟수 초기화'}>
+        열반에 이르기
+      </button>
       <SoundDrawer muted={muted} onToggle={toggleMute} />
       <div className="mode-switch" role="group" aria-label="활동 선택">
         <button type="button" aria-pressed={mode === 'moktak'} onClick={() => setMode('moktak')}>목탁</button>
         <button type="button" aria-pressed={mode === 'yeomju'} onClick={switchToYeomju}>염주</button>
       </div>
       {mode === 'yeomju' ? (
-        <Yeomju muted={muted.background} count={beadCount} onRoll={(steps) => {
-          ambience.start();
+        <Yeomju key={`beads-${resetId}`} muted={muted.effects} count={beadCount} onRoll={(steps) => {
+          recordActivity();
           setBeadCount((n) => n + steps);
         }} />
       ) : (
         <>
-          <audio ref={audioRef} muted={muted.background} src="/moctak.wav" preload="auto" />
+          <audio ref={audioRef} muted={muted.effects} src="/moctak.wav" preload="auto" />
           <audio ref={attachSutra} muted={muted.chant} src="/realbanya.mp3" preload="auto" />
           <button
             className="welcome__moktak-button"
             type="button"
             aria-label="목탁 두드리기"
diff --git a/src/SoundDrawer.jsx b/src/SoundDrawer.jsx
index b425a34..f659c3f 100644
--- a/src/SoundDrawer.jsx
+++ b/src/SoundDrawer.jsx
@@ -40,17 +40,17 @@ export default function SoundDrawer({ muted, onToggle }) {
   return (
     <div className="sound" ref={drawer}>
       <button className="sound__trigger" type="button" ref={trigger}
         aria-label="소리 설정" aria-expanded={open} aria-controls="sound-panel"
         onClick={() => setOpen(!open)}>
-        <Speaker muted={muted.chant && muted.background} />
+        <Speaker muted={muted.chant && muted.background && muted.effects} />
       </button>
       <div id="sound-panel" className="sound__panel" inert={!open}>
-        {Object.entries({ chant: '염불', background: '배경' }).map(([key, label]) => (
+        {Object.entries({ chant: '염불', background: '배경', effects: '효과음' }).map(([key, label]) => (
           <button key={key} type="button" aria-label={label + ' 음소거'}
             aria-pressed={muted[key]} onClick={() => onToggle(key)}
-            title={key === 'chant' ? '반야심경' : '목탁·염주·바람·풍경 소리'}>
+            title={{ chant: '반야심경', background: '바람·풍경 소리', effects: '목탁·염주 소리' }[key]}>
             <Speaker muted={muted[key]} />
             {label}
           </button>
         ))}
       </div>
diff --git a/src/createSutraPlayer.js b/src/createSutraPlayer.js
index ac24a51..ad301f0 100644
--- a/src/createSutraPlayer.js
+++ b/src/createSutraPlayer.js
@@ -88,10 +88,11 @@ export default function createSutraPlayer(audio) {
   }

   audio.addEventListener('ended', reset);
   return {
     hit,
+    reset,
     dispose() {
       audio.removeEventListener('ended', reset);
       reset();
       context?.close();
     },
diff --git a/src/useAmbience.js b/src/useAmbience.js
index 1f4b9a0..317495a 100644
--- a/src/useAmbience.js
+++ b/src/useAmbience.js
@@ -1,17 +1,23 @@
-import { useEffect, useRef } from 'react';
+import { useEffect, useRef, useState } from 'react';
 import wind from './assets/wind.mp3';
 import chime from './assets/chime.mp3';

-async function loadSound(context, url) {
-  const response = await fetch(url);
+async function loadSound(context, url, signal) {
+  const response = await fetch(url, { signal });
   if (!response.ok) throw new Error(`배경음 요청 실패: ${response.status}`);
   return context.decodeAudioData(await response.arrayBuffer());
 }

 function createAmbience(context, muted) {
+  const controller = new AbortController();
+  const { signal } = controller;
+  const sources = new Set();
   const output = context.createGain();
+  // 음소거를 바꿔도 진행 중인 페이드의 음량 곡선은 유지한다.
+  const fade = context.createGain();
+  fade.connect(output);
   output.gain.value = muted ? 0 : 1;
   output.connect(context.destination);
   const deadline = performance.now() + 6000;
   const windStart = () => context.currentTime + Math.max(0, deadline - performance.now()) / 1000;

@@ -19,40 +25,71 @@ function createAmbience(context, muted) {
     const source = context.createBufferSource();
     const gain = context.createGain();
     gain.gain.value = volume;
     source.buffer = buffer;
     source.loop = loop;
-    source.connect(gain).connect(output);
+    source.connect(gain).connect(fade);
+    sources.add(source);
+    source.addEventListener('ended', () => sources.delete(source));
     source.start(time);
     return source;
   }

-  loadSound(context, wind).then((buffer) => {
-    if (context.state !== 'closed') play(buffer, windStart(), 0.65, true);
-  }).catch(console.error);
+  function reportError(error) {
+    if (!signal.aborted) console.error('배경음을 불러오지 못했습니다.', error);
+  }
+
+  loadSound(context, wind, signal).then((buffer) => {
+    if (!signal.aborted) play(buffer, windStart(), 0.65, true);
+  }).catch(reportError);

-  loadSound(context, chime).then((buffer) => {
-    function schedule() {
-      if (context.state === 'closed') return;
-      const next = windStart() + 45 + Math.random() * 45;
-      play(buffer, next, 0.35).onended = schedule;
+  loadSound(context, chime, signal).then((buffer) => {
+    function schedule(first = false) {
+      if (signal.aborted) return;
+      const delay = first ? 2 + Math.random() * 3 : 10 + Math.random() * 10;
+      play(buffer, windStart() + delay, 0.75).onended = () => schedule();
     }
-    schedule();
-  }).catch(console.error);
+    schedule(true);
+  }).catch(reportError);
+
+  function ramp(target, seconds) {
+    const now = context.currentTime;
+    const gain = fade.gain;
+    const current = gain.value;
+    gain.cancelScheduledValues(now);
+    gain.setValueAtTime(current, now);
+    gain.linearRampToValueAtTime(target, now + seconds);
+  }

-  return { context, output };
+  function stop() {
+    controller.abort();
+    output.disconnect();
+    for (const source of sources) {
+      source.onended = null;
+      source.stop();
+    }
+    sources.clear();
+  }
+
+  return { output, stop, ramp, deadline };
 }

-export default function useAmbience(muted) {
+export default function useAmbience(muted, onIdle) {
   const audio = useRef(null);
   const player = useRef(null);
+  const idleTimer = useRef(null);
+  const stopTimer = useRef(null);
+  const [fading, setFading] = useState(false);

   useEffect(() => {
     if (player.current) player.current.output.gain.value = muted ? 0 : 1;
   }, [muted]);

   useEffect(() => () => {
+    clearTimeout(idleTimer.current);
+    clearTimeout(stopTimer.current);
+    player.current?.stop();
     audio.current?.close();
     audio.current = null;
     player.current = null;
   }, []);

@@ -63,9 +100,36 @@ export default function useAmbience(muted) {
   }

   function start() {
     prepare();
     if (audio.current) player.current ??= createAmbience(audio.current, muted);
+    clearTimeout(idleTimer.current);
+    if (stopTimer.current != null) {
+      clearTimeout(stopTimer.current);
+      stopTimer.current = null;
+      player.current?.ramp(1, 0.25);
+      setFading(false);
+    }
+    // 무음이나 오디오 미지원 환경에서도 그림은 같은 시간에 사라진다.
+    idleTimer.current = setTimeout(() => {
+      if (player.current && performance.now() < player.current.deadline) {
+        reset();
+        return;
+      }
+      setFading(true);
+      player.current?.ramp(0, 1.5);
+      stopTimer.current = setTimeout(reset, 1500);
+    }, 5000);
+  }
+
+  function reset() {
+    clearTimeout(idleTimer.current);
+    clearTimeout(stopTimer.current);
+    stopTimer.current = null;
+    setFading(false);
+    onIdle();
+    player.current?.stop();
+    player.current = null;
   }

-  return { prepare, start };
+  return { prepare, start, reset, fading };
 }
```

## 변경되지 않은 보조 코드

### src/Yeomju.jsx
```jsx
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

```

### src/useInputRate.js
```js
import { useCallback, useEffect, useRef, useState } from 'react';

// 최근 1초 안에 들어온 입력만 집계하고, 마지막 입력이 만료되면 타이머도 멈춘다.
export default function useInputRate() {
  const [rate, setRate] = useState(0);
  const events = useRef([]);
  const timer = useRef(null);

  const record = useCallback(function update(amount = 0) {
    const now = performance.now();
    const queue = events.current;
    if (amount > 0) queue.push({ time: now, amount });
    while (queue.length && queue[0].time <= now - 1000) queue.shift();
    const nextRate = queue.reduce((sum, event) => sum + event.amount, 0);
    setRate(nextRate);
    clearTimeout(timer.current);
    if (queue.length) {
      timer.current = setTimeout(update, Math.ceil(queue[0].time + 1000 - now));
    }
  }, []);

  const reset = useCallback(() => {
    clearTimeout(timer.current);
    events.current = [];
    setRate(0);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);
  return [rate, record, reset];
}

```
