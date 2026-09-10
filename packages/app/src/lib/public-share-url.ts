/** Public share path (route shell lands in issue 13). */
export function publicSharePath(token: string): string {
  return `/share/${encodeURIComponent(token)}`;
}

export function publicShareAbsoluteUrl(token: string, origin = window.location.origin): string {
  return `${origin}${publicSharePath(token)}`;
}
