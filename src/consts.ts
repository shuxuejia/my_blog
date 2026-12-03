// 站点基本信息。想改标题/描述，改 src/data/site.json 后重新构建。
import siteData from './data/site.json';

export const SITE = siteData;
export const SITE_TITLE = siteData.title;
export const SITE_DESCRIPTION = siteData.description;
export const SITE_LANGUAGE = siteData.language || 'zh-CN';

// giscus 评论配置，留空即关闭。填法见 src/components/Comments.astro 顶部注释。
export const GISCUS = {
	repo: '',
	repoId: '',
	category: 'Announcements',
	categoryId: '',
};
