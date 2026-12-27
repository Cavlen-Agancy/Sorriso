#!/usr/bin/env bash
# READ-ONLY: is email configured in the tawasul container, and is the log
# complaining about it. No writes, no restart, no secret values printed.
set -uo pipefail
C=tawasul_app
PROJ=/opt/apps/projects/tawasul

echo "== container"
docker inspect -f 'NAME={{.Name}} IMAGE={{.Config.Image}} STATE={{.State.Status}} STARTED={{.State.StartedAt}}' "$C" 2>/dev/null || echo "(container not found)"

echo
echo "== RESEND_* variable NAMES present in the container env (names only)"
docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$C" 2>/dev/null | cut -d= -f1 | grep -Ei 'resend|mail|smtp' | sort || echo "(none)"

echo
echo "== RESEND_API_KEY"
v="$(docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$C" 2>/dev/null | grep '^RESEND_API_KEY=' | cut -d= -f2- || true)"
if docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$C" 2>/dev/null | grep -q '^RESEND_API_KEY='; then
  if [ -z "$v" ]; then echo "present but EMPTY"; else echo "present and NON-EMPTY (length ${#v})"; fi
else
  echo "NOT present in the container env"
fi

echo
echo "== RESEND_FROM_EMAIL"
if docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$C" 2>/dev/null | grep -q '^RESEND_FROM_EMAIL='; then
  f="$(docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$C" | grep '^RESEND_FROM_EMAIL=' | cut -d= -f2- || true)"
  if [ -z "$f" ]; then echo "present but EMPTY"; else echo "value: $f"; fi
else
  echo "NOT present in the container env"
fi

echo
echo "== same keys in the project .env file (if it exists)"
if [ -f "$PROJ/.env" ]; then
  grep -E '^(RESEND_API_KEY|RESEND_FROM_EMAIL|MAIL_FROM|SMTP_)' "$PROJ/.env" 2>/dev/null | sed -E 's/^(RESEND_API_KEY)=.*/\1=<hidden>/' || echo "(no matching keys)"
else
  echo "(no .env at $PROJ)"
fi

echo
echo "== how the compose file wires them (names only)"
grep -nE 'RESEND|MAIL|SMTP' "$PROJ/docker-compose"*.yml 2>/dev/null | sed -E 's/(=\s*).*/\1<value hidden>/' || echo "(no compose reference)"

echo
echo "== last 50 log lines"
docker logs --tail 50 "$C" 2>&1 | tail -50 || echo "(no logs)"

echo
echo "== email-related lines in the last 500 log lines"
docker logs --tail 500 "$C" 2>&1 | grep -iE 'resend|smtp|mail|email' | tail -30 || echo "(no email lines)"
echo
echo "== done (read-only)"
