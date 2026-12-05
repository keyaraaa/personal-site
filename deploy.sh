#!/usr/bin/env bash
# Uploads the contents of public/ to InfinityFree (htdocs/) over FTP.
# Usage: ./deploy.sh <ftp-username>
# The FTP password is asked at the prompt and never saved or shown.
set -euo pipefail
cd "$(dirname "$0")"

user="${1:?usage: ./deploy.sh <ftp-username>}"
host="${FTP_HOST:-ftpupload.net}"

read -rsp "FTP password for $user: " pass; echo
esc=${pass//\\/\\\\}; esc=${esc//\"/\\\"}

# The password goes through a temporary config file, so it never shows up in the process list.
cfg=$(mktemp); trap 'rm -f "$cfg"' EXIT
chmod 600 "$cfg"
printf 'user = "%s:%s"\n' "$user" "$esc" > "$cfg"

cd public
find . -type f ! -name .DS_Store | sed 's|^\./||' | sort | while read -r f; do
  echo "upload $f"
  curl -sS --ssl --ftp-create-dirs -K "$cfg" -T "$f" "ftp://$host/htdocs/$f" </dev/null
done
echo "Done: public/ uploaded to $host/htdocs/"
