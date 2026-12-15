const STYLE_ID = 'viz-unity-shared-styles';

const CSS = `
.uviz-root,
.uviz-root * {
  box-sizing: border-box;
}

.uviz-root {
  --uviz-bg: var(--sl-color-bg, #ffffff);
  --uviz-surface: var(--sl-color-gray-6, #f6f8fb);
  --uviz-surface-alt: #edf1f7;
  --uviz-text: var(--sl-color-text, #18202c);
  --uviz-muted: #4a5568;
  --uviz-border: var(--sl-color-hairline, var(--sl-color-gray-5, #d2dae6));
  --uviz-accent: var(--sl-color-accent, #2563eb);
  --uviz-accent-fg: #ffffff;
  --uviz-accent-soft: rgba(37, 99, 235, 0.12);
  --uviz-focus: #2563eb;

  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  background: var(--uviz-bg);
  color: var(--uviz-text);
  border: 1px solid var(--uviz-border);
  border-radius: 12px;
  font-family: system-ui, -apple-system, "Segoe UI", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", sans-serif;
  font-size: 14px;
  line-height: 1.55;
  display: flex;
  flex-direction: column;
}

.uviz-root[data-uviz-theme="dark"] {
  --uviz-bg: var(--sl-color-bg, #14171f);
  --uviz-surface: var(--sl-color-gray-6, #1d222e);
  --uviz-surface-alt: #252b3b;
  --uviz-text: var(--sl-color-text, #eef2f8);
  --uviz-muted: #a8b3c7;
  --uviz-border: var(--sl-color-hairline, var(--sl-color-gray-5, #333c4f));
  --uviz-accent: var(--sl-color-accent, #60a5fa);
  --uviz-accent-fg: #0d1320;
  --uviz-accent-soft: rgba(96, 165, 250, 0.18);
  --uviz-focus: #93c5fd;
}

.uviz-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  background: var(--uviz-surface);
  border-bottom: 1px solid var(--uviz-border);
}

.uviz-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--uviz-text);
}

.uviz-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: var(--uviz-surface);
  border-bottom: 1px solid var(--uviz-border);
}

.uviz-toolbar:empty {
  display: none;
}

.uviz-control-group {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  max-width: 100%;
}

.uviz-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--uviz-muted);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.uviz-range {
  width: 120px;
  max-width: 100%;
  min-height: 48px;
  accent-color: var(--uviz-accent);
  cursor: pointer;
}

.uviz-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 48px;
  min-height: 48px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--uviz-border);
  background: var(--uviz-bg);
  color: var(--uviz-text);
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
  white-space: nowrap;
}

.uviz-btn:hover:not(:disabled):not([aria-pressed="true"]) {
  background: var(--uviz-surface-alt);
  border-color: var(--uviz-accent);
}

.uviz-btn:focus-visible,
.uviz-range:focus-visible,
.uviz-step-dot:focus-visible {
  outline: 2px solid var(--uviz-focus);
  outline-offset: 2px;
}

.uviz-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.uviz-btn[aria-pressed="true"],
.uviz-btn.uviz-btn-active {
  background: var(--uviz-accent);
  color: var(--uviz-accent-fg);
  border-color: var(--uviz-accent);
}

.uviz-btn[aria-pressed="true"]:hover:not(:disabled) {
  filter: brightness(1.08);
}

.uviz-stage {
  position: relative;
  width: 100%;
  height: clamp(260px, 50vw, 400px);
  overflow: hidden;
  background: var(--uviz-surface);
}

.uviz-stage-auto {
  height: auto;
  min-height: 240px;
}

.uviz-stage canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.uviz-stage svg.uviz-svg {
  display: block;
  width: 100%;
  max-width: 780px;
  height: auto;
  margin: 0 auto;
}

.uviz-stage-badge {
  position: absolute;
  left: 10px;
  bottom: 10px;
  z-index: 2;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: color-mix(in srgb, var(--uviz-bg) 86%, transparent);
  color: var(--uviz-text);
  border: 1px solid var(--uviz-border);
  pointer-events: none;
  max-width: calc(100% - 20px);
}

.uviz-fallback-note {
  padding: 6px 12px;
  font-size: 12px;
  color: var(--uviz-muted);
  background: var(--uviz-surface-alt);
  border-top: 1px solid var(--uviz-border);
}

.uviz-readout {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  padding: 10px 12px;
  background: var(--uviz-surface);
  border-top: 1px solid var(--uviz-border);
  font-size: 13px;
}

.uviz-readout:empty {
  display: none;
}

.uviz-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  border-radius: 6px;
  background: var(--uviz-bg);
  border: 1px solid var(--uviz-border);
  font-size: 12.5px;
  max-width: 100%;
  overflow-wrap: anywhere;
}

.uviz-chip-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}

.uviz-swatch {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  flex: 0 0 auto;
}

.uviz-caption {
  padding: 12px 14px;
  background: var(--uviz-bg);
  border-top: 1px solid var(--uviz-border);
  min-height: 76px;
}

.uviz-caption-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.uviz-step-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  background: var(--uviz-accent-soft);
  color: var(--uviz-accent);
}

.uviz-step-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--uviz-text);
}

.uviz-step-body {
  margin: 0;
  font-size: 13.5px;
  color: var(--uviz-text);
  line-height: 1.65;
}

.uviz-player {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  background: var(--uviz-surface);
  border-top: 1px solid var(--uviz-border);
}

.uviz-player-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.uviz-player-progress {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.uviz-step-dot {
  flex: 0 0 48px;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.uviz-step-dot-inner {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  border: 2px solid var(--uviz-border);
  background: var(--uviz-bg);
  transition: transform 120ms ease, background-color 120ms ease, border-color 120ms ease;
}

.uviz-step-dot[aria-current="step"] .uviz-step-dot-inner {
  background: var(--uviz-accent);
  border-color: var(--uviz-accent);
  transform: scale(1.2);
}

.uviz-step-counter {
  font-size: 13px;
  font-weight: 700;
  color: var(--uviz-muted);
  margin-left: 4px;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 480px) {
  .uviz-header,
  .uviz-toolbar,
  .uviz-readout,
  .uviz-player {
    padding: 8px 10px;
  }

  .uviz-caption {
    padding: 10px;
  }

  .uviz-btn {
    padding: 6px 10px;
    font-size: 12.5px;
  }

  .uviz-step-dot {
    width: 34px;
    min-width: 34px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .uviz-btn,
  .uviz-step-dot-inner {
    transition: none;
  }
}
`;

export function ensureVizStyles(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}
