import { SITE } from '../consts';

export async function GET() {
	const body = `User-agent: *
Allow: /

Sitemap: ${SITE.siteUrl}/sitemap-index.xml
`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
