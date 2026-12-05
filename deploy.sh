#!/usr/bin/env bash
# Uploads the contents of public/ to InfinityFree (htdocs/) over FTP.
# Usage: ./deploy.sh <ftp-username>
# The FTP password is asked at the prompt and never saved or shown.
set -uo pipefail
cd "$(dirname "$0")"

user="${1:?usage: ./deploy.sh <ftp-username>}"
host="${FTP_HOST:-ftpupload.net}"

read -rsp "FTP password for $user: " pass; echo
esc=${pass//\\/\\\\}; esc=${esc//\"/\\\"}

# The password goes through a temporary config file, so it never shows up in the process list.
cfg=$(mktemp); trap 'rm -f "$cfg"' EXIT
chmod 600 "$cfg"
printf 'user = "%s:%s"\n' "$user" "$esc" > "$cfg"

put() { # put <file> <extra curl flags...>
  local f=$1; shift
  curl -sS --ftp-create-dirs --connect-timeout 20 -K "$cfg" "$@" -T "$f" "ftp://$host/htdocs/$f" </dev/null
}

# Check the login once, so a mistyped password does not cause dozens of failed logins.
if ! curl -sS --ssl --connect-timeout 20 -K "$cfg" -l "ftp://$host/htdocs/" >/dev/null </dev/null; then
  echo "Login failed: check the FTP username and password (FTP Details in the InfinityFree panel)."; exit 1
fi

failed=()
cd public
while read -r f; do
  printf 'upload %s ... ' "$f"
  # Encrypted FTP first; the host sometimes drops larger files over TLS (error 451),
  # so retry once, then fall back to plain FTP for that file.
  if put "$f" --ssl 2>/dev/null || put "$f" --ssl 2>/dev/null; then echo ok
  elif put "$f"; then echo "ok (plain FTP)"
  else
    code=$?; echo FAILED; failed+=("$f")
    if ((code == 67)); then echo "Login rejected by the server, stopping."; exit 1; fi
  fi
done < <(find . -type f ! -name .DS_Store | sed 's|^\./||' | sort)

if ((${#failed[@]})); then
  echo "Not uploaded: ${failed[*]}"; exit 1
fi
echo "Done: public/ uploaded to $host/htdocs/"
