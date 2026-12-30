#!/bin/sh
# One-time static content release. Refuse to overwrite any unexpected edits.
set -eu
export LC_ALL=C
umask 022
root="$HOME/domains/nestbench.site/public_html"
cd "$root"
work="../nb-release-2cd0c00"
mkdir -m700 "$work" || exit 0
cd "$work"
mkdir new old
curl -fsSL --max-time 40 https://codeload.github.com/wymedia25-hub/nestbench-site/tar.gz/2cd0c00e09aa09ed319b71e508ccbd8e99630c07 -o source.tgz
tar xzf source.tgz --strip-components=1 -C new
cd new
set -- $(ls -1 *.html *.txt app.js sitemap.xml | sort)
verify() {
 expected=$1
 shift
 actual=$(cat "$@" | sha256sum | cut -d' ' -f1)
 echo "$actual"
 test "$actual" = "$expected"
}
target=869811c5bb0fec87ad4bda8c27248777ed853f6cdf1de314e2c4c42acf56df2f
verify "$target" "$@"
cd "$root"
verify c52072d7ba0dc3117c6d59a37d05f5934f19208f09f2bdd9419348aa65f3c318 "$@"
cp -p "$@" "$work/old/"
for file in "$@"; do
 if ! cmp -s "$work/new/$file" "$file"; then
  cp "$work/new/$file" "$work/copy" && chmod 644 "$work/copy" && mv "$work/copy" "$file" || { cp -p "$work/old/"* .; exit 1; }
 fi
done
verify "$target" "$@" || { cp -p "$work/old/"* .; exit 1; }
echo deployed
