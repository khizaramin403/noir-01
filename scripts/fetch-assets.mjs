// Downloads the free CC0 assets used by the site from Poly Haven.
// Run with: npm run assets
// All assets: CC0 (public domain) — https://polyhaven.com/license
import { mkdir, writeFile, access, rm } from 'node:fs/promises'
import sharp from 'sharp'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')

const HDRIS = ['studio_small_09', 'wooden_studio_16', 'monochrome_studio_02', 'white_studio_04']
const TEXTURES = {
  leather_white: 'leather',
  cotton_jersey: 'knit',
}

const jobs = []
for (const slug of HDRIS) {
  jobs.push({
    url: `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/${slug}_1k.hdr`,
    out: join(root, 'hdri', `${slug}_1k.hdr`),
  })
}
for (const [slug, name] of Object.entries(TEXTURES)) {
  jobs.push({
    url: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${slug}/${slug}_nor_gl_1k.jpg`,
    out: join(root, 'textures', `${name}_normal.jpg`),
  })
  jobs.push({
    url: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${slug}/${slug}_rough_1k.jpg`,
    out: join(root, 'textures', `${name}_rough.jpg`),
  })
}

const exists = (p) => access(p).then(() => true, () => false)

for (const { url, out } of jobs) {
  if ((await exists(out)) || (await exists(out.replace(/\.jpg$/, '.webp')))) {
    console.log('skip ', out)
    continue
  }
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  await mkdir(dirname(out), { recursive: true })
  await writeFile(out, Buffer.from(await res.arrayBuffer()))
  console.log('saved', out)
}

// Convert the JPG texture maps to WebP (roughly a third of the size, same visual quality).
for (const name of Object.values(TEXTURES)) {
  for (const map of ['normal', 'rough']) {
    const src = join(root, 'textures', `${name}_${map}.jpg`)
    const out = join(root, 'textures', `${name}_${map}.webp`)
    if (!(await exists(src))) continue
    await sharp(src).webp({ quality: map === 'normal' ? 90 : 80 }).toFile(out)
    await rm(src)
    console.log('webp ', out)
  }
}
