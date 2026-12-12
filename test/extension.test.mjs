import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { buildZip, collectExtensionFiles } from '../scripts/pack-zip.mjs'
import * as core from '../shared/fairy-core.mjs'
import {
  DEFAULT_SETTINGS,
  clampDockPos,
  greetLine,
  hddWelcomeLine,
  normalizeSettings,
  renderFairyEyeSvg,
} from '../shared/fairy-core.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ALLOWED_PACKAGE_SUFFIX = /\.(?:js|mjs|cjs|css|json|png|jpe?g|webp|gif|woff2|md|txt|svg|ts|tsx|ya?ml)$/iu
const ALLOWED_PACKAGE_BASENAME = /^(?:licen[cs]e|notice|\.gitignore|\.gitattributes)$/iu

test('panel presets follow the global selection while preserving explicit legacy usage choices', () => {
  assert.equal(typeof core.resolvePanelPreset, 'function')
  assert.deepEqual(core.VALID_PRESETS, ['amber', 'street', 'archive'])
  assert.deepEqual(core.VALID_PANEL_PRESETS, ['follow', ...core.VALID_PRESETS])
  assert.deepEqual(core.PANEL_KEYS, ['shell', 'chat', 'composer', 'rightbar', 'settings', 'usage'])
  for (const globalPreset of core.VALID_PRESETS) {
    const settings = normalizeSettings({ globalPreset })
    for (const panel of core.PANEL_KEYS) {
      assert.equal(core.resolvePanelPreset(settings, panel), globalPreset)
      const prefix = `panel${panel[0].toUpperCase()}${panel.slice(1)}`
      const key = panel === 'usage' ? 'webUsagePreset' : `${prefix}Preset`
      for (const preset of core.VALID_PANEL_PRESETS) {
        assert.equal(core.resolvePanelPreset(normalizeSettings({ globalPreset, [key]: preset }), panel),
          preset === 'follow' ? globalPreset : preset)
      }
      assert.equal(normalizeSettings({ [key]: 'invalid' })[key], 'follow')
      if (panel !== 'usage') assert.equal(normalizeSettings({ [`${prefix}Enabled`]: false })[`${prefix}Enabled`], false)
    }
  }
  assert.equal(normalizeSettings({ globalPreset: 'follow' }).globalPreset, 'amber')
  assert.equal(normalizeSettings({ webRightbarFilesEnhance: false }).webRightbarFilesEnhance, false)
  assert.equal(DEFAULT_SETTINGS.enableMotionJuice, true)
  assert.equal(normalizeSettings({ enableMotionJuice: false }).enableMotionJuice, false)
  assert.equal(normalizeSettings({ enableMotionJuice: 'invalid' }).enableMotionJuice, true)
  assert.equal(DEFAULT_SETTINGS.enableChatAnimatedAvatar, true)
  assert.equal(normalizeSettings({ enableChatAnimatedAvatar: false }).enableChatAnimatedAvatar, false)
  assert.equal(normalizeSettings({ enableChatAnimatedAvatar: 'invalid' }).enableChatAnimatedAvatar, true)
  for (const preset of ['amber', 'street', 'archive']) {
    assert.equal(normalizeSettings({ webUsagePreset: preset }).webUsagePreset, preset)
  }
  const manifest = JSON.parse(readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'))
  assert.equal(manifest.version, '2.3.0')
  assert.equal(JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version, manifest.version)
  assert.equal(manifest.settingsSchema.length, 24)
  assert.deepEqual(Object.fromEntries(manifest.settingsSchema.map(({ key, default: value }) => [key, value])), DEFAULT_SETTINGS)
  for (const field of manifest.settingsSchema.filter(({ type }) => type === 'select')) {
    const expected = field.key === 'globalPreset'
      ? core.VALID_PRESETS
      : field.key === 'chatBubbleStyle'
        ? core.VALID_CHAT_BUBBLE_STYLES
        : core.VALID_PANEL_PRESETS
    assert.deepEqual(field.options.map(({ value }) => value), expected)
  }
})

test('H.D.D icons provide the complete uniform SVG vocabulary with escaped rendering options', async () => {
  const iconFile = path.join(ROOT, 'shared/hdd-icons.mjs')
  assert.ok(existsSync(iconFile), 'Shared H.D.D icon library must exist')
  const { HDD_ICONS, renderHddIcon } = await import('../shared/hdd-icons.mjs')
  const required = 'spark sliders eye eye-off move refresh reset play stop send chevron-up chevron-down chevron-right check x alert shield terminal folder file-code search puzzle keyboard globe layers cpu activity pin clock radio layout-sidebar message-square command preset-amber preset-street preset-archive'.split(' ')
  assert.doesNotMatch(readFileSync(iconFile, 'utf8'), /\p{Extended_Pictographic}|\uFE0F|\u20E3/u)
  for (const name of required) {
    assert.ok(Object.hasOwn(HDD_ICONS, name), name)
    assert.match(HDD_ICONS[name], /^<svg\b[^>]*>[\s\S]+<\/svg>$/)
    const svg = renderHddIcon(name)
    for (const attr of ['viewBox="0 0 24 24"', 'fill="none"', 'stroke="currentColor"', 'stroke-width="1.75"', 'stroke-linecap="square"', 'stroke-linejoin="miter"', 'aria-hidden="true"', 'width="16"', 'height="16"']) assert.ok(svg.includes(attr), `${name}: ${attr}`)
    assert.doesNotMatch(svg, /role="img"|<title>/)
  }
  const labeled = renderHddIcon('spark', { size: 24, className: 'hdd" onclick="bad', title: '<&"' })
  assert.match(labeled, /width="24" height="24"/)
  assert.match(labeled, /role="img"/)
  assert.match(labeled, /<title>&lt;&amp;&quot;<\/title>/)
  assert.doesNotMatch(labeled, /" onclick="bad/)
})

test('manifest.json conforms to CodexHost manifestVersion 2 requirements', () => {
  const manifest = JSON.parse(readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'))
  assert.equal(manifest.manifestVersion, 2)
  assert.match(manifest.id, /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/)
  assert.ok(manifest.name?.en && manifest.name?.['zh-CN'])
  assert.ok(manifest.description?.en && manifest.description?.['zh-CN'])
  assert.ok(manifest.details?.en && manifest.details?.['zh-CN'])
  assert.ok(Array.isArray(manifest.categories) && manifest.categories.length > 0)
  assert.ok(manifest.page?.entry === 'page/index.mjs' && manifest.page?.style === 'page/style.css')
  assert.ok(manifest.widget?.entry === 'widget/index.mjs' && manifest.widget?.style === 'widget/style.css')
  assert.ok(manifest.web?.entry === 'web/index.mjs' && manifest.web?.style === 'web/style.css')
  assert.equal(manifest.backend, undefined, 'Pure frontend extension must not declare backend')

  // Icon <= 128 KiB, screenshots <= 4 and <= 512 KiB each (total <= 2 MiB)
  const iconBytes = statSync(path.join(ROOT, manifest.icon)).size
  assert.ok(iconBytes > 0 && iconBytes <= 128 * 1024, `Icon size ${iconBytes} exceeds 128 KiB`)
  assert.ok(Array.isArray(manifest.screenshots) && manifest.screenshots.length <= 4)
  let totalScreenshots = 0
  for (const rel of manifest.screenshots) {
    const size = statSync(path.join(ROOT, rel)).size
    assert.ok(size > 0 && size <= 512 * 1024, `Screenshot ${rel} (${size} B) exceeds 512 KiB`)
    totalScreenshots += size
  }
  assert.ok(totalScreenshots <= 2 * 1024 * 1024, `Total screenshots (${totalScreenshots} B) exceeds 2 MiB`)
})

test('repository contains only v2-allowed file types for direct GitHub zipball installation', () => {
  const skipDirs = new Set(['.git', '.work', '.workorders', 'node_modules'])
  const invalid = []
  function walk(dir, prefix = '') {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (skipDirs.has(entry.name)) continue
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full, rel)
      else if (entry.isFile()) {
        if (!ALLOWED_PACKAGE_SUFFIX.test(rel) && !ALLOWED_PACKAGE_BASENAME.test(entry.name)) {
          invalid.push(rel)
        }
      }
    }
  }
  walk(ROOT)
  assert.deepEqual(invalid, [], `Unsupported files would break GitHub zipball import: ${invalid.join(', ')}`)
})

test('shared helpers normalize settings, clamp coordinates, and localize greetings', () => {
  assert.deepEqual(normalizeSettings({}), DEFAULT_SETTINGS)
  assert.equal(normalizeSettings({ eyeSize: 999 }).eyeSize, 168)
  assert.equal(normalizeSettings({ eyeSize: 10 }).eyeSize, 72)
  assert.equal(normalizeSettings({ showEye: false, enableWebTheme: false }).showEye, false)
  const clamped = clampDockPos({ x: -100, y: 9999 }, { width: 1280, height: 720 }, 120)
  assert.ok(clamped.x >= 68 && clamped.x <= 1280 - 68)
  assert.ok(clamped.y >= 68 && clamped.y <= 720 - 68)
  assert.match(greetLine('zh-CN', 9), /早上好/)
  assert.match(greetLine('en', 9), /Good morning/)
  assert.match(hddWelcomeLine('zh-CN', 14), /中午好/)
  assert.match(hddWelcomeLine('en', 20), /Good evening/)
})

test('CSS uses Microsoft YaHei UI font and widget restricts pointer-events: auto to interactive controls', () => {
  const webCss = readFileSync(path.join(ROOT, 'web/style.css'), 'utf8')
  assert.match(webCss, /Microsoft YaHei/)
  assert.doesNotMatch(webCss, /FZZongYi|方正综艺/)
  const widgetCss = readFileSync(path.join(ROOT, 'widget/style.css'), 'utf8')
  assert.match(widgetCss, /:host\s*\{[^}]*pointer-events:\s*none/s)
  assert.match(widgetCss, /\.hf-layer\s*\{[^}]*pointer-events:\s*none/s)
  assert.match(widgetCss, /\.hf-core\s*\{[^}]*pointer-events:\s*auto/s)
  const pageCss = readFileSync(path.join(ROOT, 'page/style.css'), 'utf8')
  assert.match(pageCss, /--cx-page-bg/)
  assert.match(pageCss, /--cx-page-surface/)
  assert.match(pageCss, /--cx-page-text/)
})

test('built .zip has manifest.json at root and passes CodexHost host-extension validators', async () => {
  const { manifest, files } = collectExtensionFiles(ROOT)
  assert.ok(files.has('manifest.json'))
  assert.ok(files.has('page/index.mjs'))
  assert.ok(files.has('widget/index.mjs'))
  assert.ok(files.has('web/index.mjs'))
  assert.ok(files.has('shared/fairy-core.mjs'))
  assert.ok(files.has('shared/hdd-icons.mjs'))
  for (const module of ['tokens', 'shell-css', 'chat-css', 'chat-avatar-fx', 'composer-css', 'model-select-css', 'model-select-fx', 'rightbar-css', 'rightbar-files', 'settings-css', 'settings-shadow', 'juice-css', 'juice-fx']) {
    assert.ok(files.has(`web/panels/${module}.mjs`))
  }
  assert.ok([...files.keys()].every((name) => !name.split('/').includes('.workorders')))
  assert.ok(files.has('assets/boot.webp'), 'Animated WebP boot asset must be included')
  const bootBytes = files.get('assets/boot.webp')
  assert.equal(bootBytes.toString('ascii', 0, 4), 'RIFF')
  assert.equal(bootBytes.toString('ascii', 8, 12), 'WEBP')
  assert.ok(bootBytes.length <= 16 * 1024 * 1024, `boot.webp (${bootBytes.length} B) exceeds 16 MiB`)

  const zip = buildZip(files)
  assert.ok(zip.length > 0 && zip.length <= 64 * 1024 * 1024)

  // If sibling CodexHost v0.25.1 workspace exists, run CodexHost's official validators directly!
  const pkgFilesDir = path.resolve(ROOT, '../agy-background-wake/packages/harness-plugin-files/dist')
  const contractsDir = path.resolve(ROOT, '../agy-background-wake/packages/shared-contracts/dist')
  if (existsSync(path.join(pkgFilesDir, 'extension-zip.js')) && existsSync(path.join(contractsDir, 'host-extensions.js'))) {
    const { readExtensionZip } = await import(pathToFileURL(path.join(pkgFilesDir, 'extension-zip.js')).href)
    const { indexHostPackage, readHostManifest, validateHostPackageEntries } = await import(
      pathToFileURL(path.join(pkgFilesDir, 'host-extension-package.js')).href
    )
    const { hostExtensionCapabilities, hostExtensionTargets } = await import(
      pathToFileURL(path.join(contractsDir, 'host-extensions.js')).href
    )

    const extracted = await readExtensionZip(zip)
    assert.ok(extracted.has('manifest.json'), 'manifest.json must be at ZIP root')
    const { digest } = indexHostPackage(extracted)
    assert.match(digest, /^[a-f0-9]{64}$/)
    const read = (resource) => {
      const bytes = extracted.get(resource)
      if (!bytes) throw new Error(`Missing resource: ${resource}`)
      return bytes
    }
    const parsed = await readHostManifest(read)
    assert.equal(parsed.id, manifest.id)
    assert.equal(parsed.manifestVersion, 2)
    assert.deepEqual(hostExtensionCapabilities(parsed), {
      hasPage: true,
      hasWidget: true,
      hasDesktop: false,
      hasWeb: true,
      hasBackend: false,
    })
    assert.deepEqual(hostExtensionTargets(parsed), ['desktop', 'web'])
    const artwork = await validateHostPackageEntries(parsed, read)
    assert.equal(artwork.icon?.mime, 'image/png')
    assert.equal(artwork.screenshots.length, manifest.screenshots.length)
  }
})

test('web/index.mjs guards textContent, style vars, and self-mutations against MutationObserver loops', () => {
  const webSource = readFileSync(path.join(ROOT, 'web/index.mjs'), 'utf8')
  assert.match(webSource, /greetingEl\.textContent !== nextGreeting/)
  assert.match(webSource, /heroContent\.style\.getPropertyValue\(prop\) !== value/)
  assert.match(webSource, /mount\.container\.contains\(record\.target\)/)
  assert.match(webSource, /isOwnedMountMutation\(record, heroMount, heroContent\)/)
  assert.match(webSource, /isOwnedMountMutation\(record, usageMount, usageTarget\)/)
  assert.match(webSource, /syncObservedHeroTargets\(\)/)
  assert.match(webSource, /initialSettings: \{ \.\.\.settings, webUsagePreset: resolvePanelPreset\(settings, 'usage'\) \}/)
  assert.match(webSource, /usagePanel\.syncSettings\(\{ \.\.\.settings, webUsagePreset: resolvePanelPreset\(settings, 'usage'\) \}\)/)
  assert.match(webSource, /usageMount\.container/)
  assert.match(webSource, /isOwnedMountMutation\(record, brandMount, brandTarget\)/)
  assert.match(webSource, /isOwnedMountMutation\(record, railMount, railTarget\)/)
  assert.match(webSource, /H\.D\.D System/)
  assert.match(webSource, /Fairy Ⅲ型人工智能/)
  assert.match(webSource, /createFairyEye\(doc,\s*\{\s*signal,\s*interactiveGlitch:\s*false,\s*idSuffix:\s*'sb'\s*\}\)/)
})

test('renderFairyEyeSvg scopes gradient and clipPath IDs when idSuffix is provided', () => {
  const scoped = renderFairyEyeSvg('sb')
  assert.match(scoped, /id="hf-outer-gradient-sb"/)
  assert.match(scoped, /url\(#hf-outer-gradient-sb\)/)
  assert.match(scoped, /id="hf-lid-cover-clip-sb"/)
  assert.match(scoped, /url\(#hf-lid-cover-clip-sb\)/)
  assert.doesNotMatch(scoped, /id="hf-lid-cover-clip"/)
})

test('web/style.css hides hero native headline during H.D.D backdrop and styles sidebar H.D.D brand lockup', () => {
  const webCss = readFileSync(path.join(ROOT, 'web/style.css'), 'utf8')
  const heroHideMatch = webCss.match(/\[data-content-phase="hero"\]\s+\[class\*="_headline"\]:has\(\[class\*="_titleGroup"\]\)\s*\{([^}]*)\}/)
  assert.ok(heroHideMatch, 'Expected hero headline hide rule')
  assert.match(heroHideMatch[1], /visibility:\s*hidden/)
  assert.match(heroHideMatch[1], /pointer-events:\s*none/)

  assert.match(webCss, /\[data-cx-region="sidebar"\]\s+\[class\*="_brandIdentity"\]:has\(\.hf-sb-brand\)\s*>\s*:is\(\[class\*="_brandMark"\],\s*\[class\*="_brandName"\]\)\s*\{[^}]*display:\s*none\s*!important/s)
  assert.match(webCss, /\.hf-sb-brand-title\s*\{/)
  assert.match(webCss, /\.hf-sb-brand-badge\s*\{/)

  // Expanded usage mode must keep the exact same welcome composer width, H.D.D. backdrop opacity, and bottom heading text
  assert.doesNotMatch(webCss, /\[data-hf-usage="expanded"\]\s+\[class\*="_composerHero"\]\s*\{[^}]*max-width:/s)
  assert.doesNotMatch(webCss, /\[data-hf-usage="expanded"\]::after/)
  assert.doesNotMatch(webCss, /\.hf-hdd-copy-logo/)
})

test('web/style.css keeps sidebar ongoing/done indicators in their native 16px flex slots with vector rings and selected-row contrast', () => {
  const webCss = readFileSync(path.join(ROOT, 'web/style.css'), 'utf8')
  const ongoingSvgMatch = webCss.match(/\[data-session-status="ongoing"\]\s+svg\[data-state="ongoing"\]\s*\{([^}]*)\}/)
  assert.ok(ongoingSvgMatch, 'Expected ongoing svg rule')
  assert.match(ongoingSvgMatch[1], /position:\s*relative/)
  assert.doesNotMatch(ongoingSvgMatch[1], /position:\s*absolute/)
  assert.match(ongoingSvgMatch[1], /width:\s*16px/)
  assert.match(ongoingSvgMatch[1], /height:\s*20px/)
  assert.match(ongoingSvgMatch[1], /margin:\s*0/)
  assert.match(ongoingSvgMatch[1], /data:image\/svg\+xml/)

  const ringsMatch = webCss.match(/\[data-session-status="ongoing"\]:has\(svg\[data-state="ongoing"\]\)::after\s*\{([^}]*)\}/)
  assert.ok(ringsMatch, 'Expected ongoing rings rule')
  assert.match(ringsMatch[1], /left:\s*8px/)
  assert.match(ringsMatch[1], /var\(--hf-running-ring-svg\)/)
  assert.match(webCss, /@keyframes\s+hf-running-wave\s*\{[\s\S]*?scale\(0\.54\)[\s\S]*?scale\(0\.94\)/)
  assert.match(webCss, /\[aria-selected="true"\]\s+\[data-session-status="ongoing"\]:has\(svg\[data-state="ongoing"\]\)\s*\{[^}]*--hf-running-ring-svg:/s)
  assert.match(webCss, /\[aria-selected="true"\]\s+\[data-session-watching="true"\]\s*\{[^}]*background:\s*#181710/s)

  const doneDotMatch = webCss.match(/\[data-session-status="done"\]\s+\[data-state="done"\]\s*\{([^}]*)\}/)
  assert.ok(doneDotMatch, 'Expected done dot slot rule')
  assert.match(doneDotMatch[1], /margin-inline:\s*3px/)
})

test('all five panels and settings shadow bridge support both theme-dark and theme-light polarity', () => {
  const gate = 'html:is([data-cx-ext-hdd-fairy-theme-dark],[data-cx-ext-hdd-fairy-theme-light])'
  for (const rel of [
    'web/panels/tokens.mjs',
    'web/panels/shell-css.mjs',
    'web/panels/chat-css.mjs',
    'web/panels/composer-css.mjs',
    'web/panels/model-select-css.mjs',
    'web/panels/rightbar-css.mjs',
    'web/panels/settings-css.mjs',
    'web/panels/settings-shadow.mjs',
    'web/panels/juice-css.mjs',
  ]) {
    const content = readFileSync(path.join(ROOT, rel), 'utf8')
    assert.ok(content.includes(gate), `${rel} must gate on both theme-dark and theme-light`)
  }
  const webCss = readFileSync(path.join(ROOT, 'web/style.css'), 'utf8')
  assert.match(webCss, /html\[data-cx-ext-hdd-fairy-theme-dark\]\s*\{[\s\S]*?color-scheme:\s*dark(?:\s*!important)?;/)
  assert.match(webCss, /html\[data-cx-ext-hdd-fairy-theme-light\]\s*\{[\s\S]*?color-scheme:\s*light(?:\s*!important)?;/)
  assert.match(webCss, /html\[data-cx-ext-hdd-fairy-theme-light\]\s+body\[data-ds-dark-theme\]/)
  assert.match(webCss, /--ch-sidebar-text-primary:\s*#14171f;/)
  assert.match(webCss, /html\[data-cx-ext-hdd-fairy-theme-light\]\[data-hf-panel-chat="1"\]\[data-cx-ext-hdd-fairy-hero\][\s\S]*?::after\s*\{[\s\S]*?filter:\s*brightness\(0\)/)
})

test('workorder 019 sidebar, turn rail, selection submit kbd, watch notice, and zero-emoji invariants hold', () => {
  const shellCss = readFileSync(path.join(ROOT, 'web/panels/shell-css.mjs'), 'utf8')
  assert.doesNotMatch(shellCss, /(?<!button)\[class\*="_newSession"\]/, 'Must never match inner _newSession* spans')
  assert.match(shellCss, /button\[class\*="_newSession"\]/)
  assert.match(shellCss, /\[data-sidebar-pinned\]\s+\[data-row-key\^="section:"\]\s*\{[^}]*background:\s*transparent/)
  assert.match(shellCss, /::-webkit-scrollbar-thumb/)

  const chatCss = readFileSync(path.join(ROOT, 'web/panels/chat-css.mjs'), 'utf8')
  assert.match(chatCss, /\[data-turn-navigation\]\s+button\[aria-current="true"\]\s*\{\s*background:\s*transparent\s*!important;\s*\}/)
  assert.match(chatCss, /\[data-turn-navigation\]\s+button\[aria-current="true"\]::before/)
  assert.match(chatCss, /\[data-turn-navigation\]\s+button\[data-neighbor-distance="0"\]::before/)
  assert.match(chatCss, /\[data-selection-actions\]\s+button\[class\*="_submit"\]\s+kbd\s*\{\s*display:\s*none\s*!important;\s*\}/)
  assert.match(chatCss, /\[data-thread-watch-notice\]/)
  assert.match(chatCss, /\[data-outcome="completed"\]/)
  assert.match(chatCss, /\[class\*="_open"\]\s+a/)

  for (const rel of [
    'manifest.json',
    'shared/fairy-core.mjs',
    'web/index.mjs',
    'page/index.mjs',
    'web/panels/shell-css.mjs',
    'web/panels/chat-css.mjs',
    'web/panels/chat-avatar-fx.mjs',
    'web/panels/composer-css.mjs',
    'web/panels/model-select-css.mjs',
    'web/panels/model-select-fx.mjs',
    'web/panels/juice-css.mjs',
    'web/panels/juice-fx.mjs',
  ]) {
    assert.doesNotMatch(
      readFileSync(path.join(ROOT, rel), 'utf8'),
      /\p{Extended_Pictographic}|\uFE0F|\u20E3/u,
      `${rel} must remain zero-emoji`,
    )
  }
})

test('workorder 020 periodic table matcher, effort tier resolver, and model-select CSS presets hold', async () => {
  const { matchElementSpec, resolveEffortTier, mountModelSelectEnhancer } = await import('../web/panels/model-select-fx.mjs')
  const { MODEL_SELECT_PANEL_CSS } = await import('../web/panels/model-select-css.mjs')

  assert.equal(typeof mountModelSelectEnhancer, 'function')

  // Matches the 4 Antigravity element cores in periodic order
  assert.equal(matchElementSpec('Gemini 4 Hydrogen')?.sym, 'H')
  assert.equal(matchElementSpec('Gemini 4 Hydrogen')?.z, '01')
  assert.equal(matchElementSpec('Gemini 4 Carbon')?.sym, 'C')
  assert.equal(matchElementSpec('Gemini 4 Carbon')?.z, '06')
  assert.equal(matchElementSpec('Gemini 4 Neon')?.sym, 'Ne')
  assert.equal(matchElementSpec('Gemini 4 Neon')?.z, '10')
  assert.equal(matchElementSpec('Gemini 4 Argon')?.sym, 'Ar')
  assert.equal(matchElementSpec('Gemini 4 Argon')?.z, '18')

  // Strictly excludes Orchestrator variants and non-element models
  assert.equal(matchElementSpec('Orchestrator (Neon)'), null)
  assert.equal(matchElementSpec('Orchestrator (Carbon)'), null)
  assert.equal(matchElementSpec('Orchestrator (Argon)'), null)
  assert.equal(matchElementSpec('Gemini 3.8 Flash'), null)
  assert.equal(matchElementSpec('Claude Opus 5.5'), null)
  assert.equal(matchElementSpec('Claude Sonnet 5.5'), null)
  assert.equal(matchElementSpec('GPT-OSS 120B'), null)

  // Effort tier four-stage mapping (including xhigh / max / ultra -> overdrive)
  assert.equal(resolveEffortTier('none'), 'low')
  assert.equal(resolveEffortTier('minimal'), 'low')
  assert.equal(resolveEffortTier('Low'), 'low')
  assert.equal(resolveEffortTier('低'), 'low')
  assert.equal(resolveEffortTier('Medium'), 'medium')
  assert.equal(resolveEffortTier('中'), 'medium')
  assert.equal(resolveEffortTier('High'), 'high')
  assert.equal(resolveEffortTier('高'), 'high')
  assert.equal(resolveEffortTier('xhigh'), 'overdrive')
  assert.equal(resolveEffortTier('XHigh'), 'overdrive')
  assert.equal(resolveEffortTier('max'), 'overdrive')
  assert.equal(resolveEffortTier('ultra'), 'overdrive')
  assert.equal(resolveEffortTier('超高'), 'overdrive')
  assert.equal(resolveEffortTier('High', 2, 3), 'overdrive')
  assert.equal(resolveEffortTier('High', 2, 4), 'high')

  // Model-select CSS gating, three presets, overdrive keyframes, reduced motion & mobile rules
  assert.ok(MODEL_SELECT_PANEL_CSS.includes('html:is([data-cx-ext-hdd-fairy-theme-dark],[data-cx-ext-hdd-fairy-theme-light])[data-hf-panel-composer="1"]'))
  assert.ok(MODEL_SELECT_PANEL_CSS.includes('[data-hf-preset-composer="street"]'))
  assert.ok(MODEL_SELECT_PANEL_CSS.includes('[data-hf-preset-composer="archive"]'))
  assert.match(MODEL_SELECT_PANEL_CSS, /@keyframes\s+hf-overdrive-flow/)
  assert.match(MODEL_SELECT_PANEL_CSS, /@keyframes\s+hf-overdrive-sheen/)
  assert.match(MODEL_SELECT_PANEL_CSS, /@keyframes\s+hf-particle-jet/)
  assert.match(MODEL_SELECT_PANEL_CSS, /@media\s*\(prefers-reduced-motion:\s*reduce\)/)
  assert.match(MODEL_SELECT_PANEL_CSS, /width:\s*min\(340px,\s*calc\(100vw - 24px\)\)/)
  assert.match(MODEL_SELECT_PANEL_CSS, /font-size:\s*16px/)
})

test('workorder 021 chat CSS covers Telegram grouping, live eye overlay, v0.28.1 native virtualization compatibility, and redesigned compaction/command bars', async () => {
  const { CHAT_PANEL_CSS } = await import('../web/panels/chat-css.mjs')

  // Telegram grouping & live eye overlay
  assert.match(CHAT_PANEL_CSS, /\[data-hf-avatar-grouped="1"\]::before/)
  assert.match(CHAT_PANEL_CSS, /\[data-hf-avatar-grouped="1"\]::after/)
  assert.match(CHAT_PANEL_CSS, /\[data-hf-avatar-grouped="1"\]\s*>\s*\[class\*="_body"\]::before/)
  assert.match(CHAT_PANEL_CSS, /\[data-hf-live-eye="1"\]::before/)
  assert.match(CHAT_PANEL_CSS, /\.hf-chat-eye-mount\s*\{[^}]*position:\s*absolute;[^}]*left:\s*0;[^}]*top:\s*0;[^}]*width:\s*34px;[^}]*height:\s*34px;/)

  // v0.28.1 native transcript virtualization owns offscreen pruning: must not apply content-visibility: auto
  assert.doesNotMatch(CHAT_PANEL_CSS, /content-visibility:\s*auto/)
  assert.doesNotMatch(CHAT_PANEL_CSS, /contain-intrinsic-size:\s*auto 160px/)

  // Compaction & command bar redesign: no cyan-green crescent, crisp left pillar & padding
  assert.doesNotMatch(CHAT_PANEL_CSS, /div\[data-command\]\[data-state="ok"\]\s*\[data-disclosure-row\]\s*\{[^}]*inset 3px 0 #3ef0b0/)
  assert.match(CHAT_PANEL_CSS, /padding:\s*7px 12px 7px 14px;/)
  assert.match(CHAT_PANEL_CSS, /border-left:\s*3\.5px solid var\(--hf-chat-accent\);/)
  assert.match(CHAT_PANEL_CSS, /border-radius:\s*10px 3px 10px 10px;/)
  assert.match(CHAT_PANEL_CSS, /div\[data-tool="compact_context"\]\[data-state\]/)
  assert.match(CHAT_PANEL_CSS, /border-left-color:\s*var\(--hf-chat-danger\);/)
  assert.match(CHAT_PANEL_CSS, /\[data-hf-preset-chat="street"\][\s\S]*?div\[class\*="_compactionRow"\]\s+button\[class\*="_compactionButton"\]/)
  assert.match(CHAT_PANEL_CSS, /\[data-hf-preset-chat="archive"\][\s\S]*?div\[class\*="_compactionRow"\]\s+button\[class\*="_compactionButton"\]/)

  // Page control console includes enableChatAnimatedAvatar mechanical switch with zero-emoji SVG icon
  const pageSrc = readFileSync(path.join(ROOT, 'page/index.mjs'), 'utf8')
  assert.match(pageSrc, /enableChatAnimatedAvatar/)
  assert.match(pageSrc, /对话气泡动态 Fairy 眼徽/)
  assert.match(pageSrc, /Animated Chat Fairy Avatar/)
})

test('workorder 021 chat-avatar-fx groups consecutive assistant messages, mounts viewport-only unique live eyes, and cleans up completely', async () => {
  const { computeChatAvatarGroups, mountChatAvatarFx } = await import('../web/panels/chat-avatar-fx.mjs')

  // Minimal DOM node supporting matches/closest/querySelectorAll for unit testing
  class TestEl {
    constructor(tag, attrs = {}, className = '') {
      this.tagName = tag
      this.attributes = new Map(Object.entries(attrs).map(([k, v]) => [k, String(v)]))
      this.className = className
      this.dataset = {}
      this.children = []
      this.parentNode = null
      this.isConnected = true
      this.innerHTML = ''
      this.textContent = ''
    }
    setAttribute(k, v) { this.attributes.set(k, String(v)) }
    getAttribute(k) { return this.attributes.get(k) ?? null }
    hasAttribute(k) { return this.attributes.has(k) }
    removeAttribute(k) { this.attributes.delete(k) }
    append(...nodes) {
      for (const n of nodes) {
        n.parentNode = this
        n.isConnected = true
        this.children.push(n)
      }
    }
    remove() {
      if (this.parentNode) {
        this.parentNode.children = this.parentNode.children.filter((c) => c !== this)
        this.parentNode = null
      }
      this.isConnected = false
    }
    matches(sel) {
      if (sel.includes('[data-chat-flow-kind="user"]') && (this.getAttribute('data-chat-flow-kind') === 'user' || this.getAttribute('data-chat-flow-kind') === 'steering')) return true
      if (sel === '[hidden]') return this.hasAttribute('hidden')
      if (sel === '[data-conversation-scroll]') return this.hasAttribute('data-conversation-scroll')
      return false
    }
    closest(sel) {
      let cur = this
      while (cur) {
        if (cur.matches(sel)) return cur
        cur = cur.parentNode
      }
      return null
    }
    querySelector(sel) {
      if (sel.includes('_body')) return this.children.find((c) => c.className.includes('_body')) ?? null
      return null
    }
    querySelectorAll(sel) {
      const out = []
      const walk = (node) => {
        for (const ch of node.children) {
          if (sel.includes('[data-chat-flow]:not') && ch.hasAttribute('data-chat-flow') && !ch.hasAttribute('data-step-process-content')) out.push(ch)
          else if (sel.includes('[data-chat-flow-kind="user"]')) {
            if (ch.getAttribute('data-chat-flow-kind') === 'user' || ch.getAttribute('data-chat-flow-kind') === 'steering' || (ch.className.includes('_root') && ch.parentNode?.hasAttribute('data-selection-answer'))) {
              out.push(ch)
            }
          } else if (sel.includes('hf-chat-eye-mount') && ch.className.includes('hf-chat-eye-mount')) {
            out.push(ch)
          } else if (sel.includes('data-hf-live-eye') && ch.hasAttribute('data-hf-live-eye')) {
            out.push(ch)
          } else if (sel.includes('data-hf-avatar-tail') && (ch.hasAttribute('data-hf-avatar-tail') || ch.hasAttribute('data-hf-avatar-grouped'))) {
            out.push(ch)
          }
          walk(ch)
        }
      }
      walk(this)
      return out
    }
  }

  const makeAssistantBubble = (text, { streaming = false, hidden = false } = {}) => {
    const flowItem = new TestEl('div', { 'data-chat-flow-kind': 'assistant-step', ...(hidden ? { hidden: '' } : {}) })
    const answer = new TestEl('div', { 'data-selection-answer': 'k' })
    const root = new TestEl('div', streaming ? { 'data-streaming': '' } : {}, '_root_abc')
    const body = new TestEl('div', {}, '_body_abc')
    body.textContent = text
    root.append(body)
    answer.append(root)
    flowItem.append(answer)
    return { flowItem, root }
  }

  const scroller = new TestEl('div', { 'data-conversation-scroll': '' })
  const flow = new TestEl('div', { 'data-chat-flow': '' })
  scroller.append(flow)

  // Group 1: two assistant bubbles separated by tool & compaction (same agent turn!)
  const a1 = makeAssistantBubble('First thought summary')
  const tool = new TestEl('div', { 'data-chat-flow-kind': 'tool-call' })
  const compact = new TestEl('div', { 'data-chat-flow-kind': 'command' })
  const a2 = makeAssistantBubble('Second final answer')
  // User boundary splits into Group 2
  const u1 = new TestEl('div', { 'data-chat-flow-kind': 'user' })
  const a3 = makeAssistantBubble('Reply after user')
  flow.append(a1.flowItem, tool, compact, a2.flowItem, u1, a3.flowItem)

  const groups = computeChatAvatarGroups(flow)
  assert.equal(groups.grouped.has(a1.root), true)
  assert.equal(groups.tails.has(a2.root), true)
  assert.equal(groups.tails.has(a3.root), true)
  assert.equal(groups.tails.size, 2)

  // Test mountChatAvatarFx with controlled IntersectionObserver
  const ioInstances = []
  const fakeDoc = {
    body: scroller,
    createElement: (tag) => new TestEl(tag),
    querySelectorAll: (sel) => scroller.querySelectorAll(sel),
  }
  const fakeWin = { matchMedia: () => ({ matches: false, addEventListener() {} }) }
  const globals = {
    document: fakeDoc,
    window: fakeWin,
    IntersectionObserver: class {
      constructor(cb, opts) {
        this.cb = cb
        this.opts = opts
        this.targets = new Set()
        this.disconnected = false
        ioInstances.push(this)
      }
      observe(el) { this.targets.add(el) }
      unobserve(el) { this.targets.delete(el) }
      disconnect() { this.targets.clear(); this.disconnected = true }
      emit(el, isIntersecting) { this.cb([{ target: el, isIntersecting }]) }
    },
    MutationObserver: class {
      observe() {}
      disconnect() {}
    },
  }
  const saved = Object.fromEntries(Object.keys(globals).map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]))
  for (const [k, v] of Object.entries(globals)) Object.defineProperty(globalThis, k, { value: v, configurable: true })

  let currentSettings = normalizeSettings({})
  const controller = new AbortController()
  let fx
  try {
    fx = mountChatAvatarFx({ signal: controller.signal }, () => currentSettings)
    fx.reconcile()

    // Grouping marks applied accurately
    assert.equal(a1.root.getAttribute('data-hf-avatar-grouped'), '1')
    assert.equal(a1.root.getAttribute('data-hf-avatar-tail'), null)
    assert.equal(a2.root.getAttribute('data-hf-avatar-tail'), '1')
    assert.equal(a3.root.getAttribute('data-hf-avatar-tail'), '1')
    assert.equal(fx.getActiveEyeCount(), 0, 'Offscreen tails must mount 0 live eyes')

    // IO observes only tails with 120px rootMargin
    assert.equal(ioInstances.length, 1)
    assert.equal(ioInstances[0].opts.rootMargin, '120px 0px')
    assert.equal(ioInstances[0].targets.has(a1.root), false)
    assert.equal(ioInstances[0].targets.has(a2.root), true)
    assert.equal(ioInstances[0].targets.has(a3.root), true)

    // Both tails enter viewport -> unique SVG defs IDs, no glitch slices
    ioInstances[0].emit(a2.root, true)
    ioInstances[0].emit(a3.root, true)
    assert.equal(fx.getActiveEyeCount(), 2)
    assert.equal(a2.root.getAttribute('data-hf-live-eye'), '1')
    assert.equal(a3.root.getAttribute('data-hf-live-eye'), '1')
    const eyeMount2 = a2.root.children.find((c) => c.className === 'hf-chat-eye-mount')
    const eyeMount3 = a3.root.children.find((c) => c.className === 'hf-chat-eye-mount')
    assert.equal(eyeMount2.getAttribute('data-cx-ext-owned'), 'hdd-fairy')
    assert.equal(eyeMount3.getAttribute('data-cx-ext-owned'), 'hdd-fairy')
    assert.notEqual(eyeMount2.dataset.eyeId, eyeMount3.dataset.eyeId)
    assert.doesNotMatch(eyeMount2.children[0].innerHTML, /hf-glitch/)
    assert.match(eyeMount2.children[0].innerHTML, new RegExp(`id="hf-outer-gradient-${eyeMount2.dataset.eyeId}"`))
    assert.match(eyeMount3.children[0].innerHTML, new RegExp(`id="hf-outer-gradient-${eyeMount3.dataset.eyeId}"`))

    // a2 leaves viewport -> immediately unmounted
    ioInstances[0].emit(a2.root, false)
    assert.equal(fx.getActiveEyeCount(), 1)
    assert.equal(a2.root.getAttribute('data-hf-live-eye'), null)

    // New streaming bubble a4 appends after a3 -> tail hands over from a3 to a4 immediately
    const a4 = makeAssistantBubble('Streaming follow-up', { streaming: true })
    flow.append(a4.flowItem)
    fx.reconcile()
    assert.equal(a3.root.getAttribute('data-hf-avatar-grouped'), '1')
    assert.equal(a3.root.getAttribute('data-hf-avatar-tail'), null)
    assert.equal(a3.root.getAttribute('data-hf-live-eye'), null)
    assert.equal(a4.root.getAttribute('data-hf-avatar-tail'), '1')
    assert.equal(fx.getActiveEyeCount(), 0)
    ioInstances[0].emit(a4.root, true)
    assert.equal(fx.getActiveEyeCount(), 1)
    assert.equal(a4.root.children.find((c) => c.className === 'hf-chat-eye-mount')?.children[0]?.dataset?.mood, 'working')

    // Toggling enableChatAnimatedAvatar off unmounts live eyes while keeping Telegram grouping
    currentSettings = normalizeSettings({ enableChatAnimatedAvatar: false })
    fx.reconcile()
    assert.equal(fx.getActiveEyeCount(), 0)
    assert.equal(a4.root.getAttribute('data-hf-live-eye'), null)
    assert.equal(a4.root.getAttribute('data-hf-avatar-tail'), '1')
    assert.equal(a3.root.getAttribute('data-hf-avatar-grouped'), '1')

    // Dispose cleans up 100% of markers and owned nodes
    fx.dispose()
    assert.equal(a1.root.getAttribute('data-hf-avatar-grouped'), null)
    assert.equal(a2.root.getAttribute('data-hf-avatar-tail'), null)
    assert.equal(a3.root.getAttribute('data-hf-avatar-grouped'), null)
    assert.equal(a4.root.getAttribute('data-hf-avatar-tail'), null)
    assert.equal(scroller.querySelectorAll('.hf-chat-eye-mount').length, 0)
  } finally {
    controller.abort()
    fx?.dispose()
    for (const [k, desc] of Object.entries(saved)) {
      if (desc) Object.defineProperty(globalThis, k, desc)
      else delete globalThis[k]
    }
  }
})

test('workorder 022 v0.28.1 CSS covers code block fold bar, HarnessSelect menu, mobile flex shrink, watching notice/badge, and remote topology/pairing', async () => {
  const { CHAT_PANEL_CSS } = await import('../web/panels/chat-css.mjs')
  const { COMPOSER_PANEL_CSS } = await import('../web/panels/composer-css.mjs')
  const { SHELL_PANEL_CSS } = await import('../web/panels/shell-css.mjs')
  const { SETTINGS_PANEL_CSS } = await import('../web/panels/settings-css.mjs')

  // 1 & 3: No content-visibility: auto + obsidian code block fold bar
  assert.doesNotMatch(CHAT_PANEL_CSS, /content-visibility:\s*auto/)
  assert.match(CHAT_PANEL_CSS, /\[class\*="_foldBar"\]/)
  assert.match(CHAT_PANEL_CSS, /\[class\*="_foldFade"\]::before/)
  assert.match(CHAT_PANEL_CSS, /\[class\*="_foldButton"\]/)
  assert.match(CHAT_PANEL_CSS, /\[class\*="_foldIcon"\]/)
  assert.match(CHAT_PANEL_CSS, /border-top:\s*1px solid #2b313e;/)
  assert.match(CHAT_PANEL_CSS, /color:\s*#b8c2d0;/)
  assert.match(CHAT_PANEL_CSS, /background:\s*#1c202a;\s*color:\s*var\(--hf-chat-accent\);/)

  // 4: Unified HarnessSelect portal menu & phone toolbar flex shrink
  assert.match(COMPOSER_PANEL_CSS, /\[role="menu"\]\[class\*="_menu"\]:has\(\[class\*="_rowButton"\]/)
  assert.match(COMPOSER_PANEL_CSS, /> \[class\*="_material"\]\s*\{\s*display:none !important;\s*\}/)
  assert.match(COMPOSER_PANEL_CSS, /\[class\*="_rowButton"\]\[data-current\]/)
  assert.match(COMPOSER_PANEL_CSS, /\[class\*="_harnessName"\]/)
  assert.match(COMPOSER_PANEL_CSS, /\[class\*="_actionSlot"\]/)
  assert.match(COMPOSER_PANEL_CSS, /\[class\*="_handoffIcon"\]/)
  assert.match(COMPOSER_PANEL_CSS, /\[class\*="_rowActionButton"\]/)
  assert.match(COMPOSER_PANEL_CSS, /\[class\*="_installButton"\]/)
  assert.match(COMPOSER_PANEL_CSS, /\[class\*="_errorButton"\]/)
  assert.match(COMPOSER_PANEL_CSS, /\[class\*="_moreToggle"\]/)
  assert.match(COMPOSER_PANEL_CSS, /\[class\*="_sectionLabel"\]/)
  assert.match(COMPOSER_PANEL_CSS, /\[class\*="_separator"\]/)
  assert.match(COMPOSER_PANEL_CSS, /\[data-phone-toolbar\] :is\(\[class\*="_standardControls"\], \[class\*="_controls"\]\)\s*\{[^}]*flex:0 1 auto;\s*min-width:0;/)
  assert.doesNotMatch(COMPOSER_PANEL_CSS, /\[data-phone-toolbar\] :is\(\[class\*="_icon"\], \[class\*="_toggle"\]\)/)

  // 5: Conversation header SessionWatchingNotice (no margin-top override) & sidebar _watchingBadge
  assert.match(CHAT_PANEL_CSS, /\[data-session-watching-notice\]/)
  assert.match(CHAT_PANEL_CSS, /\[data-session-watching-badge\]/)
  assert.doesNotMatch(CHAT_PANEL_CSS, /\[data-session-watching-notice\]\s*\{[^}]*margin(?:-top)?:/s)
  assert.match(SHELL_PANEL_CSS, /\[class\*="_watchingBadge"\]/)
  assert.match(SHELL_PANEL_CSS, /\[data-row-key\]\[aria-selected="true"\] \[class\*="_watchingBadge"\]/)

  // 6: Remote peers topology, pairing sections, badges, color menu, syncMeshModal
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_topologyCard"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_topologyStage"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_topologyLegend"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_topologyResetButton"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_topologyPillNode"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_pairingSection"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_pairedBadge"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_menuColorSection"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_syncMeshModal"\]/)
})

test('workorder 022 chat-avatar-fx keeps grouped state when tail is virtualized, skips data-chat-empty seats, and pauses blink while window hidden', async () => {
  const { computeChatAvatarGroups, createLiteChatFairyEye } = await import('../web/panels/chat-avatar-fx.mjs')

  class MockNode {
    constructor(tag, attrs = {}, className = '') {
      this.tagName = tag
      this.attributes = new Map(Object.entries(attrs).map(([k, v]) => [k, String(v)]))
      this.className = className
      this.dataset = {}
      this.children = []
      this.parentNode = null
      this.isConnected = true
      this.innerHTML = ''
      this.textContent = ''
    }
    setAttribute(k, v) { this.attributes.set(k, String(v)) }
    getAttribute(k) { return this.attributes.get(k) ?? null }
    hasAttribute(k) { return this.attributes.has(k) }
    removeAttribute(k) { this.attributes.delete(k) }
    append(...nodes) {
      for (const n of nodes) {
        n.parentNode = this
        n.isConnected = true
        this.children.push(n)
      }
    }
    remove() {
      if (this.parentNode) {
        this.parentNode.children = this.parentNode.children.filter((c) => c !== this)
        this.parentNode = null
      }
      this.isConnected = false
    }
    matches(sel) {
      if (sel.includes('[data-chat-flow-kind="user"]') && (this.getAttribute('data-chat-flow-kind') === 'user' || this.getAttribute('data-chat-flow-kind') === 'steering')) return true
      if (sel.includes('[data-chat-virtualized]')) {
        const kind = this.getAttribute('data-chat-flow-kind') ?? ''
        const part = this.getAttribute('data-chat-group-part') ?? ''
        return kind.startsWith('assistant') && part !== 'reasoning' && this.hasAttribute('data-chat-virtualized')
      }
      if (sel === '[hidden]') return this.hasAttribute('hidden')
      if (sel === '[data-chat-empty]') return this.hasAttribute('data-chat-empty')
      return false
    }
    closest(sel) {
      let cur = this
      while (cur) {
        if (cur.matches(sel)) return cur
        cur = cur.parentNode
      }
      return null
    }
    querySelector(sel) {
      if (sel.includes('_body')) return this.children.find((c) => c.className.includes('_body')) ?? null
      return null
    }
    querySelectorAll() {
      const out = []
      const walk = (node) => {
        for (const ch of node.children) {
          const kind = ch.getAttribute('data-chat-flow-kind') ?? ''
          const part = ch.getAttribute('data-chat-group-part') ?? ''
          if (kind === 'user' || kind === 'steering') {
            out.push(ch)
          } else if (kind.startsWith('assistant') && part !== 'reasoning' && ch.hasAttribute('data-chat-virtualized')) {
            out.push(ch)
          } else if (ch.className.includes('_root') && (ch.parentNode?.hasAttribute('data-selection-answer') || ch.parentNode?.getAttribute('data-slot') === 'conversation.chat.node')) {
            out.push(ch)
          }
          walk(ch)
        }
      }
      walk(this)
      return out
    }
  }

  const makeMountedAssistant = (text, { emptySeat = false } = {}) => {
    const flowItem = new MockNode('div', {
      'data-chat-flow-kind': 'assistant-step',
      ...(emptySeat ? { 'data-chat-empty': '' } : {}),
    })
    const slot = new MockNode('div', { 'data-slot': 'conversation.chat.node' })
    const root = new MockNode('div', {}, '_root_v28')
    const body = new MockNode('div', {}, '_body_v28')
    body.textContent = text
    root.append(body)
    slot.append(root)
    flowItem.append(slot)
    return { flowItem, root }
  }

  const flow = new MockNode('div', { 'data-chat-flow': '' })

  // Group 1: mounted a1 + mounted a2 + virtualized tail vTail -> a1 and a2 MUST stay grouped; vTail gets no marks
  const a1 = makeMountedAssistant('Mounted step 1')
  const a2 = makeMountedAssistant('Mounted step 2')
  const vTail = new MockNode('div', { 'data-chat-flow-kind': 'assistant-step', 'data-chat-virtualized': '' })

  // User boundary splits into Group 2
  const userBoundary = new MockNode('div', { 'data-chat-flow-kind': 'user', 'data-chat-virtualized': '' })

  // Group 2: mounted b1 followed by an empty seat bEmpty -> bEmpty must NOT steal tail from b1
  const b1 = makeMountedAssistant('Visible reply before empty seat')
  const bEmpty = makeMountedAssistant('', { emptySeat: true })

  flow.append(a1.flowItem, a2.flowItem, vTail, userBoundary, b1.flowItem, bEmpty.flowItem)

  const result = computeChatAvatarGroups(flow)
  assert.equal(result.grouped.has(a1.root), true, 'a1 must remain grouped')
  assert.equal(result.grouped.has(a2.root), true, 'a2 must remain grouped when newer sibling is virtualized')
  assert.equal(result.tails.has(a2.root), false, 'a2 must not flash as tail when newer sibling is virtualized')
  assert.equal(result.tails.has(vTail), false, 'virtualized placeholder must not enter tails')
  assert.equal(result.grouped.has(vTail), false, 'virtualized placeholder must not enter grouped')

  assert.equal(result.tails.has(b1.root), true, 'b1 must remain group tail when followed by data-chat-empty seat')
  assert.equal(result.grouped.has(b1.root), false, 'b1 must not be grouped by data-chat-empty seat')
  assert.equal(result.tails.has(bEmpty.root), false, 'data-chat-empty seat must not become tail')
  assert.equal(result.hidden.has(bEmpty.root), true, 'data-chat-empty seat must be classified as hidden')

  // Background window power-saving: createLiteChatFairyEye skips blink mutations while hidden
  const scheduled = []
  const origSetTimeout = globalThis.setTimeout
  const origClearTimeout = globalThis.clearTimeout
  let nextTimerId = 1
  globalThis.setTimeout = (fn) => {
    const id = nextTimerId++
    scheduled.push({ id, fn })
    return id
  }
  globalThis.clearTimeout = () => {}

  try {
    const htmlEl = new MockNode('html', { 'data-codexhost-window-hidden': '' })
    const hiddenDoc = {
      hidden: false,
      documentElement: htmlEl,
      createElement: (tag) => new MockNode(tag),
    }
    const ctrl = createLiteChatFairyEye(hiddenDoc, { idSuffix: 'bg-test' })
    assert.equal(scheduled.length, 1)
    scheduled.shift().fn()
    assert.equal(ctrl.eye.dataset.blink, undefined, 'blink must be skipped while data-codexhost-window-hidden is set')
    assert.equal(ctrl.eye.dataset.lid, undefined, 'lid must not mutate while window is hidden')

    // Removing hidden marker allows normal blinking on next tick
    htmlEl.removeAttribute('data-codexhost-window-hidden')
    assert.ok(scheduled.length >= 1)
    scheduled.shift().fn()
    assert.equal(ctrl.eye.dataset.blink, '1', 'blink resumes once window is visible again')
    ctrl.dispose()
  } finally {
    globalThis.setTimeout = origSetTimeout
    globalThis.clearTimeout = origClearTimeout
  }
})

test('v0.28.0-v0.29.2 compatibility CSS covers sidebar toggle/activity view, redesigned plugin center & changelog, model count, and video preview while keeping v0.28.x selectors', async () => {
  const { SHELL_PANEL_CSS } = await import('../web/panels/shell-css.mjs')
  const { SETTINGS_PANEL_CSS } = await import('../web/panels/settings-css.mjs')
  const { MODEL_SELECT_PANEL_CSS } = await import('../web/panels/model-select-css.mjs')
  const { RIGHTBAR_PANEL_CSS } = await import('../web/panels/rightbar-css.mjs')

  // Sidebar: both v0.28.x direct newSession and v0.29.x _newSessionRow + _panelToggleBtn + Activity View
  assert.match(SHELL_PANEL_CSS, /button\[class\*="_newSession"\]/)
  assert.match(SHELL_PANEL_CSS, /\[class\*="_newSessionRow"\]/)
  assert.match(SHELL_PANEL_CSS, /button\[class\*="_panelToggleBtn"\]/)
  assert.match(SHELL_PANEL_CSS, /\[class\*="_activitySlot"\] button\[class\*="_activityButton"\]/)
  assert.match(SHELL_PANEL_CSS, /button\[class\*="_markAllReadButton"\]/)
  assert.match(SHELL_PANEL_CSS, /\[data-row-key="empty:activity"\]/)
  assert.match(SHELL_PANEL_CSS, /\[class\*="_deleteStatus"\]/)

  // Plugin center & detail modal: both v0.28.x _grid/_cardDesc and v0.29.x _rowGrid/_featuredGrid/_featuredCard/_changelogItem + icon size guards
  assert.match(SETTINGS_PANEL_CSS, /nav\[class\*="_nav"\]:not\(\[role="tablist"\]\):not\(\[class\*="_navTabs"\]\)/)
  assert.match(SETTINGS_PANEL_CSS, /:is\(\[class\*="_grid"\], \[class\*="_rowGrid"\]\)/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_featuredCard"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_rowCard"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[data-icon-kind\]:not\(\[class\*="_iconDetail"\]\):not\(\[class\*="_iconSidebar"\]\)/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_changelogItem"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_changelogBadge"\]\[data-tone="update"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_peerOsIcon"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_topologyOsIcon"\]/)

  // ModelSelect: honors v0.29.x --ch-model-panel-max-width with v0.28.x fallback and styles _modelCount
  assert.match(MODEL_SELECT_PANEL_CSS, /var\(--ch-model-panel-max-width, calc\(100vw - 308px\)\)/)
  assert.match(MODEL_SELECT_PANEL_CSS, /\[class\*="_modelCount"\]/)

  // Rightbar: v0.29.x video preview alongside v0.28.x pdf/image previews
  assert.match(RIGHTBAR_PANEL_CSS, /:is\(\[data-pdf-preview\],\[data-image-preview\],\[data-video-preview\]\)/)
  assert.match(RIGHTBAR_PANEL_CSS, /\[data-video-preview\] video/)
})

test('v0.30.0-v0.31.0 compatibility CSS covers Mermaid blocks, NativeGoalBar, custom sections, section DnD/modals, and 3-button sidebar header while keeping v0.30.x selectors', async () => {
  const { SHELL_PANEL_CSS } = await import('../web/panels/shell-css.mjs')
  const { CHAT_PANEL_CSS } = await import('../web/panels/chat-css.mjs')
  const { COMPOSER_PANEL_CSS } = await import('../web/panels/composer-css.mjs')

  // v0.31.0 sidebar: 3-button headerActions width, ::before reset, custom sections, DnD targets, and text input section modal
  assert.match(SHELL_PANEL_CSS, /\[class\*="_headerActions"\]:not\(\[class\*="_headerActionsHidden"\]\) \{ max-width: 108px/)
  assert.match(SHELL_PANEL_CSS, /\[data-phone-drawer\] \[class\*="_headerActions"\]:not\(\[class\*="_headerActionsHidden"\]\) \{ max-width: 128px/)
  assert.match(SHELL_PANEL_CSS, /button\[class\*="_iconButton"\]\)::before \{ background: transparent; \}/)
  assert.match(SHELL_PANEL_CSS, /:is\(\[data-sidebar-group\], \[data-sidebar-pinned\], \[data-sidebar-custom-section\]\)/)
  assert.match(SHELL_PANEL_CSS, /:is\(\[data-section-drop-target\], \[class\*="_emptyDropTarget"\], \[class\*="_unsectionedDropTarget"\]\)/)
  assert.match(SHELL_PANEL_CSS, /:is\(select\[class\*="_renameInput"\], input\[class\*="_renameInput"\]\)/)

  // v0.30.0+ Markdown Mermaid diagram block across presets
  assert.match(CHAT_PANEL_CSS, /\[data-chat-flow-kind\^="assistant"\] \[data-mermaid-block\]/)
  assert.match(CHAT_PANEL_CSS, /\[data-hf-preset-chat="archive"\][\s\S]*\[data-mermaid-block\]/)

  // v0.30.0+ NativeGoalBar dock & edit modal
  assert.match(COMPOSER_PANEL_CSS, /section\[class\*="_bar"\]:has\(> \[class\*="_summary"\] > \[class\*="_heading"\]\)/)
  assert.match(COMPOSER_PANEL_CSS, /label\[class\*="_editor"\] textarea/)
})

test('chatBubbleStyle presets resolve auto polarity and cover TG dark/tinted CSS and control page selector', async () => {
  assert.deepEqual(core.VALID_CHAT_BUBBLE_STYLES, ['auto', 'tg-dark', 'tg-tinted', 'classic'])
  assert.equal(DEFAULT_SETTINGS.chatBubbleStyle, 'auto')
  assert.equal(normalizeSettings({ chatBubbleStyle: 'tg-tinted' }).chatBubbleStyle, 'tg-tinted')
  assert.equal(normalizeSettings({ chatBubbleStyle: 'invalid' }).chatBubbleStyle, 'auto')

  // Auto follows chat panel preset polarity
  assert.equal(core.resolveChatBubbleStyle(normalizeSettings({ globalPreset: 'amber', chatBubbleStyle: 'auto' })), 'tg-dark')
  assert.equal(core.resolveChatBubbleStyle(normalizeSettings({ globalPreset: 'street', chatBubbleStyle: 'auto' })), 'tg-dark')
  assert.equal(core.resolveChatBubbleStyle(normalizeSettings({ globalPreset: 'archive', chatBubbleStyle: 'auto' })), 'classic')
  assert.equal(core.resolveChatBubbleStyle(normalizeSettings({ globalPreset: 'amber', panelChatPreset: 'archive', chatBubbleStyle: 'auto' })), 'classic')
  assert.equal(core.resolveChatBubbleStyle(normalizeSettings({ globalPreset: 'archive', panelChatPreset: 'amber', chatBubbleStyle: 'auto' })), 'tg-dark')

  // Explicit overrides take precedence regardless of preset polarity
  assert.equal(core.resolveChatBubbleStyle(normalizeSettings({ globalPreset: 'amber', chatBubbleStyle: 'classic' })), 'classic')
  assert.equal(core.resolveChatBubbleStyle(normalizeSettings({ globalPreset: 'archive', chatBubbleStyle: 'tg-dark' })), 'tg-dark')
  assert.equal(core.resolveChatBubbleStyle(normalizeSettings({ globalPreset: 'archive', chatBubbleStyle: 'tg-tinted' })), 'tg-tinted')

  const { CHAT_PANEL_CSS } = await import('../web/panels/chat-css.mjs')
  assert.match(CHAT_PANEL_CSS, /\[data-hf-chat-bubble="tg-dark"\]/)
  assert.match(CHAT_PANEL_CSS, /\[data-hf-chat-bubble="tg-tinted"\]/)
  assert.match(CHAT_PANEL_CSS, /background:\s*#1d2027;/)
  assert.match(CHAT_PANEL_CSS, /background:\s*#182533;/)
  assert.match(CHAT_PANEL_CSS, /linear-gradient\(135deg,\s*#2e5984,\s*#25486c\)/)
  assert.match(CHAT_PANEL_CSS, /linear-gradient\(135deg,\s*#2f5c87,\s*#264c72\)/)

  const webSrc = readFileSync(path.join(ROOT, 'web/index.mjs'), 'utf8')
  assert.match(webSrc, /root\.setAttribute\('data-hf-chat-bubble',\s*resolveChatBubbleStyle\(settings\)\)/)
  assert.match(webSrc, /root\.removeAttribute\('data-hf-chat-bubble'\)/)

  const pageSrc = readFileSync(path.join(ROOT, 'page/index.mjs'), 'utf8')
  assert.match(pageSrc, /chatBubbleStyle/)
  assert.match(pageSrc, /聊天气泡样式/)
  assert.match(pageSrc, /TG 暗夜深灰/)
  assert.match(pageSrc, /TG 蓝灰夜色/)
})

test('v0.31.0-v0.32.0 compatibility CSS covers ProjectDefaultHarnessDialog, DiagramViewer, plugin disabled states, settings hover guard, and ImportPage drag header while keeping v0.31.0 selectors', async () => {
  const { SHELL_PANEL_CSS } = await import('../web/panels/shell-css.mjs')
  const { CHAT_PANEL_CSS } = await import('../web/panels/chat-css.mjs')
  const { SETTINGS_PANEL_CSS } = await import('../web/panels/settings-css.mjs')
  const shadowSrc = readFileSync(path.join(ROOT, 'web/panels/settings-shadow.mjs'), 'utf8')

  // v0.32.0 ProjectDefaultHarnessDialog & disabled menuitem hover guard (retaining v0.31.0 _renameInput selectors)
  assert.match(SHELL_PANEL_CSS, /\[class\*="_defaultHarnessOptions"\]/)
  assert.match(SHELL_PANEL_CSS, /button\[class\*="_defaultHarnessTrigger"\]/)
  assert.match(SHELL_PANEL_CSS, /\[role="menuitem"\]:not\(:disabled\):not\(\[aria-disabled="true"\]\)/)
  assert.match(SHELL_PANEL_CSS, /:is\(select\[class\*="_renameInput"\], input\[class\*="_renameInput"\], \[class\*="_defaultHarnessOptions"\]\)/)

  // v0.32.0 Mermaid expand button, fullscreen DiagramViewer modal, and ThreadWatchNotice titleLink
  assert.match(CHAT_PANEL_CSS, /\[data-mermaid-block\] button\[class\*="_expand"\]/)
  assert.match(CHAT_PANEL_CSS, /output\[class\*="_scale"\]/)
  assert.match(CHAT_PANEL_CSS, /\[data-thread-watch-notice\] a\[class\*="_titleLink"\]:hover/)

  // v0.32.0 Plugin center disabled state badges/buttons, settings nav hover guard, and ImportPage data-window-drag compat
  assert.match(SETTINGS_PANEL_CSS, /button\[class\*="_navCell"\]:hover:not\(\[aria-current="true"\]\):not\(\[class\*="_active"\]\)/)
  assert.match(SETTINGS_PANEL_CSS, /span\[class\*="_stateBadge"\]/)
  assert.match(SETTINGS_PANEL_CSS, /button\[class\*="_installedDisabledButton"\]/)
  assert.match(SETTINGS_PANEL_CSS, /\[class\*="_statusDot"\]\[data-tone="neutral"\]/)
  assert.match(SETTINGS_PANEL_CSS, /header\[class\*="_header"\]\[data-window-drag\]/)
  assert.match(shadowSrc, /\.settings-extensions-state-badge/)
  assert.match(shadowSrc, /\.settings-extensions-btn-installed-disabled/)
})

test('git-chopsticks ZZZ adaptation covers all 3 presets, Composer/rightbar/page surfaces, and branch-lane flowing-light FX', async () => {
  const { GIT_CHOPSTICKS_PANEL_CSS } = await import('../web/panels/git-chopsticks-css.mjs')
  const { highlightGitChopsticksGraph } = await import('../web/panels/git-chopsticks-fx.mjs')
  const juiceFxSrc = readFileSync(path.join(ROOT, 'web/panels/juice-fx.mjs'), 'utf8')

  // Surfaces & all 3 ZZZ presets
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\[data-host-extension-page="git-chopsticks"\]/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\[data-hf-preset-rightbar="street"\] \.cxgg-web-overlay/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\[data-hf-preset-rightbar="archive"\] \.cxgg-web-overlay/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.cxgg-dock-pill/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.cxgg-dock-panel/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.cxgg-context-menu/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\[data-cx-git-graph-tab-btn\]/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.cxgg-guide-entry/)

  // Commit-graph orbital flowing-light layers, zero SVG filter on lines, node surge, apex convergence & reduced-motion guard
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.hf-gg-lane-lit/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.hf-gg-lane-dim/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.hf-gg-flow-halo/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.hf-gg-flow-glow/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.hf-gg-flow-tail/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.hf-gg-flow-head/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.hf-gg-node-surge/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.hf-gg-tip-converge/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\.hf-gg-tip-flash/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /@keyframes hf-gg-beam-flow/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /@keyframes hf-gg-tip-converge/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /\[data-hf-panel-rightbar="1"\]\[data-hf-juice="1"\] \.cxgg-web-overlay[^\n]*\.hf-gg-flow-head/)
  assert.match(GIT_CHOPSTICKS_PANEL_CSS, /@media \(prefers-reduced-motion: reduce\)/)

  // Juice pointerdown burst covers git-chopsticks interactive triggers
  assert.match(juiceFxSrc, /\.cxgg-dock-pill/)
  assert.match(juiceFxSrc, /\.cxgg-nav-row/)

  // Minimal DOM mock to verify multi-row branch topology tracking & seamless phase-locked beams
  const makeEl = (tag, initAttrs = {}) => {
    const attrs = new Map(Object.entries(initAttrs).map(([k, v]) => [k, String(v)]))
    const classes = new Set((attrs.get('class') || '').split(/\s+/).filter(Boolean))
    const styleMap = new Map()
    const node = {
      tagName: tag.toUpperCase(),
      children: [],
      parentNode: null,
      textContent: '',
      classList: {
        add: (...names) => names.forEach((n) => classes.add(n)),
        remove: (...names) => names.forEach((n) => classes.delete(n)),
        contains: (n) => classes.has(n),
      },
      style: {
        setProperty: (k, v) => styleMap.set(k, String(v)),
        getPropertyValue: (k) => styleMap.get(k) || '',
        removeProperty: (k) => styleMap.delete(k),
      },
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      setAttribute: (k, v) => {
        attrs.set(k, String(v))
        if (k === 'class') {
          classes.clear()
          String(v).split(/\s+/).filter(Boolean).forEach((n) => classes.add(n))
        }
      },
      hasAttribute: (k) => attrs.has(k),
      removeAttribute: (k) => attrs.delete(k),
      appendChild(child) {
        child.parentNode = node
        node.children.push(child)
        return child
      },
      insertBefore(child, ref) {
        child.parentNode = node
        const idx = node.children.indexOf(ref)
        if (idx >= 0) node.children.splice(idx, 0, child)
        else node.children.push(child)
        return child
      },
      remove() {
        if (!node.parentNode) return
        const idx = node.parentNode.children.indexOf(node)
        if (idx >= 0) node.parentNode.children.splice(idx, 1)
        node.parentNode = null
      },
      querySelector: () => null,
      querySelectorAll: () => [],
    }
    return node
  }
  const fakeDoc = { createElementNS: (_ns, tag) => makeEl(tag), createElement: (tag) => makeEl(tag) }

  // Row 0: HEAD on lane x=9 with outgoing straight down to x=9
  const svg0 = makeEl('svg')
  const r0Out = svg0.appendChild(makeEl('path', { d: 'M 9 13 L 9 26', stroke: 'var(--cxgg-lane-amber)' }))
  const r0HeadRing = svg0.appendChild(makeEl('circle', { cx: 9, cy: 13, r: 6.2, stroke: 'var(--cxgg-lane-amber)' }))
  const r0Node = svg0.appendChild(makeEl('circle', { cx: 9, cy: 13, r: 3.6, stroke: 'var(--cxgg-lane-amber)' }))
  const row0 = makeEl('div', { class: 'cxgg-commit-row', 'data-hash': 'aaa111' })
  row0.querySelector = (sel) => (sel.includes('svg') ? svg0 : sel === '.cxgg-ref-head' ? makeEl('span') : null)

  // Row 1: side branch commit on lane x=23, while HEAD lane x=9 passes straight through
  const svg1 = makeEl('svg')
  const r1Pass = svg1.appendChild(makeEl('line', { x1: 9, y1: 0, x2: 9, y2: 26, stroke: 'var(--cxgg-lane-amber)' }))
  const r1SideOut = svg1.appendChild(makeEl('path', { d: 'M 23 13 L 23 26', stroke: 'var(--cxgg-lane-blue)' }))
  const r1SideNode = svg1.appendChild(makeEl('circle', { cx: 23, cy: 13, r: 3.6, stroke: 'var(--cxgg-lane-blue)' }))
  const row1 = makeEl('div', { class: 'cxgg-commit-row', 'data-hash': 'bbb222' })
  row1.querySelector = (sel) => (sel.includes('svg') ? svg1 : null)

  // Row 2: HEAD lane curves from x=9 into parent node at x=23 and continues down x=23
  const svg2 = makeEl('svg')
  const r2In = svg2.appendChild(makeEl('path', { d: 'M 9 0 C 9 8.45, 23 4.55, 23 13', stroke: 'var(--cxgg-lane-amber)' }))
  const r2Out = svg2.appendChild(makeEl('path', { d: 'M 23 13 L 23 26', stroke: 'var(--cxgg-lane-orange)' }))
  const r2Node = svg2.appendChild(makeEl('circle', { cx: 23, cy: 13, r: 3.6, stroke: 'var(--cxgg-lane-orange)' }))
  const row2 = makeEl('div', { class: 'cxgg-commit-row', 'data-hash': 'ccc333' })
  row2.querySelector = (sel) => (sel.includes('svg') ? svg2 : null)

  const listPane = makeEl('div', { class: 'cxgg-list-pane' })
  listPane.querySelectorAll = (sel) => (sel.includes('.cxgg-commit-row[data-hash]') ? [row0, row1, row2] : [])
  const rootEl = makeEl('div', { class: 'cxgg-root' })
  rootEl.querySelector = (sel) => (sel === '.cxgg-list-pane' ? listPane : null)

  const res = highlightGitChopsticksGraph(rootEl, { animate: true, doc: fakeDoc })
  assert.equal(res.skipped, false)
  assert.equal(res.litRows, 2) // row0 + row2 (row1 is side branch)
  assert.equal(res.litEdges, 4) // r0Out, r1Pass, r2In, r2Out
  assert.equal(listPane.getAttribute('data-hf-graph-active'), '1')
  assert.equal(row0.getAttribute('data-hf-branch-lit'), '1')
  assert.equal(row1.getAttribute('data-hf-branch-lit'), null)
  assert.equal(row2.getAttribute('data-hf-branch-lit'), '1')
  assert.equal(r0Out.classList.contains('hf-gg-lane-lit'), true)
  assert.equal(r0HeadRing.classList.contains('hf-gg-node-ring-lit'), true)
  assert.equal(r0Node.classList.contains('hf-gg-node-lit'), true)
  assert.equal(r1Pass.classList.contains('hf-gg-lane-lit'), true)
  assert.equal(r1SideOut.classList.contains('hf-gg-lane-dim'), true)
  assert.equal(r1SideNode.classList.contains('hf-gg-lane-dim'), true)
  assert.equal(r2In.classList.contains('hf-gg-lane-lit'), true)
  assert.equal(r2Out.classList.contains('hf-gg-lane-lit'), true)
  assert.equal(r2Node.classList.contains('hf-gg-node-lit'), true)

  // Verify seamless phase lock via shared animation-delay across row boundaries & synced node/tip delays
  // BEAM_PERIOD = 416, BEAM_DURATION_S = 2.2 => 13px = -0.0688s, 26px = -0.1375s, 52px = -0.275s, 65px = -0.3438s
  const head0 = svg0.children.find((n) => n.classList.contains('hf-gg-flow-head'))
  const head1 = svg1.children.find((n) => n.classList.contains('hf-gg-flow-head'))
  const heads2 = svg2.children.filter((n) => n.classList.contains('hf-gg-flow-head'))
  assert.equal(head0?.style.getPropertyValue('--hf-beam-delay'), '-0.0688s')
  assert.equal(head1?.style.getPropertyValue('--hf-beam-delay'), '-0.1375s')
  assert.deepEqual(heads2.map((b) => b.style.getPropertyValue('--hf-beam-delay')), ['-0.275s', '-0.3438s'])
  const tipConverge = svg0.children.find((n) => n.classList.contains('hf-gg-tip-converge'))
  const tipFlash = svg0.children.find((n) => n.classList.contains('hf-gg-tip-flash'))
  const node2Surge = svg2.children.find((n) => n.classList.contains('hf-gg-node-surge'))
  assert.equal(tipConverge?.style.getPropertyValue('--hf-hit-delay'), '-0.0688s')
  assert.equal(tipFlash?.style.getPropertyValue('--hf-hit-delay'), '-0.0688s')
  assert.equal(node2Surge?.style.getPropertyValue('--hf-hit-delay'), '-0.3438s')
})

test('workorder 023 section/rename/default-harness modal renders opaque surface across all 3 presets without nested-gradient IACVT', async () => {
  const { SHELL_PANEL_CSS } = await import('../web/panels/shell-css.mjs')
  const { TOKENS_CSS } = await import('../web/panels/tokens.mjs')

  const dialogRuleMatch = SHELL_PANEL_CSS.match(
    /& \[role="dialog"\]:has\(:is\(select\[class\*="_renameInput"\], input\[class\*="_renameInput"\], \[class\*="_defaultHarnessOptions"\]\)\)\s*\{([^}]+)\}/,
  )
  assert.ok(dialogRuleMatch, 'Expected modal dialog surface rule in SHELL_PANEL_CSS')
  const dialogDecls = dialogRuleMatch[1]

  // Must not nest --hf-shell-bg-surface inside linear-gradient(...) (amber token is itself a gradient -> IACVT transparent)
  assert.doesNotMatch(dialogDecls, /linear-gradient\([^)]*--hf-shell-bg-surface/)
  const bgMatch = dialogDecls.match(/background:\s*([^;]+);/)
  assert.ok(bgMatch, 'Expected background declaration on modal dialog rule')
  assert.equal(
    bgMatch[1].trim(),
    'var(--hf-shell-hazard-stripe) top / 100% 4px no-repeat, var(--hf-shell-bg-surface)',
  )
  assert.match(dialogDecls, /color:\s*var\(--hf-shell-text-primary\)/)
  assert.match(dialogDecls, /box-shadow:\s*var\(--hf-shell-shadow-card\)/)

  // Substitute tokens for amber (dark), street (dark), and archive (light) and verify valid opaque layers
  for (const preset of ['amber', 'street', 'archive']) {
    const blockMatch = TOKENS_CSS.match(
      new RegExp(`\\[data-hf-panel-shell="1"\\]\\[data-hf-preset-shell="${preset}"\\]\\s*\\{([^}]+)\\}`),
    )
    assert.ok(blockMatch, `Expected shell token block for preset ${preset}`)
    const readVar = (name) => {
      const m = blockMatch[1].match(new RegExp(`${name}:([^;]+);`))
      assert.ok(m, `Expected ${name} in shell preset ${preset}`)
      return m[1].trim()
    }
    const hazardStripe = readVar('--hf-shell-hazard-stripe')
    const surface = readVar('--hf-shell-bg-surface')
    assert.match(
      hazardStripe,
      /^(?:repeating-)?(?:linear|radial|conic)-gradient\(/i,
      `Preset ${preset} --hf-shell-hazard-stripe must be a valid CSS gradient image for non-final background layer`,
    )
    const resolvedBg = bgMatch[1]
      .replace(/var\(--hf-shell-hazard-stripe\)/g, hazardStripe)
      .replace(/var\(--hf-shell-bg-surface\)/g, surface)
    assert.doesNotMatch(
      resolvedBg,
      /linear-gradient\([^)]*gradient\(/,
      `Preset ${preset} must not produce nested gradient() inside linear-gradient()`,
    )
    assert.doesNotMatch(
      surface,
      /\btransparent\b|rgba\(|hsla\(|#[0-9a-f]{4}\b|#[0-9a-f]{8}\b/i,
      `Preset ${preset} --hf-shell-bg-surface must not contain transparent or translucent colors`,
    )
    assert.match(
      surface,
      /^(?:#(?:[0-9a-f]{3}|[0-9a-f]{6})|linear-gradient\(\s*(?:(?:-?\d+(?:\.\d+)?(?:deg|rad|grad|turn)|to\s+[a-z\s]+)\s*,\s*)?#(?:[0-9a-f]{3}|[0-9a-f]{6})(?:\s+\d+(?:\.\d+)?%)?(?:\s*,\s*#(?:[0-9a-f]{3}|[0-9a-f]{6})(?:\s+\d+(?:\.\d+)?%)?)+\s*\))$/i,
      `Preset ${preset} --hf-shell-bg-surface must be an opaque hex color or opaque hex-stop linear-gradient`,
    )
  }

  // Street & archive preset overrides preserve the same v0.28-v0.32 dialog selector
  assert.match(
    SHELL_PANEL_CSS,
    /\[data-hf-preset-shell="street"\][\s\S]*?\[role="dialog"\]:has\(:is\(select\[class\*="_renameInput"\], input\[class\*="_renameInput"\], \[class\*="_defaultHarnessOptions"\]\)\)/,
  )
  assert.match(
    SHELL_PANEL_CSS,
    /\[data-hf-preset-shell="archive"\][\s\S]*?\[role="dialog"\]:has\(:is\(select\[class\*="_renameInput"\], input\[class\*="_renameInput"\], \[class\*="_defaultHarnessOptions"\]\)\)/,
  )
})

test('workorder 024 slash/skills trigger menu and sibling input overlays neutralize MenuSurface _material white-on-white regression across all 3 presets', async () => {
  const { COMPOSER_PANEL_CSS } = await import('../web/panels/composer-css.mjs')
  const webCss = readFileSync(path.join(ROOT, 'web/style.css'), 'utf8')

  // 1. Trigger menu, sibling PopupSelectView (v0.28-v0.32 dual selector), and PermissionSelect hide _material and rebind MenuView local vars
  const overlayRuleMatch = COMPOSER_PANEL_CSS.match(
    /\[data-trigger-menu\],\s*\n[^\n]*\[data-composer-card\] :is\(\[class\*="_card"\]\[data-menu-material\]:not\(\[data-trigger-menu\]\), \[class\*="_card"\]:has\(\[role="listbox"\]\)\)\s*\{([^}]+)\}/,
  )
  assert.ok(overlayRuleMatch, 'Expected combined [data-trigger-menu] & input popup surface rule in COMPOSER_PANEL_CSS')
  const overlayDecls = overlayRuleMatch[1]
  assert.match(overlayDecls, /--dsw-menu-surface-fill:\s*var\(--hc-menu\);/)
  assert.match(overlayDecls, /--dsw-specific-menu:\s*var\(--hc-menu\);/)
  assert.match(overlayDecls, /--dsw-alias-menu-group-header-fill:\s*var\(--hc-menu\);/)
  assert.match(overlayDecls, /background:\s*var\(--hc-menu\);/)
  assert.match(overlayDecls, /color:\s*var\(--hc-pop-ink\);/)
  assert.doesNotMatch(overlayDecls, /linear-gradient\([^)]*--hc-menu/)

  assert.match(
    COMPOSER_PANEL_CSS,
    /\[data-trigger-menu\] > \[class\*="_material"\],\s*\n[^\n]*\[data-composer-card\] :is\(\[class\*="_card"\]\[data-menu-material\]:not\(\[data-trigger-menu\]\), \[class\*="_card"\]:has\(\[role="listbox"\]\)\) > \[class\*="_material"\]\s*\{\s*display:none !important;\s*\}/,
  )
  assert.match(
    COMPOSER_PANEL_CSS,
    /body > \[role="menu"\]:has\(\[class\*="_optionCopy"\]\)\s*\{[^}]*--dsw-menu-surface-fill:\s*var\(--hc-menu\);[^}]*background:\s*var\(--hc-menu\);/s,
  )
  assert.match(
    COMPOSER_PANEL_CSS,
    /body > \[role="menu"\]:has\(\[class\*="_optionCopy"\]\) > \[class\*="_material"\]\s*\{\s*display:none !important;\s*\}/,
  )

  // 2. Dual compatibility for legacy _groupLabel and v0.30+ MenuGroup [data-menu-group-heading] + sticky [data-stuck]
  assert.match(
    COMPOSER_PANEL_CSS,
    /\[data-trigger-menu\] :is\(\[class\*="_crumbs"\],\[class\*="_groupLabel"\],\[data-menu-group-heading\],\[class\*="_heading"\]\)/,
  )
  assert.match(
    COMPOSER_PANEL_CSS,
    /\[data-trigger-menu\] :is\(\[data-menu-group-heading\]\[data-stuck\],\[class\*="_heading"\]\[data-stuck\]\)[\s\S]*?background:\s*var\(--hc-menu\);/,
  )
  assert.match(
    COMPOSER_PANEL_CSS,
    /\[data-trigger-menu\] :is\(\[class\*="_itemIcon"\],\[class\*="_itemAlias"\],\[class\*="_itemDescription"/,
  )
  assert.match(
    COMPOSER_PANEL_CSS,
    /\[data-hf-preset-composer="archive"\] \[data-trigger-menu\] \[role="option"\]:is\(:hover,\[aria-selected="true"\],\[class\*="_active"\]\)[\s\S]*?color:\s*#1b44c8;/,
  )

  // 3. Base web/style.css polarity fallback beats upstream :global(body[data-ds-dark-theme]) .menu (0,2,1) even when panelComposerEnabled is off
  assert.match(
    webCss,
    /html\[data-cx-ext-hdd-fairy-theme-dark\]\s+body\s+\[data-trigger-menu\]\s*\{[^}]*--dsw-menu-surface-fill:\s*#15161b;[^}]*--dsw-specific-menu:\s*#15161b;[^}]*--dsw-alias-menu-group-header-fill:\s*#15161b;/s,
  )
  assert.match(
    webCss,
    /html\[data-cx-ext-hdd-fairy-theme-light\]\s+body\s+\[data-trigger-menu\]\s*\{[^}]*--dsw-menu-surface-fill:\s*#ffffff;[^}]*--dsw-specific-menu:\s*#ffffff;[^}]*--dsw-alias-menu-group-header-fill:\s*#eceff5;/s,
  )

  // 4. Substitute real composer preset tokens (amber, street, archive) and verify opacity, non-IACVT, active highlight distinction, and WCAG contrast
  const parseColor = (token) => {
    const s = token.trim()
    const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i)?.[1]
    if (hex) {
      const h = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex
      return {
        r: parseInt(h.slice(0, 2), 16),
        g: parseInt(h.slice(2, 4), 16),
        b: parseInt(h.slice(4, 6), 16),
        a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
      }
    }
    const rgba = s.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(0|1|0?\.\d+))?\s*\)$/i)
    if (rgba) {
      const [r, g, b] = [Number(rgba[1]), Number(rgba[2]), Number(rgba[3])]
      const a = rgba[4] === undefined ? 1 : Number(rgba[4])
      if (r <= 255 && g <= 255 && b <= 255 && a >= 0 && a <= 1) return { r, g, b, a }
    }
    return null
  }
  const parseActiveStops = (value) => {
    const solid = parseColor(value)
    if (solid) return [solid]
    const grad = value.trim().match(/^linear-gradient\(\s*([\s\S]+)\s*\)$/i)?.[1]
    if (!grad || /(?:linear|radial|conic)-gradient\(/i.test(grad)) return null
    const parts = grad.split(/,(?![^(]*\))/).map((p) => p.trim()).filter(Boolean)
    const rawStops = /^(?:-?\d+(?:\.\d+)?(?:deg|rad|grad|turn)|to\s+[a-z\s]+)$/i.test(parts[0]) ? parts.slice(1) : parts
    if (rawStops.length < 2) return null
    const stops = rawStops.map((stop) => parseColor(stop.replace(/\s+\d+(?:\.\d+)?(?:%|px)\s*$/i, '')))
    return stops.every(Boolean) ? stops : null
  }
  const blendOver = (fg, bgRgb) => ({
    r: fg.r * fg.a + bgRgb.r * (1 - fg.a),
    g: fg.g * fg.a + bgRgb.g * (1 - fg.a),
    b: fg.b * fg.a + bgRgb.b * (1 - fg.a),
  })
  const rgbLuminance = ({ r, g, b }) => {
    const [R, G, B] = [r, g, b].map((v) => {
      const s = v / 255
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * R + 0.7152 * G + 0.0722 * B
  }
  const contrastRgb = (a, b) => {
    const la = rgbLuminance(a)
    const lb = rgbLuminance(b)
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
  }

  const baseBlock = COMPOSER_PANEL_CSS.match(/\[data-hf-panel-composer="1"\]\s*\{([^}]+)\}/)?.[1]
  assert.ok(baseBlock, 'Expected default amber composer token block')
  const readTokens = (block) => Object.fromEntries([...block.matchAll(/(--hc-[a-z-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v.trim()]))
  const amberTokens = readTokens(baseBlock)
  const streetBlock = COMPOSER_PANEL_CSS.match(/\[data-hf-panel-composer="1"\]\[data-hf-preset-composer="street"\]\s*\{([^}]+)\}/)?.[1]
  const archiveBlock = COMPOSER_PANEL_CSS.match(/\[data-hf-panel-composer="1"\]\[data-hf-preset-composer="archive"\]\s*\{([^}]+)\}/)?.[1]
  assert.ok(streetBlock && archiveBlock, 'Expected street and archive composer token blocks')

  const presets = {
    amber: { tokens: amberTokens, dark: true, activeText: '#ffffff' },
    street: { tokens: { ...amberTokens, ...readTokens(streetBlock) }, dark: true, activeText: '#ffffff' },
    archive: { tokens: { ...amberTokens, ...readTokens(archiveBlock) }, dark: false, activeText: '#1b44c8' },
  }

  for (const [preset, { tokens, dark, activeText }] of Object.entries(presets)) {
    const bg = tokens['--hc-menu']
    const ink = tokens['--hc-pop-ink']
    const label = tokens['--hc-pop-label']
    const muted = tokens['--hc-pop-muted']
    const active = tokens['--hc-active']

    // Surface must be 100% opaque hex (no transparent/rgba bleed and no nested gradient IACVT)
    assert.match(bg, /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i, `Preset ${preset} --hc-menu (${bg}) must be an opaque hex color`)
    const bgRgb = parseColor(bg)
    const inkRgb = parseColor(ink)
    const labelRgb = parseColor(label)
    const mutedRgb = parseColor(muted)
    const activeTextRgb = parseColor(activeText)

    const bgLum = rgbLuminance(bgRgb)
    const inkLum = rgbLuminance(inkRgb)
    if (dark) {
      assert.ok(bgLum < 0.08, `Dark preset ${preset} --hc-menu (${bg}) must stay dark, got luminance ${bgLum}`)
      assert.ok(inkLum > 0.7, `Dark preset ${preset} --hc-pop-ink (${ink}) must stay light, got luminance ${inkLum}`)
    } else {
      assert.ok(bgLum > 0.85, `Light preset ${preset} --hc-menu (${bg}) must stay light, got luminance ${bgLum}`)
      assert.ok(inkLum < 0.08, `Light preset ${preset} --hc-pop-ink (${ink}) must stay dark, got luminance ${inkLum}`)
    }
    assert.ok(contrastRgb(bgRgb, inkRgb) >= 10, `Preset ${preset} primary command ink contrast must be >= 10:1`)
    assert.ok(contrastRgb(bgRgb, labelRgb) >= 7, `Preset ${preset} group heading contrast must be >= 7:1`)
    assert.ok(contrastRgb(bgRgb, mutedRgb) >= 4.5, `Preset ${preset} description ink contrast must be >= 4.5:1`)

    // Active highlight must be a valid solid color or non-nested linear-gradient, non-transparent, visually distinct from --hc-menu, and readable under WCAG
    assert.doesNotMatch(active, /\btransparent\b/i, `Preset ${preset} --hc-active must not be transparent`)
    const activeStops = parseActiveStops(active)
    assert.ok(activeStops && activeStops.length > 0, `Preset ${preset} --hc-active (${active}) must be a valid hex/rgba color or linear-gradient`)
    assert.ok(activeStops.some((stop) => stop.a > 0), `Preset ${preset} --hc-active must not be fully transparent`)
    const blendedActive = activeStops.map((stop) => blendOver(stop, bgRgb))
    const maxChannelDiff = Math.max(
      ...blendedActive.map((c) => Math.max(Math.abs(c.r - bgRgb.r), Math.abs(c.g - bgRgb.g), Math.abs(c.b - bgRgb.b))),
    )
    assert.ok(maxChannelDiff >= 12, `Preset ${preset} --hc-active must be visually distinct from --hc-menu (max RGB delta ${maxChannelDiff.toFixed(1)})`)
    for (const activeBg of blendedActive) {
      assert.ok(contrastRgb(activeBg, inkRgb) >= 4.5, `Preset ${preset} --hc-pop-ink contrast over --hc-active must be >= 4.5:1`)
      assert.ok(contrastRgb(activeBg, activeTextRgb) >= 4.5, `Preset ${preset} active row text (${activeText}) contrast over --hc-active must be >= 4.5:1`)
      assert.ok(contrastRgb(activeBg, labelRgb) >= 4.5, `Preset ${preset} active description (--hc-pop-label) contrast over --hc-active must be >= 4.5:1`)
    }
  }
})

test('CodexHost v0.32.0-v0.33.0 compatibility: group chats sidebar, collapsible user bubbles, two-col HarnessSelect, and media preview', () => {
  const shellCss = readFileSync(path.join(ROOT, 'web/panels/shell-css.mjs'), 'utf8')
  assert.match(shellCss, /\[data-sidebar-group-chats\]/)
  assert.match(shellCss, /\[data-group-room-id\]\[aria-selected="true"\]/)
  // v0.32.x sidebar selectors preserved
  assert.match(shellCss, /\[data-sidebar-pinned\]/)
  assert.match(shellCss, /\[data-sidebar-custom-section\]/)

  const chatCss = readFileSync(path.join(ROOT, 'web/panels/chat-css.mjs'), 'utf8')
  assert.match(chatCss, /button\[class\*="_bubbleToggle"\]/)
  assert.match(chatCss, /\[class\*="_bubbleToggleRowExpanded"\]/)
  assert.match(chatCss, /\[data-return-to-group\]/)

  const composerCss = readFileSync(path.join(ROOT, 'web/panels/composer-css.mjs'), 'utf8')
  assert.match(composerCss, /\[class\*="_menuTwoCol"\]/)
  assert.match(composerCss, /:not\(\[class\*="_roleTrigger"\]\)/)

  const rightbarCss = readFileSync(path.join(ROOT, 'web/panels/rightbar-css.mjs'), 'utf8')
  // Both v0.32.x data-video-preview and v0.33.0 data-audio-preview / data-media-preview supported
  assert.match(rightbarCss, /\[data-video-preview\]/)
  assert.match(rightbarCss, /\[data-audio-preview\]/)
  assert.match(rightbarCss, /\[data-media-preview\]/)
})

test('CodexHost v0.33.0-v0.34.0 compatibility: grouped settings nav, SSH auth modal/setup, DownloadTray, and QueueDock drag-reorder', () => {
  const settingsCss = readFileSync(path.join(ROOT, 'web/panels/settings-css.mjs'), 'utf8')
  assert.match(settingsCss, /\[role="dialog"\]\[class\*="_sshAuthModal"\]/)
  assert.match(settingsCss, /\[class\*="_navGroupLabel"\]/)
  assert.match(settingsCss, /button\[aria-current="true"\] \[class\*="_navIcon"\]/)
  assert.match(settingsCss, /\[class\*="_navBadge"\]/)
  assert.match(settingsCss, /\[class\*="_sshSetupCard"\]/)
  assert.match(settingsCss, /pre\[class\*="_sshPromptPre"\]/)
  // v0.33.0 settings nav & modal selectors preserved
  assert.match(settingsCss, /button\[class\*="_navCell"\]/)
  assert.match(settingsCss, /\[role="dialog"\]\[class\*="_addModal"\]/)

  const shadowSrc = readFileSync(path.join(ROOT, 'web/panels/settings-shadow.mjs'), 'utf8')
  assert.match(shadowSrc, /\.settings-about-panel/)

  const composerCss = readFileSync(path.join(ROOT, 'web/panels/composer-css.mjs'), 'utf8')
  // Both v0.33.0 queue _header and v0.34.0 drag _handle / [data-dragging] supported
  assert.match(composerCss, /\[data-queue-dock\] \[class\*="_header"\]/)
  assert.match(composerCss, /\[data-queue-dock\] button\[class\*="_handle"\]/)
  assert.match(composerCss, /\[data-queue-dock\] \[class\*="_row"\]\[data-dragging\]/)

  const rightbarCss = readFileSync(path.join(ROOT, 'web/panels/rightbar-css.mjs'), 'utf8')
  assert.match(rightbarCss, /aside\[data-download-tray\] > \[class\*="_card"\]/)
  assert.match(rightbarCss, /aside\[data-download-tray\] > button\[class\*="_collapsedPill"\]/)
  assert.match(rightbarCss, /aside\[data-download-tray\] \[class\*="_progressFill"\]/)
})

test('CodexHost v0.35.0-v0.36.0 compatibility: QuotaFloatingOrb, CLI updates popover, SplitConversationLayout, GroupMemoryModal, SyncMeshTopology, SelectField, and GitHub Star pill', () => {
  const rightbarCss = readFileSync(path.join(ROOT, 'web/panels/rightbar-css.mjs'), 'utf8')
  assert.match(rightbarCss, /\[class\*="_viewportAnchor"\]:has\(\[data-quota-orb="dock"\]\)/)
  assert.match(rightbarCss, /\[data-quota-orb-popover\]\[role="dialog"\]/)

  const shellCss = readFileSync(path.join(ROOT, 'web/panels/shell-css.mjs'), 'utf8')
  assert.match(shellCss, /\[data-cli-updates-hint\]/)
  assert.match(shellCss, /\[data-cli-updates-popover\]\[role="dialog"\]/)
  assert.match(shellCss, /\[data-split-pane="true"\]\[data-split-focused="true"\]::before/)
  assert.match(shellCss, /\[data-split-divider\]/)

  const settingsCss = readFileSync(path.join(ROOT, 'web/panels/settings-css.mjs'), 'utf8')
  assert.match(settingsCss, /button\[aria-haspopup="listbox"\]:not\(:has\(\[class\*="_chevron"\]\)\)/)
  assert.match(settingsCss, /\[data-sync-mesh-topology\]/)
  assert.match(settingsCss, /textarea\[data-group-memory-textarea\]/)
  assert.match(settingsCss, /\[role="dialog"\]\[class\*="_modal"\]:has\(\[class\*="_modeTabs"\]\)/)

  const shadowSrc = readFileSync(path.join(ROOT, 'web/panels/settings-shadow.mjs'), 'utf8')
  assert.match(shadowSrc, /\.settings-github-pill/)
  assert.match(shadowSrc, /\.settings-extensions-menu--sort/)
})

test('CodexHost v0.36.0-v0.37.1 compatibility: native Git Workbench, GroupMemberHandoffModal, Leader Mode, scroll-to-bottom, project drop target, NavigationVisibilityRow, and explicit SyncMesh links', () => {
  const rightbarCss = readFileSync(path.join(ROOT, 'web/panels/rightbar-css.mjs'), 'utf8')
  assert.match(rightbarCss, /\[data-git-layout\]/)
  assert.match(rightbarCss, /\[data-git-layout\] \[class\*="_commitMenu"\]\[role="menu"\]/)
  assert.match(rightbarCss, /\[data-git-layout\] \[data-repo-active\]/)
  // v0.36.0 rightbar selectors preserved
  assert.match(rightbarCss, /\[data-quota-orb-popover\]\[role="dialog"\]/)

  const chatCss = readFileSync(path.join(ROOT, 'web/panels/chat-css.mjs'), 'utf8')
  assert.match(chatCss, /:is\(\[data-handoff-modal\], \[data-group-member-handoff-modal\]\)/)
  assert.match(chatCss, /\[data-group-leader-badge\]/)
  assert.match(chatCss, /button\[data-group-scroll-to-bottom\]/)
  assert.match(chatCss, /\[data-group-stop-error-banner="true"\]/)

  const shellCss = readFileSync(path.join(ROOT, 'web/panels/shell-css.mjs'), 'utf8')
  assert.match(shellCss, /\[class\*="_projectDropTarget"\]/)
  assert.match(shellCss, /\[data-section-drop-target\]/)

  const settingsCss = readFileSync(path.join(ROOT, 'web/panels/settings-css.mjs'), 'utf8')
  assert.match(settingsCss, /div\[class\*="_pills"\]\[role="group"\] button\[class\*="_pill"\]\[aria-pressed="true"\]/)
  assert.match(settingsCss, /\[class\*="_syncLinksList"\] \[data-link-key\]\[data-selected="true"\]/)
  assert.match(settingsCss, /\[data-sync-mesh-topology\]/)
})

test('sidebar Cassette Blueprint (Plan C) removes rounded 3D nested boxes and applies zero-radius wireframe rules across presets', () => {
  const shellCss = readFileSync(path.join(ROOT, 'web/panels/shell-css.mjs'), 'utf8')
  const webCss = readFileSync(path.join(ROOT, 'web/style.css'), 'utf8')
  const settingsCss = readFileSync(path.join(ROOT, 'web/panels/settings-css.mjs'), 'utf8')
  assert.match(shellCss, /:is\(\[data-sidebar-group\], \[data-sidebar-pinned\], \[data-sidebar-custom-section\]\),\s*&\s*\[data-sidebar-group-chats\],\s*&\s*\[data-section-drop-unsectioned\]:has\(> \[data-row-key\^="section:"\]\) \{[^}]*border-radius:\s*0;[^}]*box-shadow:\s*none;/)
  assert.match(shellCss, /\[data-sidebar-custom-section\] \[data-sidebar-group\],\s*&\s*\[data-section-drop-unsectioned\]:has\(> \[data-row-key\^="section:"\]\) \[data-sidebar-group\]:has\(\[data-row-key\^="workspace:"\] > \[class\*="_slot"\]\) \{[^}]*border-left:\s*1px dashed/)
  assert.match(shellCss, /\[data-row-key\]\[role="treeitem"\]:not\(\[data-row-key\^="section:"\]\)\[aria-selected="true"\] \{[^}]*border-radius:\s*0;[^}]*clip-path:\s*polygon\(/)
  assert.match(webCss, /:is\(\[data-sidebar-group\], \[data-sidebar-pinned\]\) \{[^}]*border-radius:\s*0;/)
  assert.match(settingsCss, /:is\(\[data-web-extension\]\[class\*="_featuredCard"\], \[data-web-extension\]\[class\*="_rowCard"\]\) \{[^}]*margin:\s*0;/)
})

test('CodexHost v0.38.0-v0.39.0 compatibility: FloatingSummaryIsland, GroupQueueDock, GroupSubsessionsMenu, GroupSenderFilter, GroupMemoryPanel, DocumentOpenWith, Extension Likes, and ThreadTree moreChildren', () => {
  const chatCss = readFileSync(path.join(ROOT, 'web/panels/chat-css.mjs'), 'utf8')
  assert.match(chatCss, /\[data-floating-summary-island\]/)
  assert.match(chatCss, /button\[data-summary-island-toggle\]/)
  assert.match(chatCss, /\[data-group-subsessions-popover\]/)
  assert.match(chatCss, /button\[data-group-filter-btn\]\[data-filter-active="true"\]/)

  const composerCss = readFileSync(path.join(ROOT, 'web/panels/composer-css.mjs'), 'utf8')
  assert.match(composerCss, /\[data-group-queue-dock\]/)
  assert.match(composerCss, /\[data-group-queue-stage="queued"\]\[data-dragging="true"\]/)

  const rightbarCss = readFileSync(path.join(ROOT, 'web/panels/rightbar-css.mjs'), 'utf8')
  assert.match(rightbarCss, /\[data-group-memory-panel\]/)
  assert.match(rightbarCss, /\[class\*="_split"\]:has\(\[class\*="_splitChevron"\]\)/)

  const settingsCss = readFileSync(path.join(ROOT, 'web/panels/settings-css.mjs'), 'utf8')
  assert.match(settingsCss, /button\[data-extension-like-button\]\[data-liked="true"\]/)
  assert.match(settingsCss, /\[data-directory-breadcrumbs\]/)
  // v0.36-v0.38 GroupMemoryModal fallback preserved alongside v0.38+ rightbar panel
  assert.match(settingsCss, /textarea\[data-group-memory-textarea\]/)

  const shellCss = readFileSync(path.join(ROOT, 'web/panels/shell-css.mjs'), 'utf8')
  assert.match(shellCss, /button\[class\*="_moreChildren"\]/)
  assert.match(shellCss, /button\[class\*="_sectionNewSessionButton"\]/)
})

test('CodexHost v0.40.0-v0.41.0 compatibility: custom interface/code fonts, FontFamilyRow, SidebarStarCard, ExtensionStarBackfillCard, Group member reset, and Sidebar Browser port-forward bar', () => {
  const tokensSrc = readFileSync(path.join(ROOT, 'web/panels/tokens.mjs'), 'utf8')
  assert.match(tokensSrc, /\[data-dsh-ui-font\]/)
  assert.match(tokensSrc, /--dsh-ui-font-family/)
  assert.match(tokensSrc, /\[data-dsh-code-font\]/)
  assert.match(tokensSrc, /--ds-font-family-code/)

  const webCss = readFileSync(path.join(ROOT, 'web/style.css'), 'utf8')
  assert.match(webCss, /\[data-dsh-ui-font\]/)
  assert.match(webCss, /\[data-dsh-code-font\] :is\(pre, code, kbd, samp\)/)

  const shellCss = readFileSync(path.join(ROOT, 'web/panels/shell-css.mjs'), 'utf8')
  assert.match(shellCss, /\[role="group"\]\[class\*="_card"\]:has\(button\[class\*="_starButton"\]\)/)
  assert.match(shellCss, /button\[class\*="_starButton"\]/)

  const settingsCss = readFileSync(path.join(ROOT, 'web/panels/settings-css.mjs'), 'utf8')
  assert.match(settingsCss, /\[class\*="_inputRow"\] button\[class\*="_clearButton"\]/)
  assert.match(settingsCss, /\[data-extension-star-backfill\]\[role="dialog"\]/)

  const chatCss = readFileSync(path.join(ROOT, 'web/panels/chat-css.mjs'), 'utf8')
  assert.match(chatCss, /button\[class\*="_resetMembersBtn"\]/)
  assert.match(chatCss, /\[class\*="_resetResultList"\]/)

  const rightbarCss = readFileSync(path.join(ROOT, 'web/panels/rightbar-css.mjs'), 'utf8')
  assert.match(rightbarCss, /\[class\*="_forwardNotice"\]/)
  assert.match(rightbarCss, /button\[class\*="_forwardSwitch"\]/)
})

test('CodexHost v0.41.0-v0.42.0 compatibility: Sidebar BrowserChoiceRow selector pill and Harness connection enablement switch/disabled row while preserving v0.41.0 selectors', () => {
  const settingsCss = readFileSync(path.join(ROOT, 'web/panels/settings-css.mjs'), 'utf8')
  assert.match(settingsCss, /\[data-shortcut-modal="settings"\] button\[class\*="_selector"\]\[aria-haspopup="menu"\]/)
  assert.match(settingsCss, /\[data-hf-preset-settings="archive"\] \[data-shortcut-modal="settings"\] button\[class\*="_selector"\]\[aria-haspopup="menu"\]/)
  // v0.41.0 selectors preserved alongside v0.42.0 additions
  assert.match(settingsCss, /\[data-extension-star-backfill\]\[role="dialog"\]/)

  const shadowSrc = readFileSync(path.join(ROOT, 'web/panels/settings-shadow.mjs'), 'utf8')
  assert.match(shadowSrc, /\.settings-connection-row\[data-connection-disabled="true"\]/)
  assert.match(shadowSrc, /\[data-connection-enablement\] label/)
})

test('CodexHost v0.42.0-v0.43.1 compatibility: DockKit separated pane header/frame & overflow menu, RelatedThreadViewer, sidebar glide pill, Relay v2 banner/modal, and collapsible connection group divider while preserving v0.42.0 selectors', () => {
  const rightbarCss = readFileSync(path.join(ROOT, 'web/panels/rightbar-css.mjs'), 'utf8')
  assert.match(rightbarCss, /:is\(\[data-dockkit-pane\]\[data-dockkit-pane-active\], \[data-dockkit-pane-header\]\[data-dockkit-pane-active\]\) > \[data-dockkit-strip\]/)
  assert.match(rightbarCss, /\[data-dockkit-overflow-button\]/)
  assert.match(rightbarCss, /\[data-dockkit-pane-frame\]/)
  assert.match(rightbarCss, /\[data-related-thread-list\]/)
  assert.match(rightbarCss, /--orb-indicator-muted:/)

  const shellCss = readFileSync(path.join(ROOT, 'web/panels/shell-css.mjs'), 'utf8')
  assert.match(shellCss, /--dsh-shell-surface:/)
  assert.match(shellCss, /\[role="tree"\] \[class\*="_glidePill"\]/)
  assert.match(shellCss, /\[role="tree"\]\[data-glide-active="true"\]/)

  const settingsCss = readFileSync(path.join(ROOT, 'web/panels/settings-css.mjs'), 'utf8')
  assert.match(settingsCss, /\[data-relay-v2-jump-banner\]/)
  assert.match(settingsCss, /\[data-relay-v2-migration-phase\]/)
  assert.match(settingsCss, /\[class\*="_v2UpgradeCard"\]/)
  // v0.42.0 selector preserved
  assert.match(settingsCss, /\[data-shortcut-modal="settings"\] button\[class\*="_selector"\]\[aria-haspopup="menu"\]/)

  const shadowSrc = readFileSync(path.join(ROOT, 'web/panels/settings-shadow.mjs'), 'utf8')
  assert.match(shadowSrc, /\.settings-connection-group-divider--toggle/)
  assert.match(shadowSrc, /\.settings-connection-row__group-toggle:hover:not\(:disabled\)/)
})
