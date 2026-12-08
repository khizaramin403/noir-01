// Generates public/og.jpg (1200x630) for link previews. Run: node scripts/og-image.mjs
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'og.jpg')
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="g" cx="0.62" cy="0.45" r="0.6">
      <stop offset="0" stop-color="#1d3658"/>
      <stop offset="0.55" stop-color="#0e131b"/>
      <stop offset="1" stop-color="#07090d"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <g fill="none" stroke="#eef2f7" stroke-width="14" stroke-linecap="round">
    <path d="M640 300 C640 170 700 120 760 120 C820 120 880 170 880 300"/>
  </g>
  <rect x="610" y="280" width="70" height="120" rx="35" fill="#161d28" stroke="#9ec5ff" stroke-width="3"/>
  <rect x="840" y="280" width="70" height="120" rx="35" fill="#161d28" stroke="#9ec5ff" stroke-width="3"/>
  <text x="72" y="120" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="700" fill="#eef2f7" letter-spacing="-1">NOIR-01</text>
  <text x="72" y="470" font-family="Segoe UI, Arial, sans-serif" font-size="96" font-weight="600" fill="#eef2f7" letter-spacing="-4">Engineered</text>
  <text x="72" y="560" font-family="Georgia, serif" font-style="italic" font-size="96" fill="#9ec5ff">silence.</text>
  <text x="1128" y="560" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#7e8a9a" letter-spacing="3">IMMERSIVE WEBGL PRODUCT SITE</text>
</svg>`
await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toFile(out)
console.log('saved', out)
