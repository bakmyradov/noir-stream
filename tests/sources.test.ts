import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { SOURCES } from '../src/sources.ts'

test('the CSP in index.html allows exactly the player origins', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const allowed = (html.match(/content="frame-src ([^;]+);/)?.[1] ?? '').split(/\s+/).filter((s) => s !== "'self'")
  const players = SOURCES.flatMap((s) => [s.movie('1'), s.tv('1', 1, 1)]).map((url) => new URL(url).origin)
  // multiembed.mov redirects its iframe to streamingnow.mov.
  const expected = new Set([...players, 'https://streamingnow.mov'])
  assert.deepEqual([...allowed].sort(), [...expected].sort())
})
