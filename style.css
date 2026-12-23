:root {
  --bg: #05060c;
  --panel: rgba(11, 14, 28, 0.92);
  --cyan: #22e6ff;
  --pink: #ff2e93;
  --yellow: #ffd426;
  --text: #eef4ff;
  --muted: #b9c5df;
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-right: env(safe-area-inset-right, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-left: env(safe-area-inset-left, 0px);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  overflow: hidden;
  overscroll-behavior: none;
  -webkit-tap-highlight-color: transparent;
}

.app {
  position: relative;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background:
    radial-gradient(circle at 25% 20%, rgba(34, 230, 255, 0.14), transparent 45%),
    radial-gradient(circle at 80% 75%, rgba(255, 46, 147, 0.14), transparent 45%),
    var(--bg);
}

.game-canvas {
  display: block;
  width: 100%;
  height: 100%;
  touch-action: none;
}

/* Оверлей меню */
.overlay {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: none;
  align-items: center;
  justify-content: center;
  padding:
    calc(12px + var(--safe-top))
    calc(12px + var(--safe-right))
    calc(12px + var(--safe-bottom))
    calc(12px + var(--safe-left));
  background: rgba(4, 6, 12, 0.72);
  backdrop-filter: blur(6px);
}

.overlay.is-active {
  display: flex;
}

.neon-card {
  width: min(760px, 100%);
  max-height: calc(100dvh - 24px - var(--safe-top) - var(--safe-bottom));
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: clamp(18px, 4vw, 42px) clamp(16px, 4.5vw, 44px);
  border-radius: 24px;
  background: var(--panel);
  border: 1.5px solid rgba(34, 230, 255, 0.55);
  box-shadow:
    0 0 22px rgba(34, 230, 255, 0.25),
    inset 0 0 24px rgba(255, 46, 147, 0.12);
  text-align: center;
}

.edition {
  margin: 0 0 6px;
  font-size: clamp(11px, 2vw, 14px);
  letter-spacing: 0.24em;
  color: var(--cyan);
  font-weight: 700;
}

.title {
  margin: 0;
  font-size: clamp(28px, 7.5vw, 64px);
  line-height: 1.05;
  letter-spacing: 0.08em;
  text-shadow: 0 0 18px rgba(34, 230, 255, 0.55);
}

.subtitle {
  margin: clamp(10px, 2vw, 18px) auto 0;
  max-width: 560px;
  font-size: clamp(13px, 3.3vw, 18px);
  line-height: 1.4;
  color: var(--muted);
}

.record {
  margin: clamp(12px, 2.2vw, 22px) 0 clamp(14px, 2.6vw, 26px);
  font-size: clamp(14px, 3.6vw, 20px);
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--yellow);
}

/* Кнопки меню: сетка на ПК, компактный столбик на телефоне */
.menu-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(10px, 2vw, 16px);
  max-width: 560px;
  margin: 0 auto;
}

.btn {
  appearance: none;
  border: 2px solid currentColor;
  border-radius: 999px;
  padding: clamp(11px, 2.2vh, 16px) clamp(14px, 3vw, 24px);
  min-height: 46px;
  background: rgba(10, 14, 28, 0.85);
  font-size: clamp(12px, 3.2vw, 15px);
  font-weight: 800;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.15s ease;
}

.btn:active {
  transform: scale(0.97);
}

.btn-cyan {
  color: var(--cyan);
  box-shadow: 0 0 14px rgba(34, 230, 255, 0.35);
}

.btn-pink {
  color: var(--pink);
  box-shadow: 0 0 14px rgba(255, 46, 147, 0.35);
}

.btn-yellow {
  color: var(--yellow);
  box-shadow: 0 0 14px rgba(255, 212, 38, 0.35);
}

.btn-wide {
  grid-column: 1 / -1;
  justify-self: center;
  min-width: min(320px, 100%);
}

/* HUD */
.hud {
  position: fixed;
  top: calc(10px + var(--safe-top));
  left: calc(10px + var(--safe-left));
  right: calc(10px + var(--safe-right));
  z-index: 10;
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  pointer-events: none;
}

.hud.is-visible {
  display: flex;
}

.hud-pill,
.hud-btn {
  pointer-events: auto;
  border-radius: 999px;
  padding: 7px 12px;
  font-size: 12px;
  font-weight: 700;
  background: rgba(10, 14, 28, 0.82);
  border: 1px solid rgba(34, 230, 255, 0.45);
  color: var(--text);
}

.hud-btn {
  cursor: pointer;
}

/* Сенсорное управление */
.touch-controls {
  position: fixed;
  left: calc(12px + var(--safe-left));
  right: calc(12px + var(--safe-right));
  bottom: calc(12px + var(--safe-bottom));
  z-index: 10;
  display: none;
  align-items: flex-end;
  justify-content: space-between;
  pointer-events: none;
}

.touch-controls.is-visible {
  display: flex;
}

.touch-pad {
  position: relative;
  width: 132px;
  height: 132px;
  pointer-events: auto;
}

.pad-btn {
  position: absolute;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid rgba(34, 230, 255, 0.6);
  background: rgba(12, 18, 36, 0.85);
  color: var(--cyan);
  font-size: 14px;
  touch-action: none;
}

.pad-up { top: 0; left: 44px; }
.pad-down { bottom: 0; left: 44px; }
.pad-left { top: 44px; left: 0; }
.pad-right { top: 44px; right: 0; }

.pulse-btn {
  pointer-events: auto;
  width: 96px;
  height: 96px;
  border-radius: 999px;
  border: 2px solid var(--pink);
  background: rgba(255, 46, 147, 0.18);
  color: var(--text);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  box-shadow: 0 0 18px rgba(255, 46, 147, 0.45);
  touch-action: none;
}

/* Мобильный портрет */
@media (max-width: 640px) {
  .neon-card {
    border-radius: 20px;
    padding: 18px 16px;
  }

  .menu-actions {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .btn-wide {
    width: 100%;
    min-width: 0;
  }
}

/* Короткие экраны (например, ландшафт на телефоне) */
@media (max-height: 520px) {
  .subtitle {
    display: none;
  }

  .neon-card {
    padding: 14px 18px;
  }
}
