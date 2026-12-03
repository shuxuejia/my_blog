# 日常写作与发布

怎么改文章、怎么发新版。

---

## 一、写文章

### 新建

```bash
npm run new -- "文章标题"
npm run new -- "文章标题" --tags 读书,电影 --categories 感悟人生
```

生成 `src/content/posts/<年份>/<slug>/index.md`，URL 就是 `/<slug>/`。
中文标题直接当中文 URL，想用英文地址加 `--slug my-post`。

### 正文格式

Markdown。图片放 `public/wp-content/uploads/`，正文里写：

```markdown
![说明](/wp-content/uploads/2026/03/photo.jpg)
```

**注意**：路径必须以 `/` 开头。写成相对的（`photo.jpg`）Astro 会当内容资源去解析，找不到就构建失败。

### 预览

```bash
npm run dev      # http://localhost:4321，改文件自动刷新
```

### 草稿

frontmatter 加 `draft: true`，构建和列表都会跳过它。

---

## 二、发布

```bash
npm run deploy              # 构建 + 查断链 + 发布到 Cloudflare Pages
npm run deploy -- --check   # 只构建和查断链，不发布
```

站点托管在 **Cloudflare Pages**（项目名 `blog`，域名 `blog.xianzaiweilai.com`）。
本机不参与线上服务，关机也不影响访问。

### 自动发布

`blog-deploy.timer`（systemd，每 2 分钟）拉 `origin/master`，有新提交就
`npm ci && npm run build`、查断链，通过后上传到 Pages。所以：

```bash
git add -A && git commit -m "新文章：xxx" && git push
```

推完 2 分钟内自动上线。工作区有未提交改动、或本地有未推送的提交时，
自动任务会跳过并在 journal 里留一条，不会把半成品发出去。

```bash
systemctl list-timers blog-deploy.timer   # 下次检查时间
sudo journalctl -u blog-deploy -n 40      # 最近一次部署日志
```

### 手动回滚

Pages 每次部署都留一个历史版本，在 Cloudflare 后台
**Workers 和 Pages → blog → 部署** 里选旧版本点 **回滚**。

### 配置在哪

| 文件 | 作用 |
|---|---|
| `public/_redirects` | 旧站入口的 301（Pages 用这个语法） |
| `scripts/deploy-local.sh` | 构建 + 查断链 + 上传 |
| `src/data/site.json` 的 `siteUrl` | canonical / RSS / sitemap 的绝对地址 |

部署需要 `CLOUDFLARE_API_TOKEN`（Pages:Edit 权限）和 `CLOUDFLARE_ACCOUNT_ID`。
本机存在 `~/.cf-blog-token` 与 `/etc/blog-deploy-token`，脚本自动读取。

改域名时三处一起改：`site.json` 的 `siteUrl`、Pages 的自定义域、DNS 记录。

---

## 四、不想碰命令行怎么办

三个选项，按省事程度排：

### 1. GitHub 网页编辑（零安装）

在 github.com 打开仓库，找到 `src/content/posts/.../index.md`，点铅笔编辑、提交。
2 分钟内自动构建上线。**手机上也能写。**

新建文章：找一个旧文章目录，用 GitHub 的 “Copy” 功能建新文件。稍笨，但不用装任何东西。

### 2. Obsidian / VS Code 本地写

把 `src/content/posts/` 当普通 Markdown 文件夹打开即可。Obsidian 里记得把附件目录设成 `public/wp-content/uploads`，否则图片路径会不对。

### 3. 接一个无头 CMS

想要 WordPress 那种后台，可以接 [Decap CMS](https://decapcms.org/)（Git 驱动、免费）或 [TinaCMS](https://tina.io/)。内容仍然存成仓库里的 Markdown，不引入数据库。这个需要额外配置，等有需要再说。

---

## 五、内容在哪

文章在 `src/content/`，图片在 `public/wp-content/uploads/`。没有数据库，也没有后台，
仓库就是唯一的内容来源。旧站早已停用，不需要再保留。

---

## 六、常见操作速查

| 想做的事 | 命令 / 做法 |
|---|---|
| 新建文章 | `npm run new -- "标题"` |
| 本地预览 | `npm run dev` |
| 构建 | `npm run build` |
| 查断链 | `npm run check:links` |
| 类型检查 | `npm run typecheck` |
| 改站点标题/描述 | `src/data/site.json` |
| 改导航 | `src/components/Header.astro` |
| 改样式 | `src/styles/global.css` |
| 开评论 | `src/consts.ts` 填 giscus 四项 |
| 换域名 | 改 `site.json` 的 `siteUrl` |
