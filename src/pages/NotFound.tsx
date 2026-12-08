import { useSplitReveal } from '../hooks/useReveal'
import { TLink } from '../ui/TLink'
import { setCursor } from '../ui/cursorBus'
import { audio } from '../lib/audio'

export default function NotFound() {
  const heading = useSplitReveal<HTMLHeadingElement>({ on: 'load', delay: 0.1 })
  return (
    <main
      className="page gutter fixed inset-0 flex flex-col justify-between pb-10 pt-28"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) return
        window.dispatchEvent(new Event('sona:toss'))
        audio.blip(220)
      }}
      onPointerEnter={() => setCursor('Toss')}
      onPointerLeave={() => setCursor(null)}
    >
      <h1 ref={heading} className="display pointer-events-none text-[clamp(96px,22vw,360px)] text-paper/90">
        404
      </h1>
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <p className="serif max-w-[18ch] text-[clamp(28px,3.4vw,48px)] italic leading-[1]">Nothing here but silence. Click anywhere to make some noise.</p>
        <TLink to="/" className="btn btn-primary">
          Take me home
        </TLink>
      </div>
    </main>
  )
}
