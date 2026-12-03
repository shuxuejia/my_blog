#!/usr/bin/env bash
# 把一个构建好的 dist/ 原子发布到 nginx 的 /var/www/blog/current。
#   bash scripts/publish.sh [dist目录]   默认 ./dist
#
# 新版本写到 releases/<时间戳>/，用符号链接切换，保留最近 3 个。
set -euo pipefail

src="${1:-dist}"
src="$(cd "$src" && pwd)"
site=/var/www/blog
releases="$site/releases"
keep=3
stamp="$(date +%Y%m%d-%H%M%S)"
target="$releases/$stamp"

[ -f "$src/index.html" ] || { echo "✗ $src 里没有 index.html，先构建" >&2; exit 1; }

sudo mkdir -p "$releases"
sudo cp -a "$src" "$target"
sudo chown -R www-data:www-data "$target"
sudo ln -sfn "$target" "$site/current"

mapfile -t old < <(find "$releases" -mindepth 1 -maxdepth 1 -type d | sort | head -n -"$keep")
for dir in "${old[@]:-}"; do
	[ -n "$dir" ] && sudo rm -rf "$dir"
done

echo "✓ 已发布 $stamp -> $site/current"
