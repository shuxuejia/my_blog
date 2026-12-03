#!/usr/bin/env bash
# 轮询 origin/master，有新提交就构建并发布到 Cloudflare Pages。
# 由 systemd timer 每 2 分钟调用。
#
# 工作区有未提交改动时跳过（避免把半成品发出去），
# 构建或断链检查失败也不发布。
set -euo pipefail

repo=/home/rn02/astro-wp-blog
cd "$repo"

state=/var/lib/blog-deploy/deployed-sha

git fetch --quiet origin master
remote=$(git rev-parse origin/master)
deployed=$(cat "$state" 2>/dev/null || echo '')

[ "$remote" = "$deployed" ] && exit 0

if [ -n "$(git status --porcelain)" ]; then
	echo "$(date -Is) 有新提交 $remote，但工作区有未提交改动，跳过"
	exit 0
fi

if ! git merge-base --is-ancestor HEAD "$remote"; then
	echo "$(date -Is) 本地有未推送的提交，跳过自动部署"
	exit 0
fi

echo "$(date -Is) 部署 $remote"
git merge --ff-only --quiet "$remote"
npm ci --silent
bash scripts/deploy-local.sh

echo "$remote" > "$state"
echo "$(date -Is) 完成"
