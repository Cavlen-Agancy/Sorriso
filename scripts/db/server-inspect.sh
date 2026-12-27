#!/usr/bin/env bash
# Read-only: what image each Sorriso container is running, and whether the
# server holds any locally built image. Runs over SSH from the inspect workflow.
set -uo pipefail
echo "== containers (name | image ref | image id | started)"
for c in sorriso_api sorriso_app sorriso_postgres; do
  docker inspect -f '{{.Name}} | {{.Config.Image}} | {{.Image}} | started={{.State.StartedAt}}' "$c" 2>/dev/null || echo "$c missing"
done
echo
echo "== docker ps"
docker ps --format '{{.Names}} | {{.Image}} | {{.Status}}'
echo
echo "== image details for the two app containers"
for c in sorriso_api sorriso_app; do
  id="$(docker inspect -f '{{.Image}}' "$c" 2>/dev/null)" || continue
  echo "-- $c"
  docker image inspect --format 'repoTags={{.RepoTags}} created={{.Created}} size={{.Size}}' "$id"
done
echo
echo "== every sorriso image present on the server"
docker images --format '{{.Repository}}:{{.Tag}} | id={{.ID}} | created={{.CreatedSince}} | {{.Size}}' | grep -i sorriso || echo "(none)"
echo
echo "== build keys in the server-side compose file (should be none)"
grep -nE '^[[:space:]]*(build|image):' /opt/apps/projects/sorriso/docker-compose.prod.yml || true
echo
echo "== disk"
df -h / | tail -1
echo
echo "== sorriso image tags still on the server"
docker images --format '{{.Repository}}:{{.Tag}}' | grep -E '^ghcr\.io/cavlen-agancy/sorriso-(api|web):' | wc -l
echo
echo "== other projects' images (must be untouched)"
docker images --format '{{.Repository}}:{{.Tag}}' | grep -E 'el-amir|ultra|tawasul|nafees|dantelle' | head -12
echo
echo "== project dir"
ls -la /opt/apps/projects/sorriso | head -25
echo
echo "== any Dockerfile / build leftovers in the project dir"
find /opt/apps/projects/sorriso -maxdepth 2 -name 'Dockerfile*' -o -maxdepth 2 -name '*.tar' 2>/dev/null | head || true
