#!/usr/bin/env bash
# READ-ONLY inventory of anything named "dantelle" on the host.
# No writes, no stops, no restarts: inspect/ps/images/ls/find/grep/cat only.
set -uo pipefail
NPM_DATA=/opt/apps/nginx-proxy-manager/data
SITE=/opt/apps/projects/dantelle

echo "== containers matching dantelle (all, including stopped)"
docker ps -a --format '{{.Names}} | {{.Image}} | {{.Status}} | {{.Ports}}' | grep -i dantelle || echo "(none)"
echo
echo "== inspect"
for c in $(docker ps -aq --filter 'name=dantelle'); do
  docker inspect -f 'NAME={{.Name}} IMAGE={{.Config.Image}} STATE={{.State.Status}} STARTED={{.State.StartedAt}} RESTARTS={{.RestartCount}}
PORTS={{json .NetworkSettings.Ports}}
MOUNTS={{json .Mounts}}
NETWORKS={{json .NetworkSettings.Networks}}' "$c"
  echo "--"
done
echo
echo "== images / volumes matching dantelle"
docker images --format '{{.Repository}}:{{.Tag}} | {{.ID}} | {{.CreatedSince}} | {{.Size}}' | grep -i dantelle || echo "images: (none)"
docker volume ls --format '{{.Name}} | {{.Driver}}' | grep -i dantelle || echo "volumes: (none)"
echo
echo "== nginx-site.conf of the dantelle container"
cat "$SITE/nginx-site.conf" 2>/dev/null || echo "(unreadable)"
echo
echo "== Nginx Proxy Manager proxy_host files mentioning dantelle"
grep -ril dantelle "$NPM_DATA/nginx/proxy_host" 2>/dev/null || echo "(none)"
echo
echo "== their configs (server_name / proxy_pass / listen / ssl)"
for f in $(grep -ril dantelle "$NPM_DATA/nginx/proxy_host" 2>/dev/null); do
  echo "--- $f"
  grep -E 'server_name|proxy_pass|listen|ssl_certificate |set \$forward_scheme|set \$server' "$f" 2>/dev/null
done
echo
echo "== NPM database: hostnames containing dantelle"
grep -a -o -i "[a-z0-9_.-]*dantelle[a-z0-9_.-]*" "$NPM_DATA/database.sqlite" 2>/dev/null | sort -u | head -40 || echo "(no sqlite match)"
echo
echo "== certificate names present for dantelle"
ls -1 /opt/apps/nginx-proxy-manager/letsencrypt/live 2>/dev/null | grep -i dantelle || echo "(none)"
echo
echo "== site directory tree and size"
du -sh "$SITE" 2>/dev/null
find "$SITE" -maxdepth 3 -printf '%y %10s %p\n' 2>/dev/null | head -60
echo
echo "== video / audio references inside the site"
grep -o -iE '[A-Za-z0-9_./-]+\.(mp4|webm|mov|m4v|ogv)' "$SITE/site/index.html" 2>/dev/null | sort -u | head -40 || echo "(no media refs in index.html)"
echo
echo "== page title and first headings"
grep -o -iE '<title>[^<]*</title>|<h1[^>]*>[^<]*</h1>' "$SITE/site/index.html" 2>/dev/null | head -10
echo
echo "== any media files anywhere under the app dirs whose path mentions dant/wedding"
find /opt/apps /srv /var/www /home /root /data -type f \( -iname '*.mp4' -o -iname '*.webm' -o -iname '*.mov' \) 2>/dev/null | grep -iE 'dant|wedding' | head -40 || echo "(none)"
echo
echo "== all video files on the host under the app dirs (top 30, newest first)"
find /opt/apps /srv /var/www /home /root /data -type f \( -iname '*.mp4' -o -iname '*.webm' -o -iname '*.mov' \) -printf '%TY-%Tm-%Td %10s %p\n' 2>/dev/null | sort -r | head -30 || echo "(none)"
echo
echo "== other project dirs on the host"
ls -1 /opt/apps/projects 2>/dev/null
echo
echo "== done (read-only)"
