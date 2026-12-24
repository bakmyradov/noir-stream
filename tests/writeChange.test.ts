import assert from 'node:assert/strict'
import { test } from 'node:test'
import { writeChange } from '../src/library/writeChange.ts'

const blank = {
  user_id: 'u1', tmdb_id: 550, media_type: 'movie' as const, favorited: false, last_opened_at: null,
  last_season: null, last_episode: null, title: 'Fight Club', poster_path: null,
}

// One-row stand-in for the library table.
function fakeDb(stored: object | null) {
  const state = { row: stored }
  const db = {
    from: () => ({
      async upsert([row]: object[], opts: { ignoreDuplicates?: boolean }) {
        if (!state.row) state.row = { ...row }
        else if (!opts.ignoreDuplicates) state.row = { ...state.row, ...row }
        return { error: null }
      },
      update(change: object) {
        state.row = { ...state.row, ...change }
        const query = { error: null, eq: () => query }
        return query
      },
    }),
  }
  return { state, db: db as unknown as Parameters<typeof writeChange>[0] }
}

test('playing before the library loads keeps a saved heart', async () => {
  const { state, db } = fakeDb({ ...blank, favorited: true })
  const change = { last_opened_at: '2026-01-01T00:00:00Z' }
  await writeChange(db, { ...blank, ...change }, change)
  assert.deepEqual(state.row, { ...blank, favorited: true, ...change })
})

test('playing a new title creates its row', async () => {
  const { state, db } = fakeDb(null)
  const change = { last_opened_at: '2026-01-01T00:00:00Z' }
  await writeChange(db, { ...blank, ...change }, change)
  assert.deepEqual(state.row, { ...blank, ...change })
})
