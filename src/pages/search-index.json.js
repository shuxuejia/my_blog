import { getCollection } from 'astro:content';

/**
 * 构建时生成搜索索引，前端用 Fuse.js 做模糊匹配。
 * 纯静态：不依赖任何搜索服务，代价是整份索引随页面一起下发。
 * 文章特别多（几千篇）时把正文也塞进来会让索引变大，这里只索引标题/摘要/标签。
 */
export async function GET() {
	const posts = await getCollection('blog', ({ data }) => !data.draft);

	const index = posts
		.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
		.map((post) => ({
			title: post.data.title,
			url: `/${post.data.slug}/`,
			description: post.data.description ?? '',
			tags: post.data.tags,
			categories: post.data.categories,
			date: post.data.date.toISOString().slice(0, 10),
		}));

	return new Response(JSON.stringify(index), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
}
