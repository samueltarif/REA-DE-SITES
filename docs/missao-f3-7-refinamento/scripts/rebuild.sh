#!/bin/sh
# Rebuild de produção e reinício do servidor de avaliação (porta 3143) — M-F3.7.
for p in $(netstat -ano | grep ":3143 .*LISTEN" | awk '{print $5}'); do taskkill //PID $p //F >/dev/null 2>&1; done
cd "$(dirname "$0")/../../../premium-react-engine" || exit 1
npx next build > /tmp/build.log 2>&1 || { tail -30 /tmp/build.log; exit 1; }
grep -E "/vitaminas" /tmp/build.log
(npx next start -H 127.0.0.1 -p 3143 > /tmp/next3143.log 2>&1 &)
for i in 1 2 3 4 5 6 7 8 9 10; do sleep 1; curl -s -o /dev/null http://127.0.0.1:3143/vitaminas && break; done
echo servidor pronto
