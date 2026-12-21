import { useEffect, useRef, useState } from 'react';
import './css/SoundDrawer.css';

function Speaker({ muted }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9h4l5-4v14l-5-4H3z" />
      {muted ? <path d="m16 9 6 6m0-6-6 6" /> : <path d="M16 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
    </svg>
  );
}

export default function SoundDrawer({ muted, onToggle }) {
  const [open, setOpen] = useState(false);
  const drawer = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!drawer.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div className="sound" ref={drawer}>
      <button className="sound__trigger" type="button" ref={trigger}
        aria-label="소리 설정" aria-expanded={open} aria-controls="sound-panel"
        onClick={() => setOpen(!open)}>
        <Speaker muted={muted.chant && muted.background && muted.effects} />
      </button>
      <div id="sound-panel" className="sound__panel" inert={!open}>
        {Object.entries({ chant: '염불', background: '배경', effects: '효과음' }).map(([key, label]) => (
          <button key={key} type="button" aria-label={label + ' 음소거'}
            aria-pressed={muted[key]} onClick={() => onToggle(key)}
            title={{ chant: '반야심경', background: '바람·풍경 소리', effects: '목탁·염주 소리' }[key]}>
            <Speaker muted={muted[key]} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
