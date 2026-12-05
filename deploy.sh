#!/usr/bin/env bash
# Uploads the contents of public/ to InfinityFree (htdocs/) over FTP.
# All files go through one connection, so there is a single login.
#
# Usage:  ./deploy.sh <ftp-username>            encrypted FTP (curl asks for the password)
#         PLAIN=1 ./deploy.sh <ftp-username>    plain FTP, if the encrypted upload keeps failing
set -euo pipefail
cd "$(dirname "$0")/public"

user="${1:?usage: ./deploy.sh <ftp-username>}"
host="${FTP_HOST:-ftpupload.net}"
tls=(--ssl-reqd)
[[ "${PLAIN:-}" == 1 ]] && tls=()

args=()
while read -r f; do
  args+=(-T "$f" "ftp://$host/htdocs/$f")
done < <(find . -type f ! -name .DS_Store | sed 's|^\./||' | sort)

echo "Uploading $(( ${#args[@]} / 3 )) files to $host/htdocs/ ..."
curl -sS --ftp-create-dirs --connect-timeout 20 --retry 2 --fail-early \
  ${tls[@]+"${tls[@]}"} -u "$user" -w 'ok  %{url}\n' "${args[@]}"
echo "Done: public/ uploaded to $host/htdocs/"
