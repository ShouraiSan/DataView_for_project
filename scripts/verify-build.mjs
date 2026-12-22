import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'

const folder = new URL('../dist/', import.meta.url)
assert.deepEqual(await readdir(folder), ['index.html'], 'dist must contain exactly one output file')
const entry = new URL('index.html', folder)
const html = await readFile(entry, 'utf8')
assert.match(html, /<html lang="zh-CN">/)
assert.match(html, /<script\b[^>]*>[\s\S]+<\/script>/)
assert.doesNotMatch(html, /<script\s[^>]*\bsrc=["']/i)
assert.doesNotMatch(html, /<link\s[^>]*\brel=["'](?:stylesheet|modulepreload)["']/i)
const sheets = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
assert.ok(sheets.length >= 2, 'Both the startup and site styles must be inline')
for (const [, sheet] of sheets) {
  for (const [, resource] of sheet.matchAll(/url\(\s*["']?([^"'\s)]+)/g)) {
    assert.ok(resource.startsWith('data:') || resource.startsWith('#'), `Stylesheet refers to an external resource: ${resource.slice(0, 48)}`)
  }
}
const font = html.match(/id="ticket-font-gzip">([A-Za-z0-9+/=]+)<\/script>/)?.[1]
assert.ok(font, 'The original font must be inline')
const hash = (b) => createHash('sha256').update(b).digest('hex')
const packaged = '8978e05044e7089ad6a9de38c505c8148305607983487435a916d2610700a7ca'
assert.equal(hash(gunzipSync(Buffer.from(font, 'base64'))), packaged, 'Embedded HarmonyOS Sans SC must equal the official file byte for byte')
assert.ok(new Set(html.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g)).size === 4, 'All four input photographs must be inline')
const license = await readFile(new URL('../src/assets/HarmonyOS-Sans-LICENSE.txt', import.meta.url), 'utf8')
assert.ok(html.includes(license.split(/\r?\n/).find(line => line.length > 40)), 'The distribution must retain the Huawei font license')
console.log(`Verified single-file output (${(Buffer.byteLength(html) / 1024 ** 2).toFixed(2)} MiB), four embedded photographs, and the original font with its license.`)
