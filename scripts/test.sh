#!/bin/zsh
set -euo pipefail
cd "${0:A:h:h}"
PEEKTURN_GO=${PEEKTURN_GO:-${INLINEEXPLAIN_GO:-go}}
PEEKTURN_TEST_DIR=${PEEKTURN_TEST_DIR:-${INLINEEXPLAIN_TEST_DIR:-$HOME/Documents/tmp/peekturn-desktop}}
mkdir -p "$PEEKTURN_TEST_DIR/native-build"
python3 scripts/check_identity.py
node scripts/test_frontend.cjs
python3 scripts/test_build.py
"$PEEKTURN_GO" test -race ./...
xcrun swiftc -O -swift-version 5 native/ContextWindow.swift native/ContextWindowTests.swift \
  -o "$PEEKTURN_TEST_DIR/native-build/context-tests"
"$PEEKTURN_TEST_DIR/native-build/context-tests"
xcrun swiftc -O -swift-version 5 -target arm64-apple-macos15.0 \
  native/ContextWindow.swift native/Capture.swift native/OCRTests.swift \
  -o "$PEEKTURN_TEST_DIR/native-build/ocr-tests"
"$PEEKTURN_TEST_DIR/native-build/ocr-tests"
LIVE_SVC=${PEEKTURN_LIVE_KEYCHAIN_SERVICE:-${INLINEEXPLAIN_LIVE_KEYCHAIN_SERVICE:-}}
LIVE_ACC=${PEEKTURN_LIVE_KEYCHAIN_ACCOUNT:-${INLINEEXPLAIN_LIVE_KEYCHAIN_ACCOUNT:-}}
if test -n "$LIVE_SVC" && test -n "$LIVE_ACC"; then
  "$PEEKTURN_GO" test -count=1 -tags live ./... -v
else
  print 'NOT RUN: live provider checks. Select an authorized JSON Keychain profile with PEEKTURN_LIVE_KEYCHAIN_SERVICE and PEEKTURN_LIVE_KEYCHAIN_ACCOUNT.'
fi
print "Test artifacts: $PEEKTURN_TEST_DIR"
