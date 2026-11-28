const zoomOf = (element: HTMLElement) => {
  let zoom = 1
  for (let node: HTMLElement | null = element; node; node = node.parentElement) zoom *= parseFloat(getComputedStyle(node).zoom) || 1
  return zoom
}

/** An element's box in the zoomed `.app` coordinate space, where overlays teleported into `.app` are positioned. */
export function appRect(element: HTMLElement) {
  const rect = element.getBoundingClientRect()
  const zoom = zoomOf(element)
  // Some engines report rects inside a zoomed element in its own units, others in viewport pixels.
  const scale = Math.abs(rect.width - element.offsetWidth) < 1 ? 1 : zoom
  return {
    left: rect.left / scale,
    right: rect.right / scale,
    top: rect.top / scale,
    bottom: rect.bottom / scale,
    width: rect.width / scale,
    viewportWidth: window.innerWidth / zoom,
    viewportHeight: window.innerHeight / zoom,
  }
}
