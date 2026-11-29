#!/usr/bin/env bash
# Back up the application database. Requires DATABASE_URL in the environment or .env.
set -euo pipefail
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ -f "$APP_DIR/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "$APP_DIR/.env"
  set +a
fi
: "${DATABASE_URL:?DATABASE_URL required}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/tech-literacy}"
mkdir -p "$BACKUP_DIR"
FILE="$BACKUP_DIR/tech-literacy-$(date +%Y%m%d-%H%M%S).dump"
pg_dump --format=custom --file="$FILE" "$DATABASE_URL"
find "$BACKUP_DIR" -name 'tech-literacy-*.dump' -mtime +14 -delete
if [ -n "${BACKUP_REMOTE_DIR:-}" ]; then
  rsync -a "$BACKUP_DIR/" "$BACKUP_REMOTE_DIR/"
fi
echo "Backup written to $FILE"
