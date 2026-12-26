#!/bin/sh
# Needs: aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk-headless
# Usage: KS_PASS=yourpassword ./build.sh   (put kiss.jks in this folder)
set -e
: "${KS_PASS:?set KS_PASS}"
export KS_PASS
J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf obj && mkdir obj
javac --release 8 -cp $J -d obj src/app/kiss/Main.java
dalvik-exchange --dex --min-sdk-version=26 --output=classes.dex obj
aapt package -f -M AndroidManifest.xml -S res -A assets -I $J --min-sdk-version 26 --target-sdk-version 33 -0 arsc -F u.apk
aapt add u.apk classes.dex
zipalign -f 4 u.apk al.apk
apksigner sign --ks kiss.jks --ks-pass env:KS_PASS --out kiss.apk al.apk
rm u.apk al.apk
