#!/bin/sh
# 게임에서 쓰는 글자만 담은 글꼴 만들기(fonttools, brotli 필요). 문장을 고치면 다시 돌리세요.
#   sh tools/fonts.sh Hahmlet_600SemiBold.ttf GowunDodum_400Regular.ttf
cd "$(dirname "$0")/.."; cat index.html src/*.js > /tmp/chars.txt
for a in "$1:hahmlet-sub" "$2:gowun-dodum-sub"; do pyftsubset "${a%%:*}" --text-file=/tmp/chars.txt --unicodes="U+0020-007E,U+2026,U+2605,U+2665,U+25A0,U+2192" --layout-features='*' --flavor=woff2 --output-file="fonts/${a##*:}.woff2"; done
