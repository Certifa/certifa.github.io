// Estimate reading time from the prose only. Strip HTML blocks (e.g. the
// locked-writeup notice) so markup and inline styles don't inflate the count.
export function minutes(body: string) {
  const words = body
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
