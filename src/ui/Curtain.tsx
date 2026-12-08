import { registerCurtain } from './transition'

export function Curtain() {
  return (
    <div
      ref={registerCurtain}
      aria-hidden="true"
      className="fixed inset-0 z-[90] grid place-items-center bg-ink-2"
      style={{ visibility: 'hidden' }}
    >
      <div className="overflow-hidden">
        <div data-curtain-label className="display text-[clamp(48px,9vw,140px)] text-paper" />
      </div>
      <div className="eyebrow absolute bottom-8 left-0 right-0 text-center">SONA One</div>
    </div>
  )
}
