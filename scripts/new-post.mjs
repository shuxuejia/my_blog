#!/usr/bin/env node
/**
 * 新建一篇文章，生成符合本项目 schema 的 Markdown 骨架。
 *
 *   npm run new -- "文章标题"
 *   npm run new -- "文章标题" --slug custom-url
 *   npm run new -- "文章标题" --tags 读书,电影
 *   npm run new -- "文章标题" --ai        # 标注 AI 协助撰写
 *
 * 生成到 src/content/posts/<今天的年份>/<slug>/index.md
 * slug 默认由标题生成（保留中文，URL 里是中文路径，和旧站一致）。
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const flags = new Set(['--slug', '--tags', '--categories', '--description', '--ai']);
const title = args.filter((a, i) => !flags.has(a) && !flags.has(args[i - 1] ?? ''))[0];

if (!title) {
	console.error('用法: npm run new -- "文章标题" [--slug url] [--tags a,b] [--categories a,b] [--ai]');
	process.exit(1);
}

const flag = (name, fallback = '') => {
	const i = args.indexOf(name);
	return i === -1 ? fallback : (args[i + 1] ?? fallback);
};

const today = new Date();
const iso = today.toISOString().slice(0, 10);

const slug =
	flag('--slug') ||
	title
		.trim()
		.toLowerCase()
		.replace(/[^\w\u4e00-\u9fff]+/g, '-')
		.replace(/^-+|-+$/g, '');

if (!slug) {
	console.error('标题里没有可用作 URL 的字符，请用 --slug 指定');
	process.exit(1);
}

const list = (value) =>
	value
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);

const dir = resolve('src/content/posts', String(today.getFullYear()), slug);
const file = join(dir, 'index.md');

if (existsSync(file)) {
	console.error(`已存在: ${file}`);
	process.exit(1);
}

const tags = list(flag('--tags'));
const categories = list(flag('--categories'));
const description = flag('--description');

const lines = ['---', `title: ${JSON.stringify(title)}`, `date: ${iso}`, `slug: ${JSON.stringify(slug)}`];
if (description) lines.push(`description: ${JSON.stringify(description)}`);
if (categories.length) lines.push(`categories: [${categories.map((c) => JSON.stringify(c)).join(', ')}]`);
if (tags.length) lines.push(`tags: [${tags.map((t) => JSON.stringify(t)).join(', ')}]`);
if (args.includes('--ai')) lines.push('aiAssisted: true');
lines.push('---', '', '');

mkdirSync(dir, { recursive: true });
writeFileSync(file, lines.join('\n'));

console.log(`已创建 ${file}\nURL: /${slug}/\n\nnpm run dev 预览`);
