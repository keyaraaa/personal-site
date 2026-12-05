#!/usr/bin/env bash
# Uploads the contents of public/ to InfinityFree (htdocs/) over encrypted FTP.
# All files go through one connection, so there is a single login.
#
# Usage:  ./deploy.sh <ftp-username>    (curl asks for the password)
# Prints OK or FAIL for every file and exits with a non-zero status if any file failed.
set -euo pipefail
cd "$(dirname "$0")/public"

user="${1:?usage: ./deploy.sh <ftp-username>}"
host="${FTP_HOST:-ftpupload.net}"

args=()
while read -r f; do
  args+=(-T "$f" "ftp://$host/htdocs/$f")
done < <(find . -type f ! -name .DS_Store | sed 's|^\./||' | sort)

echo "Uploading $(( ${#args[@]} / 3 )) files to $host/htdocs/ ..."
status=0
curl -sS --ssl-reqd --ftp-create-dirs --disable-epsv --connect-timeout 30 --retry 3 \
  -u "$user" -w '%{exitcode} %{url} %{errormsg}\n' "${args[@]}" |
  awk '{ if ($1 == 0) print "OK    " $2; else { $1 = "FAIL "; print; bad = 1 } } END { exit bad }' || status=$?

if [[ $status -eq 0 ]]; then
  echo "All files uploaded."
else
  echo "Some files were not uploaded (see FAIL lines). Run the script again." >&2
fi
exit "$status"
