#!/usr/bin/env bash
# Optional Linux preflight. Never a substitute for an Apple SDK build or run.
set -euo pipefail
[[ $# == 0 && $(uname -s) == Linux ]] || { echo 'Run on Linux with Swift 6; use check-apple-preview.sh on macOS.' >&2; exit 2; }
root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
swiftc -version
sources=()
while IFS= read -r -d '' file; do sources+=("$file"); done < <(find "$root/native/apple/Sources" "$root/native/apple/Tests" "$root/native/apple/preview/Sources" -name '*.swift' -print0)
for target in arm64-apple-macosx13.0 arm64-apple-ios16.0-simulator; do
  swiftc -frontend -parse -swift-version 6 -target "$target" "${sources[@]}"
  printf 'Parsed %s Swift files for %s (syntax only).\n' "${#sources[@]}" "$target"
done
scratch=$(mktemp -d "${TMPDIR:-/tmp}/selfui-form-tests.XXXXXXXX")
trap 'rm -rf -- "$scratch"' EXIT
cd -- "$scratch"
# Only the Foundation model is compiled for Linux, under a distinct module name.
swiftc -swift-version 6 -module-cache-path "$scratch/cache" -enable-testing -emit-library -emit-module \
  -module-name SelfUIFormRules "$root/native/apple/Sources/SelfUI/SelfUIFormField.swift"
cat > main.swift <<'SWIFT'
import XCTest
XCTMain([testCase([("testNativeSubmissionCorpus", FormSubmissionTests.testNativeSubmissionCorpus)])])
SWIFT
tests="$root/native/apple/Tests/SelfUITests"
swiftc -module-cache-path "$scratch/cache" -I . -L . -lSelfUIFormRules -Xlinker -rpath -Xlinker '$ORIGIN' \
  "$tests/GeneratedFormCorpus.swift" "$tests/FormSubmissionTests.swift" main.swift -o form-tests
./form-tests
