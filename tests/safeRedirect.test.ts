import assert from 'node:assert/strict'
import { test } from 'node:test'
import { safeRedirect } from '../src/auth/safeRedirect.ts'

const origin = 'https://noir.example'

test('keeps paths on this site', () => {
  assert.equal(safeRedirect('/tv/1396?s=1&e=2', origin), '/tv/1396?s=1&e=2')
  assert.equal(safeRedirect(null, origin), '/')
})

test('never leaves this site', () => {
  for (const bad of ['//evil.com', '/\\evil.com', '/\\\\evil.com', 'https://evil.com', '/.//evil.com', '/\t/evil.com', 'javascript:alert(1)', 'https://[']) {
    assert.equal(safeRedirect(bad, origin), '/', bad)
  }
  // Google sign-in joins this onto the origin, so it must start with a slash.
  assert.equal(safeRedirect('@evil.com', origin), '/@evil.com')
})
