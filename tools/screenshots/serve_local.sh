#!/bin/sh
# Start a local In-Tuned server for the screenshot run (foreground; Ctrl+C stops it).
#
#   INTUNED_PRIVATE_DIR=/private/folder tools/screenshots/serve_local.sh modular [extra gunicorn args]
#   INTUNED_PRIVATE_DIR=/private/folder tools/screenshots/serve_local.sh legacy  [extra gunicorn args]
#
# modular = the app/ package that production ran (wsgi:application), on 127.0.0.1:5055
# legacy  = the original single-file server.py (main:app), on 127.0.0.1:5056; only
#           used for the three "as designed" admin screenshots
#
# INTUNED_PRIVATE_DIR is the folder written by make_local_env.py (local.env and
# local-credentials.txt). One worker keeps the in-memory feedback learning consistent.
set -eu

kind=${1:-modular}
[ $# -gt 0 ] && shift

private_dir=${INTUNED_PRIVATE_DIR:?set INTUNED_PRIVATE_DIR to the folder made by make_local_env.py}
repo_dir=$(cd "$(dirname "$0")/../.." && pwd)

set -a
. "$private_dir/local.env"
. "$private_dir/local-credentials.txt"
set +a

case "$DATABASE_URL" in
  */intuned_demo) ;;
  *) echo "DATABASE_URL must point at the local intuned_demo database" >&2; exit 1 ;;
esac

cd "$repo_dir"
case "$kind" in
  modular)
    exec .venv/bin/gunicorn --bind "127.0.0.1:${MODULAR_PORT:-5055}" --workers 1 --threads 4 \
      --worker-class gthread --no-control-socket "$@" wsgi:application
    ;;
  legacy)
    exec .venv/bin/gunicorn --bind "127.0.0.1:${LEGACY_PORT:-5056}" --workers 1 --threads 4 \
      --worker-class gthread --no-control-socket "$@" main:app
    ;;
  *)
    echo "usage: serve_local.sh modular|legacy [gunicorn args]" >&2
    exit 2
    ;;
esac
