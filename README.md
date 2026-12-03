# Keyan's Blog

个人博客，Astro 静态生成，零数据库。线上：https://blog.xianzaiweilai.com

> 写作与发布流程见 [EDITING.md](./EDITING.md)。

## 结构

```
src/
  content/posts/<年>/<slug>/index.md   文章，URL = frontmatter 的 slug
  content/pages/<slug>/index.md        固定页面（关于我）
  data/site.json                       站点标题、描述、域名、分类/标签前缀
  data/taxonomy.json                   分类与标签的固定 slug
  data/comments.json                   存档评论，构建时静态渲染
  components/                          页头页脚、评论、SEO meta
  layouts/                             文章页与普通页面
  pages/                               路由：首页、列表、分类、搜索、RSS、404
public/
  wp-content/uploads/                  图片，路径以 / 开头引用
  fonts/                               自托管字体
scripts/
  new-post.mjs                         新建文章骨架
  check-links.mjs                      扫 dist/ 查站内断链
  deploy-local.sh                      构建 → 查断链 → 发布到 Pages
  autodeploy.sh                        轮询 master 自动发布
```

## 常用命令

| 命令 | 作用 |
|---|---|
| `npm run dev` | 本地预览 http://localhost:4321 |
| `npm run new -- "标题"` | 新建文章 |
| `npm run build` | 构建到 `dist/` |
| `npm run check:links` | 查站内断链 |
| `npm run typecheck` | `astro check` |
| `npm run deploy` | 构建 → 自检 → 发布到线上 |
| `npm run deploy -- --check` | 只构建和自检，不动线上 |

## 写文章

```bash
npm run new -- "文章标题" --tags 读书,电影 --categories 感悟人生
```

生成 `src/content/posts/<年份>/<slug>/index.md`。正文是 Markdown，图片放
`public/wp-content/uploads/`，路径以 `/` 开头（写成相对路径会被当成内容资源解析而构建失败）。
frontmatter 加 `draft: true` 即不发布。

## 发布

托管在 **Cloudflare Pages**，项目名 `blog`，域名 `blog.xianzaiweilai.com`。
本机不参与线上服务，关机不影响访问。

```bash
npm run deploy      # 构建 + 查断链 + 上传；或 git push，2 分钟内由 timer 自动发布
```

`blog-deploy.timer` 每 2 分钟拉一次 `origin/master`，构建通过才上传。
回滚在 Cloudflare 后台 **Workers 和 Pages → blog → 部署** 里选旧版本。

`public/_redirects` 是旧站入口的 301 表（Pages 语法）。改域名要同时改
`src/data/site.json` 的 `siteUrl`、Pages 自定义域和 DNS。

## 域名

`src/data/site.json` 的 `siteUrl` 是 canonical / RSS / sitemap / robots 用的绝对地址。
换域名改这一处，重新构建即可。

## 技术

Astro 5 · 内容用 Markdown 集合 · 搜索用 Fuse.js 在浏览器里跑 ·
评论用 giscus（配置在 `src/consts.ts`，留空即关闭）·
样式手写 CSS，无前端框架。
