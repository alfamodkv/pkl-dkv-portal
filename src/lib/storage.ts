import { supabase } from '@/lib/supabase'

export type StorageBucket = 'submissions' | 'attendance-photos' | 'attendance-materials' | 'hall-of-fame'

/** Uploads a file to a public bucket under `${folder}/${timestamp}-${filename}` and
 *  returns both the storage path (for the DB row) and the public URL (for display). */
export async function uploadFile(
  bucket: StorageBucket,
  folder: string,
  file: File
): Promise<{ path: string; url: string }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')
  const path = `${folder}/${Date.now()}-${safeName}`

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error

  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return { path, url: data.publicUrl }
}

export function getPublicUrl(bucket: StorageBucket, path: string): string {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}
