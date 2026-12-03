#!/usr/bin/env node
/**
 * 构建后自检：扫 dist/ 里所有站内链接和资源引用，确认目标文件真的存在。
 *
 *   node scripts/check-links.mjs [dist目录]
 *
 * 改 slug、挪图片、换分类前缀都可能留下 404，这个脚本一次全查出来。
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? 'dist');

if (!existsSync(root)) {
	console.error(`找不到 ${root}，先运行 npm run build`);
	process.exit(1);
}

const htmlFiles = [];
walk(root, (file) => {
	if (file.endsWith('.html')) htmlFiles.push(file);
});

/** @type {Map<string, string[]>} 目标路径 → 引用它的页面 */
const refs = new Map();
const external = new Set();

for (const file of htmlFiles) {
	const html = readFileSync(file, 'utf8');
	const page = '/' + relative(root, file).replace(/(^|\/)index\.html$/, '').replace(/\\/g, '/');
	const re = /(?:href|src|srcset)=["']([^"']+)["']/gi;
	let m;
	while ((m = re.exec(html))) {
		for (const raw of m[1].split(',')) {
			const url = raw.trim().split(/\s+/)[0];
			if (!url || url.startsWith('#') || url.startsWith('mailto:') || url.startsWith('tel:')) continue;
			if (/^(https?:)?\/\//.test(url)) {
				if (!url.startsWith('//')) external.add(url);
				continue;
			}
			if (url.startsWith('data:')) continue;
			let path = url.split('#')[0].split('?')[0];
			if (!path.startsWith('/')) continue; // 相对链接不检查（Markdown 里很少）
			if (!refs.has(path)) refs.set(path, []);
			refs.get(path).push(page || '/');
		}
	}
}

const missing = [];
for (const [path, pages] of refs) {
	if (!resolveTarget(root, path)) missing.push({ path, pages: [...new Set(pages)].slice(0, 3) });
}

const internal = refs.size;
const pagesCount = htmlFiles.length;

console.log(`检查 ${pagesCount} 个页面，${internal} 个站内目标，${external.size} 个外部链接（未检查可达性）`);

if (missing.length) {
	console.error(`\n✗ ${missing.length} 个站内链接指向不存在的文件：`);
	for (const m of missing.slice(0, 50)) {
		console.error(`  ${m.path}   ← ${m.pages.join(', ')}`);
	}
	if (missing.length > 50) console.error(`  … 还有 ${missing.length - 50} 个`);
	process.exit(1);
}

console.log('✓ 所有站内链接与资源都指向真实文件');

function resolveTarget(root, path) {
	const clean = decodeURIComponent(path.split('#')[0].split('?')[0]);
	const candidates = [
		join(root, clean),
		join(root, clean, 'index.html'),
		join(root, `${clean}.html`),
	];
	return candidates.find((c) => existsSync(c) && statSync(c).isFile());
}

function walk(dir, fn) {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const full = join(dir, e.name);
		if (e.isDirectory()) walk(full, fn);
		else fn(full);
	}
}
