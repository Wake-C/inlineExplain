#!/bin/zsh
set -euo pipefail
cd "${0:A:h:h}"
PEEKTURN_GO=${PEEKTURN_GO:-${INLINEEXPLAIN_GO:-go}}
if ! command -v "$PEEKTURN_GO" >/dev/null 2>&1; then
  print -u2 'Install the Go version in go.mod, or set PEEKTURN_GO to its executable path.'
  exit 1
fi
python3 scripts/check_identity.py
APP_VERSION=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' packaging/Info.plist)
BUILD_ROOT="$PWD/build"
mkdir -p "$BUILD_ROOT"
WORK=$(mktemp -d "$BUILD_ROOT/.Peekturn-build.XXXXXX")
FINAL_APP="$BUILD_ROOT/Peekturn.app"
PREVIOUS_APP="$WORK/previous.app"
cleanup() {
  if test -d "$PREVIOUS_APP" && ! test -e "$FINAL_APP"; then mv "$PREVIOUS_APP" "$FINAL_APP"; fi
  rm -rf "$WORK"
}
trap cleanup EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM
APP="$WORK/Peekturn.app"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
GOOS=darwin GOARCH=arm64 CGO_ENABLED=0 "$PEEKTURN_GO" build -trimpath \
  -ldflags "-s -w -X main.appVersion=$APP_VERSION" -o "$APP/Contents/MacOS/peekturn" .
xcrun swiftc -O -swift-version 5 -target arm64-apple-macos15.0 \
  native/ContextWindow.swift native/Capture.swift native/Helper.swift \
  -o "$APP/Contents/MacOS/PeekturnOCR"
cp packaging/Info.plist "$APP/Contents/Info.plist"
if test -d assets/Peekturn.iconset; then
  iconutil --convert icns assets/Peekturn.iconset --output "$APP/Contents/Resources/Peekturn.icns"
else
  ICONSET="$WORK/Peekturn.iconset"
  mkdir -p "$ICONSET"
  for size in 16 32 128 256 512; do
    sips -z "$size" "$size" assets/icon.png --out "$ICONSET/icon_${size}x${size}.png" >/dev/null
    retina=$((size * 2))
    sips -z "$retina" "$retina" assets/icon.png --out "$ICONSET/icon_${size}x${size}@2x.png" >/dev/null
  done
  iconutil --convert icns "$ICONSET" --output "$APP/Contents/Resources/Peekturn.icns"
fi
for locale in zh-Hans en; do
  mkdir -p "$APP/Contents/Resources/$locale.lproj"
  cp "packaging/$locale.lproj/InfoPlist.strings" "$APP/Contents/Resources/$locale.lproj/InfoPlist.strings"
done
cp NOTICE "$APP/Contents/Resources/NOTICE"
if test -f LICENSE; then cp LICENSE "$APP/Contents/Resources/LICENSE"; fi
mkdir -p "$APP/Contents/Resources/ThirdParty"
if test -f licenses/LICENSE-Phosphor.txt; then
  cp -f licenses/LICENSE-Phosphor.txt "$APP/Contents/Resources/ThirdParty/LICENSE-Phosphor.txt"
fi
"$PEEKTURN_GO" list -m -f '{{if and (not .Main) .Dir}}{{.Dir}}{{end}}' all | while IFS= read -r module_dir; do
  for notice in "$module_dir/LICENSE" "$module_dir/COPYING" "$module_dir/NOTICE"; do
    if test -f "$notice"; then cp -f "$notice" "$APP/Contents/Resources/ThirdParty/${module_dir:t}-${notice:t}"; fi
  done
done
if [[ -n "${PEEKTURN_SIGN_IDENTITY:-}" ]]; then
  SIGN_IDENTITY="$PEEKTURN_SIGN_IDENTITY"
elif [[ -n "${INLINEEXPLAIN_SIGN_IDENTITY:-}" ]]; then
  SIGN_IDENTITY="$INLINEEXPLAIN_SIGN_IDENTITY"
elif security find-identity -p codesigning 2>/dev/null | /usr/bin/grep -Fq '"Peekturn Release"'; then
  SIGN_IDENTITY="Peekturn Release"
else
  SIGN_IDENTITY="InlineExplain Release"
fi
if [[ "$SIGN_IDENTITY" == - ]]; then
  print -u2 'Ad-hoc signing is not supported. Use the fixed certificate described in docs/releasing.md.'
  exit 1
fi
codesign --force --timestamp=none --sign "$SIGN_IDENTITY" --identifier app.peekturn.desktop.ocr "$APP/Contents/MacOS/PeekturnOCR"
codesign --force --timestamp=none --sign "$SIGN_IDENTITY" --identifier app.peekturn.desktop "$APP"
# Require a certificate-backed identity, not merely an intact ad-hoc signature.
for target in "$APP" "$APP/Contents/MacOS/PeekturnOCR"; do
  codesign --verify -R='certificate leaf[subject.CN] exists' "$target"
done
codesign --verify --deep --strict "$APP"
python3 scripts/check_identity.py --app "$APP"
if test -e "$FINAL_APP"; then mv "$FINAL_APP" "$PREVIOUS_APP"; fi
mv "$APP" "$FINAL_APP"
print "Built: $FINAL_APP"
