#!/bin/bash
# release.sh <판 번호> <커밋 글>: 스냅샷 → 설치판 → 커밋 → 푸시
set -e; cd /home/claude/run3; V=$1
rm -rf versions/v$V; cp -r site versions/v$V; cd repo; cp ../site/CHANGELOG.md .; python3 ../tools/pwa.py $V; rm -rf versions/v$V; mkdir -p versions/v$V; cp ../site/index.html versions/v$V/; cp -r ../site/js versions/v$V/js; rm versions/v$V/js/three.min.js versions/v$V/js/earcut.min.js; cp ../tools/*.py ../tools/release.sh tools/; git add -A; git commit -q -m "v$V: $2"; git push origin main 2>&1 | tail -1; git status --short | head -3
