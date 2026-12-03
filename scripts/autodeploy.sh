#!/usr/bin/env bash
# 轮询 origin/master，有新提交就构建并发布。由 systemd timer 每 2 分钟调用。
#
# 工作区有未提交改动时跳过（避免把半成品或覆盖掉人工编辑），
# 构建失败也不切换线上版本（publish.sh 在自检之后才执行）。
set -euo pipefail

repo=/home/rn02/astro-wp-blog
cd "$repo"

state=/var/lib/blog-deploy/deployed-sha
sudo mkdir -p "$(dirname "$state")"
sudo chown rn02:rn02 "$(dirname "$state")"

git fetch --quiet origin master
remote=$(git rev-parse origin/master)
deployed=$(cat "$state" 2>/dev/null || echo '')

[ "$remote" = "$deployed" ] && exit 0

if [ -n "$(git status --porcelain)" ]; then
	echo "$(date -Is) 有新提交 $remote，但工作区有未提交改动，跳过"
	exit 0
fi

# 只做快进；本地有未推送的提交就停下，绝不丢弃人工修改
if ! git merge-base --is-ancestor HEAD "$remote"; then
	echo "$(date -Is) 本地有未推送的提交，跳过自动部署"
	exit 0
fi

echo "$(date -Is) 部署 $remote"
git merge --ff-only --quiet "$remote"
npm ci --silent
npm run build --silent
node scripts/check-links.mjs dist
bash scripts/publish.sh dist

echo "$remote" > "$state"
echo "$(date -Is) 完成"
