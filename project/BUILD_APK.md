# Getting the APK

## Easiest: GitHub builds it for you (no setup on your PC)
1. Create a free GitHub repo and upload this whole folder.
2. Open the **Actions** tab -> **Build Android APK** -> **Run workflow**.
3. When it finishes (~5 min), open the run and download **OK-Police-Keyboard-apk**.
4. Unzip it and copy `app-debug.apk` to your phone, tap it, and allow "Install unknown apps".

## Or build on your own computer
Install Node 22, JDK 21 and Android Studio (for the SDK), then:

    npm run android:apk

The APK appears at `apk/OK-Police-Keyboard.apk`.

## Note
This APK is the app dashboard + the keyboard preview/playground. A keyboard that works
inside WhatsApp and other apps needs a native Android IME (Kotlin), which is a separate piece.
