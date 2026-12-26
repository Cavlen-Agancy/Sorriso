#!/usr/bin/env bash
# READ-ONLY inventory of anything named "dantelle" on the host.
# No writes, no stops, no restarts: inspect/ps/images/ls/find/grep only.
set -uo pipefail

echo "== containers matching dantelle (all, including stopped)"
docker ps -a --format '{{.Names}} | {{.Image}} | {{.Status}} | {{.Ports}}' | grep -i dantelle || echo "(none)"
echo
echo "== full inspect"
for c in $(docker ps -aq --filter 'name=dantelle'); do
  docker inspect -f 'NAME={{.Name}} IMAGE={{.Config.Image}} STATE={{.State.Status}} STARTED={{.State.StartedAt}} RESTARTS={{.RestartCount}}
PORTS={{json .NetworkSettings.Ports}}
MOUNTS={{json .Mounts}}
LABELS={{json .Config.Labels}}
NETWORKS={{json .NetworkSettings.Networks}}' "$c"
  echo "--"
done
echo
echo "== images matching dantelle"
docker images --format '{{.Repository}}:{{.Tag}} | {{.ID}} | {{.CreatedSince}} | {{.Size}}' | grep -i dantelle || echo "(none)"
echo
echo "== volumes matching dantelle"
docker volume ls --format '{{.Name}} | {{.Driver}}' | grep -i dantelle || echo "(none)"
echo
echo "== Nginx Proxy Manager: proxy host files mentioning dantelle"
docker exec nginx-proxy-manager sh -c 'grep -ril dantelle /data/nginx/proxy_host 2>/dev/null' || echo "(npm not reachable)"
echo
echo "== matching proxy host configs"
docker exec nginx-proxy-manager sh -c 'for f in $(grep -ril dantelle /data/nginx/proxy_host 2>/dev/null); do echo "--- $f"; grep -E "server_name|proxy_pass|listen|ssl_certificate |include " "$f"; done' || true
echo
echo "== Nginx Proxy Manager database: hostnames containing dantelle"
docker exec nginx-proxy-manager sh -c 'grep -a -o -i "[a-z0-9_.-]*dantelle[a-z0-9_.-]*" /data/database.sqlite 2>/dev/null | sort -u | head -40' || echo "(no sqlite match)"
echo
echo "== any other nginx conf on the host mentioning dantelle"
grep -ril dantelle /etc/nginx 2>/dev/null | head -10 || true
echo
echo "== filesystem paths named dantelle"
find /opt /srv /var/www /home /root /data -maxdepth 6 -iname '*dantelle*' 2>/dev/null | head -60
echo
echo "== media files under those paths"
for d in $(find /opt /srv /var/www /home /root /data -maxdepth 6 -iname '*dantelle*' -type d 2>/dev/null); do
  echo "--- $d"
  find "$d" -type f \( -iname '*.mp4' -o -iname '*.webm' -o -iname '*.mov' \) -printf '%s bytes\t%p\n' 2>/dev/null | head -40
done
echo
echo "== media inside the mounts of dantelle containers"
for c in $(docker ps -aq --filter 'name=dantelle'); do
  for m in $(docker inspect -f '{{range .Mounts}}{{.Source}} {{end}}' "$c" 2>/dev/null); do
    echo "--- $m"
    ls -la "$m" 2>/dev/null | head -15
    find "$m" -type f \( -iname '*.mp4' -o -iname '*.webm' -o -iname '*.mov' \) -printf '%s bytes\t%p\n' 2>/dev/null | head -40
  done
done
echo
echo "== done (read-only)"
