import { useApp } from '../store/app'
import { audio } from '../lib/audio'

export function toggleSound() {
  const { soundOn, setSoundOn } = useApp.getState()
  if (soundOn) {
    audio.stop()
    setSoundOn(false)
  } else {
    audio.start().then(() => setSoundOn(true))
  }
}

/** Four little equaliser bars that dance while the soundtrack plays. */
export function SoundBars({ on }: { on: boolean }) {
  return (
    <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
      {[0.6, 1, 0.45, 0.8].map((h, i) => (
        <span
          key={i}
          className="w-[2px] rounded-full bg-current"
          style={{
            height: `${h * 100}%`,
            transformOrigin: 'bottom',
            animation: on ? `eq 0.${6 + i}s ease-in-out ${i * 0.1}s infinite alternate` : 'none',
            transform: on ? undefined : 'scaleY(0.3)',
            transition: 'transform 0.3s',
          }}
        />
      ))}
      <style>{`@keyframes eq { from { transform: scaleY(0.25) } to { transform: scaleY(1) } }`}</style>
    </span>
  )
}

export function SoundToggle() {
  const on = useApp((s) => s.soundOn)
  return (
    <button
      type="button"
      onClick={toggleSound}
      data-cursor="link"
      aria-pressed={on}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      className="btn btn-ghost h-10 px-4 text-[12px]"
    >
      <SoundBars on={on} />
      <span className="hidden sm:inline">{on ? 'Sound on' : 'Sound off'}</span>
    </button>
  )
}
