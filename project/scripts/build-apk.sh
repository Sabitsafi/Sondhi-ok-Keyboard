#!/usr/bin/env bash
# Builds an installable debug APK. Needs: Node 20+, JDK 21 (or 17), Android SDK (ANDROID_HOME set).
set -euo pipefail
cd "$(dirname "$0")/.."

npm install
npm run build
[ -d android ] || npx cap add android
npx cap sync android

# Make sure the app uses the right display name and allow the Android SDK path
cd android
./gradlew assembleDebug

APK="app/build/outputs/apk/debug/app-debug.apk"
mkdir -p ../apk
cp "$APK" ../apk/OK-Police-Keyboard.apk
echo "Done -> apk/OK-Police-Keyboard.apk"
