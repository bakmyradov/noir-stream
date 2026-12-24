import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clearChange, writeChange } from '../src/library/writeChange.ts'

const blank = {
  user_id: 'u1', tmdb_id: 550, media_type: 'movie' as const, favorited: false, last_opened_at: null,
  last_season: null, last_episode: null, title: 'Fight Club', poster_path: null,
}

// One-row stand-in for the library table.
function fakeDb(stored: Record<string, unknown> | null) {
  const state = { row: stored }
  // Runs `apply` when awaited, if the stored row passes every filter.
  function query(apply: () => void) {
    const filters: [string, unknown][] = []
    const q = {
      eq: (column: string, value: unknown) => (filters.push([column, value]), q),
      is: (column: string, value: unknown) => q.eq(column, value),
      then(resolve: (result: { error: null }) => void) {
        const row = state.row
        if (row && filters.every(([column, value]) => row[column] === value)) apply()
        resolve({ error: null })
      },
    }
    return q
  }
  const db = {
    from: () => ({
      async upsert([row]: object[], opts: { ignoreDuplicates?: boolean }) {
        if (!state.row) state.row = { ...row }
        else if (!opts.ignoreDuplicates) state.row = { ...state.row, ...row }
        return { error: null }
      },
      update: (change: object) => query(() => { state.row = { ...state.row, ...change } }),
      delete: () => query(() => { state.row = null }),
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

const watched = { last_opened_at: '2026-01-01T00:00:00Z', last_season: 1, last_episode: 2 }
const unwatched = { last_opened_at: null, last_season: null, last_episode: null }

test('removing a heart keeps history saved from another device', async () => {
  const { state, db } = fakeDb({ ...blank, favorited: true, ...watched })
  await clearChange(db, blank, { favorited: false })
  assert.deepEqual(state.row, { ...blank, ...watched })
})

test('removing history keeps a heart saved from another device', async () => {
  const { state, db } = fakeDb({ ...blank, favorited: true, ...watched })
  await clearChange(db, blank, unwatched)
  assert.deepEqual(state.row, { ...blank, favorited: true })
})

test('a row with no heart and no history is deleted', async () => {
  const { state, db } = fakeDb({ ...blank, favorited: true })
  await clearChange(db, blank, { favorited: false })
  assert.equal(state.row, null)
})
