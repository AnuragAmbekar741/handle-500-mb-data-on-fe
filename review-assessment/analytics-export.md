# Analytics — PDF Export Flow (Interview Prep)

A study sheet covering the PDF export pipeline in the analytics feature.

## File map

| File | Role |
|------|------|
| `src/components/export-pdf/ExportPdfButton.tsx` | The button; wires click → hook |
| `src/hooks/export-pdf/use-export-pdf.ts` | Stateful hook: guards, `isExporting`, toasts |
| `src/lib/export-pdf/export-element-to-pdf.ts` | Orchestrates capture → slice → PDF |
| `src/lib/export-pdf/prepare-element-for-export.ts` | Temporary DOM prep + cleanup |
| `src/lib/export-pdf/slice-canvas-to-pages.ts` | Splits a tall canvas into A4 pages |
| `src/lib/export-pdf/wait-for-next-paint.ts` | Double-rAF paint wait |

## The pipeline (one-liner)

`ExportPdfButton → useExportPdf → exportElementToPdf → (prepare DOM + html-to-image + slice math + jsPDF) → cleanup`

---

## Round 1 — Core flow

### Q1. Trace the call chain from button click to saved file.

```
User clicks Button
  → ExportPdfButton: onClick={() => exportPdf(exportRootRef)}
    → useExportPdf: exportPdf(rootRef)
        • guards: if disabled/isExporting → bail; if no element → toast "Nothing to export"
        • setIsExporting(true)
        • await onBeforeCapture?.()      ← waitForNextPaint()
        → exportElementToPdf(element, { filename })
            → prepareElementForExport(element)   → returns cleanup()
            → toCanvas(element)                  [html-to-image]
            → computeCanvasSliceHeights(...)     [slice math]
            → loop slices → pdf.addImage() / pdf.addPage()
            → pdf.save(filename)                 [jsPDF writes the file]
            → finally: cleanup()
        • toast.success / toast.error
        • finally: setIsExporting(false)
```

### Q2. How is content taller than one A4 page handled?

**Function:** `computeCanvasSliceHeights()` in `slice-canvas-to-pages.ts`.

html-to-image produces **one very tall canvas**. We cut it into horizontal bands, each the height of one A4 content area, and each band becomes its own PDF page.

```js
const scale = contentWidthPt / canvasWidthPx      // px → pt scale (fit to page width)
const sliceHeightPx = contentHeightPt / scale     // canvas px per one page tall
while (sourceY < canvasHeightPx) {
  sourceHeight = min(sliceHeightPx, remaining)    // last slice is shorter
  slices.push({ sourceY, sourceHeight, displayHeightPt: sourceHeight * scale })
  sourceY += sourceHeight
}
```

Each slice is cropped via `context.drawImage(...)` and added as a page (`pdf.addPage()` for every slice after the first).

**Key insight:** scale is locked to **width** (content always fits page width); height falls out of that scale.

### Q3. `prepareElementForExport()` does two DOM manipulations — name both and why.

1. **`hideExportElements()`** — sets `visibility: hidden` on every `[data-export-hide]` element.
   - **Why:** the Export button itself has `data-export-hide`; otherwise it would appear inside the PDF. Uses `visibility` (not `display:none`) so layout doesn't shift during capture.

2. **`inlineSvgColorAttributes()`** — replaces SVG `fill`/`stroke` values of `var(--...)` with the resolved literal color.
   - **Why:** `html-to-image` cannot resolve CSS custom properties on SVG attributes. recharts colors use `var(--color-...)`; left as-is the charts export **colorless**.

### Q4. Why does `prepareElementForExport()` return a function?

Both manipulations mutate the **live DOM** the user sees, so they must be undone after capture.

Each helper records original values, then returns a restore closure:
```js
return () => { restoreSvgColors(); restoreHidden(); }
```

Called with guaranteed cleanup:
```js
const cleanup = prepareElementForExport(element)
try {
  // capture + build PDF
} finally {
  cleanup()   // ALWAYS runs, even if capture throws
}
```

**Pattern:** setup → returns teardown → guaranteed cleanup via `finally` (like `useEffect` cleanup / RAII). Without it, one failed export would permanently corrupt the visible page.

---

## Round 2 — Deeper

### 1. Why `pixelRatio: 2`?

Renders the DOM to canvas at **2× CSS dimensions**. The canvas is embedded as a raster PNG in the PDF; at 1× text/lines look **blurry** when zoomed or printed. 2× ≈ retina sharpness.

**Trade-off:** 2× width × 2× height = **4× the pixels** → more memory, larger file, slower `toDataURL`. Going higher risks **browser canvas size limits** (Safari ~16M px) on tall dashboards. `2` is the safe sweet spot.

### 2. Why `await document.fonts.ready`?

Resolves when all `@font-face` fonts (Geist / Geist Mono) have loaded. If a font isn't ready when `toCanvas` runs, the browser uses a **fallback font** with different metrics → text mismeasured, clipped, or wrong font in the PDF. Awaiting guarantees **WYSIWYG**. Cheap (usually already resolved).

### 3. Why **double** `requestAnimationFrame`?

```js
requestAnimationFrame(() => {
  requestAnimationFrame(() => resolve())
})
```

A single rAF fires **just before** the next paint, not after. The first rAF runs before paint N; by the time the **second** fires (before paint N+1), paint N has actually happened. So double-rAF reliably means *"the DOM has truly been painted."*

**Why needed:** passed as `onBeforeCapture`. If the user changes the year filter then exports, React may have a pending re-render. Double-rAF ensures the newest state is **painted** before `toCanvas` snapshots — otherwise you capture the previous chart data.

### 4. Where does `marginPt` fit into the slice math?

```js
const marginPt = options.marginPt ?? 40                 // 40pt margin
const contentWidthPt  = A4_WIDTH_PT  - marginPt * 2      // 595.28 − 80 = 515.28
const contentHeightPt = A4_HEIGHT_PT - marginPt * 2      // 841.89 − 80 = 761.89
```

A4 is `595.28 × 841.89` pt. We reserve a margin on all four sides, so subtract `marginPt * 2` from each dimension → usable **content box**. Those content dims drive scale + slice height.

When placing a slice: `pdf.addImage(img, "PNG", marginPt, marginPt, contentWidthPt, slice.displayHeightPt)` — `marginPt, marginPt` is the x,y offset (top-left of content box).

**Gotcha:** margin is subtracted **twice** (both sides) for size, but added back **once** as the position offset.

### 5. What does `getCanvasBackgroundColor()` protect against?

```js
function getCanvasBackgroundColor(): string {
  return getComputedStyle(document.documentElement)
    .getPropertyValue("--canvas").trim() || "#010102"
}
```

`toCanvas` renders a **transparent** background by default. This is a **dark theme**; transparent areas would become **white** in the PDF, breaking the look. We read the theme's `--canvas` color and pass it as the canvas background so the export matches the app. `|| "#010102"` is a defensive near-black fallback.

---

## The `--canvas` vs `--color-canvas` investigation (verified — NOT a bug)

Initially suspected `getCanvasBackgroundColor()` read a non-existent var. **Verified it is correct.**

`src/app/index.css`:
```css
:root, .light { --canvas: #ffffff; }   /* line 16  — raw token */
.dark         { --canvas: #010102; }   /* line 115 — raw token */
--color-canvas: var(--canvas);         /* line 201 — Tailwind v4 alias */
```

- `--canvas` = source-of-truth token
- `--color-canvas` = alias pointing at `--canvas`

`ThemeProvider.tsx` applies the theme class to `document.documentElement`:
```js
const root = document.documentElement
root.classList.remove("light", "dark")
root.classList.add(resolvedTheme)      // "dark" by default
```

Since `.dark` lives on `<html>` and `--canvas` is defined under `.dark`, `getComputedStyle(documentElement).getPropertyValue("--canvas")` resolves to `#010102` correctly. Both names are legitimately used:
- `getCanvasBackgroundColor()` reads `--canvas` (raw token) — works.
- `prepareElementForExport()` resolves `var(--color-...)` in SVG attributes (Tailwind aliases recharts emits) — works.

**Sharp point to raise in interview:** there's a **latent coupling** — the export only works because the theme class is on `<html>`. If it were on `<body>`, `getComputedStyle(document.documentElement)` would silently fall back to `#010102` and break light-mode exports.

**Other genuine weaknesses worth naming:**
- No timeout on `document.fonts.ready` — if a font never loads, export hangs forever.

---

## 30-second summary

Button click → guards → wait for paint (double-rAF) → wait for fonts → prep DOM (hide export UI, inline SVG colors) → render to 2× canvas with theme background → slice canvas into margin-aware A4 pages → build multi-page jsPDF → save → **always** restore DOM in `finally`.
