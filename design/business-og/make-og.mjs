#!/usr/bin/env node
// Branded 1200x630 share image for /business/. Needs Chrome (set CHROME to its path if it isn't found).
//   node design/business-og/make-og.mjs
// Rendered locally and committed, so the build never depends on a browser or fonts.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'

const here = dirname(fileURLToPath(import.meta.url))
const out = resolve(here, '../../public/images/business-og.jpg')
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && existsSync(p))
if (!chrome) throw new Error('Chrome not found. Set CHROME to its path.')

const tmp = mkdtempSync(join(tmpdir(), 'business-og-'))
const png = join(tmp, 'og.png')
execFileSync(chrome, ['--headless=new', `--user-data-dir=${join(tmp, 'profile')}`, '--hide-scrollbars', '--window-size=1200,800', '--virtual-time-budget=8000', `--screenshot=${png}`, pathToFileURL(join(here, 'og.html')).href], { stdio: 'ignore' })
await sharp(png).extract({ left: 0, top: 0, width: 1200, height: 630 }).jpeg({ quality: 88, mozjpeg: true }).toFile(out)
try { rmSync(tmp, { recursive: true, force: true }) } catch { /* Chrome may still be closing */ }
console.log(`Wrote ${out}`)
