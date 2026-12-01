// Zenless Zone Zero (H.D.D + Fairy) theme adaptation & motion juice for the git-chopsticks plugin.
// Covers: Composer status pill & recent-commits popover, right-sidebar tab button & guide card,
// right-sidebar overlay (.cxgg-web-overlay), and standalone plugin page ([data-host-extension-page="git-chopsticks"]).
// Features seamless multi-row flowing-light energy beams along the active / filtered Git branch lanes.

const ROOT = 'html:is([data-cx-ext-hdd-fairy-theme-dark],[data-cx-ext-hdd-fairy-theme-light])'
const JUICE = `${ROOT}[data-hf-juice="1"]`
const RB = `${ROOT}[data-hf-panel-rightbar="1"]`
const COMP = `${ROOT}[data-hf-panel-composer="1"]`
const PAGE_HOST = '[data-host-extension-page="git-chopsticks"]'
const VIEW = `:is(${RB} .cxgg-web-overlay, ${ROOT} ${PAGE_HOST})`
const JUICE_VIEW = `:is(${RB}[data-hf-juice="1"] .cxgg-web-overlay, ${JUICE} ${PAGE_HOST})`

export const GIT_CHOPSTICKS_PANEL_CSS = `
/* ===== Preset Token Mapping for git-chopsticks Surfaces ===== */
${VIEW} {
  --hf-gg-bg: #0c0d10;
  --hf-gg-nav: linear-gradient(180deg, #16171c 0%, #111216 100%);
  --hf-gg-nav-solid: #14151a;
  --hf-gg-surface: #181920;
  --hf-gg-input: #0b0c0f;
  --hf-gg-border: #2c2b26;
  --hf-gg-border-strong: #45433b;
  --hf-gg-text: #f4f1e8;
  --hf-gg-muted: #9a968c;
  --hf-gg-hover: rgba(248, 203, 41, 0.1);
  --hf-gg-selected: linear-gradient(90deg, rgba(248, 203, 41, 0.24), rgba(255, 158, 26, 0.08));
  --hf-gg-selected-fg: #fff7dc;
  --hf-gg-accent: #f8cb29;
  --hf-gg-accent-2: #ff9e1a;
  --hf-gg-accent-fg: #161308;
  --hf-gg-accent-fill: linear-gradient(100deg, #ff9e1a 0%, #f8cb29 56%, #eeb418 100%);
  --hf-gg-beam-core: #fff9d6;
  --hf-gg-beam-glow: rgba(248, 203, 41, 0.85);
  --hf-gg-hazard: repeating-linear-gradient(-55deg, #f8cb29 0 6px, #141416 6px 12px);
  --hf-gg-diff-add: rgba(62, 240, 176, 0.12);
  --hf-gg-diff-del: rgba(255, 93, 90, 0.13);
  --hf-gg-radius: 10px 3px 10px 10px;
  --hf-gg-radius-sm: 6px 2px 6px 6px;
  --hf-gg-shadow-key: 0 2px 0 #070709, inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --cxgg-bg: var(--hf-gg-bg) !important;
  --cxgg-surface: var(--hf-gg-nav-solid) !important;
  --cxgg-nav-bg: var(--hf-gg-nav-solid) !important;
  --cxgg-input-bg: var(--hf-gg-input) !important;
  --cxgg-border: var(--hf-gg-border) !important;
  --cxgg-text: var(--hf-gg-text) !important;
  --cxgg-muted: var(--hf-gg-muted) !important;
  --cxgg-row-hover: var(--hf-gg-hover) !important;
  --cxgg-ui-accent: var(--hf-gg-accent) !important;
  --cxgg-ui-selected: rgba(248, 203, 41, 0.18) !important;
  --cxgg-selection-fg: var(--hf-gg-selected-fg) !important;
  --cxgg-diff-add: var(--hf-gg-diff-add) !important;
  --cxgg-diff-del: var(--hf-gg-diff-del) !important;
  --cxgg-amber: #f8cb29 !important;
  --cxgg-lane-amber: #f8cb29 !important;
  --cxgg-blue: #68c5ff !important;
  --cxgg-lane-blue: #68c5ff !important;
  --cxgg-green: #3ef0b0 !important;
  --cxgg-lane-green: #3ef0b0 !important;
  --cxgg-purple: #c59cff !important;
  --cxgg-lane-purple: #c59cff !important;
  --cxgg-red: #ff6b6b !important;
  --cxgg-lane-red: #ff6b6b !important;
  --cxgg-orange: #ff9e1a !important;
  --cxgg-lane-orange: #ff9e1a !important;
  --cxgg-cyan: #58e8ff !important;
  --cxgg-lane-cyan: #58e8ff !important;
  --cxgg-pink: #ff8ad4 !important;
  --cxgg-lane-pink: #ff8ad4 !important;
}

${RB}[data-hf-preset-rightbar="street"] .cxgg-web-overlay,
${ROOT}[data-cx-ext-hdd-fairy-preset="street"] ${PAGE_HOST} {
  --hf-gg-bg: #0c0e12;
  --hf-gg-nav: radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px) 0 0 / 8px 8px, #111318;
  --hf-gg-nav-solid: #111318;
  --hf-gg-surface: #181b23;
  --hf-gg-input: #08090c;
  --hf-gg-border: #2c303a;
  --hf-gg-border-strong: #050507;
  --hf-gg-text: #eef1f6;
  --hf-gg-muted: #9ba2b0;
  --hf-gg-hover: rgba(200, 255, 0, 0.11);
  --hf-gg-selected: linear-gradient(90deg, rgba(200, 255, 0, 0.22), rgba(200, 255, 0, 0.05));
  --hf-gg-selected-fg: #f4ffbf;
  --hf-gg-accent: #c8ff00;
  --hf-gg-accent-2: #7dff3b;
  --hf-gg-accent-fg: #090b05;
  --hf-gg-accent-fill: #c8ff00;
  --hf-gg-beam-core: #f7ffcf;
  --hf-gg-beam-glow: rgba(200, 255, 0, 0.9);
  --hf-gg-hazard: repeating-linear-gradient(-55deg, #c8ff00 0 8px, #0a0b0e 8px 15px);
  --hf-gg-radius: 10px 3px 10px 3px;
  --hf-gg-radius-sm: 6px 2px 6px 2px;
  --hf-gg-shadow-key: 2px 2px 0 #050507;
  --cxgg-ui-selected: rgba(200, 255, 0, 0.16) !important;
  --cxgg-amber: #c8ff00 !important;
  --cxgg-lane-amber: #c8ff00 !important;
}

${RB}[data-hf-preset-rightbar="archive"] .cxgg-web-overlay,
${ROOT}[data-cx-ext-hdd-fairy-preset="archive"] ${PAGE_HOST} {
  --hf-gg-bg: #f8faff;
  --hf-gg-nav: linear-gradient(180deg, #eef2fa 0%, #e7ecf6 100%);
  --hf-gg-nav-solid: #eef2fa;
  --hf-gg-surface: #ffffff;
  --hf-gg-input: #ffffff;
  --hf-gg-border: #cfd7e6;
  --hf-gg-border-strong: #1b2436;
  --hf-gg-text: #14171f;
  --hf-gg-muted: #556070;
  --hf-gg-hover: rgba(36, 85, 231, 0.09);
  --hf-gg-selected: linear-gradient(90deg, rgba(36, 85, 231, 0.16), rgba(36, 85, 231, 0.04));
  --hf-gg-selected-fg: #102a78;
  --hf-gg-accent: #2455e7;
  --hf-gg-accent-2: #00a8ff;
  --hf-gg-accent-fg: #ffffff;
  --hf-gg-accent-fill: linear-gradient(100deg, #1b44c8 0%, #2455e7 56%, #3f72ff 100%);
  --hf-gg-beam-core: #ffffff;
  --hf-gg-beam-glow: rgba(36, 85, 231, 0.72);
  --hf-gg-hazard: repeating-linear-gradient(-55deg, #2455e7 0 7px, #111827 7px 14px);
  --hf-gg-diff-add: rgba(13, 159, 110, 0.14);
  --hf-gg-diff-del: rgba(220, 38, 38, 0.11);
  --hf-gg-radius: 12px;
  --hf-gg-radius-sm: 7px;
  --hf-gg-shadow-key: 0 2px 0 #b8c2d6;
  --cxgg-ui-selected: rgba(36, 85, 231, 0.13) !important;
  --cxgg-amber: #b45309 !important;
  --cxgg-lane-amber: #f59e0b !important;
  --cxgg-blue: #1d4ed8 !important;
  --cxgg-lane-blue: #2563eb !important;
  --cxgg-green: #047857 !important;
  --cxgg-lane-green: #10b981 !important;
  --cxgg-purple: #6d28d9 !important;
  --cxgg-lane-purple: #8b5cf6 !important;
  --cxgg-red: #b91c1c !important;
  --cxgg-lane-red: #ef4444 !important;
  --cxgg-orange: #c2410c !important;
  --cxgg-lane-orange: #f97316 !important;
  --cxgg-cyan: #0e7490 !important;
  --cxgg-lane-cyan: #06b6d4 !important;
  --cxgg-pink: #a21caf !important;
  --cxgg-lane-pink: #d946ef !important;
}

/* ===== 1. Composer Dock Git Pill, Recent Commits Popover & Context Menu ===== */
${COMP} .cxgg-dock-pill {
  position: relative;
  overflow: hidden;
  padding: 2px 10px 2px 4px;
  border: 1px solid var(--hc-dock-border, var(--hf-composer-border-subtle));
  border-radius: 999px;
  background: var(--hc-dock-bg, var(--hf-composer-bg-recessed));
  color: var(--hc-dock-ink, var(--hf-composer-text-primary));
  font-family: var(--hf-font-ui);
  font-weight: 700;
  box-shadow: var(--hf-composer-shadow-key);
  transition: transform 150ms cubic-bezier(0.22, 1.4, 0.36, 1), border-color 150ms ease, box-shadow 150ms ease, background-color 150ms ease, color 150ms ease;
}

${COMP} .cxgg-dock-pill:hover,
${COMP} .cxgg-dock-pill:focus-visible,
${COMP} .cxgg-dock-pill[aria-expanded="true"] {
  background: var(--hc-dock-active-bg, var(--hf-composer-bg-elevated));
  border-color: var(--hc-dock-active-border, var(--hf-composer-accent));
  color: var(--hc-dock-active-ink, var(--hf-composer-accent));
  box-shadow: var(--hc-dock-active-shadow, 0 0 12px color-mix(in srgb, var(--hf-composer-accent) 26%, transparent));
}

${COMP} .cxgg-dock-icon-badge {
  border-radius: 999px;
  background: var(--hf-composer-accent-fill);
  color: var(--hf-composer-accent-contrast);
  box-shadow: 0 0 8px color-mix(in srgb, var(--hf-composer-accent) 36%, transparent);
  transition: transform 160ms cubic-bezier(0.22, 1.4, 0.36, 1), filter 160ms ease;
}

${COMP} .cxgg-dock-pill:hover .cxgg-dock-icon-badge,
${COMP} .cxgg-dock-pill[aria-expanded="true"] .cxgg-dock-icon-badge {
  background: var(--hf-composer-accent-fill);
  filter: brightness(1.08);
  transform: scale(1.06);
}

${COMP} .cxgg-dock-sync {
  padding: 0 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--hf-composer-accent) 16%, transparent);
  color: var(--hf-composer-accent);
  font-family: var(--hf-font-mono);
  font-size: 10.5px;
  font-weight: 800;
}

${COMP} .cxgg-dock-panel {
  border: var(--hc-pop-border, 1px solid var(--hf-composer-accent));
  border-radius: var(--hc-pop-radius, var(--hf-composer-radius-card));
  background: var(--hc-pop-bg, var(--hf-composer-bg-surface));
  box-shadow: var(--hc-pop-shadow, var(--hf-composer-shadow-card));
  color: var(--hc-pop-ink, var(--hf-composer-text-primary));
  font-family: var(--hf-font-ui);
  padding-top: 14px;
}

${COMP} .cxgg-dock-panel::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--hf-composer-hazard-stripe);
  pointer-events: none;
}

${COMP} .cxgg-dock-header {
  padding-bottom: 8px;
  border-bottom: 1px solid var(--hc-pop-rule, var(--hf-composer-border-subtle));
  color: var(--hc-pop-ink, var(--hf-composer-text-primary));
}

${COMP} .cxgg-dock-header strong {
  font-weight: 800;
  letter-spacing: 0.01em;
}

${COMP} .cxgg-dock-branch {
  border: 1px solid color-mix(in srgb, var(--hf-composer-accent) 44%, transparent);
  border-radius: 5px 2px 5px 5px;
  background: color-mix(in srgb, var(--hf-composer-accent) 16%, transparent);
  color: var(--hf-composer-accent);
  font-family: var(--hf-font-mono);
  font-weight: 700;
}

${COMP} .cxgg-dock-sync-label {
  color: var(--hf-composer-success);
  font-family: var(--hf-font-mono);
  font-weight: 700;
}

${COMP} .cxgg-dock-open-graph {
  width: 26px;
  height: 26px;
  border-radius: 7px 2px 7px 7px;
  background: var(--hf-composer-accent-fill);
  color: var(--hf-composer-accent-contrast);
  box-shadow: var(--hf-composer-shadow-key);
  transition: transform 150ms cubic-bezier(0.22, 1.4, 0.36, 1), filter 150ms ease;
}

${COMP} .cxgg-dock-open-graph:hover,
${COMP} .cxgg-dock-open-graph:focus-visible {
  background: var(--hf-composer-accent-fill);
  color: var(--hf-composer-accent-contrast);
  filter: brightness(1.08);
  transform: translateY(-1px);
}

${COMP} .cxgg-dock-dirty {
  margin: 7px 0 4px;
  padding: 4px 8px;
  border-left: 3px solid var(--hf-composer-accent);
  border-radius: 4px;
  background: color-mix(in srgb, var(--hf-composer-accent) 11%, transparent);
  color: var(--hc-pop-label, var(--hf-composer-text-muted));
  font-weight: 700;
}

${COMP} .cxgg-dock-commit {
  position: relative;
  padding: 6px 8px;
  border-left: 2px solid transparent;
  border-radius: 6px 2px 6px 6px;
  transition: transform 140ms cubic-bezier(0.22, 1.4, 0.36, 1), background-color 140ms ease, border-color 140ms ease;
}

${COMP} .cxgg-dock-commit:hover {
  background: color-mix(in srgb, var(--hf-composer-accent) 13%, transparent);
  border-left-color: var(--hf-composer-accent);
  color: var(--hc-pop-ink, var(--hf-composer-text-primary));
  transform: translateX(2px);
}

${COMP} .cxgg-dock-commit-line {
  color: var(--hc-pop-ink, var(--hf-composer-text-primary));
  font-weight: 600;
}

${COMP} .cxgg-dock-ref {
  border: 1px solid color-mix(in srgb, var(--hf-composer-accent) 36%, transparent);
  background: color-mix(in srgb, var(--hf-composer-accent) 14%, transparent);
  color: var(--hf-composer-accent);
  font-family: var(--hf-font-mono);
  font-weight: 700;
}

${COMP} .cxgg-dock-commit-meta {
  color: var(--hc-pop-muted, var(--hf-composer-text-muted));
  font-family: var(--hf-font-mono);
}

${COMP} .cxgg-dock-toast {
  border-radius: 6px 2px 6px 6px;
  background: var(--hf-composer-accent-fill);
  color: var(--hf-composer-accent-contrast);
  font-weight: 800;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.36);
}

${COMP} .cxgg-context-menu {
  border: var(--hc-pop-border, 1px solid var(--hf-composer-accent));
  border-top: 3px solid var(--hf-composer-accent);
  border-radius: 10px 3px 10px 10px;
  background: var(--hc-pop-bg, var(--hf-composer-bg-surface));
  box-shadow: var(--hc-pop-shadow, var(--hf-composer-shadow-card));
  color: var(--hc-pop-ink, var(--hf-composer-text-primary));
  font-family: var(--hf-font-ui);
}

${COMP} .cxgg-context-item {
  border-left: 2px solid transparent;
  border-radius: 5px;
  font-weight: 600;
  transition: background-color 120ms ease, border-color 120ms ease, transform 120ms ease;
}

${COMP} .cxgg-context-item:hover {
  background: color-mix(in srgb, var(--hf-composer-accent) 16%, transparent);
  border-left-color: var(--hf-composer-accent);
  transform: translateX(2px);
}

/* ===== 2. Right Sidebar Tab Button & Start Guide Entry ===== */
${RB} [data-cx-git-graph-tab-btn] {
  position: relative;
  width: 28px;
  height: 26px;
  border-radius: var(--hf-rb-tab-radius, 7px 2px 7px 7px);
  color: #b8becb;
  transition: transform 140ms cubic-bezier(0.22, 1.4, 0.36, 1), background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}

${RB}[data-hf-preset-rightbar="archive"] [data-cx-git-graph-tab-btn] {
  color: #475166;
}

${RB} [data-cx-git-graph-tab-btn]:hover {
  background: color-mix(in srgb, var(--hf-rightbar-accent) 16%, transparent);
  color: var(--hf-rightbar-accent);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--hf-rightbar-accent) 40%, transparent);
}

${RB} [data-cx-git-graph-tab-btn][aria-pressed="true"] {
  background: var(--hf-rb-tab-bg, var(--hf-rightbar-accent-fill));
  color: var(--hf-rb-tab-fg, var(--hf-rightbar-accent-contrast));
  box-shadow: 0 0 12px color-mix(in srgb, var(--hf-rightbar-accent) 34%, transparent);
}

${RB} .cxgg-guide-entry {
  border: 1px solid var(--hf-rightbar-border-subtle);
  border-radius: 12px 4px 12px 12px;
  background: var(--hf-rightbar-bg-surface);
  color: var(--hf-rightbar-text-primary);
  font-family: var(--hf-font-ui);
  transition: transform 150ms cubic-bezier(0.22, 1.4, 0.36, 1), border-color 150ms ease, box-shadow 150ms ease, background-color 150ms ease;
}

${RB} .cxgg-guide-entry:hover {
  border-color: var(--hf-rightbar-accent);
  background: var(--hf-rightbar-bg-elevated);
  box-shadow: inset 3px 0 var(--hf-rightbar-accent), 0 8px 20px rgba(0, 0, 0, 0.24);
  transform: translateX(2px);
}

${RB} .cxgg-guide-icon {
  width: 30px;
  height: 30px;
  border-radius: 8px 3px 8px 8px;
  background: color-mix(in srgb, var(--hf-rightbar-accent) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--hf-rightbar-accent) 34%, transparent);
  color: var(--hf-rightbar-accent);
}

${RB} .cxgg-guide-title {
  font-weight: 800;
}

${RB} .cxgg-guide-kbd {
  padding: 2px 6px;
  border: 1px solid var(--hf-rightbar-border-strong);
  border-radius: 4px;
  background: var(--hf-rightbar-bg-recessed);
  color: var(--hf-rightbar-accent);
  font-family: var(--hf-font-mono);
  font-weight: 700;
  box-shadow: var(--hf-rightbar-shadow-key);
}

/* ===== 3. Standalone Plugin Page Header & Frame ===== */
${ROOT} ${PAGE_HOST} {
  background: var(--hf-gg-bg);
  color: var(--hf-gg-text);
  font-family: var(--hf-font-ui);
}

${ROOT} ${PAGE_HOST} > header {
  position: relative;
  background: var(--hf-gg-nav);
  border-bottom: 1px solid var(--hf-gg-border);
  color: var(--hf-gg-text);
}

${ROOT} ${PAGE_HOST} > header::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: min(140px, 100%);
  height: 2.5px;
  background: var(--hf-gg-hazard);
  pointer-events: none;
}

/* ===== 4. Core Git Chopsticks Three-Pane ZZZ Visual Overhaul ===== */
${VIEW} .cxgg-root {
  background: var(--hf-gg-bg);
  color: var(--hf-gg-text);
  font-family: var(--hf-font-ui);
  font-synthesis-weight: none;
}

${VIEW} .cxgg-sidebar {
  background: var(--hf-gg-nav);
  border-right: 1px solid var(--hf-gg-border);
}

${VIEW} .cxgg-repo-bar {
  position: relative;
  border-bottom: 1px solid var(--hf-gg-border);
  background: color-mix(in srgb, var(--hf-gg-accent) 4%, transparent);
}

${VIEW} .cxgg-repo-bar::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--hf-gg-hazard);
  opacity: 0.9;
  pointer-events: none;
}

${VIEW} .cxgg-repo-name {
  font-weight: 800;
  letter-spacing: 0.01em;
}

${VIEW} .cxgg-toolbar {
  background: var(--hf-gg-nav);
  border-bottom: 1px solid var(--hf-gg-border);
}

${VIEW} .cxgg-branch-pill {
  position: relative;
  border: 1px solid color-mix(in srgb, var(--hf-gg-accent) 52%, transparent);
  border-radius: var(--hf-gg-radius-sm);
  background: color-mix(in srgb, var(--hf-gg-accent) 16%, var(--hf-gg-bg));
  color: var(--hf-gg-accent);
  font-family: var(--hf-font-mono);
  font-weight: 800;
  letter-spacing: 0.01em;
}

${VIEW} .cxgg-ab {
  font-family: var(--hf-font-mono);
  font-weight: 700;
  color: var(--cxgg-green);
}

${VIEW} .cxgg-btn {
  border: 1px solid var(--hf-gg-border-strong);
  border-radius: var(--hf-gg-radius-sm);
  background: var(--hf-gg-surface);
  color: var(--hf-gg-text);
  font-family: var(--hf-font-ui);
  font-weight: 700;
  box-shadow: var(--hf-gg-shadow-key);
  transition: transform 130ms cubic-bezier(0.22, 1.4, 0.36, 1), border-color 130ms ease, background-color 130ms ease, color 130ms ease, box-shadow 130ms ease;
}

${VIEW} .cxgg-btn:hover:not(:disabled) {
  border-color: var(--hf-gg-accent);
  background: color-mix(in srgb, var(--hf-gg-accent) 14%, var(--hf-gg-surface));
  color: var(--hf-gg-accent);
}

${VIEW} .cxgg-btn:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow: none;
}

${VIEW} .cxgg-select,
${VIEW} .cxgg-input {
  border: 1px solid var(--hf-gg-border);
  border-radius: var(--hf-gg-radius-sm);
  background: var(--hf-gg-input);
  color: var(--hf-gg-text);
  font-family: var(--hf-font-ui);
  transition: border-color 140ms ease, box-shadow 140ms ease;
}

${VIEW} .cxgg-select:focus,
${VIEW} .cxgg-input:focus {
  border-color: var(--hf-gg-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--hf-gg-accent) 24%, transparent);
}

${VIEW} .cxgg-sidebar-views .cxgg-tab {
  border-radius: var(--hf-gg-radius-sm);
  font-weight: 700;
  transition: transform 140ms cubic-bezier(0.22, 1.4, 0.36, 1), background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}

${VIEW} .cxgg-sidebar-views .cxgg-tab-active {
  border-left: 3px solid var(--hf-gg-accent);
  background: var(--hf-gg-selected);
  color: var(--hf-gg-accent);
  font-weight: 800;
}

${VIEW} .cxgg-badge {
  border-radius: 5px;
  font-family: var(--hf-font-mono);
  font-weight: 800;
}

${VIEW} .cxgg-badge-accent {
  background: var(--hf-gg-accent-fill);
  color: var(--hf-gg-accent-fg);
}

${VIEW} .cxgg-nav-heading {
  color: var(--hf-gg-muted);
  font-family: var(--hf-font-mono);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

${VIEW} .cxgg-nav-row,
${VIEW} .cxgg-nav-folder {
  border-radius: var(--hf-gg-radius-sm);
  transition: transform 140ms cubic-bezier(0.22, 1.4, 0.36, 1), background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}

${VIEW} .cxgg-nav-row:hover,
${VIEW} .cxgg-nav-folder:hover {
  background: var(--hf-gg-hover);
}

${VIEW} .cxgg-nav-row.cxgg-nav-active {
  background: var(--hf-gg-selected);
  color: var(--hf-gg-selected-fg);
  box-shadow: inset 2.5px 0 var(--hf-gg-accent);
}

${VIEW} .cxgg-nav-row .cxgg-nav-suffix {
  font-family: var(--hf-font-mono);
}

${VIEW} .cxgg-branch-row {
  border-radius: var(--hf-gg-radius-sm);
}

${VIEW} .cxgg-branch-row:has(.cxgg-nav-active) {
  background: var(--hf-gg-selected);
}

${VIEW} .cxgg-branch-action[aria-pressed="true"] {
  background: color-mix(in srgb, var(--hf-gg-accent) 22%, transparent);
  color: var(--hf-gg-accent);
}

/* ===== 5. GIT GRAPH BRANCH LANE HIGHLIGHT & CONVERGING ORBITAL LIGHT ===== */
${VIEW} .cxgg-graph-cell svg {
  overflow: visible;
}

/* Dim non-highlighted lanes so active / filtered branch path pops cleanly */
${VIEW} .cxgg-list-pane[data-hf-graph-active="1"] .cxgg-graph-cell .hf-gg-lane-dim {
  opacity: 0.26;
  transition: opacity 180ms ease;
}

${VIEW} .cxgg-list-pane[data-hf-graph-active="1"] .cxgg-commit-row:hover .cxgg-graph-cell .hf-gg-lane-dim {
  opacity: 0.78;
}

/* Highlighted branch rail & nodes: crisp, sharp, ZERO permanent outer glow */
${VIEW} .cxgg-graph-cell .hf-gg-lane-lit {
  stroke-width: 2.15;
  stroke-opacity: 0.96;
}

${VIEW} .cxgg-graph-cell .hf-gg-node-lit {
  opacity: 1;
}

${VIEW} .cxgg-graph-cell .hf-gg-node-ring-lit {
  stroke-width: 1.5;
  stroke-opacity: 0.85;
}

/* Subtle row tint for commits belonging to the highlighted branch spine */
${VIEW} .cxgg-commit-row[data-hf-branch-lit="1"]:not(.cxgg-commit-row-selected) {
  background: linear-gradient(90deg, color-mix(in srgb, var(--hf-gg-accent) 4.5%, transparent) 0%, transparent 42%);
}

/* Orbital flowing-light layers & convergence pulses (active only when motion juice is enabled) */
${VIEW} .cxgg-graph-cell .hf-gg-flow-halo,
${VIEW} .cxgg-graph-cell .hf-gg-flow-glow,
${VIEW} .cxgg-graph-cell .hf-gg-flow-tail,
${VIEW} .cxgg-graph-cell .hf-gg-flow-head,
${VIEW} .cxgg-graph-cell .hf-gg-node-surge,
${VIEW} .cxgg-graph-cell .hf-gg-tip-converge,
${VIEW} .cxgg-graph-cell .hf-gg-tip-flash {
  pointer-events: none;
  opacity: 0;
}

/* Pure vector 4-layer traveling comet beam (zero SVG filter so 0-width vertical lines never clip!) */
${JUICE_VIEW} .cxgg-graph-cell .hf-gg-flow-halo {
  fill: none;
  stroke-width: 9;
  stroke-linecap: round;
  stroke-dasharray: 64 352;
  opacity: 0.24;
  animation: hf-gg-beam-flow 2.2s linear var(--hf-beam-delay, 0s) infinite;
}

${JUICE_VIEW} .cxgg-graph-cell .hf-gg-flow-glow {
  fill: none;
  stroke-width: 5.2;
  stroke-linecap: round;
  stroke-dasharray: 44 372;
  opacity: 0.52;
  animation: hf-gg-beam-flow 2.2s linear var(--hf-beam-delay, 0s) infinite;
}

${JUICE_VIEW} .cxgg-graph-cell .hf-gg-flow-tail {
  fill: none;
  stroke-width: 2.9;
  stroke-linecap: round;
  stroke-dasharray: 28 388;
  opacity: 0.96;
  animation: hf-gg-beam-flow 2.2s linear var(--hf-beam-delay, 0s) infinite;
}

${JUICE_VIEW} .cxgg-graph-cell .hf-gg-flow-head {
  fill: none;
  stroke: var(--hf-gg-beam-core, #fff9d6);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-dasharray: 12 404;
  opacity: 1;
  animation: hf-gg-beam-flow 2.2s linear var(--hf-beam-delay, 0s) infinite;
}

/* Archive light theme tuning for traveling orbital light */
${RB}[data-hf-juice="1"][data-hf-preset-rightbar="archive"] .cxgg-web-overlay .cxgg-graph-cell .hf-gg-flow-head,
${JUICE}[data-cx-ext-hdd-fairy-preset="archive"] ${PAGE_HOST} .cxgg-graph-cell .hf-gg-flow-head {
  stroke: #ffffff;
}

${RB}[data-hf-juice="1"][data-hf-preset-rightbar="archive"] .cxgg-web-overlay .cxgg-graph-cell .hf-gg-flow-halo,
${JUICE}[data-cx-ext-hdd-fairy-preset="archive"] ${PAGE_HOST} .cxgg-graph-cell .hf-gg-flow-halo {
  opacity: 0.3;
}

/* Transient node glow ONLY at the exact moment the light packet sweeps past this commit */
${JUICE_VIEW} .cxgg-graph-cell .hf-gg-node-surge {
  fill: none;
  stroke-width: 2;
  transform-box: fill-box;
  transform-origin: center;
  filter: drop-shadow(0 0 4.5px var(--hf-lane-glow, var(--hf-gg-beam-glow)));
  animation: hf-gg-node-pass 2.2s cubic-bezier(0.16, 1, 0.3, 1) var(--hf-hit-delay, 0s) infinite;
}

/* Apex convergence burst at the branch tip (HEAD / Filter head) right when the pulse arrives */
${JUICE_VIEW} .cxgg-graph-cell .hf-gg-tip-converge {
  fill: none;
  stroke-width: 1.75;
  transform-box: fill-box;
  transform-origin: center;
  filter: drop-shadow(0 0 6px var(--hf-lane-glow, var(--hf-gg-beam-glow)));
  animation: hf-gg-tip-converge 2.2s cubic-bezier(0.16, 1, 0.3, 1) var(--hf-hit-delay, 0s) infinite;
}

${JUICE_VIEW} .cxgg-graph-cell .hf-gg-tip-flash {
  fill: var(--hf-gg-beam-core, #fff9d6);
  transform-box: fill-box;
  transform-origin: center;
  filter: drop-shadow(0 0 6px var(--hf-lane-glow, var(--hf-gg-beam-glow))) drop-shadow(0 0 2.5px #ffffff);
  animation: hf-gg-tip-flash 2.2s ease-out var(--hf-hit-delay, 0s) infinite;
}

/* Brief energy boost when switching active/filtered branch */
${JUICE_VIEW} .cxgg-list-pane[data-hf-graph-pulse="1"] .cxgg-graph-cell .hf-gg-lane-lit {
  filter: brightness(1.18);
}

/* ===== 6. Commit Graph Rows, Refs, Uncommitted Node & Detail / Diff Panes ===== */
${VIEW} .cxgg-commit-row {
  position: relative;
  border-bottom: 1px solid color-mix(in srgb, var(--hf-gg-border) 55%, transparent);
  transition: background-color 120ms ease, box-shadow 120ms ease;
}

${VIEW} .cxgg-commit-row:hover {
  background: var(--hf-gg-hover);
  box-shadow: inset 3px 0 var(--hf-gg-accent);
}

${VIEW} .cxgg-commit-row.cxgg-commit-row-selected {
  background: var(--hf-gg-selected);
  color: var(--hf-gg-selected-fg);
  box-shadow: inset 3.5px 0 var(--hf-gg-accent);
}

${VIEW} .cxgg-uncommitted-row {
  background: color-mix(in srgb, var(--hf-gg-accent) 7%, transparent);
  box-shadow: inset 3px 0 var(--hf-gg-accent);
}

${VIEW} .cxgg-uncommitted-label {
  color: var(--hf-gg-accent);
  font-weight: 800;
}

${VIEW} .cxgg-ref {
  border-radius: 4px 1px 4px 4px;
  font-family: var(--hf-font-mono);
  font-weight: 700;
}

${VIEW} .cxgg-ref-head {
  background: var(--hf-gg-accent-fill);
  color: var(--hf-gg-accent-fg);
  border-color: transparent;
  font-weight: 800;
}

${VIEW} .cxgg-meta-right .cxgg-hash,
${VIEW} .cxgg-meta-right .cxgg-time {
  font-family: var(--hf-font-mono);
}

${VIEW} .cxgg-avatar {
  border-radius: 5px 2px 5px 5px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
}

${VIEW} .cxgg-splitter {
  background: var(--hf-gg-border);
  transition: background-color 150ms ease, box-shadow 150ms ease;
}

${VIEW} .cxgg-splitter:hover,
${VIEW} .cxgg-splitter:active {
  background: var(--hf-gg-accent);
  box-shadow: 0 0 12px var(--hf-gg-beam-glow);
}

${VIEW} .cxgg-detail-bar {
  background: var(--hf-gg-nav);
  border-bottom: 1px solid var(--hf-gg-border);
}

${VIEW} .cxgg-detail-tab {
  position: relative;
  font-weight: 700;
  transition: color 140ms ease, border-color 140ms ease;
}

${VIEW} .cxgg-detail-tab-active {
  border-bottom-color: var(--hf-gg-accent);
  color: var(--hf-gg-accent);
  font-weight: 800;
}

${VIEW} .cxgg-message {
  border-left: 3px solid var(--hf-gg-accent);
  border-radius: var(--hf-gg-radius-sm);
  background: var(--hf-gg-surface);
}

${VIEW} .cxgg-inline-file {
  transition: background-color 130ms ease, box-shadow 130ms ease;
}

${VIEW} .cxgg-inline-file:hover {
  background: var(--hf-gg-hover);
  box-shadow: inset 2.5px 0 var(--hf-gg-accent);
}

${VIEW} .cxgg-inline-file[aria-expanded="true"] {
  background: color-mix(in srgb, var(--hf-gg-accent) 11%, var(--hf-gg-surface));
  box-shadow: inset 3px 0 var(--hf-gg-accent);
}

${VIEW} .cxgg-diff-box.cxgg-inline-diff {
  border: 1px solid var(--hf-gg-border-strong);
  border-radius: var(--hf-gg-radius-sm);
  background: var(--hf-gg-input);
}

${VIEW} .cxgg-diff-row-add {
  background: var(--hf-gg-diff-add);
  box-shadow: inset 2.5px 0 var(--cxgg-green);
}

${VIEW} .cxgg-diff-row-del {
  background: var(--hf-gg-diff-del);
  box-shadow: inset 2.5px 0 var(--cxgg-red);
}

${VIEW} .cxgg-diff-box {
  font-family: var(--hf-font-mono);
}

/* ===== 7. General Motion Juice (Gated on data-hf-juice="1") ===== */
${JUICE} .cxgg-dock-pill:hover:not(:disabled) {
  transform: translateY(-1px);
}

${JUICE} .cxgg-dock-pill:active:not(:disabled) {
  transform: translateY(0) scale(0.97);
}

${JUICE} .cxgg-dock-pill::after {
  content: "";
  position: absolute;
  inset: -40% -25%;
  pointer-events: none;
  background: linear-gradient(130deg, transparent 34%, var(--hf-juice-sheen, rgba(255, 255, 255, 0.42)) 50%, transparent 66%);
  transform: translateX(-135%) skewX(-18deg);
  opacity: 0;
}

${JUICE} .cxgg-dock-pill:hover::after {
  animation: hf-cxgg-row-sweep 460ms cubic-bezier(0.22, 1, 0.36, 1) 1 both;
}

${JUICE} .cxgg-dock-panel,
${JUICE} .cxgg-context-menu {
  animation: hf-juice-curtain-in 150ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

${JUICE} .cxgg-dock-toast {
  animation: hf-juice-fold-open 160ms cubic-bezier(0.22, 1.4, 0.36, 1) both;
}

${JUICE} .cxgg-commit-row.cxgg-commit-row-selected::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(115deg, transparent 24%, rgba(255, 255, 255, 0.32) 50%, transparent 74%);
  transform: translateX(-130%);
  animation: hf-cxgg-row-sweep 420ms cubic-bezier(0.16, 1, 0.3, 1) 1 both;
}

${JUICE} .cxgg-diff-box.cxgg-inline-diff {
  animation: hf-juice-fold-open 170ms cubic-bezier(0.16, 1, 0.3, 1) both;
}

${JUICE} .cxgg-splitter:hover,
${JUICE} .cxgg-splitter:active {
  animation: hf-juice-divider-pulse 1.3s ease-in-out infinite;
}

/* ===== Keyframes ===== */
@keyframes hf-gg-beam-flow {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: 416; }
}

@keyframes hf-gg-node-pass {
  0% { transform: scale(0.85); opacity: 0.95; }
  8% { transform: scale(1.28); opacity: 0.72; }
  22% { transform: scale(1.55); opacity: 0; }
  100% { transform: scale(1.55); opacity: 0; }
}

@keyframes hf-gg-tip-converge {
  0% { transform: scale(0.55); opacity: 1; }
  12% { transform: scale(1.18); opacity: 0.92; }
  36% { transform: scale(2.05); opacity: 0; }
  100% { transform: scale(2.05); opacity: 0; }
}

@keyframes hf-gg-tip-flash {
  0% { transform: scale(1.18); opacity: 0.98; }
  14% { transform: scale(1.04); opacity: 0.55; }
  30% { transform: scale(0.9); opacity: 0; }
  100% { transform: scale(0.9); opacity: 0; }
}

@keyframes hf-cxgg-row-sweep {
  0% { transform: translateX(-130%) skewX(-16deg); opacity: 0; }
  20% { opacity: 0.92; }
  100% { transform: translateX(130%) skewX(-16deg); opacity: 0; }
}

/* ===== Reduced Motion Guard ===== */
@media (prefers-reduced-motion: reduce) {
  ${JUICE_VIEW} .cxgg-graph-cell .hf-gg-flow-halo,
  ${JUICE_VIEW} .cxgg-graph-cell .hf-gg-flow-glow,
  ${JUICE_VIEW} .cxgg-graph-cell .hf-gg-flow-tail,
  ${JUICE_VIEW} .cxgg-graph-cell .hf-gg-flow-head,
  ${JUICE_VIEW} .cxgg-graph-cell .hf-gg-node-surge,
  ${JUICE_VIEW} .cxgg-graph-cell .hf-gg-tip-converge,
  ${JUICE_VIEW} .cxgg-graph-cell .hf-gg-tip-flash {
    display: none !important;
    animation: none !important;
  }
  ${JUICE} .cxgg-dock-pill,
  ${JUICE} .cxgg-dock-pill::after,
  ${JUICE} .cxgg-dock-panel,
  ${JUICE} .cxgg-context-menu,
  ${JUICE} .cxgg-dock-toast,
  ${JUICE} .cxgg-commit-row.cxgg-commit-row-selected::after,
  ${JUICE} .cxgg-diff-box.cxgg-inline-diff,
  ${JUICE} .cxgg-splitter {
    animation: none !important;
    transition: none !important;
  }
}
`
