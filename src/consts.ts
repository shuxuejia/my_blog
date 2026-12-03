// 站点基本信息。想改标题/描述，改 src/data/site.json 后重新构建。
import siteData from './data/site.json';

export const SITE = siteData;
export const SITE_TITLE = siteData.title;
export const SITE_DESCRIPTION = siteData.description;
export const SITE_LANGUAGE = siteData.language || 'zh-CN';

// giscus 评论：基于 GitHub Discussions，免费、无数据库。
// 三项齐全才渲染；任何一项为空则整块评论不输出，构建不会报错。
export const GISCUS = {
	repo: 'shuxuejia/my_blog',
	repoId: 'R_kgDOWE-4nA',
	category: 'Announcements',
	categoryId: 'DIC_kwDOWE-4nM4DMjOz',
};
