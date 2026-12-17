#!/usr/bin/env node
// Generates the New Year's Eve 2026 artwork (artwork.svg) and renders artwork.png for the media pipeline.
//   node design/nye-2026/make-artwork.mjs <output folder for the PNG>
//   npm run media -- --collection nye-2026 --src <that folder>
// Brand colors from src/styles/site.css. Key content stays in the center so 16:10 cards and the 1200x630 share crop both work.
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const W = 2400, H = 1500
const C = { ink: '#101218', paper: '#f5f2ed', coral: '#ff6655', lilac: '#c7b9f8', champagne: '#dcc49c', gold: '#c9ab7b' }

// Deterministic pseudo-random so the artwork is reproducible.
let seed = 2027
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

function burst(cx, cy, r, color, rays = 28) {
	const parts = []
	for (let i = 0; i < rays; i++) {
		const a = (i / rays) * Math.PI * 2 + rand() * 0.08
		const inner = r * (0.18 + rand() * 0.12)
		const outer = r * (0.75 + rand() * 0.25)
		const x1 = cx + Math.cos(a) * inner, y1 = cy + Math.sin(a) * inner
		const x2 = cx + Math.cos(a) * outer, y2 = cy + Math.sin(a) * outer
		parts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="url(#fade-${color.slice(1)})" stroke-width="${(r / 90).toFixed(1)}" stroke-linecap="round" opacity="${(0.55 + rand() * 0.45).toFixed(2)}"/>`)
		parts.push(`<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${(r / 55 + rand() * r / 70).toFixed(1)}" fill="${color}" opacity="${(0.7 + rand() * 0.3).toFixed(2)}"/>`)
	}
	return parts.join('')
}

function sparkles(n) {
	const colors = [C.champagne, C.lilac, C.paper, C.coral]
	return Array.from({ length: n }, () => {
		const x = rand() * W, y = rand() * H
		if (x > 700 && x < 1700 && y > 520 && y < 1220) { rand(); rand(); rand(); return '' } // keep the type clean
		return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.5 + rand() * 3.5).toFixed(1)}" fill="${colors[Math.floor(rand() * colors.length)]}" opacity="${(0.25 + rand() * 0.6).toFixed(2)}"/>`
	}).join('')
}

const fades = [C.coral, C.lilac, C.champagne, C.gold].map((c) => `<linearGradient id="fade-${c.slice(1)}" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="${c}" stop-opacity="0.1"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
	<radialGradient id="glow-lilac" cx="0.82" cy="0.12" r="0.65"><stop offset="0" stop-color="${C.lilac}" stop-opacity="0.32"/><stop offset="1" stop-color="${C.lilac}" stop-opacity="0"/></radialGradient>
	<radialGradient id="glow-coral" cx="0.1" cy="1" r="0.6"><stop offset="0" stop-color="${C.coral}" stop-opacity="0.26"/><stop offset="1" stop-color="${C.coral}" stop-opacity="0"/></radialGradient>
	<radialGradient id="glow-center" cx="0.5" cy="0.55" r="0.35"><stop offset="0" stop-color="${C.champagne}" stop-opacity="0.16"/><stop offset="1" stop-color="${C.champagne}" stop-opacity="0"/></radialGradient>
	<linearGradient id="year" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3e3"/><stop offset="1" stop-color="${C.champagne}"/></linearGradient>
	${fades}
</defs>
<rect width="${W}" height="${H}" fill="${C.ink}"/>
<rect width="${W}" height="${H}" fill="url(#glow-lilac)"/>
<rect width="${W}" height="${H}" fill="url(#glow-coral)"/>
<rect width="${W}" height="${H}" fill="url(#glow-center)"/>
${sparkles(170)}
${burst(470, 400, 330, C.lilac, 32)}
${burst(1930, 360, 380, C.champagne, 36)}
${burst(1180, 230, 210, C.coral, 24)}
${burst(250, 1180, 220, C.champagne, 22)}
${burst(2140, 1130, 260, C.coral, 26)}
${burst(1650, 1300, 150, C.lilac, 18)}
<g font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" text-anchor="middle">
	<text x="${W / 2}" y="620" font-size="64" font-weight="700" letter-spacing="22" fill="${C.coral}">NEW YEAR’S EVE</text>
	<text x="${W / 2}" y="1000" font-size="400" font-weight="800" letter-spacing="-6" fill="url(#year)">2027</text>
	<rect x="${W / 2 - 60}" y="1080" width="120" height="6" fill="${C.coral}"/>
	<text x="${W / 2}" y="1170" font-size="52" font-weight="600" letter-spacing="16" fill="${C.paper}" opacity="0.9">ELEVATE DESTIN</text>
</g>
</svg>`

const here = dirname(fileURLToPath(import.meta.url))
writeFileSync(join(here, 'artwork.svg'), svg)
const out = process.argv[2]
if (out) {
	mkdirSync(out, { recursive: true })
	await sharp(Buffer.from(svg)).png().toFile(join(out, 'artwork.png'))
	console.log(`Wrote ${join(out, 'artwork.png')}`)
}
