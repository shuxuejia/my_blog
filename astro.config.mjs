// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import site from './src/data/site.json';

// `site` 决定 canonical / RSS / sitemap 的绝对地址，换域名就改 src/data/site.json。
export default defineConfig({
	site: site.siteUrl || 'https://example.com',
	trailingSlash: 'always',
	build: { format: 'directory' },
	integrations: [sitemap()],
});
