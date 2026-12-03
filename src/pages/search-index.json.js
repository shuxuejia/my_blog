import { getCollection } from 'astro:content';

/**
 * 构建时生成搜索索引，前端用 Fuse.js 做模糊匹配。
 * 纯静态：不依赖任何搜索服务，代价是整份索引随页面一起下发。
 *
 * 正文也进了索引（去掉 Markdown 标记和代码块），所以能搜到正文里的词；
 * 但只保留前 600 字，避免索引过大。当前 52 篇约 100 KB。
 */
const EXCERPT_LEN = 600;

function plainText(markdown) {
	return markdown
		// 代码块整段丢掉：里面的符号会污染匹配，且通常不需要按代码搜文章
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/~~~[\s\S]*?~~~/g, ' ')
		// 图片只留 alt
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
		// 链接只留文字
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		// HTML 标签
		.replace(/<[^>]+>/g, ' ')
		// 标题、列表、引用、强调等标记
		.replace(/^#{1,6}\s+/gm, '')
		.replace(/^>\s?/gm, '')
		.replace(/^[-*+]\s+/gm, '')
		.replace(/^\d+\.\s+/gm, '')
		.replace(/[*_~`]/g, '')
		// 表格分隔线
		.replace(/^\|?[\s:-]+\|[\s:|-]*$/gm, ' ')
		.replace(/\|/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

export async function GET() {
	const posts = await getCollection('blog', ({ data }) => !data.draft);

	const index = posts
		.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
		.map((post) => {
			const body = plainText(post.body ?? '');
			return {
				title: post.data.title,
				url: `/${post.data.slug}/`,
				description: post.data.description ?? '',
				tags: post.data.tags,
				categories: post.data.categories,
				date: post.data.date.toISOString().slice(0, 10),
				body: body.slice(0, EXCERPT_LEN),
			};
		});

	return new Response(JSON.stringify(index), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
}
