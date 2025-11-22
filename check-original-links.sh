#!/bin/bash

# 检查特定链接的可访问性

echo "🔍 检查原始链接的可访问性..."
echo ""

# 定义要检查的链接
links=(
  "低端影视|https://ddys.pro"
  "剧迷|https://gimy.tv"
  "独播库|https://duboku.tv"
  "茶杯狐|https://cupfox.com"
  "片库|https://pianku.tv"
  "泥巴影院|https://mudvod.tv"
  "CN影院|https://www.cnys.tv"
  "HOHO_TV|https://hoho.tv"
  "清风影院|https://qingfeng.tv"
  "影视TV|https://www.yingshi.tv"
)

for link in "${links[@]}"; do
  IFS='|' read -r name url <<< "$link"
  echo "检查: $name ($url)"
  
  # 使用 curl 检查
  status=$(curl -s -o /dev/null -w "%{http_code}" -L --max-time 10 \
    -H "User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" \
    "$url" 2>/dev/null)
  
  if [ "$status" = "200" ] || [ "$status" = "301" ] || [ "$status" = "302" ]; then
    echo "  ✅ 可访问 (HTTP $status)"
  else
    echo "  ❌ 不可访问 (HTTP $status)"
  fi
  echo ""
done

echo "✨ 检查完成！"
