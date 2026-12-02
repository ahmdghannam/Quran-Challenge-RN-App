#!/bin/sh
set -eu

if [ "$(uname -s)" != "Darwin" ]; then
  echo "The iOS app must be run on macOS with Xcode installed." >&2
  exit 1
fi

cd "$(dirname "$0")/.."
npm run ios
