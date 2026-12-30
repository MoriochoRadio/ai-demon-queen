#!/bin/sh
# 올리기 전에 비밀이나 개인 정보가 섞였는지 살피고 올림
cd "$(dirname "$0")/.." || exit 1
git add -A
if git diff --cached -U0 -- . ':!vendor' ':!kit/base-data.js' ':!tools/push.sh' | grep -aE '^\+' | grep -aniE 'gmail|naver\.com|secret|password|api[_-]?key|sk-[a-z0-9]|gh[pousr]_[A-Za-z0-9]|BEGIN .*PRIVATE|/root/|/mnt/project'; then echo '확인이 필요한 줄이 있어 멈춤'; exit 1; fi
git commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git push -q origin main && git log --oneline -1
