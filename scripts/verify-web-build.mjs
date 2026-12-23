import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const folder = new URL('../dist-web/', import.meta.url)
const names = await readdir(folder)
assert.ok(names.includes('index.html'), 'Online output must include index.html')
assert.ok(names.includes('assets') && names.includes('fonts'), 'Online output must separate assets and fonts')
const html = await readFile(new URL('index.html', folder), 'utf8')
assert.match(html, /<html lang="zh-CN">/)
assert.doesNotMatch(html, /id="ticket-font-gzip"/, 'Online HTML must not contain the embedded font payload')
assert.match(html, /<script[^>]+type="module"[^>]+src=/, 'Online HTML must load its app as a separate module')
assert.match(html, /<link[^>]+stylesheet[^>]+href=/, 'Online HTML must load CSS separately')
assert.ok(Buffer.byteLength(html) < 100_000, 'HTML shell must stay below 100 KB')
for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  assert.match(url, /^(?:\.\/)?(?:assets\/|fonts\/|data:)/, 'Unexpected URL in HTML shell: ' + url)
}

const files = []
async function walk(url) {
  for (const name of await readdir(url, { withFileTypes: true })) {
    const path = new URL(name.name + (name.isDirectory() ? '/' : ''), url)
    if (name.isDirectory()) await walk(path)
    else files.push(path)
  }
}
await walk(folder)
const js = []
for (const path of files) {
  if (/\.js$/.test(path.pathname)) js.push(await readFile(path, 'utf8'))
}
assert.ok(js.some(source => /fonts\/HarmonyOS_Sans_SC\.ttf/.test(source)), 'The app must refer to the separately cached full font')
const fontPath = new URL('fonts/HarmonyOS_Sans_SC.ttf', folder)
const licensePath = new URL('fonts/HarmonyOS-Sans-LICENSE.txt', folder)
const fontBytes = await readFile(fontPath)
const license = await readFile(licensePath, 'utf8')
assert.equal(createHash('sha256').update(fontBytes).digest('hex'), '8978e05044e7089ad6a9de38c505c8148305607983487435a916d2610700a7ca', 'The online font must be the original unmodified official file')
assert.ok(license.includes('HarmonyOS Sans Fonts License Agreement'), 'The online font must ship with its license')
const imageCount = files.filter(path => /\.(?:webp|png|jpe?g|avif)$/i.test(path.pathname)).length
assert.equal(imageCount, 4, 'All four photos should be separately loadable assets')
const jsBytes = (await Promise.all(files.filter(path => /\.js$/.test(path.pathname)).map(path => stat(path)))).reduce((total, info) => total + info.size, 0)
const cssBytes = (await Promise.all(files.filter(path => /\.css$/.test(path.pathname)).map(path => stat(path)))).reduce((total, info) => total + info.size, 0)
const imageBytes = (await Promise.all(files.filter(path => /\.(?:webp|png|jpe?g|avif)$/i.test(path.pathname)).map(path => stat(path)))).reduce((total, info) => total + info.size, 0)
console.log('Verified online HTML shell ' + Buffer.byteLength(html) + ' bytes, JS ' + jsBytes + ' bytes, CSS ' + cssBytes + ' bytes, photographs ' + imageBytes + ' bytes, and the original licensed font ' + fontBytes.length + ' bytes.')
