#!/bin/bash
set -eu
umask 077
if [ "$(uname -sm)" != 'Darwin arm64' ]; then echo "This helper targets Apple Silicon. Use a local or hosted Supabase instance on other systems.";exit 1;fi
mkdir -p .arena-auth/bin
cd .arena-auth/bin
install_release(){
 local url="$1" digest="$2" file="${1##*/}"
 if [ ! -f "$file" ]; then curl --fail --silent --show-error --location "$url" -o "$file.part"; mv "$file.part" "$file";fi
 echo "$digest  $file" | shasum -a 256 -c -
 tar -xf "$file"
}
install_release https://github.com/supabase/auth/releases/download/v2.199.0/auth-v2.199.0-darwin-arm64.tar.gz e7badf9d61a3d666a814b3da8923cf19a6581707bdbee39f35988c05724b67b0
install_release https://github.com/PostgREST/postgrest/releases/download/v16.8/postgrest-v16.8-macos-aarch64.tar.xz 44d414776e6f3f2ee0082557e7bfbc63fbebe258431a6de6a71d4d010033bcad
