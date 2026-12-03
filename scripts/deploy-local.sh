#!/usr/bin/env bash
# 构建 → 查断链 → 发布到 Cloudflare Pages。
#
#   npm run deploy             构建并发布到生产
#   npm run deploy -- --check  只构建 + 查断链，不发布
#
# 需要 CLOUDFLARE_API_TOKEN（Pages:Edit）和 CLOUDFLARE_ACCOUNT_ID。
# token 存在 ~/.cf-blog-token 时脚本自动读取。
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

: "${CLOUDFLARE_ACCOUNT_ID:=9814e4f2fc2a0544490ac7915980370b}"
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
	for f in "$HOME/.cf-blog-token" /etc/blog-deploy-token; do
		if [ -r "$f" ]; then
			CLOUDFLARE_API_TOKEN="$(cat "$f")"
			break
		fi
	done
fi
export CLOUDFLARE_ACCOUNT_ID CLOUDFLARE_API_TOKEN

[ -n "${CLOUDFLARE_API_TOKEN:-}" ] || { echo "✗ 缺少 CLOUDFLARE_API_TOKEN" >&2; exit 1; }

publish=1
[ "${1:-}" = "--check" ] && publish=0

echo "== 构建"
npm run build

echo "== 查断链"
node scripts/check-links.mjs dist

if [ "$publish" -eq 0 ]; then
	echo "== --check：不发布"
	exit 0
fi

echo "== 发布到 Cloudflare Pages"
npx --yes wrangler@4 pages deploy dist --project-name=blog --branch=master --commit-dirty=true

echo "== 验证线上"
for path in / /blog/ /rss.xml /sitemap-index.xml; do
	code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 20 "https://blog.xianzaiweilai.com$path" || echo 000)
	[ "$code" = "200" ] || { echo "✗ $path -> $code" >&2; exit 1; }
	printf '  %-22s %s\n' "$path" "$code"
done
