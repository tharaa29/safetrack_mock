# release/

This directory is the target destination for the compiled, installable Android **release APK** for **SafeTrace – Online Harassment Record** (`com.safetrace.app`, `v1.0.0`, `versionCode: 1`).

Expected output filename:
- `SafeTrace-1.0.0-release.apk`

## Why no `.apk` file is currently present

The build workstation checked during preparation has **Node.js `v24.12.0`** and **npm `11.6.2`**, but does **not** have:
- Java JDK 17 (`java` / `javac`)
- Android SDK / Android Studio (`ANDROID_HOME`, `ANDROID_SDK_ROOT`, `adb`)
- Gradle
- `eas-cli` (logged-in Expo account)

Per project rules, **no fabricated or dummy `.apk` file is placed here** and no signing credentials are invented.

## Generate the Signed Release APK

### Option A — EAS Cloud Build (No local Android SDK required)
```powershell
cd ..\Source-Code
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform android --profile release-apk
```
EAS can generate and securely manage an Android release keystore on your Expo account (recommended), or you can supply your own keystore when prompted. After the build finishes, download the `.apk` and save it as:
`release\SafeTrace-1.0.0-release.apk`

### Option B — Local Signed Release Build (JDK 17 + Android Studio/SDK required)
1. Install JDK 17 and Android Studio (`ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk`, add `platform-tools` to `PATH`).
2. Generate your own upload/release keystore (do **not** commit `.jks` or passwords to Git):
   ```powershell
   keytool -genkeypair -v -storetype PKCS12 -keystore safetrace-release.keystore -alias safetrace-key -keyalg RSA -keysize 2048 -validity 10000
   ```
3. Generate native Android project:
   ```powershell
   cd ..\Source-Code
   npx expo prebuild --platform android
   ```
4. Configure signing inside `Source-Code\android\app\build.gradle` (referencing environment variables or a gitignored `gradle.properties` — never hardcode passwords).
5. Build the release APK:
   ```powershell
   cd android
   .\gradlew.bat assembleRelease
   ```
6. Copy the generated APK into this folder:
   ```powershell
   Copy-Item .\app\build\outputs\apk\release\app-release.apk ..\..\release\SafeTrace-1.0.0-release.apk
   ```
7. Install & test on a connected Android phone:
   ```powershell
   adb install -r ..\..\release\SafeTrace-1.0.0-release.apk
   adb shell monkey -p com.safetrace.app -c android.intent.category.LAUNCHER 1
   ```
