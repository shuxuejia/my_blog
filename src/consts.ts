// 站点基本信息。想改标题/描述，改 src/data/site.json 后重新构建。
import siteData from './data/site.json';

export const SITE = siteData;
export const SITE_TITLE = siteData.title;
export const SITE_DESCRIPTION = siteData.description;
export const SITE_LANGUAGE = siteData.language || 'zh-CN';

// giscus 评论配置，留空即关闭。
// repo / repoId 已填好；categoryId 需要在安装 giscus App 后从 giscus.app 取到再填。
// 三项齐全才会渲染，缺 categoryId 时页面不显示评论区，也不会报错。
export const GISCUS = {
	repo: 'shuxuejia/my_blog',
	repoId: 'R_kgDOWE-4nA',
	category: 'Announcements',
	categoryId: '',
};
