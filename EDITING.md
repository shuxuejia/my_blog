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
npm run deploy          # 构建 + 自检 + 发布到本机 nginx，再验证线上 4 个入口
npm run deploy -- --check   # 只构建和自检，不动线上
```

线上跑在**本机**：nginx 监听 `127.0.0.1:8080`，`cloudflared` 隧道把
`blog.xianzaiweilai.com` 转发过去，Cloudflare 负责 TLS 和 CDN。
没有对象存储、没有 Pages 账号权限依赖。

### 自动发布

`blog-deploy.timer`（systemd，每 2 分钟）拉 `origin/master`，有新提交就
`npm ci && npm run build`、查断链，通过后原子切换 symlink。所以：

```bash
git add -A && git commit -m "新文章：xxx" && git push
```

推完 2 分钟内自动上线，不用登录机器。工作区有未提交改动、或本地有未推送的提交时，
自动任务会跳过并在 journal 里留一条，不会覆盖人工编辑。

```bash
systemctl list-timers blog-deploy.timer   # 下次检查时间
sudo journalctl -u blog-deploy -n 40      # 最近一次部署日志
```

### 发布机制

`scripts/publish.sh` 把 `dist/` 复制到 `/var/www/blog/releases/<时间戳>/`，
把 `current` 符号链接原子指过去，保留最近 3 个版本。构建或自检失败时线上仍是旧版本；
要回滚，把 `current` 指回上一个目录即可：

```bash
ls /var/www/blog/releases
sudo ln -sfn /var/www/blog/releases/<旧时间戳> /var/www/blog/current
```

`check-links` 会扫 `dist/` 确认所有站内链接和图片都指向真实文件。**不要提交 `dist/`** —— 它已在 `.gitignore` 里。

### 配置在哪

| 文件 | 作用 |
|---|---|
| `deploy/nginx-blog.conf` | nginx 站点配置（改完 `sudo cp` 到 `/etc/nginx/sites-available/blog.conf` 再 reload） |
| `/etc/cloudflared/config.yml` | 隧道 ingress：`blog.xianzaiweilai.com` → `127.0.0.1:8080` |
| `src/data/site.json` 的 `siteUrl` | canonical / RSS / sitemap 的绝对地址，必须等于最终域名 |

旧站入口在 nginx 里 301 了：`/feed/`、`/wp-admin/*`、`/sitemap.xml`、
`/page/N/`、`/author/keyan/*`。改域名时记得同时改这三处。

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
