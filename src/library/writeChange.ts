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
