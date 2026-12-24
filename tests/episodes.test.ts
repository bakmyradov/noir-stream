import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findNeighbours } from '../src/episodes.ts'

const ep = (season: number, episode: number, air_date = '2020-01-01') => ({
  id: season * 1000 + episode, season_number: season, episode_number: episode,
  name: `S${season}E${episode}`, still_path: null, air_date,
})

// Season 2 keeps counting from season 1, as TMDB does for some long-running shows.
const show: Record<number, ReturnType<typeof ep>[]> = {
  1: [ep(1, 1), ep(1, 2)],
  2: [ep(2, 3), ep(2, 4, '2030-01-01')],
}

async function around(season: number, episode: number, load = async (n: number) => show[n] ?? []) {
  const { current, previous, next } = await findNeighbours([1, 2], season, episode, load, '2026-01-01')
  return [previous?.name, current?.name, next?.name]
}

test('steps within a season and stops at the first episode', async () => {
  assert.deepEqual(await around(1, 1), [undefined, 'S1E1', 'S1E2'])
})

test('crosses seasons in both directions using the real episode numbers', async () => {
  assert.deepEqual(await around(1, 2), ['S1E1', 'S1E2', 'S2E3'])
  assert.deepEqual((await around(2, 3)).slice(0, 2), ['S1E2', 'S2E3'])
})

test('does not offer an episode that has not aired', async () => {
  assert.equal((await around(2, 3))[2], undefined)
})

test('stops at the end of the last season', async () => {
  assert.deepEqual(await around(2, 4), ['S2E3', 'S2E4', undefined])
})

test('keeps what it has when the next season fails to load', async () => {
  const load = async (n: number) => {
    if (n === 2) throw new Error('offline')
    return show[n] ?? []
  }
  assert.deepEqual(await around(1, 2, load), ['S1E1', 'S1E2', undefined])
})

test('offers nothing for an unknown episode', async () => {
  assert.deepEqual(await around(1, 99), [undefined, undefined, undefined])
})
