import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * 目录结构 = URL 结构：
 *   src/content/posts/2024/10/hello-world-post/index.md → /2024/10/hello-world-post/
 *
 * `slug` 是显式写死的 URL 片段，改文件名或挪目录都不会改变链接。
 */
const blog = defineCollection({
	loader: glob({ base: './src/content/posts', pattern: '**/index.md' }),
	schema: z.object({
		title: z.string(),
		date: z.coerce.date(),
		updated: z.coerce.date().optional(),
		slug: z.string(),
		description: z.string().optional(),
		// 特色图，public 下的绝对路径（如 /wp-content/uploads/2022/06/image-6.png）
		hero: z.string().optional(),
		categories: z.array(z.string()).default([]),
		tags: z.array(z.string()).default([]),
		draft: z.boolean().default(false),
		// 是否由 AI 协助撰写，前端在文章头部标注
		aiAssisted: z.boolean().default(false),
	}),
});

const pages = defineCollection({
	loader: glob({ base: './src/content/pages', pattern: '**/index.md' }),
	schema: z.object({
		title: z.string(),
		date: z.coerce.date().optional(),
		slug: z.string(),
		description: z.string().optional(),
	}),
});

export const collections = { blog, pages };
