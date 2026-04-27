import { useState, useEffect, useCallback } from 'react';

type Mode = 'work' | 'break' | 'longbreak';

const MODES = {
  work: { label: 'Focus Time', duration: 25 * 60, emoji: '🎯' },
  break: { label: 'Short Break', duration: 5 * 60, emoji: '☕' },
  longbreak: { label: 'Long Break', duration: 15 * 60, emoji: '🌿' },
};

export default function App() {
  const [mode, setMode] = useState<Mode>('work');
  const [timeLeft, setTimeLeft] = useState(MODES.work.duration);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  const progress = 1 - timeLeft / MODES[mode].duration;
  const circumference = 2 * Math.PI * 110;

  const reset = useCallback((newMode: Mode = mode) => {
    setIsRunning(false);
    setTimeLeft(MODES[newMode].duration);
  }, [mode]);

  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    reset(newMode);
  };

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          if (mode === 'work') setSessions(s => s + 1);
          new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg').play().catch(() => {});
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, mode]);

  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');

  return (
    <>
      <style>{`
        html, body, #root {
          margin: 0; padding: 0;
          min-height: 100vh;
          background: linear-gradient(160deg, #0f0c29, #302b63, #24243e);
          font-family: 'Inter', sans-serif;
        }

        * { box-sizing: border-box; }

        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          color: white;
        }

        .title {
          font-size: 32px;
          font-weight: 800;
          margin-bottom: 8px;
          letter-spacing: -1px;
        }

        .subtitle {
          color: rgba(255,255,255,0.4);
          font-size: 14px;
          margin-bottom: 36px;
        }

        .mode-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 40px;
          background: rgba(255,255,255,0.06);
          padding: 6px;
          border-radius: 16px;
          border: 1px solid rgba(255,255,255,0.1);
        }

        .mode-tab {
          padding: 8px 20px;
          border-radius: 10px;
          border: none;
          background: none;
          color: rgba(255,255,255,0.5);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .mode-tab.active {
          background: rgba(255,255,255,0.15);
          color: white;
        }

        .timer-card {
          background: rgba(255,255,255,0.06);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 32px;
          padding: 48px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          min-width: 340px;
        }

        .ring-container {
          position: relative;
          width: 260px;
          height: 260px;
        }

        .ring-svg {
          transform: rotate(-90deg);
        }

        .ring-bg {
          fill: none;
          stroke: rgba(255,255,255,0.08);
          stroke-width: 10;
        }

        .ring-fill {
          fill: none;
          stroke: #a78bfa;
          stroke-width: 10;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.5s ease;
        }

        .timer-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
        }

        .timer-emoji {
          font-size: 32px;
          margin-bottom: 8px;
        }

        .timer-digits {
          font-size: 56px;
          font-weight: 800;
          letter-spacing: -2px;
          line-height: 1;
        }

        .timer-mode-label {
          font-size: 13px;
          color: rgba(255,255,255,0.4);
          margin-top: 6px;
        }

        .controls {
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .btn-reset {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.15);
          background: rgba(255,255,255,0.08);
          color: white;
          font-size: 18px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn-reset:hover {
          background: rgba(255,255,255,0.15);
        }

        .btn-main {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: none;
          background: linear-gradient(135deg, #a78bfa, #7c3aed);
          color: white;
          font-size: 28px;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(124,58,237,0.5);
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn-main:hover {
          transform: scale(1.05);
          box-shadow: 0 6px 28px rgba(124,58,237,0.6);
        }

        .sessions {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .session-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: rgba(255,255,255,0.2);
          transition: background 0.3s;
        }

        .session-dot.done {
          background: #a78bfa;
        }

        .sessions-label {
          font-size: 12px;
          color: rgba(255,255,255,0.4);
          margin-left: 8px;
        }
      `}</style>

      <div className="app">
        <div className="title">🍅 Pomodoro</div>
        <div className="subtitle">Stay focused, one session at a time</div>

        <div className="mode-tabs">
          {(Object.keys(MODES) as Mode[]).map(m => (
            <button
              key={m}
              className={`mode-tab${mode === m ? ' active' : ''}`}
              onClick={() => switchMode(m)}
            >
              {MODES[m].emoji} {MODES[m].label}
            </button>
          ))}
        </div>

        <div className="timer-card">
          <div className="ring-container">
            <svg className="ring-svg" width="260" height="260" viewBox="0 0 260 260">
              <circle className="ring-bg" cx="130" cy="130" r="110" />
              <circle
                className="ring-fill"
                cx="130" cy="130" r="110"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
              />
            </svg>
            <div className="timer-text">
              <div className="timer-emoji">{MODES[mode].emoji}</div>
              <div className="timer-digits">{minutes}:{seconds}</div>
              <div className="timer-mode-label">{MODES[mode].label}</div>
            </div>
          </div>

          <div className="controls">
            <button className="btn-reset" onClick={() => reset()} title="Reset">↺</button>
            <button className="btn-main" onClick={() => setIsRunning(r => !r)}>
              {isRunning ? '⏸' : '▶'}
            </button>
            <button className="btn-reset" title="Skip" onClick={() => {
              const next: Mode = mode === 'work' ? (sessions % 4 === 3 ? 'longbreak' : 'break') : 'work';
              switchMode(next);
            }}>⏭</button>
          </div>

          <div className="sessions">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`session-dot${i < sessions % 4 || (sessions % 4 === 0 && sessions > 0 && i === 3) ? ' done' : ''}`} />
            ))}
            <span className="sessions-label">{sessions} sessions completed</span>
          </div>
        </div>
      </div>
    </>
  );
}