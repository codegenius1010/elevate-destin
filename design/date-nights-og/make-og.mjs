#!/usr/bin/env node
// Branded 1200x630 share image for the Date Nights pages, used until real property photography exists.
//   node design/date-nights-og/make-og.mjs
// Writes design/date-nights-og/og.svg and public/images/date-nights-og.jpg. Colors from src/styles/site.css.
// Rendered locally and committed, so the build never depends on fonts installed on the build machine.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../..')
const W = 1200, H = 630
const C = { char: '#171412', char2: '#211d1a', cream: '#f4ede2', muted: '#c4b8a8', gold: '#c9ab7b', goldLight: '#dcc49c' }
const serif = "'Cormorant Garamond', Georgia, 'Times New Roman', serif"
const sans = "Manrope, 'Segoe UI', Arial, sans-serif"

// A row of soft candle glows along the bottom, echoing the page's candlelit hero.
const glows = [140, 300, 470, 730, 900, 1060].map((x, i) => {
	const y = 560 + (i % 2) * 18
	return `<circle cx="${x}" cy="${y}" r="120" fill="url(#glow)" opacity="${0.35 + (i % 3) * 0.12}"/>
	<ellipse cx="${x}" cy="${y - 6}" rx="5" ry="11" fill="${C.goldLight}" opacity=".9"/>`
}).join('\n\t')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<defs>
		<radialGradient id="bg" cx="50%" cy="38%" r="75%">
			<stop offset="0" stop-color="${C.char2}"/><stop offset="1" stop-color="${C.char}"/>
		</radialGradient>
		<radialGradient id="glow">
			<stop offset="0" stop-color="${C.gold}" stop-opacity=".55"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/>
		</radialGradient>
	</defs>
	<rect width="${W}" height="${H}" fill="url(#bg)"/>
	${glows}
	<rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${C.gold}" stroke-opacity=".45" stroke-width="1.5"/>
	<text x="600" y="150" text-anchor="middle" font-family="${sans}" font-size="22" font-weight="700" letter-spacing="7" fill="${C.gold}">ELEVATE DATE NIGHTS</text>
	<line x1="540" y1="182" x2="660" y2="182" stroke="${C.gold}" stroke-opacity=".7" stroke-width="1.5"/>
	<text x="600" y="282" text-anchor="middle" font-family="${serif}" font-size="76" fill="${C.cream}">A Private Destin Date Night,</text>
	<text x="600" y="370" text-anchor="middle" font-family="${serif}" font-size="76" font-style="italic" fill="${C.goldLight}">Entirely Yours.</text>
	<text x="600" y="440" text-anchor="middle" font-family="${sans}" font-size="25" fill="${C.muted}">Hot tub, cold plunge and firepit for two · Destin, Florida</text>
</svg>
`

writeFileSync(join(here, 'og.svg'), svg)
const out = join(root, 'public/images/date-nights-og.jpg')
mkdirSync(dirname(out), { recursive: true })
await sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toFile(out)
console.log(`Wrote ${out}`)
