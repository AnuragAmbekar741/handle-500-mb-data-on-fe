type StyleRestore = {
  element: HTMLElement
  property: "visibility"
  value: string
}

type AttributeRestore = {
  element: Element
  attribute: string
  value: string | null
}

function resolveCssVarReferences(value: string): string {
  if (!value.includes("var(")) {
    return value
  }

  const computedStyle = getComputedStyle(document.documentElement)

  return value.replace(/var\(([^)]+)\)/g, (_, variableName: string) => {
    const resolved = computedStyle.getPropertyValue(variableName.trim()).trim()
    return resolved || _
  })
}

function inlineSvgColorAttributes(root: HTMLElement): () => void {
  const restores: AttributeRestore[] = []
  const colorAttributes = ["fill", "stroke"] as const

  root.querySelectorAll("svg *").forEach((node) => {
    for (const attribute of colorAttributes) {
      const value = node.getAttribute(attribute)
      if (!value?.includes("var(")) {
        continue
      }

      restores.push({
        element: node,
        attribute,
        value,
      })
      node.setAttribute(attribute, resolveCssVarReferences(value))
    }
  })

  return () => {
    for (const { element, attribute, value } of restores) {
      if (value === null) {
        element.removeAttribute(attribute)
      } else {
        element.setAttribute(attribute, value)
      }
    }
  }
}

function hideExportElements(root: HTMLElement): () => void {
  const restores: StyleRestore[] = []

  root.querySelectorAll("[data-export-hide]").forEach((node) => {
    if (!(node instanceof HTMLElement)) {
      return
    }

    restores.push({
      element: node,
      property: "visibility",
      value: node.style.visibility,
    })
    node.style.visibility = "hidden"
  })

  return () => {
    for (const { element, property, value } of restores) {
      element.style[property] = value
    }
  }
}

export function prepareElementForExport(root: HTMLElement): () => void {
  const restoreHidden = hideExportElements(root)
  const restoreSvgColors = inlineSvgColorAttributes(root)

  return () => {
    restoreSvgColors()
    restoreHidden()
  }
}
