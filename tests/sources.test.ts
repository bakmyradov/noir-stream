import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { SOURCES, SOURCE_ORIGINS } from '../src/sources.ts'

test('every player is allowed by the CSP in index.html and listed in SOURCE_ORIGINS', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const allowed = (html.match(/content="frame-src ([^;]+);/)?.[1] ?? '').split(/\s+/).filter((s) => s !== "'self'")
  assert.deepEqual([...allowed].sort(), [...SOURCE_ORIGINS].sort())
  for (const s of SOURCES) {
    for (const url of [s.movie('1'), s.tv('1', 1, 1)]) assert.ok(allowed.includes(new URL(url).origin), url)
  }
})
