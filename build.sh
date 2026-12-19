#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
sdk="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
: "${sdk:?Set ANDROID_SDK_ROOT to the Android SDK directory}"

tools="$sdk/build-tools/34.0.0"
platform="$sdk/platforms/android-35/android.jar"
mkdir -p build/classes build/dex
python3 source/build.py

if [[ -n "${ECJ_JAR:-}" ]]; then
    java -jar "$ECJ_JAR" -8 -proc:none -cp "$platform" -d build/classes Main.java Reminder.java AppUpdate.java UpdateFileProvider.java
else
    javac --release 8 -classpath "$platform" -d build/classes Main.java Reminder.java AppUpdate.java UpdateFileProvider.java
fi
"$tools/d8" --min-api 26 --lib "$platform" --output build/dex build/classes/study/lexico/pocket/*.class
"$tools/aapt2" compile --dir res -o build/resources.zip
"$tools/aapt2" link -I "$platform" --manifest AndroidManifest.xml -A assets -0 wav -o build/lexi-unaligned.apk build/resources.zip
zip -j build/lexi-unaligned.apk build/dex/classes.dex
"$tools/zipalign" -f 4 build/lexi-unaligned.apk build/lexi-unsigned.apk
