export type CanvasSlice = {
  sourceY: number
  sourceHeight: number
  displayHeightPt: number
}

export function computeCanvasSliceHeights(
  canvasWidthPx: number,
  canvasHeightPx: number,
  contentWidthPt: number,
  contentHeightPt: number,
): CanvasSlice[] {
  if (canvasWidthPx <= 0 || canvasHeightPx <= 0) {
    return []
  }

  const scale = contentWidthPt / canvasWidthPx
  const sliceHeightPx = contentHeightPt / scale
  const slices: CanvasSlice[] = []
  let sourceY = 0

  while (sourceY < canvasHeightPx) {
    const sourceHeight = Math.min(sliceHeightPx, canvasHeightPx - sourceY)
    slices.push({
      sourceY,
      sourceHeight,
      displayHeightPt: sourceHeight * scale,
    })
    sourceY += sourceHeight
  }

  return slices
}
