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
