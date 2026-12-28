#!/usr/bin/env bash
# READ-ONLY server health snapshot. No writes, no restarts, no cleanup.
set -uo pipefail
echo "== host / time"
hostname; date -u; echo
echo "== uptime and load"
uptime; cat /proc/loadavg; echo
echo "== memory"
free -h; echo
echo "== swap in use"
awk '/SwapTotal|SwapFree/ {print}' /proc/meminfo; echo
echo "== disk usage (real filesystems)"
df -h -x tmpfs -x devtmpfs -x overlay -x squashfs 2>/dev/null; echo
echo "== inodes"
df -i -x tmpfs -x devtmpfs -x overlay 2>/dev/null | head -8; echo
echo "== docker disk usage"
docker system df; echo
echo "== container counts (running / total)"
echo "running=$(docker ps -q | wc -l) total=$(docker ps -aq | wc -l)"; echo
echo "== containers with state"
for c in $(docker ps -aq); do
  docker inspect -f '{{.Name}} | status={{.State.Status}} | restarts={{.RestartCount}} | oomKilled={{.State.OOMKilled}} | exitCode={{.State.ExitCode}} | started={{.State.StartedAt}}' "$c"
done
echo
echo "== top 5 containers by writable-layer size (bytes)"
docker inspect --size -f '{{.Name}} {{.SizeRw}}' $(docker ps -aq) 2>/dev/null | sort -k2 -n -r | head -5
echo
echo "== docker system df -v (first block)"
docker system df -v 2>/dev/null | sed -n '1,22p'
echo
echo "== any container that is restarting, exited or unhealthy"
docker ps -a --format '{{.Names}} | {{.Status}}' | grep -viE 'healthy|Up [0-9]' || echo "(none)"
echo
echo "== OOM evidence in the kernel ring buffer"
dmesg 2>/dev/null | grep -iE 'killed process|out of memory|oom-kill' | tail -10 || echo "(dmesg not readable)"
echo
echo "== OOM evidence in container logs (last 200 lines each)"
for c in $(docker ps -q); do
  docker logs --tail 200 "$c" 2>&1 | grep -iE 'out of memory|oom|heap out of memory|ENOMEM' | tail -3 | sed "s|^|$c: |"
done
echo
echo "== restarts / dies in the last 24h (best effort)"
timeout 8 docker events --since 24h --until 1s --filter event=restart --filter event=die 2>/dev/null | tail -15 || echo "(events not available)"
echo
echo "== largest directories under /opt/apps (top 8)"
du -sh /opt/apps/* 2>/dev/null | sort -h | tail -8
echo
echo "== done (read-only)"
