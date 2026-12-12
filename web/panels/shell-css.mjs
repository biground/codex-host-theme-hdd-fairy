import { renderHddIcon } from '../../shared/hdd-icons.mjs'

const ROOT = 'html:is([data-cx-ext-hdd-fairy-theme-dark],[data-cx-ext-hdd-fairy-theme-light])[data-hf-panel-shell="1"]'
const arrow = `url("data:image/svg+xml,${encodeURIComponent(renderHddIcon('chevron-down').replace('currentColor', '#84877d'))}")`

export const SHELL_PANEL_CSS = `
${ROOT} {
& [data-cx-region="sidebar"], & [data-phone-drawer] { background: var(--hf-shell-bg-shell); color: var(--hf-shell-text-primary); font-family: var(--hf-font-ui); border-color: var(--hf-shell-border-subtle); }
/* 1. Top Brand Bay: 3px preset-synced hazard eyebrow + flat Cassette Blueprint header */
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) { position: relative; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"])::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 3px; background: var(--hf-shell-hazard-stripe); pointer-events: none; z-index: 2; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_logoRow"] { min-height: 52px; height: auto; margin: 5px 0 8px; padding: 6px 8px 7px 10px; border: 1px solid var(--hf-shell-border-subtle); border-left: 3px solid var(--hf-shell-accent); border-radius: 0; background: var(--hf-shell-bg-recessed); box-shadow: none; overflow: visible; }
& [data-cx-region="sidebar"] :is([class*="_toggle"], [class*="_collapsed"] button) { border: 1px solid var(--hf-shell-border-subtle); border-radius: 0; background: var(--hf-shell-bg-recessed); color: var(--hf-shell-text-primary); box-shadow: none; }
& [data-cx-region="sidebar"] :is([class*="_toggle"], [class*="_collapsed"] button):hover { border-color: var(--hf-shell-accent); background: var(--hf-shell-accent); color: var(--hf-shell-accent-contrast); }
/* 2. New Session Primary Tactical Button (v0.28.x direct button & v0.29.x _newSessionRow + _panelToggleBtn) */
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_newSessionRow"] { margin: 0 0 8px; gap: 4px; align-items: stretch; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_newSession"] { min-height: 38px; height: auto; margin: 0 0 8px; padding: 6px 12px; border: 1px solid var(--hf-shell-accent); border-left: 3px solid var(--hf-shell-accent); border-radius: 0; background: color-mix(in srgb, var(--hf-shell-accent) 10%, var(--hf-shell-bg-recessed)); color: var(--hf-shell-text-primary); box-shadow: none; clip-path: polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 0 100%); }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_newSessionRow"] button[class*="_newSession"] { margin: 0; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_newSession"]:hover { border-color: var(--hf-shell-accent); background: var(--hf-shell-accent); color: var(--hf-shell-accent-contrast); box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_newSession"] svg { color: var(--hf-shell-accent); }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_newSession"]:hover svg { color: var(--hf-shell-accent-contrast); }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_panelToggleBtn"] { width: 32px; height: auto; min-height: 38px; border: 1px solid var(--hf-shell-border-subtle); border-radius: 0; background: var(--hf-shell-bg-recessed); color: var(--hf-shell-text-muted); box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_panelToggleBtn"]:hover { border-color: var(--hf-shell-accent); color: var(--hf-shell-accent-contrast); background: var(--hf-shell-accent); }
/* 3. Panel Navigation Bay (Import / Remote / Extensions flat wireframe rail) */
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_panelList"] { padding: 4px; margin-bottom: 10px; gap: 2px; border: 1px solid var(--hf-shell-border-subtle); border-radius: 0; background: var(--hf-shell-bg-recessed); box-shadow: none; }
& [data-cx-region="sidebar"] [class*="_panelRow"] { min-height: 32px; padding: 5px 10px; border: 1px solid transparent; border-radius: 0; color: var(--hf-shell-text-muted); transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease; }
& [data-cx-region="sidebar"] :is([class*="_panelRow"]:hover, [class*="_panelActive"], [class*="_panelRow"][aria-current="page"]) { background: color-mix(in srgb, var(--hf-shell-accent) 12%, var(--hf-shell-bg-elevated)); border-color: transparent; color: var(--hf-shell-accent); box-shadow: inset 3px 0 var(--hf-shell-accent); }
/* 4. Cassette Blueprint Wireframe Sections, Flat Segmented Header Actions & Dashed Tree Guide */
& [data-cx-region="sidebar"] [class*="_sectionHeader"] { overflow: visible; padding-inline: 2px; margin-right: 0; }
& [data-cx-region="sidebar"] [class*="_activitySlot"]:not([class*="_activitySlotHidden"]) { overflow: visible; }
& [data-cx-region="sidebar"] [class*="_headerActions"]:not([class*="_headerActionsHidden"]) { max-width: 108px; overflow: visible; gap: 0; }
& [data-cx-region="sidebar"] [class*="_sectionLabel"] { color: var(--hf-shell-text-primary); font-family: var(--hf-font-mono); font-weight: 800; letter-spacing: 0.04em; }
& [data-cx-region="sidebar"] [class*="_sectionLabel"]::before { content: "// "; color: var(--hf-shell-accent); font-weight: 800; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_sectionHeader"] :is(button[class*="_searchButton"], [class*="_activitySlot"] button[class*="_activityButton"], [class*="_headerActions"] button[class*="_iconButton"]) { width: 25px; height: 24px; border: 1px solid var(--hf-shell-border-subtle); border-radius: 0; background: var(--hf-shell-bg-recessed); color: var(--hf-shell-text-primary); box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_sectionHeader"] [class*="_headerActions"] button[class*="_iconButton"] + button[class*="_iconButton"] { border-left: 0; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_sectionHeader"] :is(button[class*="_searchButton"], [class*="_activitySlot"] button[class*="_activityButton"], [class*="_headerActions"] button[class*="_iconButton"])::before { background: transparent; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_sectionHeader"] :is(button[class*="_searchButton"], [class*="_activitySlot"] button[class*="_activityButton"], [class*="_headerActions"] button[class*="_iconButton"]):hover { border-color: var(--hf-shell-accent); background: var(--hf-shell-accent); color: var(--hf-shell-accent-contrast); }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_sectionHeader"] [class*="_activitySlot"] button[class*="_activityButtonActive"] { border-color: var(--hf-shell-accent); background: color-mix(in srgb, var(--hf-shell-accent) 18%, var(--hf-shell-bg-recessed)); color: var(--hf-shell-accent); }
& [data-cx-region="sidebar"] [class*="_activityDot"] { background: var(--hf-shell-accent); box-shadow: 0 0 0 1.5px var(--hf-shell-bg-recessed); }
& [data-cx-region="sidebar"] [class*="_activityDot"][data-attention="pending"] { background: #ffb43b; }
& [data-cx-region="sidebar"] [class*="_toolbar"][role="region"] { border-bottom-color: var(--hf-shell-border-subtle); }
& [data-cx-region="sidebar"] [class*="_toolbar"][role="region"] [class*="_title"] { color: var(--hf-shell-text-primary); font-weight: 700; }
& [data-cx-region="sidebar"] [class*="_toolbar"][role="region"] [class*="_unreadMeta"] { color: var(--hf-shell-text-muted); }
& [data-cx-region="sidebar"] button[class*="_markAllReadButton"] { border: 1px solid color-mix(in srgb, var(--hf-shell-accent) 48%, transparent); border-radius: 0; background: color-mix(in srgb, var(--hf-shell-accent) 12%, transparent); color: var(--hf-shell-accent); font-weight: 700; }
& [data-cx-region="sidebar"] button[class*="_markAllReadButton"]:hover:not(:disabled) { background: var(--hf-shell-accent); color: var(--hf-shell-accent-contrast); }
& [data-cx-region="sidebar"] [data-row-key="empty:activity"] [class*="_backButton"] { border: 1px solid var(--hf-shell-accent); border-radius: 0; background: var(--hf-shell-bg-recessed); color: var(--hf-shell-accent); font-weight: 700; }
& [data-cx-region="sidebar"] [class*="_searchExpanded"] { background: var(--hf-shell-bg-recessed); border: 1px solid var(--hf-shell-accent); border-radius: 0; box-shadow: none; }
& [data-cx-region="sidebar"] [class*="_searchExpanded"] button[class*="_searchButton"] { border: 0; background: transparent; box-shadow: none; }
& :is([data-sidebar-group], [data-sidebar-pinned], [data-sidebar-custom-section]),
& [data-sidebar-group-chats],
& [data-section-drop-unsectioned]:has(> [data-row-key^="section:"]) { background: transparent; border: 0; border-top: 1px solid var(--hf-shell-border-subtle); border-radius: 0; box-shadow: none; padding: 4px 0 4px; margin: 6px 0 10px; }
& [data-sidebar-pinned] { border-bottom: 1px solid var(--hf-shell-border-subtle); background: color-mix(in srgb, var(--hf-shell-bg-elevated) 44%, transparent); padding: 3px 4px; }
& [data-sidebar-custom-section] [data-sidebar-group],
& [data-section-drop-unsectioned]:has(> [data-row-key^="section:"]) [data-sidebar-group]:has([data-row-key^="workspace:"] > [class*="_slot"]) { border-top: 0; border-left: 1px dashed var(--hf-shell-border-strong); margin: 0 0 0 8px; padding: 0 0 0 6px; background: transparent; }
& [data-section-drop-unsectioned] > [data-row-key^="section:"], & [data-sidebar-group-chats] [data-row-key^="section:"], & [data-sidebar-custom-section] [data-row-key^="section:"], & [data-sidebar-pinned] [data-row-key^="section:"] { background: transparent; border: 0; border-radius: 0; box-shadow: none; }
& :is([data-sidebar-custom-section], [data-sidebar-group-chats], [data-section-drop-unsectioned]) > [data-row-key^="section:"] { position: relative; padding-left: 10px; margin-bottom: 3px; }
& :is([data-sidebar-custom-section], [data-sidebar-group-chats], [data-section-drop-unsectioned]) > [data-row-key^="section:"]::before { content: ""; position: absolute; left: 0; top: 5px; bottom: 5px; width: 3px; background: var(--hf-shell-accent); }
& :is([data-section-drop-target], [class*="_emptyDropTarget"], [class*="_unsectionedDropTarget"]),
& [class*="_projectDropTarget"] { background: color-mix(in srgb, var(--hf-shell-accent) 14%, transparent); box-shadow: inset 0 0 0 1px var(--hf-shell-accent); color: var(--hf-shell-text-primary); border-radius: 0; }
& [data-cx-region="sidebar"] [data-row-key^="workspace:"] > [class*="_slot"] { border: 1px solid var(--hf-shell-border-strong); border-radius: 0; background: var(--hf-shell-bg-recessed); color: var(--hf-shell-text-muted); box-shadow: none; }
& [data-cx-region="sidebar"] [data-row-key^="workspace:"][aria-expanded="true"] > [class*="_slot"] { border-color: var(--hf-shell-accent); color: var(--hf-shell-accent); background: color-mix(in srgb, var(--hf-shell-accent) 14%, var(--hf-shell-bg-recessed)); box-shadow: none; }
/* 5. Sidebar Tactical Scrollbar Rail (replaces mismatched cyan-purple thumb) */
& [data-cx-region="sidebar"], & [data-phone-drawer] { --hf-shell-scroll-thumb: rgba(148, 144, 134, 0.34); --hf-shell-scroll-thumb-hover: color-mix(in srgb, var(--hf-shell-accent) 72%, transparent); }
& [data-cx-region="sidebar"] *, & [data-phone-drawer] * { scrollbar-color: var(--hf-shell-scroll-thumb) transparent; }
& [data-cx-region="sidebar"] *::-webkit-scrollbar, & [data-phone-drawer] *::-webkit-scrollbar { width: 6px; height: 6px; }
& [data-cx-region="sidebar"] *::-webkit-scrollbar-track, & [data-phone-drawer] *::-webkit-scrollbar-track { background: transparent; }
& [data-cx-region="sidebar"] *::-webkit-scrollbar-thumb, & [data-phone-drawer] *::-webkit-scrollbar-thumb { background: var(--hf-shell-scroll-thumb) !important; border-radius: 0; border: 1px solid transparent; background-clip: padding-box; }
& [data-cx-region="sidebar"] *::-webkit-scrollbar-thumb:hover, & [data-phone-drawer] *::-webkit-scrollbar-thumb:hover { background: var(--hf-shell-scroll-thumb-hover) !important; }
& [data-cx-region="sidebar"][class*="_quietBars"] * { scrollbar-color: transparent transparent; }
& [data-cx-region="sidebar"][class*="_quietBars"] *::-webkit-scrollbar-thumb { background: transparent !important; }
& [data-row-key][role="treeitem"]:not([data-row-key^="section:"]) { border-radius: 0; border-bottom: 1px solid color-mix(in srgb, var(--hf-shell-border-subtle) 45%, transparent); font-variant-numeric: tabular-nums; }
& [data-row-key][role="treeitem"]:not([data-row-key^="section:"]):last-child { border-bottom-color: transparent; }
& [data-row-key][role="treeitem"]:not([data-row-key^="section:"]):not([aria-selected="true"]):is(:hover, :focus-visible, [class*="_menuOpen"]) { --dsh-row-surface: var(--hf-shell-bg-elevated); background: var(--hf-shell-bg-elevated); box-shadow: inset 2px 0 var(--hf-shell-accent); }
& [data-row-key][role="treeitem"]:not([data-row-key^="section:"])[aria-selected="true"] { --dsh-row-surface: var(--hf-shell-accent); --dsw-alias-label-primary: var(--hf-shell-accent-contrast); --dsw-alias-state-business-primary: var(--hf-shell-accent-contrast); background: var(--hf-shell-accent); color: var(--hf-shell-accent-contrast); border-radius: 0; border-bottom-color: transparent; clip-path: polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 0 100%); }
& [data-row-key][aria-selected="true"] [data-thread-summary] { color: var(--hf-shell-accent-contrast); font-weight: 700; }
& [data-row-key][aria-selected="true"] [data-session-title] { color: var(--hf-shell-accent-contrast); }
& [data-group-room-id][aria-selected="true"] :is([class*="_title"], [class*="_memberCount"], button[class*="_menuTrigger"]) { color: var(--hf-shell-accent-contrast); }
& [data-row-key][aria-selected="true"] [class*="_rowActions"] { background: var(--dsh-row-surface); color: var(--hf-shell-accent-contrast); }
& [data-row-key][aria-selected="true"] [class*="_rowActions"]::before { background: linear-gradient(90deg, transparent, var(--dsh-row-surface)); }
& [data-row-key][aria-selected="true"] [class*="_rowActions"] button { color: var(--hf-shell-accent-contrast); }
& [data-session-status="warning"] [class*="_timeStatus"] { color: #ffb43b; font-weight: 800; }
& [data-session-status="error"] [class*="_timeStatus"] { color: var(--hf-shell-danger); }
& :is([data-session-watching="true"], .cx-aag-row-badge) { border: 1px solid #57e8ff73; border-radius: 0; background: #11222b; color: #7ce7ff; font-size: 10px; font-weight: 800; }
& [data-row-key][aria-selected="true"] :is([data-session-watching="true"], .cx-aag-row-badge) { background: #161308; color: #f9db4d; border-color: #161308; }
& :is([data-cx-region="sidebar"], [data-phone-drawer]) [class*="_watchingBadge"] { border: 1px solid color-mix(in srgb, var(--hf-shell-accent) 48%, transparent); border-radius: 0; background: color-mix(in srgb, var(--hf-shell-accent) 14%, #141418); color: var(--hf-shell-accent); font-weight: 800; }
& [data-row-key][aria-selected="true"] [class*="_watchingBadge"] { border: 1px solid #161308; background: #161308; color: #f8cb29; font-weight: 800; }
& [data-cx-region="sidebar"] [class*="_archived"] { opacity: .55; }
/* 6. Bottom Settings Flat Blueprint Dock */
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_footArea"] { position: relative; margin-top: 6px; padding: 10px 0 2px; border-top: 1px solid var(--hf-shell-border-subtle); gap: 6px; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_footArea"]::before { content: ""; position: absolute; top: -1px; left: 0; width: 34px; height: 2px; background: var(--hf-shell-accent); border-radius: 0; pointer-events: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_footArea"] :is([class*="_settingsArea"], [class*="_footerActions"]) button { width: 100%; min-height: 34px; padding: 6px 12px; border: 1px solid var(--hf-shell-border-subtle); border-radius: 0; background: var(--hf-shell-bg-recessed); color: var(--hf-shell-text-primary); box-shadow: none; transition: border-color 120ms ease, color 120ms ease, background-color 120ms ease; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_footArea"] :is([class*="_settingsArea"], [class*="_footerActions"]) button:hover { border-color: var(--hf-shell-accent); color: var(--hf-shell-accent); background: var(--hf-shell-bg-elevated); box-shadow: inset 3px 0 var(--hf-shell-accent); }
& [data-conversation-navigation-focus], & [data-shell-leading] { background: var(--hf-shell-bg-shell); border-color: var(--hf-shell-border-subtle); color: var(--hf-shell-text-primary); }
& [data-conversation-navigation-focus] [class*="_crumbCurrent"], & [data-conversation-navigation-focus][class*="_headerBlank"] [data-conversation-header-leading]::after { max-width: clamp(140px, 42vw, 480px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; background: var(--hf-chrome-compass) 11px center/14px 14px no-repeat, var(--hf-shell-accent-fill); color: var(--hf-shell-accent-contrast); border-radius: 9px 3px 9px 9px; }
& :is([data-conversation-tabs], [data-dockkit-strip]) { background: var(--hf-shell-bg-recessed); border: 1px solid var(--hf-shell-border-subtle); }
& :is([data-conversation-tabs], [data-dockkit-strip]) [role="tab"] { color: var(--hf-shell-text-muted); border-radius: 7px 2px 7px 7px; }
& :is([data-conversation-tabs], [data-dockkit-strip]) [role="tab"][aria-selected="true"] { background: var(--hf-shell-accent-fill); color: var(--hf-shell-accent-contrast); }
& :is([data-conversation-tabs], [data-dockkit-strip]) [class*="_indicator"] { background: transparent; box-shadow: none; }
& [class*="_indicator"]:is([data-phase="disconnected"], [data-phase="connecting"]) { border: 1px solid var(--hf-shell-accent); border-top: 3px solid transparent; background: linear-gradient(var(--hf-shell-bg-recessed), var(--hf-shell-bg-recessed)) padding-box, var(--hf-shell-hazard-stripe) border-box; color: var(--hf-shell-accent); }
& [class*="_indicator"][class*="_success"] { background: #10261e; border: 1px solid #3ef0b07a; color: #3ef0b0; }
& body > div[role="alert"][class*="_toast"], & body > div[class*="_card"]:has([class*="_hoverContent"]) { background: var(--hf-shell-bg-surface); color: var(--hf-shell-text-primary); border: 1px solid var(--hf-shell-border-strong); border-radius: var(--hf-shell-radius-card); box-shadow: var(--hf-shell-shadow-card); }
& body > div[role="alert"][class*="_toast"] { box-shadow: inset 4px 0 var(--hf-shell-accent), var(--hf-shell-shadow-card); }
& body > div[role="alert"][class*="_toast"] [class*="_action"] { color: var(--hf-shell-accent); text-decoration: underline; }
& body > div[class*="_card"] [class*="_hoverPath"] { background: var(--hf-shell-bg-recessed); color: var(--hf-shell-text-muted); font-family: var(--hf-font-mono); }
& :is([class*="_card"]:has([role="listbox"]), [role="dialog"][data-shortcut-modal="shortcuts"], [role="dialog"][class*="_dialog"]:has([class*="_millerRow"])) { background: var(--hf-shell-bg-surface); color: var(--hf-shell-text-primary); border: 1.5px solid var(--hf-shell-border-strong); border-radius: var(--hf-shell-radius-panel); box-shadow: var(--hf-shell-shadow-card); }
& [class*="_card"]:has([role="listbox"]) { border-top: 3px solid var(--hf-shell-accent); }
& :is([role="listbox"], [data-shortcut-modal="shortcuts"]) [role="option"][aria-selected="true"] { background: var(--hf-shell-bg-elevated); color: var(--hf-shell-text-primary); box-shadow: inset 3px 0 var(--hf-shell-accent); }
& :is([role="listbox"], [data-shortcut-modal="shortcuts"]) [class*="_heading"][data-stuck] { background: var(--hf-shell-bg-surface); }
& :is([role="dialog"], [role="menu"], [class*="_card"]:has([role="listbox"])) kbd { background: var(--hf-shell-bg-elevated); color: var(--hf-shell-text-primary); border: 1px solid var(--hf-shell-border-strong); border-radius: 4px; box-shadow: var(--hf-shell-shadow-key); font-family: var(--hf-font-mono); }
& [role="dialog"][class*="_dialog"]:has([class*="_millerRow"]) { width: min(680px, calc(100vw - 32px)); height: min(500px, calc(100dvh - 32px)); }
& [role="dialog"] [class*="_crumbBar"] { min-height: 32px; background: var(--hf-shell-bg-recessed); border: 1px solid var(--hf-shell-border-subtle); border-radius: 9px 3px 9px 9px; }
& [role="dialog"] [class*="_pathInput"] { font-family: var(--hf-font-mono); }
& [role="dialog"] [class*="_millerRow"] { overflow-x: auto; }
& [role="dialog"] [class*="_millerRow"] [class*="_column"] { min-width: 256px; }
& [role="dialog"] [class*="_millerRow"] [class*="_row"][aria-current="true"] { background: var(--hf-shell-accent-fill); color: var(--hf-shell-accent-contrast); }
& [role="dialog"] [class*="_footerBar"] { background: var(--hf-shell-bg-recessed); border-color: var(--hf-shell-border-subtle); }
& [role="menu"] [class*="_material"] { background: var(--hf-shell-bg-surface); backdrop-filter: blur(14px); border: 1px solid var(--hf-shell-border-strong); border-radius: var(--hf-shell-radius-card); box-shadow: var(--hf-shell-shadow-card); }
& [role="menu"] [role="menuitem"] { color: var(--hf-shell-text-primary); border-radius: 8px 2px 8px 8px; }
& [role="menu"] [role="menuitem"]:not(:disabled):not([aria-disabled="true"]):is(:hover, :focus-visible, [data-highlighted]) { background: var(--hf-shell-bg-elevated); box-shadow: inset 3px 0 var(--hf-shell-accent); }
& [role="menu"] [role="menuitem"][class*="_danger"] { color: var(--hf-shell-danger); }
& :is([role="dialog"][class*="_confirmation"], [role="dialog"]:has([class*="_deleteAction"])) { border: 1.5px solid var(--hf-shell-border-strong); border-top: 4px solid transparent; border-radius: var(--hf-shell-radius-panel); background: linear-gradient(var(--hf-shell-bg-recessed), var(--hf-shell-bg-recessed)) padding-box, var(--hf-shell-hazard-danger) border-box; color: var(--hf-shell-text-primary); box-shadow: var(--hf-shell-shadow-card); }
& [role="dialog"][class*="_confirmation"] [class*="_confirmAction"] { background: var(--hf-shell-danger); color: #fff; }
& [role="dialog"] [class*="_warning"] { background: #211317; color: #ffb4b8; border: 1px solid #ff5d7a5c; border-radius: 10px; padding: 11px 13px; }
& [role="dialog"] [class*="_acknowledgement"] { background: var(--hf-shell-bg-recessed); border: 1px solid var(--hf-shell-border-subtle); border-radius: 10px; padding: 10px 12px; }
& [role="dialog"] [class*="_acknowledgement"]:has(input:checked) { border-color: var(--hf-shell-accent); }
/* ArchiveChildrenDialog, MoveThreadSection, ManageThreadSection (v0.30.x select + v0.31.x text input) & ProjectDefaultHarnessDialog (v0.32.0+) */
& [role="dialog"]:has(:is(select[class*="_renameInput"], input[class*="_renameInput"], [class*="_defaultHarnessOptions"])) { border: 1.5px solid var(--hf-shell-border-strong); border-radius: var(--hf-shell-radius-panel); background: var(--hf-shell-hazard-stripe) top / 100% 4px no-repeat, var(--hf-shell-bg-surface); color: var(--hf-shell-text-primary); box-shadow: var(--hf-shell-shadow-card); }
& :is([role="dialog"], [data-phone-sidebar-view]):is(:has(ul[class*="_archiveActivity"]), :has(select[class*="_renameInput"]), :has(input[class*="_renameInput"]), :has([class*="_defaultHarnessOptions"])) div[class*="_header"] { border-bottom: 1px solid var(--hf-shell-border-subtle); }
& :is([role="dialog"], [data-phone-sidebar-view]):is(:has(ul[class*="_archiveActivity"]), :has(select[class*="_renameInput"]), :has(input[class*="_renameInput"]), :has([class*="_defaultHarnessOptions"])) h2[class*="_title"] { color: var(--hf-shell-text-primary); font-weight: 800; }
& :is([role="dialog"], [data-phone-sidebar-view]):is(:has(ul[class*="_archiveActivity"]), :has(select[class*="_renameInput"]), :has(input[class*="_renameInput"]), :has([class*="_defaultHarnessOptions"])) p[class*="_description"] { color: var(--hf-shell-text-muted); }
& :is([role="dialog"], [data-phone-sidebar-view]):is(:has(ul[class*="_archiveActivity"]), :has(select[class*="_renameInput"]), :has(input[class*="_renameInput"]), :has([class*="_defaultHarnessOptions"])) button[class*="_close"] { border: 1px solid var(--hf-shell-border-strong); border-radius: 7px 2px 7px 7px; background: var(--hf-shell-bg-elevated); color: var(--hf-shell-text-primary); }
& :is([role="dialog"], [data-phone-sidebar-view]):is(:has(ul[class*="_archiveActivity"]), :has(select[class*="_renameInput"]), :has(input[class*="_renameInput"]), :has([class*="_defaultHarnessOptions"])) button[class*="_close"]:hover { border-color: var(--hf-shell-danger); color: var(--hf-shell-danger); }
& :is([role="dialog"], [data-phone-sidebar-view]) ul[class*="_archiveActivity"] { list-style: none; margin: 0 0 8px; padding: 8px 10px; max-height: 220px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; background: var(--hf-shell-bg-surface); border: 1px solid var(--hf-shell-border-subtle); border-left: 3px solid var(--hf-shell-danger); border-radius: 10px 3px 10px 10px; color: var(--hf-shell-text-primary); }
& :is([role="dialog"], [data-phone-sidebar-view]) ul[class*="_archiveActivity"] li { position: relative; padding: 6px 8px 6px 16px; border-radius: 6px; background: var(--hf-shell-bg-recessed); color: var(--hf-shell-text-primary); }
& :is([role="dialog"], [data-phone-sidebar-view]) ul[class*="_archiveActivity"] li::before { content: ""; position: absolute; left: 6px; top: 13px; width: 4px; height: 4px; background: var(--hf-shell-danger); }
& :is([role="dialog"], [data-phone-sidebar-view]) button[class*="_deleteAction"] { border: 1.5px solid var(--hf-shell-danger); border-radius: 8px 3px 8px 8px; background: color-mix(in srgb, var(--hf-shell-danger) 14%, var(--hf-shell-bg-recessed)); color: var(--hf-shell-danger); font-weight: 700; }
& :is([role="dialog"], [data-phone-sidebar-view]) button[class*="_deleteAction"]:hover:not(:disabled) { background: var(--hf-shell-danger); color: #fff; }
& :is([role="dialog"], [data-phone-sidebar-view]) select[class*="_renameInput"] { box-sizing: border-box; width: 100%; min-height: 40px; padding: 0 34px 0 12px; appearance: none; background: ${arrow} right 10px center / 14px no-repeat, var(--hf-shell-bg-recessed); color: var(--hf-shell-text-primary); border: 1.5px solid var(--hf-shell-border-strong); border-radius: 9px 3px 9px 9px; font-weight: 600; }
& :is([role="dialog"], [data-phone-sidebar-view]) input[class*="_renameInput"] { box-sizing: border-box; width: 100%; min-height: 40px; padding: 0 12px; background: var(--hf-shell-bg-recessed); color: var(--hf-shell-text-primary); border: 1.5px solid var(--hf-shell-border-strong); border-radius: 9px 3px 9px 9px; font-weight: 600; }
& :is([role="dialog"], [data-phone-sidebar-view]) :is(select[class*="_renameInput"], input[class*="_renameInput"]):focus-visible { border-color: var(--hf-shell-accent); outline: 2px solid var(--hf-shell-accent); outline-offset: 2px; }
& :is([role="dialog"], [data-phone-sidebar-view]) select[class*="_renameInput"] option { background: var(--hf-shell-bg-elevated); color: var(--hf-shell-text-primary); }
& :is([role="dialog"], [data-phone-sidebar-view]) div[class*="_renameError"] { padding: 8px 10px; border: 1px solid var(--hf-shell-danger); border-left: 3px solid var(--hf-shell-danger); border-radius: 7px; background: color-mix(in srgb, var(--hf-shell-danger) 10%, var(--hf-shell-bg-recessed)); color: var(--hf-shell-danger); }
& :is([role="dialog"], [data-phone-sidebar-view]) :is(p[class*="_deleteStatus"], div[class*="_deleteStatus"]) { color: var(--hf-shell-text-muted); }
& :is([role="dialog"], [data-phone-sidebar-view]) [class*="_defaultHarnessOption"] input { accent-color: var(--hf-shell-accent); }
& :is([role="dialog"], [data-phone-sidebar-view]) [class*="_defaultHarnessOptionTitle"] { color: var(--hf-shell-text-primary); font-weight: 700; }
& :is([role="dialog"], [data-phone-sidebar-view]) [class*="_defaultHarnessOptionDesc"] { color: var(--hf-shell-text-muted); }
& :is([role="dialog"], [data-phone-sidebar-view]) button[class*="_defaultHarnessTrigger"] { box-sizing: border-box; min-height: 40px; padding: 0 12px; background: var(--hf-shell-bg-recessed); color: var(--hf-shell-text-primary); border: 1.5px solid var(--hf-shell-border-strong); border-radius: 9px 3px 9px 9px; font-weight: 600; }
& :is([role="dialog"], [data-phone-sidebar-view]) button[class*="_defaultHarnessTrigger"]:hover:not(:disabled) { border-color: var(--hf-shell-accent); }
& :is([role="dialog"], [data-phone-sidebar-view]) button[class*="_defaultHarnessTrigger"]:focus-visible { border-color: var(--hf-shell-accent); outline: 2px solid var(--hf-shell-accent); outline-offset: 2px; }
& :is([role="dialog"], [data-phone-sidebar-view]):is(:has(ul[class*="_archiveActivity"]), :has(select[class*="_renameInput"]), :has(input[class*="_renameInput"]), :has([class*="_defaultHarnessOptions"])) div[class*="_footer"] button[class*="_outline"]:not([class*="_deleteAction"]) { border: 1.5px solid var(--hf-shell-border-strong); border-radius: 8px 3px 8px 8px; background: var(--hf-shell-bg-elevated); color: var(--hf-shell-text-primary); font-weight: 600; }
& :is([role="dialog"], [data-phone-sidebar-view]):has(:is(select[class*="_renameInput"], input[class*="_renameInput"], [class*="_defaultHarnessOptions"])) div[class*="_footer"] button[class*="_primary"] { border: 1px solid var(--hf-shell-accent); border-radius: 8px 3px 8px 8px; background: var(--hf-shell-accent-fill); color: var(--hf-shell-accent-contrast); font-weight: 700; }
& [role="tooltip"][class*="_bubble"][data-side] { background: var(--hf-shell-bg-recessed); color: var(--hf-shell-text-primary); border: 1px solid var(--hf-shell-border-strong); border-radius: 7px 2px 7px 7px; box-shadow: var(--hf-shell-shadow-card); }
& [class*="_phoneBackdrop"] { background: rgba(4,5,8,.72); backdrop-filter: blur(8px); }
& [data-phone-drawer] { border-right: 2px solid var(--hf-shell-accent); border-radius: 0 24px 8px 0; box-shadow: 14px 0 38px #000b; overflow: hidden; }
& [data-phone-drawer] [data-row-key][role="treeitem"]:not([data-row-key^="section:"]) { min-height: 48px; }
& [data-phone-drawer] :is([class*="_sessionOverflowButton"], [data-phone-sidebar-view] button) { min-width: 44px; min-height: 44px; }
& [data-phone-drawer] [class*="_sectionHeader"] :is(button[class*="_searchButton"], [class*="_activitySlot"] button[class*="_activityButton"], [class*="_headerActions"] button[class*="_iconButton"]) { width: 36px; height: 36px; min-width: 36px; min-height: 36px; }
& [data-phone-drawer] [class*="_activitySlot"]:not([class*="_activitySlotHidden"]) { max-width: 36px; }
& [data-phone-drawer] [class*="_searchSlot"]:not([class*="_searchSlotExpanded"]) { max-width: 36px; }
& [data-phone-drawer] [class*="_headerActions"]:not([class*="_headerActionsHidden"]) { max-width: 128px; }
}
${ROOT}[data-hf-preset-shell="street"] {
& :is([role="dialog"][class*="_dialog"]:has([class*="_millerRow"]), [role="dialog"]:has(ul[class*="_archiveActivity"]), [role="dialog"]:has(:is(select[class*="_renameInput"], input[class*="_renameInput"], [class*="_defaultHarnessOptions"])), [role="menu"] [class*="_material"]) { border: 2px solid #050507; border-radius: 14px 4px 14px 4px; box-shadow: 4px 4px 0 var(--hf-shell-accent); }
& :is([data-sidebar-group], [data-sidebar-pinned], [data-sidebar-custom-section], [data-sidebar-group-chats]),
& [data-section-drop-unsectioned]:has(> [data-row-key^="section:"]) { border-top: 1px solid #363a42; border-radius: 0; box-shadow: none; background: transparent; }
& [data-sidebar-pinned] { border-bottom: 1px solid #363a42; background: #161920; }
& [data-sidebar-custom-section] [data-sidebar-group],
& [data-section-drop-unsectioned]:has(> [data-row-key^="section:"]) [data-sidebar-group]:has([data-row-key^="workspace:"] > [class*="_slot"]) { border-top: 0; border-left: 1px dashed #4a505d; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_logoRow"] { border: 1px solid #363a42; border-left: 3px solid #c8ff00; border-radius: 0; background: #14171d; box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_newSession"] { border: 1px solid #c8ff00; border-left: 3px solid #c8ff00; border-radius: 0; background: rgba(200, 255, 0, 0.10); box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_newSession"]:hover { background: #c8ff00; color: #090b05; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_panelToggleBtn"] { border: 1px solid #363a42; border-radius: 0; background: #14171d; box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_panelList"] { border: 1px solid #363a42; border-radius: 0; background: #0a0b0f; box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_footArea"] :is([class*="_settingsArea"], [class*="_footerActions"]) button { border: 1px solid #363a42; border-radius: 0; background: #14171d; box-shadow: none; }
& [data-cx-region="sidebar"], & [data-phone-drawer] { --hf-shell-scroll-thumb: rgba(164, 174, 190, 0.36); --hf-shell-scroll-thumb-hover: #c8ff00; }
& [data-row-key][aria-selected="true"] { --dsh-row-surface: #c8ff00; }
& :is([data-cx-region="sidebar"], [data-phone-drawer]) [class*="_watchingBadge"] { border: 1px solid #c8ff00; border-radius: 0; background: #141a0c; color: #c8ff00; }
& [data-row-key][aria-selected="true"] [class*="_watchingBadge"] { border: 1px solid #050507; background: #090b05; color: #c8ff00; }
}
${ROOT}[data-hf-preset-shell="archive"] {
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_logoRow"] { border: 1px solid #cfd7e6; border-left: 3px solid #2455e7; border-radius: 0; background: #f7f9fc; box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_newSession"] { border: 1px solid #2455e7; border-left: 3px solid #2455e7; border-radius: 0; background: rgba(36, 85, 231, 0.08); color: #0f1730; box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_newSession"]:hover { background: #2455e7; color: #ffffff; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_panelToggleBtn"] { border: 1px solid #cfd7e6; border-radius: 0; background: #ffffff; color: #334155; box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) button[class*="_panelToggleBtn"]:hover { border-color: #2455e7; color: #ffffff; background: #2455e7; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_panelList"] { border: 1px solid #cfd7e6; border-radius: 0; background: #e3e8f3; box-shadow: none; }
& [data-cx-region="sidebar"] :is([class*="_panelRow"]:hover, [class*="_panelActive"], [class*="_panelRow"][aria-current="page"]) { background: #ffffff; border-color: transparent; color: #1b44c8; box-shadow: inset 3px 0 #2455e7; }
& :is([data-sidebar-group], [data-sidebar-pinned], [data-sidebar-custom-section]),
& [data-sidebar-group-chats],
& [data-section-drop-unsectioned]:has(> [data-row-key^="section:"]) { background: transparent; border: 0; border-top: 1px solid #c5cfe4; border-radius: 0; box-shadow: none; }
& [data-sidebar-pinned] { border-bottom: 1px solid #c5cfe4; background: #e5ebf7; }
& [data-sidebar-custom-section] [data-sidebar-group],
& [data-section-drop-unsectioned]:has(> [data-row-key^="section:"]) [data-sidebar-group]:has([data-row-key^="workspace:"] > [class*="_slot"]) { border-top: 0; border-left: 1px dashed #aebbd4; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_sectionHeader"] :is(button[class*="_searchButton"], [class*="_activitySlot"] button[class*="_activityButton"], [class*="_headerActions"] button[class*="_iconButton"]) { border-color: #c5cfe4; background: #ffffff; color: #334155; box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_sectionHeader"] :is(button[class*="_searchButton"], [class*="_activitySlot"] button[class*="_activityButton"], [class*="_headerActions"] button[class*="_iconButton"]):hover { border-color: #2455e7; background: #2455e7; color: #ffffff; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_sectionHeader"] [class*="_activitySlot"] button[class*="_activityButtonActive"] { border-color: #2455e7; background: #e8eefc; color: #1b44c8; }
& [data-cx-region="sidebar"] button[class*="_markAllReadButton"] { border-color: rgba(36, 85, 231, 0.36); background: #edf2ff; color: #1b44c8; }
& [data-cx-region="sidebar"] [data-row-key="empty:activity"] [class*="_backButton"] { border-color: #2455e7; background: #ffffff; color: #1b44c8; }
& [data-cx-region="sidebar"] [data-row-key^="workspace:"] > [class*="_slot"] { border-color: #b8c4dc; background: #ffffff; color: #475569; box-shadow: none; }
& [data-cx-region="sidebar"] [data-row-key^="workspace:"][aria-expanded="true"] > [class*="_slot"] { border-color: #2455e7; background: #e6eeff; color: #2455e7; box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_footArea"] :is([class*="_settingsArea"], [class*="_footerActions"]) button { border: 1px solid #c5cfe4; border-radius: 0; background: #ffffff; color: #14171f; box-shadow: none; }
& [data-cx-region="sidebar"]:not([class*="_collapsed"]) [class*="_footArea"] :is([class*="_settingsArea"], [class*="_footerActions"]) button:hover { border-color: #2455e7; color: #1b44c8; background: #f4f7ff; box-shadow: inset 3px 0 #2455e7; }
& [data-cx-region="sidebar"], & [data-phone-drawer] { --hf-shell-scroll-thumb: rgba(100, 116, 139, 0.34); --hf-shell-scroll-thumb-hover: rgba(36, 85, 231, 0.72); }
& [data-row-key][aria-selected="true"] { --dsh-row-surface: #2455e7; --dsw-alias-label-primary: #ffffff; --dsw-alias-label-secondary: #dbe6ff; --dsw-alias-label-tertiary: #c2d4ff; box-shadow: none; }
& [data-row-key][aria-selected="true"] [data-harness-id] { filter: brightness(0) invert(1); }
& :is([data-session-watching="true"], .cx-aag-row-badge) { border-color: rgba(36, 85, 231, 0.35); background: #e8eefc; color: #1b44c8; }
& [data-row-key][aria-selected="true"] :is([data-session-watching="true"], .cx-aag-row-badge) { background: #ffffff; color: #1b44c8; border-color: #ffffff; }
& :is([data-cx-region="sidebar"], [data-phone-drawer]) [class*="_watchingBadge"] { border-color: rgba(36, 85, 231, 0.42); background: #e8eefc; color: #1b44c8; }
& [data-row-key][aria-selected="true"] [class*="_watchingBadge"] { border-color: #ffffff; background: #ffffff; color: #1b44c8; }
& [role="dialog"]:has(:is(select[class*="_renameInput"], input[class*="_renameInput"], [class*="_defaultHarnessOptions"])) { border-color: #2455e7; }
& [role="dialog"]:has(ul[class*="_archiveActivity"]) { border-color: #dc2626; }
& [role="dialog"] [class*="_warning"] { background: #fef2f2; color: #b91c1c; border-color: rgba(220, 38, 38, 0.35); }
& [class*="_indicator"][class*="_success"] { background: #e6faf2; border-color: rgba(13, 159, 110, 0.45); color: #047857; }
& [data-cx-region="sidebar"], & [data-phone-drawer] { background: #eceff5; color: #14171f; }
& [data-phone-drawer] { box-shadow: 10px 0 32px rgba(15, 23, 42, 0.18); }
& [class*="_phoneBackdrop"] { background: rgba(15, 23, 42, 0.38); }
& [data-slot="sidebar"] :is([class*="_panelRow"], button[class*="_newSession"], [class*="_footer"] button) { color: #14171f; }
& [data-cx-region="sidebar"] [class*="_panelRow"] { color: #475166; }
& [data-cx-region="sidebar"] .hf-sb-brand-title { color: #0f1730; text-shadow: none; }
& [data-cx-region="sidebar"] .hf-sb-brand-badge { border-color: rgba(36, 85, 231, 0.32); background: rgba(36, 85, 231, 0.12); color: #2455e7; }
& [data-session-status="warning"] [class*="_timeStatus"] { color: #b45309; }
& [data-conversation-navigation-focus], & [data-shell-leading] { background: #f7f9fc; color: #14171f; border-color: #d5dce8; }
& [data-conversation-navigation-focus] [class*="_crumbCurrent"], & [data-conversation-navigation-focus][class*="_headerBlank"] [data-conversation-header-leading]::after { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='6' fill='none' stroke='%23ffffff' stroke-width='1.6'/%3E%3Cpath d='m10.8 5.2-1.6 4-4 1.6 1.6-4Z' fill='%23ffffff'/%3E%3C/svg%3E") 11px center/14px 14px no-repeat, var(--hf-shell-accent-fill); color: #ffffff; }
& [data-conversation-tabs] { background: #e5e9f2; border-color: #cfd7e6; }
& [data-conversation-tabs] [role="tab"] { color: #475166; }
& [data-conversation-tabs] [role="tab"][aria-selected="true"] { color: #ffffff; }
}
/* v0.35.0-v0.36.0 SettingsLauncher CLI update hint/popover & SplitConversationLayout */
${ROOT} [data-cli-updates-hint] { border-radius: 999px; font-family: var(--hf-font-mono); font-weight: 700; color: var(--hf-shell-accent); }
${ROOT} [data-cli-updates-hint] [class*="_cliHintDot"] { background: var(--hf-shell-accent); }
${ROOT} [data-cli-updates-popover][role="dialog"] { border: 1.5px solid var(--hf-shell-border-strong); border-top: 3px solid var(--hf-shell-accent); border-radius: var(--hf-shell-radius-card); background: var(--hf-shell-bg-surface); color: var(--hf-shell-text-primary); box-shadow: var(--hf-shell-shadow-card); font-family: var(--hf-font-ui); }
${ROOT} [data-cli-updates-popover] [class*="_cliItemVersion"] { font-family: var(--hf-font-mono); color: var(--hf-shell-accent); }
${ROOT} [data-cli-updates-popover] button[data-cli-updates-open] { border: 1px solid var(--hf-shell-accent); border-radius: 7px 2px 7px 7px; background: var(--hf-shell-accent-fill); color: var(--hf-shell-accent-contrast); font-weight: 700; }
${ROOT} [data-split-pane="true"][data-split-focused="true"]::before { background: var(--hf-shell-accent); }
${ROOT} [data-split-divider] { background: var(--hf-shell-border-subtle); }
${ROOT} [data-split-divider] [class*="_dividerHandle"]::after { background: var(--hf-shell-accent); }
${ROOT} [data-split-drop-preview] { border-color: var(--hf-shell-accent); background: color-mix(in srgb, var(--hf-shell-accent) 12%, transparent); }
/* v0.38.0-v0.39.0 paginated thread-tree moreChildren button & custom section quick new-session button */
${ROOT} [data-cx-region="sidebar"] button[class*="_moreChildren"] { color: var(--hf-shell-text-muted); font-family: var(--hf-font-mono); font-weight: 700; border-radius: 0; }
${ROOT} [data-cx-region="sidebar"] button[class*="_moreChildren"]:hover:not(:disabled) { color: var(--hf-shell-accent); background: var(--hf-shell-bg-elevated); }
${ROOT} [data-cx-region="sidebar"] button[class*="_sectionNewSessionButton"] { color: var(--hf-shell-text-muted); }
${ROOT} [data-cx-region="sidebar"] button[class*="_sectionNewSessionButton"]:hover { color: var(--hf-shell-accent); background: var(--hf-shell-bg-elevated); }
/* v0.41.0 SidebarStarCard */
${ROOT} [data-cx-region="sidebar"] [role="group"][class*="_card"]:has(button[class*="_starButton"]) { border: 1px solid var(--hf-shell-border-strong); border-left: 3px solid var(--hf-shell-accent); border-radius: 0; background: var(--hf-shell-bg-surface); color: var(--hf-shell-text-primary); box-shadow: none; font-family: var(--hf-font-ui); }
${ROOT} [data-cx-region="sidebar"] [role="group"][class*="_card"]:has(button[class*="_starButton"]) [class*="_repo"] { color: var(--hf-shell-text-muted); font-family: var(--hf-font-mono); }
${ROOT} [data-cx-region="sidebar"] [role="group"][class*="_card"]:has(button[class*="_starButton"]) button[class*="_starButton"] { border: 1px solid var(--hf-shell-accent); border-radius: 0; background: color-mix(in srgb, var(--hf-shell-accent) 12%, var(--hf-shell-bg-recessed)); color: var(--hf-shell-text-primary); font-weight: 700; }
${ROOT} [data-cx-region="sidebar"] [role="group"][class*="_card"]:has(button[class*="_starButton"]) button[class*="_starButton"]:hover:not(:disabled) { background: var(--hf-shell-accent); color: var(--hf-shell-accent-contrast); }
${ROOT} [data-cx-region="sidebar"] [role="group"][class*="_card"]:has(button[class*="_starButton"]) button[class*="_closeButton"] { color: var(--hf-shell-text-muted); }
${ROOT} [data-cx-region="sidebar"] [role="group"][class*="_card"]:has(button[class*="_starButton"]) button[class*="_closeButton"]:hover { color: var(--hf-shell-accent); background: var(--hf-shell-bg-elevated); }
${ROOT}[data-hf-preset-shell="street"] [data-cx-region="sidebar"] [role="group"][class*="_card"]:has(button[class*="_starButton"]) { border: 1px solid #363a42; border-left: 3px solid #c8ff00; background: #14171d; }
${ROOT}[data-hf-preset-shell="archive"] [data-cx-region="sidebar"] [role="group"][class*="_card"]:has(button[class*="_starButton"]) { border: 1px solid #cfd7e6; border-left: 3px solid #2455e7; background: #ffffff; color: #14171f; }
${ROOT}[data-hf-preset-shell="street"] [data-cli-updates-popover][role="dialog"] { border: 2px solid #050507; box-shadow: 4px 4px 0 #c8ff00; }
${ROOT}[data-hf-preset-shell="archive"] [data-cli-updates-popover][role="dialog"] { background: #ffffff; border-color: #2455e7; box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14); }
/* v0.43.0-v0.43.1 rounded canvas shell surface & sidebar compositor glide hover pill */
${ROOT} [data-cx-region="app"] { --dsh-shell-surface: var(--dsw-specific-sidebar-fill); --dsh-main-seam-border: var(--hf-shell-border-subtle); }
${ROOT} [data-cx-region="sidebar"] [role="tree"] [class*="_glidePill"] { border-radius: 0; background: var(--hf-shell-bg-elevated); box-shadow: inset 2px 0 var(--hf-shell-accent); }
${ROOT} [data-cx-region="sidebar"] [role="tree"][data-glide-active="true"] [data-row-key][role="treeitem"]:not([data-row-key^="section:"]):not([aria-selected="true"]):not([class*="_menuOpen"]):hover { background: transparent; box-shadow: none; }
${ROOT}[data-hf-preset-shell="archive"] [data-cx-region="sidebar"] [role="tree"] [class*="_glidePill"] { background: #e4e9f4; box-shadow: inset 2px 0 #2455e7; }
@media (prefers-reduced-motion: reduce) { ${ROOT} [data-session-status="ongoing"] :is([data-state="ongoing"], [data-state="ongoing"]::before, [data-state="ongoing"]::after) { animation: none; } }
`

