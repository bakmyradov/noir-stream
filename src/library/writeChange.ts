import type { SupabaseClient } from '@supabase/supabase-js'
import type { LibraryRow } from '../lib/database.types'

/**
 * Saves `change` without touching the row's other columns. The local copy of a row can be
 * missing or stale (library still loading, or failed to load), so `row` is only used to
 * create the row when the database has none.
 */
export async function writeChange(db: SupabaseClient, row: LibraryRow, change: Partial<LibraryRow>) {
  const inserted = await db
    .from('library')
    .upsert([row], { onConflict: 'user_id,tmdb_id,media_type', ignoreDuplicates: true })
  if (inserted.error) return inserted.error
  const updated = await db
    .from('library')
    .update(change)
    .eq('user_id', row.user_id)
    .eq('tmdb_id', row.tmdb_id)
    .eq('media_type', row.media_type)
  return updated.error
}

/**
 * Clears some of the row's columns, then deletes it if nothing worth keeping is left.
 * The database decides that, not the local copy: another device may have hearted or
 * played the title since this one loaded it.
 */
export async function clearChange(db: SupabaseClient, row: LibraryRow, change: Partial<LibraryRow>) {
  const updated = await db
    .from('library')
    .update(change)
    .eq('user_id', row.user_id)
    .eq('tmdb_id', row.tmdb_id)
    .eq('media_type', row.media_type)
  if (updated.error) return updated.error
  const deleted = await db
    .from('library')
    .delete()
    .eq('user_id', row.user_id)
    .eq('tmdb_id', row.tmdb_id)
    .eq('media_type', row.media_type)
    .eq('favorited', false)
    .is('last_opened_at', null)
  return deleted.error
}
