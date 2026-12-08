/** Tiny event bus so both DOM and WebGL can drive the custom cursor label. */
type Listener = (label: string | null) => void
const listeners = new Set<Listener>()

export function setCursor(label: string | null) {
  listeners.forEach((l) => l(label))
}

export function onCursor(l: Listener) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
