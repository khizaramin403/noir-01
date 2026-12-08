import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { playTransition } from './transition'
import { audio } from '../lib/audio'

const LABELS: Record<string, string> = {
  '/': 'Overview',
  '/studio': 'Studio',
  '/story': 'Story',
  '/lookbook': 'Lookbook',
  '/preorder': 'Pre-order',
  '/credits': 'Credits',
  '/listen': 'Listen',
  '/specs': 'Specs',
  '/shop': 'Shop',
  '/journal': 'Journal',
  '/support': 'Support',
  '/about': 'About',
  '/legal': 'Small print',
}

type Props = { to: string; children: ReactNode; onNavigate?: () => void } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>

/** Router link that plays the curtain transition before swapping routes. */
export function TLink({ to, children, onNavigate, onClick, ...rest }: Props) {
  const navigate = useNavigate()
  const location = useLocation()
  return (
    <a
      href={to}
      data-cursor="link"
      onMouseEnter={() => audio.blip(1700)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        onNavigate?.()
        if (to === location.pathname + location.search) return
        audio.blip(880)
        const path = to.split('?')[0]
        const label = LABELS[path] ?? (path.startsWith('/journal/') ? 'Journal' : '')
        playTransition(() => navigate(to), label)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
