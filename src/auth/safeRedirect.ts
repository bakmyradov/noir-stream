/** The `?redirect=` value as a path on this site, or '/' if it points anywhere else. */
export function safeRedirect(value: string | null, origin: string): string {
  try {
    const url = new URL(value || '/', origin)
    // "/.//evil.com" stays on this origin but its path, "//evil.com", means another site.
    if (url.origin !== origin || url.pathname.startsWith('//')) return '/'
    return url.pathname + url.search + url.hash
  } catch {
    return '/'
  }
}
