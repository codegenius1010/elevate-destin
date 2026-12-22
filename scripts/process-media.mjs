#!/usr/bin/env node
// Processes one media collection into web-ready assets.
//
//   npm run media -- --collection white-social-2026 --src "C:/path/to/originals" [--force]
//
// Reads the editorial manifest in src/content/media/<collection>.js and, for every
// entry with approved: true, writes:
//   photos  → public/media/<collection path>/photos/<id>-<width>.webp  (metadata stripped)
//   og      → public/media/<collection path>/<id>-og.jpg (1200×630, for role 'og')
//   videos  → public/media/<collection path>/highlights/<id>.mp4 + <id>-poster.webp (needs ffmpeg)
// It then records dimensions in src/content/media/generated/<collection>.json and deletes
// output files for anything no longer approved, so unapproved media is never deployed.

import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const arg = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined }
const force = args.includes('--force')

const collectionName = arg('collection')
const srcDir = arg('src')
if (!collectionName || !srcDir) {
	console.error('Usage: npm run media -- --collection <name> --src "<folder with originals>" [--force]')
	process.exit(1)
}

const manifestPath = join(root, 'src/content/media', `${collectionName}.js`)
if (!existsSync(manifestPath)) { console.error(`No manifest at ${manifestPath}`); process.exit(1) }
const manifest = (await import(pathToFileURL(manifestPath).href)).default
const outRoot = join(root, 'public/media', manifest.collection)
const publicBase = `/media/${manifest.collection}`
const generatedPath = join(root, 'src/content/media/generated', `${collectionName}.js`)
const filesPath = generatedPath.replace(/\.js$/, '.files.json') // output file list (not bundled into the site)
const previous = existsSync(generatedPath) ? JSON.parse(readFileSync(generatedPath, 'utf8').replace(/^[^{]*/, '').replace(/;?\s*$/, '')) : {}
const previousFiles = existsSync(filesPath) ? JSON.parse(readFileSync(filesPath, 'utf8')) : {}
for (const [id, files] of Object.entries(previousFiles)) if (previous[id]) previous[id].files = files

const WIDTHS = [480, 960, 1440]
const HERO_WIDTHS = [...WIDTHS, 2048]
const out = {}
const keep = new Set()

const photoDir = join(outRoot, 'photos')
mkdirSync(photoDir, { recursive: true })

for (const item of manifest.photos ?? []) {
	if (!item.approved) continue
	const src = join(srcDir, item.source)
	const roles = item.role ?? []
	const meta = await sharp(src).metadata().catch(() => null)
	if (!meta) { console.warn(`! missing source ${item.source}; skipping ${item.id}`); if (previous[item.id]) { out[item.id] = previous[item.id]; (previousFiles[item.id] ?? []).forEach((f) => keep.add(join(root, f))) } continue }
	// Apply EXIF orientation, then strip all metadata (sharp drops EXIF/GPS/XMP unless asked to keep it).
	const base = sharp(src).rotate()
	const { width, height } = await base.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info)
	const targets = roles.includes('hero') ? HERO_WIDTHS : WIDTHS
	const widths = targets.filter((w) => w < width)
	if (width <= targets[targets.length - 1]) widths.push(width) // never upscale; include the original width
	const files = []
	for (const w of widths) {
		const file = join(photoDir, `${item.id}-${w}.webp`)
		files.push(file)
		if (force || !existsSync(file)) await base.clone().resize({ width: w }).webp({ quality: w <= 480 ? 72 : 78, effort: 5 }).toFile(file)
	}
	const { dominant } = await base.clone().resize(32).stats()
	const entry = {
		width, height,
		src: `${publicBase}/photos/${item.id}-${widths.includes(960) ? 960 : widths[widths.length - 1]}.webp`,
		srcset: widths.map((w) => `${publicBase}/photos/${item.id}-${w}.webp ${w}w`).join(', '),
		thumb: `${publicBase}/photos/${item.id}-${widths[0]}.webp`,
		color: `rgb(${dominant.r} ${dominant.g} ${dominant.b})`,
	}
	if (roles.includes('og')) {
		const file = join(outRoot, `${item.id}-og.jpg`)
		files.push(file)
		if (force || !existsSync(file)) await base.clone().resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82, mozjpeg: true }).toFile(file)
		entry.og = `${publicBase}/${item.id}-og.jpg`
	}
	files.forEach((f) => keep.add(f))
	out[item.id] = { ...entry, files: files.map((f) => f.slice(root.length + 1).replaceAll('\\', '/')) }
	console.log(`✓ ${item.id} (${widths.join(', ')})`)
}

// ── Videos ────────────────────────────────────────────────────────────────
const videos = (manifest.videos ?? []).filter((v) => v.approved)
if (videos.length) {
	let ffmpeg = true
	try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }) } catch { ffmpeg = false; console.warn('! ffmpeg not found; existing video outputs are kept, new ones skipped') }
	const vidDir = join(outRoot, 'highlights')
	mkdirSync(vidDir, { recursive: true })
	for (const v of videos) {
		const src = join(srcDir, v.source)
		const mp4 = join(vidDir, `${v.id}.mp4`)
		const poster = join(vidDir, `${v.id}-poster.webp`)
		if (ffmpeg && existsSync(src)) {
			if (force || !existsSync(mp4)) {
				// H.264 + AAC, max 720px wide, 30 fps, metadata removed, moov atom first for fast start.
				execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-map_metadata', '-1', '-vf', "scale='min(720,iw)':-2,fps=30", '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '27', '-maxrate', '1200k', '-bufsize', '2400k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', mp4])
			}
			if (force || !existsSync(poster)) {
				const tmp = join(tmpdir(), `${v.id}-poster.png`)
				execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(v.posterAt ?? 1), '-i', src, '-frames:v', '1', '-vf', "scale='min(720,iw)':-2", tmp])
				await sharp(tmp).webp({ quality: 78 }).toFile(poster)
				rmSync(tmp)
			}
		}
		if (!existsSync(mp4)) { console.warn(`! no output for ${v.id}`); continue }
		const probe = ffmpeg ? JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', mp4]).toString()) : null
		const prev = previous[v.id] ?? {}
		out[v.id] = {
			width: probe?.streams?.[0]?.width ?? prev.width,
			height: probe?.streams?.[0]?.height ?? prev.height,
			duration: probe ? Math.round(Number(probe.format.duration)) : prev.duration,
			src: `${publicBase}/highlights/${v.id}.mp4`,
			poster: `${publicBase}/highlights/${v.id}-poster.webp`,
			files: [mp4, poster].map((f) => f.slice(root.length + 1).replaceAll('\\', '/')),
		}
		keep.add(mp4); keep.add(poster)
		console.log(`✓ ${v.id} (video)`)
	}
}

// ── Remove anything that is no longer approved ───────────────────────────
// Only the folders this script owns are swept; hand-placed files (sponsors/, charity/) are left alone.
const sweep = (dir, pattern) => {
	if (!existsSync(dir)) return
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, entry.name)
		if (entry.isFile() && pattern.test(entry.name) && !keep.has(p)) { rmSync(p); console.log(`− removed ${p.slice(root.length + 1)}`) }
	}
}
sweep(photoDir, /\.(webp|jpe?g|png|avif)$/i)
sweep(join(outRoot, 'highlights'), /\.(webp|jpe?g|png|mp4|webm)$/i)
sweep(outRoot, /-og\.jpg$/i)

mkdirSync(dirname(generatedPath), { recursive: true })
const fileIndex = Object.fromEntries(Object.entries(out).map(([id, e]) => [id, e.files ?? []]))
const publicData = Object.fromEntries(Object.entries(out).map(([id, { files, ...rest }]) => [id, rest]))
writeFileSync(generatedPath, '// Generated by scripts/process-media.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(publicData, null, '\t') + '\n')
writeFileSync(filesPath, JSON.stringify(fileIndex, null, '\t') + '\n')
console.log(`\nWrote ${Object.keys(out).length} entries to ${generatedPath.slice(root.length + 1)}`)
