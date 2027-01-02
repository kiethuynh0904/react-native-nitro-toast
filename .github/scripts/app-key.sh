#!/usr/bin/env bash
# Prints a key for the built example app. It changes with every tracked file that can end
# up in the app, and with the workflow that builds it, but not with docs or tests.
set -euo pipefail
cd "$(dirname "$0")/../.."

{
  git ls-files -s -- . ':(exclude)*.md' ':(exclude)docs' ':(exclude).github' \
    ':(exclude)__tests__' ':(exclude)example/__tests__' ':(exclude)example/.maestro' ':(exclude)expo-example' ':(exclude)website'
  git ls-files -s -- .github/workflows/ci.yml
  # The SDK the app is built with; runner images update it.
  if [ "$(uname)" = Darwin ]; then xcodebuild -version; fi
} | git hash-object --stdin
