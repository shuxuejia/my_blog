---
title: "把博客从 WordPress 迁到 Cloudflare Pages"
date: 2026-12-03
slug: "blog-to-cloudflare-pages"
description: "折腾了一整天：WordPress 备份转 Astro 静态站，从本机 nginx 换到 Cloudflare Pages，顺手加了评论、分页和全文搜索。记录踩过的坑和几个验证办法。"
categories: ["技术学习"]
tags: ["博客", "Astro", "Cloudflare"]
aiAssisted: true
---

这个博客最早是 WordPress 搭的，2024 年底搬过一次服务器，当时用 UpdraftPlus 备份恢复了事。但 WordPress 那套东西越用越不想维护：PHP 版本要跟着升，插件天天提示更新，主题十年没动过，最要命的是它得有个一直活着的服务器和数据库。

这次干脆推倒重来，做成纯静态站。折腾了一整天，把过程记下来。

## 为什么选 Astro

静态站生成器很多，Hugo、Hexo、Jekyll、Eleventy、Astro 都能用。选 Astro 的原因很实际：

- 内容是 Markdown，但页面可以用组件写，需要交互的地方（比如站内搜索）不用另外接框架
- 默认零 JavaScript，构建出来的 HTML 很轻
- 文档里对「内容集合」的支持比较完整，frontmatter 有 schema 校验，写错字段构建就报错

对比下来，Hugo 构建快但模板语法我一直记不住；Hexo 插件生态大但配置容易失控。Astro 的语法接近 JSX，对我来说最省心。

## 关键约束：URL 不能变

这是整个迁移里最重要的一条。旧文章的地址是 `/2024/10/hello-world-post/` 这种，如果新站换了地址，所有外链全断，搜索引擎里攒的权重也白费。

所以导入器读的是 WordPress 的 `wp_options.permalink_structure` 字段，按固定链接规则还原出每篇文章的真实路径，写进 frontmatter：

```yaml
---
title: "2023年立春"
date: 2023-02-04
slug: "2023年立春"
---
```

`slug` 字段是写死的，即使以后把文件挪到别的目录，URL 也不会变。中文别名按原样保留，浏览器访问时自动做百分号编码。

分类页和标签页同理，用的是 WordPress 里的 term slug，不是根据名字现算的。

## 迁移过程

UpdraftPlus 的备份是个 zip，里面套着几个 zip：

```
backup_2026-01-29-1114_...-db.gz        数据库
backup_2026-01-29-1114_...-uploads.zip  媒体文件
backup_2026-01-29-1114_...-plugins.zip  插件
backup_2026-01-29-1114_...-themes.zip   主题
```

不需要装 MySQL 或 PHP。写了一个纯 JS 的 mysqldump 解析器，从 `db.gz` 里读出文章、分类、标签、评论；媒体文件解压到 `public/wp-content/uploads/`，路径保持和旧站完全一致，这样正文里的图片引用一个字都不用改。

转换 Markdown 用的是 Turndown，配合 GFM 插件。WordPress 的 HTML 里有很多脏东西需要预处理：

- Gutenberg 编辑器留下的 `<!-- wp:paragraph -->` 注释
- 短代码 `[gallery]`、`[caption]`
- 各种尺寸的缩略图引用（`-1024x834`、`-300x200` 这类后缀）

最后跑出来 52 篇文章、1 个页面、7 个分类、24 个标签，3 条历史评论。

## 几个踩过的坑

### 图片路径必须以 `/` 开头

Markdown 里写成 `![](photo.jpg)`，Astro 会当成「内容资源」去解析，找不到就构建失败。写成 `![](/wp-content/uploads/2026/03/photo.jpg)` 才会从 `public/` 目录找。

这个错误报得很隐晦，一开始没往这上面想。

### 迁移工具不该留在仓库里

导入器写完就跑完了一次，但它有几百行代码、四个依赖（Turndown 等）、还有测试脚本。这些对以后写博客毫无用处，只会让仓库变复杂。

后来全部删掉了，仓库从 175 个文件降到 158 个。仓库应该只放「运行站点需要的东西」。

### 迁移过程的 git 历史也是噪音

一开始保留了完整的迁移历史：初始化、导入、修 bug、加功能……六个提交。但这些都是过程，不是结果。

最后我把历史重写成单个提交。做法是建一个孤儿分支，把当前工作树提交进去，然后强推：

```bash
git checkout --orphan master
git add -A
git commit -m "Keyan's Blog：Astro 静态博客"
git push --force origin master
```

**强推之前先备份**：

```bash
git clone --mirror . ../backup.git
git bundle create ../backup.bundle --all
git bundle verify ../backup.bundle
```

有个细节值得记：GitHub 上被强推掉的旧提交，**仍然能通过完整的 SHA 访问**（`/repos/user/repo/commits/<sha>` 还是返回 200）。要彻底销毁必须删仓重建。我不在乎这点，就先留着了。

## 部署：从本机 nginx 换到 Cloudflare Pages

### 第一版走错了

最初的方案是：本机 nginx 监听 8080，`cloudflared` 隧道把域名转发过去。能用，但有个根本问题——**服务器挂了站点就挂了**。

当时这么选是因为 Cloudflare 的 token 权限不够：隧道里的那个 API token 只有 DNS 和 Tunnel 权限，没有 Pages。

后来意识到这个方案的代价被低估了：不只是「可用性问题」，而是「你花钱租的服务器只为了跑一个静态文件目录」。

### 换到 Pages

新建一个 API token，权限给 `Cloudflare Pages: Edit` 和 `DNS: Edit`，然后：

```bash
npx wrangler pages deploy dist --project-name=blog
```

三秒传完 160 个文件。绑自定义域之后，Cloudflare 自动签证书。

验证是否真的不依赖本机，最直接的办法是**把 nginx 停掉再访问**：

```
nginx 停时访问: 502      ← 本机 nginx 方案
nginx 停时访问: 200      ← Pages 方案
```

### 自动发布

第一版是 Direct Upload：本机用 `wrangler` 把 `dist/` 推上去，再配一个 systemd timer
每 2 分钟拉一次 `origin/master`，有新提交就构建、查断链、上传。

能用，但本机成了构建链路上的一环——电脑关机、断网、`node_modules` 坏掉，都推不上去。

后来换成 Pages 的 Git 集成：仓库连上之后，`git push` 由 Cloudflare 自己拉代码构建，
本机彻底退出。构建命令设成 `npm run build && npm run check:links`，
断链会让构建失败、线上保留旧版本，这个保证和原来一样。

中间踩了个坑：Pages 项目创建出来是 Direct Upload 类型，它的 `source` 字段不允许改。
只能新建一个 Git 源的项目，再把自定义域和 DNS 迁过去，旧的删掉。

## 顺手做的几件事

### 评论：giscus

用 GitHub Discussions 存评论。需要三步：

1. 仓库设置里开启 Discussions
2. 安装 giscus App 并授权到这个仓库
3. 到 giscus.app 填仓库名，拿到 `repoId` 和 `categoryId`

配置写在 `src/consts.ts`：

```ts
export const GISCUS = {
  repo: 'shuxuejia/my_blog',
  repoId: 'R_kgDOWE-4nA',
  category: 'Announcements',
  categoryId: 'DIC_kwDOWE-4nM4DMjOz',
};
```

两个属性值得说说：

- `data-strict="0"`：路径匹配不到时允许按标题兜底。以后如果改了文章 slug，老评论不至于丢失
- `data-loading="lazy"`：滚到评论区才加载 iframe，不拖慢首屏

代价是读者得用 GitHub 账号登录才能评论。考虑到这个博客的读者大概率有 GitHub 账号，先这样。

### 分页

52 篇文章一页列完太长，改成每页 20 篇。Astro 有个内置的 `paginate` 辅助函数，路由文件名写成 `blog/[...page].astro` 就行：

```js
export async function getStaticPaths({ paginate }) {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return paginate(posts, { pageSize: 20 });
}
```

顺便发现一个小坑：`pageSize` 如果写成模块级的 `const PER_PAGE = 20`，构建时会报 `PER_PAGE is not defined`。原因是 `getStaticPaths` 被提取到了单独的模块里执行，拿不到外部变量。写成字面量就好了。

### 全文搜索

搜索用的是 Fuse.js，在浏览器里跑，不需要服务端。索引是构建时生成的：

```js
const body = plainText(post.body ?? '');
return { title, url, tags, body: body.slice(0, 600) };
```

`plainText` 会把 Markdown 剥成纯文本：去掉代码块（里面的符号会污染匹配）、图片只留 alt、链接只留文字、去掉标题和列表标记。

只取前 600 字是个权衡。全文索引会让文件变大，52 篇全文大概几百 KB；600 字摘要控制在 92 KB，够用来判断相关性，不够精确。

搜索结果会显示命中片段并高亮：

```
找到 1 条

生活中的苦难要勇于面对
…这两天看了一个B站视频叫《回村三天，二舅治好了我的精神内耗》…
```

### 图片压缩

28 MB 的图片里，前 3 张占 9 MB。都是截图和手机照片直接存成 PNG 的。

转成 WebP（质量 90）之后：

| 文件 | 原大小 | 压缩后 |
|---|---|---|
| Pasted-image-20230116225141.png | 3.6 MB | 139 KB |
| image-2.png | 3.3 MB | 574 KB |
| image.png | 2.1 MB | 294 KB |

29 张图，28 MB → 6.7 MB，`dist/` 从 29 MB 降到 8.5 MB。

质量够不够？我拿带文字的截图比对过原图和压缩版，中文小字仍然清晰可读。如果图里有密集的细小文字，可能还要调高质量参数。

## 验证方法

静态站的好处是验证很直接。我常用这几个：

**全站链接检查**。遍历 `dist/` 里所有 HTML，提取 `href` 和 `src`，确认每个站内目标都真实存在：

```
检查 91 个页面，155 个站内目标
✓ 所有站内链接与资源都指向真实文件
```

**旧地址是否还在**。旧站的订阅、后台、sitemap 地址都做了 301：

```bash
curl -sI https://blog.xianzaiweilai.com/feed/ | grep -i location
# location: https://blog.xianzaiweilai.com/rss.xml
```

**真的不依赖服务器了吗**。停掉本机服务再访问，能打开才算数。这个方法比看配置可靠得多。

**在浏览器里看**。用无头浏览器打开页面，检查图片张数、DOM 结构、控制台有没有报错。截图比读 HTML 更快发现排版问题。

## 现在的样子

```
写作  →  git push  →  GitHub  →  本机构建  →  Cloudflare Pages
```

本机只在发布时参与，不对外服务。关机也不影响访问。

成本：域名年费 + Cloudflare 免费额度。静态请求不限量，500 次构建/月，个人博客绰绰有余。

## 一个意外的收货

迁移过程中我顺手查了阮一峰的博客是怎么搭的，结果发现他还在用 **Movable Type 5.2.2**——一个比 WordPress 还古老的 CMS。他 2023 年写过一篇文章，讲服务器被黑的事：

> 我的后台软件采用了早期著名博客软件 MovableType，它的历史比 WordPress 还要悠久。……它依赖的底层系统和组件，都严重过时。我试过把它迁移到新系统，结果各种报错，不得不一直运行在很老的系统上。

那次被黑之后，他打算「自己重写博客架构，改成彻底的静态网站」。但到今天，他的页面里 `<meta name="generator">` 还是 Movable Type 5.2.2，评论还是 CGI 动态提交。

这不是批评。2260 篇文章、二十年积累，迁移成本远比想象中大。但他那篇文章里的两条建议确实说到了点子上：

> （1）不要自己管理服务器。服务器管理是一个非常繁琐的专门工种……网络世界是一个黑暗森林，到处都有人向你打冷枪。
>
> （2）使用专业的云服务商。

这次迁移，本质上就是在执行这两条。
