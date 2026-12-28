// The picture that chat apps and social networks show for a link: the title of the
// page beside the app. Drawn when the site is built.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { Resvg } from '@resvg/resvg-js'

const here = import.meta.dirname
const FONT = join(here, 'fonts/schibsted-grotesk-bold.ttf')
const SCREENSHOT = join(here, '../../user-docs/assets/pi-web-desktop-screenshot.png')
const ICON = join(here, '../../user-docs/assets/icon.svg')
const LINE_LENGTH = 19

function wrap(text) {
  const lines = ['']
  for (const word of text.split(' ')) {
    if (lines.at(-1) && `${lines.at(-1)} ${word}`.length > LINE_LENGTH) lines.push('')
    lines.push(`${lines.pop()} ${word}`.trim())
  }
  return lines
}
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const dataUrl = (type, file) => `data:${type};base64,${readFileSync(file, 'base64')}`

export function drawSocialImage(title, file) {
  const lines = wrap(title)
  const size = lines.length > 4 ? 52 : 62
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#111116"/>
    <clipPath id="screen"><rect x="660" y="80" width="1040" height="650" rx="12"/></clipPath>
    <image href="${dataUrl('image/png', SCREENSHOT)}" x="660" y="80" width="1040" height="650" clip-path="url(#screen)"/>
    <rect x="660" y="80" width="1040" height="650" rx="12" fill="none" stroke="#3a3b46" stroke-width="2"/>
    <image href="${dataUrl('image/svg+xml', ICON)}" x="64" y="64" width="48" height="48"/>
    <text x="128" y="100" font-family="Schibsted Grotesk" font-weight="700" font-size="32" fill="#e6e7eb">pi-web</text>
    <rect x="64" y="${206 - size}" width="48" height="6" rx="3" fill="#9cc7c0"/>
    ${lines.map((line, i) => `<text x="64" y="${250 + i * size * 1.12}" font-family="Schibsted Grotesk" font-weight="700" font-size="${size}" letter-spacing="-1.5" fill="#e6e7eb">${escape(line)}</text>`).join('')}
  </svg>`
  const image = new Resvg(svg, { font: { fontFiles: [FONT], loadSystemFonts: false } })
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, image.render().asPng())
}
