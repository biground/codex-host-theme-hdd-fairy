// Git Commit Graph branch-lane topology tracker & seamless flowing-light FX controller
// for git-chopsticks under H.D.D + Fairy.
// Highlights the active/selected/filtered branch spine across multi-row SVGs and projects
// phase-locked flowing-light beams upward toward branch tips.

const SVG_NS = 'http://www.w3.org/2000/svg'
const OWNED_ATTR = 'data-cx-ext-owned'
const OWNED_VALUE = 'hdd-fairy'
const ROOT_SELECTOR = '.cxgg-web-overlay .cxgg-root, [data-host-extension-page="git-chopsticks"] .cxgg-root'
const ROW_HEIGHT = 26
const BEAM_PERIOD = 416 // 16 * 26px: sparse comet-like energy packet traveling up the rail
const BEAM_DURATION_S = 2.2
const PULSE_MS = 380

const LIT_CLASSES = ['hf-gg-lane-lit', 'hf-gg-lane-dim', 'hf-gg-node-lit', 'hf-gg-node-ring-lit']

function xKey(value) {
  return Math.round(Number(value) * 10)
}

function normalizeRefName(raw) {
  if (!raw) return ''
  return String(raw)
    .trim()
    .replace(/^HEAD\s*->\s*/i, '')
    .replace(/^refs\/(?:heads|remotes|tags)\//, '')
}

function parsePathEndpoints(d) {
  if (!d) return null
  const startMatch = /^\s*M\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/i.exec(d)
  const nums = d.match(/-?\d+(?:\.\d+)?/g)
  if (!startMatch || !nums || nums.length < 4) return null
  const x1 = Number(startMatch[1])
  const y1 = Number(startMatch[2])
  const x2 = Number(nums[nums.length - 2])
  const y2 = Number(nums[nums.length - 1])
  if (![x1, y1, x2, y2].every(Number.isFinite)) return null
  return { x1, y1, x2, y2 }
}

function isOwnedElement(node) {
  return typeof node?.getAttribute === 'function' && node.getAttribute(OWNED_ATTR) === OWNED_VALUE
}

function createSvgOverlay(doc, tag, attrs) {
  const node = doc.createElementNS
    ? doc.createElementNS(SVG_NS, tag)
    : doc.createElement(tag)
  node.setAttribute(OWNED_ATTR, OWNED_VALUE)
  node.setAttribute('aria-hidden', 'true')
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v))
  }
  return node
}

function stripGraphDecorations(root) {
  for (const listPane of root.querySelectorAll?.('.cxgg-list-pane') ?? []) {
    listPane.removeAttribute('data-hf-graph-active')
    listPane.removeAttribute('data-hf-graph-pulse')
    listPane.removeAttribute('data-hf-graph-sig')
  }
  for (const row of root.querySelectorAll?.('.cxgg-commit-row[data-hf-branch-lit]') ?? []) {
    row.removeAttribute('data-hf-branch-lit')
  }
  for (const owned of root.querySelectorAll?.(`.cxgg-graph-cell [${OWNED_ATTR}="${OWNED_VALUE}"]`) ?? []) {
    owned.remove()
  }
  for (const el of root.querySelectorAll?.('.cxgg-graph-cell :is(line, path, circle)') ?? []) {
    el.classList?.remove?.(...LIT_CLASSES)
    el.style?.removeProperty?.('--hf-lane-glow')
  }
}

export function resolveHighlightedTargets(rootEl) {
  const targetRefs = new Set()
  let includeHead = false

  // 1. Multi-branch filter buttons pressed in sidebar
  for (const btn of rootEl.querySelectorAll?.('.cxgg-branch-filter[aria-pressed="true"]') ?? []) {
    const branchRow = btn.closest?.('[data-cxgg-branch]')
    const ref = branchRow?.getAttribute?.('data-cxgg-branch')
    if (ref === 'HEAD') includeHead = true
    else if (ref) targetRefs.add(normalizeRefName(ref))
  }

  // 2. Active navigation branch/remote/tag/HEAD selection
  for (const activeRow of rootEl.querySelectorAll?.('.cxgg-nav .cxgg-nav-row.cxgg-nav-active[data-cxgg-ref]') ?? []) {
    const ref = activeRow.getAttribute?.('data-cxgg-ref')
    if (ref === 'HEAD') includeHead = true
    else if (ref) targetRefs.add(normalizeRefName(ref))
  }

  // 3. Default to current HEAD branch when nothing else is explicitly selected/filtered
  if (targetRefs.size === 0 && !includeHead) {
    includeHead = true
  }

  // Also check current branch name in toolbar so selecting current branch explicitly still matches .cxgg-ref-head
  const currentBranchText = normalizeRefName(rootEl.querySelector?.('.cxgg-branch-pill')?.textContent || '')
  if (currentBranchText && targetRefs.has(currentBranchText)) {
    includeHead = true
  }

  return { targetRefs, includeHead, currentBranchText }
}

function parseRowSvg(svg) {
  const passThrough = []
  const incoming = []
  const outgoing = []
  const working = []
  let nodeCircle = null
  let headRing = null

  const children = [...(svg?.children ?? [])]
  for (const el of children) {
    if (isOwnedElement(el)) continue
    const tag = (el.tagName || '').toLowerCase()
    if (tag === 'line') {
      const x1 = Number(el.getAttribute('x1'))
      const x2 = Number(el.getAttribute('x2'))
      if (Number.isFinite(x1) && Number.isFinite(x2)) {
        passThrough.push({ el, x1, x2, stroke: el.getAttribute('stroke') || '' })
      }
    } else if (tag === 'path') {
      const d = el.getAttribute('d') || ''
      const pts = parsePathEndpoints(d)
      if (!pts) continue
      const stroke = el.getAttribute('stroke') || ''
      const isWorking = Boolean(el.getAttribute('stroke-dasharray'))
      if (isWorking) {
        working.push({ el, d, stroke, ...pts })
      } else if (pts.y1 <= 1 && pts.y2 >= 10 && pts.y2 <= 16) {
        incoming.push({ el, d, stroke, ...pts })
      } else if (pts.y1 >= 10 && pts.y1 <= 16 && pts.y2 >= 24) {
        outgoing.push({ el, d, stroke, ...pts })
      }
    } else if (tag === 'circle') {
      const r = Number(el.getAttribute('r'))
      const cx = Number(el.getAttribute('cx'))
      const cy = Number(el.getAttribute('cy'))
      const stroke = el.getAttribute('stroke') || ''
      if (r >= 5.5) headRing = { el, cx, cy, r, stroke }
      else nodeCircle = { el, cx, cy, r, stroke }
    }
  }

  return { passThrough, incoming, outgoing, working, nodeCircle, headRing }
}

function pickPrimaryOutgoing(outgoing, nodeStroke) {
  if (outgoing.length <= 1) return outgoing
  const sameColorStraight = outgoing.find((e) => e.stroke === nodeStroke && xKey(e.x1) === xKey(e.x2))
  if (sameColorStraight) return [sameColorStraight]
  const straight = outgoing.find((e) => xKey(e.x1) === xKey(e.x2))
  if (straight) return [straight]
  const sameColor = outgoing.find((e) => e.stroke === nodeStroke)
  if (sameColor) return [sameColor]
  return [outgoing[0]]
}

function rowMatchesTarget(row, parsed, targets) {
  if (targets.includeHead) {
    if (row.querySelector?.('.cxgg-ref-head') || parsed.headRing) return true
  }
  if (targets.targetRefs.size > 0) {
    for (const refEl of row.querySelectorAll?.('.cxgg-ref') ?? []) {
      const titleName = normalizeRefName(refEl.getAttribute?.('title') || '')
      const textName = normalizeRefName(refEl.textContent || '')
      if (targets.targetRefs.has(titleName) || targets.targetRefs.has(textName)) {
        return true
      }
    }
  }
  return false
}

function hitDelaySeconds(yPos) {
  const phase = ((yPos % BEAM_PERIOD) + BEAM_PERIOD) % BEAM_PERIOD
  return -Number(((phase / BEAM_PERIOD) * BEAM_DURATION_S).toFixed(4))
}

function injectFlowOverlays(doc, svg, el, isLine, strokeColor, yStart, beforeNode) {
  const attrsBase = isLine
    ? {
        x1: el.getAttribute('x1'),
        y1: el.getAttribute('y1'),
        x2: el.getAttribute('x2'),
        y2: el.getAttribute('y2'),
      }
    : { d: el.getAttribute('d') }

  const tag = isLine ? 'line' : 'path'
  const color = strokeColor || 'var(--hf-gg-accent)'
  const delayStr = `${hitDelaySeconds(yStart)}s`

  const halo = createSvgOverlay(doc, tag, {
    ...attrsBase,
    class: 'hf-gg-flow-halo',
    stroke: color,
  })
  halo.style?.setProperty?.('--hf-beam-delay', delayStr)

  const glow = createSvgOverlay(doc, tag, {
    ...attrsBase,
    class: 'hf-gg-flow-glow',
    stroke: color,
  })
  glow.style?.setProperty?.('--hf-beam-delay', delayStr)

  const tail = createSvgOverlay(doc, tag, {
    ...attrsBase,
    class: 'hf-gg-flow-tail',
    stroke: color,
  })
  tail.style?.setProperty?.('--hf-beam-delay', delayStr)

  const head = createSvgOverlay(doc, tag, {
    ...attrsBase,
    class: 'hf-gg-flow-head',
  })
  head.style?.setProperty?.('--hf-beam-delay', delayStr)

  const layers = [halo, glow, tail, head]
  for (const layer of layers) {
    if (beforeNode && beforeNode.parentNode === svg) svg.insertBefore(layer, beforeNode)
    else svg.appendChild(layer)
  }
}

export function highlightGitChopsticksGraph(rootEl, { animate = true, doc = document } = {}) {
  const listPane = rootEl?.querySelector?.('.cxgg-list-pane')
  if (!listPane) return { litRows: 0, litEdges: 0, skipped: true }

  const commitRows = [...(listPane.querySelectorAll?.('.cxgg-commit-row[data-hash]') ?? [])]
  if (commitRows.length === 0) {
    listPane.removeAttribute('data-hf-graph-active')
    listPane.removeAttribute('data-hf-graph-sig')
    return { litRows: 0, litEdges: 0, skipped: false }
  }

  const targets = resolveHighlightedTargets(rootEl)
  const firstHash = commitRows[0]?.getAttribute?.('data-hash') || ''
  const lastHash = commitRows[commitRows.length - 1]?.getAttribute?.('data-hash') || ''
  const filterText = (rootEl.querySelector?.('.cxgg-filter-status')?.textContent || '').trim()
  const sig = [
    animate ? '1' : '0',
    targets.includeHead ? 'H' : '',
    [...targets.targetRefs].sort().join(','),
    filterText,
    commitRows.length,
    firstHash,
    lastHash,
  ].join('|')

  if (listPane.getAttribute('data-hf-graph-sig') === sig) {
    return { litRows: 0, litEdges: 0, skipped: true }
  }

  // Clean previous overlays & classes on this list pane before re-tracing
  for (const owned of listPane.querySelectorAll?.(`.cxgg-graph-cell [${OWNED_ATTR}="${OWNED_VALUE}"]`) ?? []) {
    owned.remove()
  }
  for (const el of listPane.querySelectorAll?.('.cxgg-graph-cell :is(line, path, circle)') ?? []) {
    el.classList?.remove?.(...LIT_CLASSES)
    el.style?.removeProperty?.('--hf-lane-glow')
  }
  for (const row of listPane.querySelectorAll?.('.cxgg-commit-row[data-hf-branch-lit]') ?? []) {
    row.removeAttribute('data-hf-branch-lit')
  }

  const parsedRows = commitRows.map((row) => {
    const svg = row.querySelector?.('.cxgg-graph-cell svg')
    return { row, svg, parsed: parseRowSvg(svg) }
  })

  // Find seed rows matching active/filtered branches
  const seedIndices = new Set()
  parsedRows.forEach(({ row, parsed }, index) => {
    if (rowMatchesTarget(row, parsed, targets)) seedIndices.add(index)
  })

  // Graceful fallback when filtered list has no visible ref badges in current page
  if (seedIndices.size === 0) {
    const selectedIdx = commitRows.findIndex((row) => row.classList?.contains?.('cxgg-commit-row-selected'))
    seedIndices.add(selectedIdx >= 0 ? selectedIdx : 0)
  }

  let activeLanes = new Set()
  let litRows = 0
  let litEdges = 0

  // Light up uncommitted row if row 0 is a HEAD seed connected to it
  const uncommittedRow = listPane.querySelector?.('.cxgg-uncommitted-row')
  if (uncommittedRow && seedIndices.has(0) && parsedRows[0]?.parsed.working.length > 0) {
    uncommittedRow.setAttribute('data-hf-branch-lit', '1')
    const workSvg = uncommittedRow.querySelector?.('.cxgg-graph-cell svg')
    for (const el of workSvg?.querySelectorAll?.('path, circle') ?? []) {
      const stroke = el.getAttribute('stroke') || 'var(--hf-gg-accent)'
      el.classList?.add?.(el.tagName.toLowerCase() === 'circle' ? 'hf-gg-node-lit' : 'hf-gg-lane-lit')
      el.style?.setProperty?.('--hf-lane-glow', stroke)
    }
  }

  for (let i = 0; i < parsedRows.length; i += 1) {
    const { row, svg, parsed } = parsedRows[i]
    if (!svg) continue
    const nextLanes = new Set()
    const litElements = new Set()
    const beforeNode = parsed.nodeCircle?.el ?? null
    const rowTopPhase = (i * ROW_HEIGHT) % BEAM_PERIOD
    const rowMidPhase = (i * ROW_HEIGHT + ROW_HEIGHT / 2) % BEAM_PERIOD

    const litIncoming = parsed.incoming.filter((edge) => activeLanes.has(xKey(edge.x1)))
    const isSeed = seedIndices.has(i)
    const nodeLit = isSeed || litIncoming.length > 0

    if (nodeLit) {
      litRows += 1
      row.setAttribute('data-hf-branch-lit', '1')

      for (const edge of litIncoming) {
        litElements.add(edge.el)
        edge.el.classList?.add?.('hf-gg-lane-lit')
        if (edge.stroke) edge.el.style?.setProperty?.('--hf-lane-glow', edge.stroke)
        litEdges += 1
        if (animate) injectFlowOverlays(doc, svg, edge.el, false, edge.stroke, rowTopPhase, beforeNode)
      }

      if (isSeed) {
        for (const edge of parsed.working) {
          litElements.add(edge.el)
          edge.el.classList?.add?.('hf-gg-lane-lit')
          if (edge.stroke) edge.el.style?.setProperty?.('--hf-lane-glow', edge.stroke)
          litEdges += 1
        }
      }

      const nodeStroke = parsed.nodeCircle?.stroke || ''
      if (parsed.nodeCircle) {
        litElements.add(parsed.nodeCircle.el)
        parsed.nodeCircle.el.classList?.add?.('hf-gg-node-lit')
        if (nodeStroke) parsed.nodeCircle.el.style?.setProperty?.('--hf-lane-glow', nodeStroke)
      }
      if (parsed.headRing) {
        litElements.add(parsed.headRing.el)
        parsed.headRing.el.classList?.add?.('hf-gg-node-ring-lit')
        if (parsed.headRing.stroke) parsed.headRing.el.style?.setProperty?.('--hf-lane-glow', parsed.headRing.stroke)
      }

      // Phase-synced transient node ignition & apex convergence burst
      if (animate && parsed.nodeCircle) {
        const delayStr = `${hitDelaySeconds(i * ROW_HEIGHT + ROW_HEIGHT / 2)}s`
        const glowColor = nodeStroke || 'var(--hf-gg-accent)'
        if (isSeed) {
          const converge = createSvgOverlay(doc, 'circle', {
            cx: parsed.nodeCircle.cx,
            cy: parsed.nodeCircle.cy,
            r: 6.2,
            class: 'hf-gg-tip-converge',
            stroke: glowColor,
          })
          converge.style?.setProperty?.('--hf-hit-delay', delayStr)
          converge.style?.setProperty?.('--hf-lane-glow', glowColor)
          svg.appendChild(converge)

          const flash = createSvgOverlay(doc, 'circle', {
            cx: parsed.nodeCircle.cx,
            cy: parsed.nodeCircle.cy,
            r: Math.max(3.6, parsed.nodeCircle.r),
            class: 'hf-gg-tip-flash',
          })
          flash.style?.setProperty?.('--hf-hit-delay', delayStr)
          flash.style?.setProperty?.('--hf-lane-glow', glowColor)
          svg.appendChild(flash)
        } else {
          const surge = createSvgOverlay(doc, 'circle', {
            cx: parsed.nodeCircle.cx,
            cy: parsed.nodeCircle.cy,
            r: parsed.nodeCircle.r + 1.2,
            class: 'hf-gg-node-surge',
            stroke: glowColor,
          })
          surge.style?.setProperty?.('--hf-hit-delay', delayStr)
          surge.style?.setProperty?.('--hf-lane-glow', glowColor)
          svg.appendChild(surge)
        }
      }

      // Follow first-parent spine downward
      const primaryOutgoing = pickPrimaryOutgoing(parsed.outgoing, nodeStroke)
      for (const edge of primaryOutgoing) {
        litElements.add(edge.el)
        edge.el.classList?.add?.('hf-gg-lane-lit')
        if (edge.stroke) edge.el.style?.setProperty?.('--hf-lane-glow', edge.stroke)
        litEdges += 1
        nextLanes.add(xKey(edge.x2))
        if (animate) injectFlowOverlays(doc, svg, edge.el, false, edge.stroke, rowMidPhase, beforeNode)
      }
    }

    // Propagate active pass-through lanes vertically
    for (const line of parsed.passThrough) {
      if (activeLanes.has(xKey(line.x1))) {
        litElements.add(line.el)
        line.el.classList?.add?.('hf-gg-lane-lit')
        if (line.stroke) line.el.style?.setProperty?.('--hf-lane-glow', line.stroke)
        litEdges += 1
        nextLanes.add(xKey(line.x2))
        if (animate) injectFlowOverlays(doc, svg, line.el, true, line.stroke, rowTopPhase, beforeNode)
      }
    }

    // Softly dim non-highlighted lanes/nodes so the active branch path stands out
    for (const el of [...(svg.children ?? [])]) {
      if (isOwnedElement(el) || litElements.has(el)) continue
      el.classList?.add?.('hf-gg-lane-dim')
    }

    activeLanes = nextLanes
  }

  listPane.setAttribute('data-hf-graph-active', '1')
  listPane.setAttribute('data-hf-graph-sig', sig)
  return { litRows, litEdges, skipped: false }
}

export function mountGitChopsticksFx(api, getSettings) {
  let disposed = false
  let bound = false
  const pulseTimers = new Map()

  const reducedMotionQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null

  const clearPulses = () => {
    for (const [pane, timer] of pulseTimers) {
      clearTimeout(timer)
      pane.removeAttribute('data-hf-graph-pulse')
    }
    pulseTimers.clear()
  }

  const shouldEnable = () => {
    if (disposed || api?.signal?.aborted) return false
    const settings = typeof getSettings === 'function' ? getSettings() : null
    return Boolean(settings?.enableWebTheme)
  }

  const shouldAnimate = () => {
    if (!shouldEnable()) return false
    if (reducedMotionQuery?.matches) return false
    const settings = typeof getSettings === 'function' ? getSettings() : null
    return settings?.enableMotionJuice !== false
  }

  const triggerGraphPulse = (rootEl) => {
    const pane = rootEl?.querySelector?.('.cxgg-list-pane')
    if (!pane || !shouldAnimate()) return
    const prev = pulseTimers.get(pane)
    if (prev) clearTimeout(prev)
    pane.setAttribute('data-hf-graph-pulse', '1')
    const timer = setTimeout(() => {
      pulseTimers.delete(pane)
      pane.removeAttribute('data-hf-graph-pulse')
    }, PULSE_MS)
    pulseTimers.set(pane, timer)
  }

  const onClick = (event) => {
    if (!bound || disposed) return
    const target = event.target
    if (!(target instanceof Element)) return
    const navTrigger = target.closest('.cxgg-nav-row, .cxgg-branch-filter, .cxgg-branch-hide, .cxgg-toolbar .cxgg-btn')
    if (!navTrigger) return
    const rootEl = navTrigger.closest('.cxgg-root')
    if (!rootEl) return
    // Re-trace after git-chopsticks synchronously or asynchronously updates active branch / filter state
    queueMicrotask(() => {
      if (disposed || !shouldEnable()) return
      const result = highlightGitChopsticksGraph(rootEl, { animate: shouldAnimate(), doc: document })
      if (!result.skipped && result.litEdges > 0) triggerGraphPulse(rootEl)
    })
  }

  const bind = () => {
    if (bound || disposed) return
    document.addEventListener('click', onClick, { capture: true, passive: true })
    bound = true
  }

  const unbind = () => {
    if (!bound) return
    document.removeEventListener('click', onClick, true)
    bound = false
  }

  const reconcile = () => {
    if (!shouldEnable()) {
      unbind()
      clearPulses()
      stripGraphDecorations(document)
      return
    }
    bind()
    const animate = shouldAnimate()
    for (const rootEl of document.querySelectorAll?.(ROOT_SELECTOR) ?? []) {
      highlightGitChopsticksGraph(rootEl, { animate, doc: document })
    }
  }

  const onReducedMotionChange = () => reconcile()
  if (reducedMotionQuery) {
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', onReducedMotionChange)
    } else if (typeof reducedMotionQuery.addListener === 'function') {
      reducedMotionQuery.addListener(onReducedMotionChange)
    }
  }

  const dispose = () => {
    if (disposed) return
    disposed = true
    unbind()
    clearPulses()
    stripGraphDecorations(document)
    if (reducedMotionQuery) {
      if (typeof reducedMotionQuery.removeEventListener === 'function') {
        reducedMotionQuery.removeEventListener('change', onReducedMotionChange)
      } else if (typeof reducedMotionQuery.removeListener === 'function') {
        reducedMotionQuery.removeListener(onReducedMotionChange)
      }
    }
  }

  api?.signal?.addEventListener?.('abort', dispose, { once: true })

  return { reconcile, dispose }
}
