import type { APIRoute } from 'astro';

// RFC 9116. Expires has to stay under a year, so it is set at build time:
// the daily deploy renews it. .github/workflows/deploy.yml must keep dotfiles
// in the Pages artifact (upload-pages-artifact v4 and up drop them by default).
export const GET: APIRoute = ({ site }) => {
  const expires = new Date(Date.now() + 180 * 864e5).toISOString().slice(0, 10) + 'T00:00:00Z';
  return new Response(`Contact: mailto:mike@certifa.net
Expires: ${expires}
Encryption: ${new URL('/pgp.asc', site)}
Preferred-Languages: en, nl
Canonical: ${new URL('/.well-known/security.txt', site)}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
