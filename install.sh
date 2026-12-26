#!/usr/bin/env bash
# Nako installer. The real script lives in the repo, so this always runs the current one.
set -euo pipefail

case "$(uname -s)" in
  Linux)
    curl -fsSL https://raw.githubusercontent.com/QuillDev/nako/develop/blood/release/install.sh | bash -s -- "$@"
    ;;
  Darwin)
    printf 'nako: download Nako-Mac.zip for Apple Silicon from:\n  https://github.com/QuillDev/nako/releases/tag/blood-macos-nightly\n' >&2
    printf 'nako: see https://github.com/QuillDev/nako#install for all install options.\n' >&2
    exit 1
    ;;
  *)
    printf 'nako: unsupported OS (%s). See https://github.com/QuillDev/nako#install\n' "$(uname -s)" >&2
    exit 1
    ;;
esac
