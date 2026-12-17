# Android Signed Release Setup

The debug APK workflow is already working. This workflow builds a signed release APK and AAB after the signing secrets are added.

## One-time signing key setup

Create a NEW keystore for Life Manager and keep a secure offline backup. Do not lose it: future Android updates must use the same signing key. Do not commit the keystore or passwords to this repository.

On a computer with Java installed, run:

```bash
keytool -genkeypair -v -keystore life-manager-release.keystore -alias life-manager -keyalg RSA -keysize 2048 -validity 10000
```

Convert the keystore to Base64:

- Linux/macOS: `base64 -w 0 life-manager-release.keystore`
- Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("life-manager-release.keystore"))`

In GitHub, open **Settings → Secrets and variables → Actions → New repository secret** and add these four secrets:

1. `ANDROID_KEYSTORE_BASE64` — full Base64 output
2. `ANDROID_KEYSTORE_PASSWORD` — keystore password
3. `ANDROID_KEY_ALIAS` — `life-manager`
4. `ANDROID_KEY_PASSWORD` — key password

Then open **Actions → Android Signed Release → Run workflow**. The workflow uploads both signed APK and AAB as `life-manager-signed-release`. Pushing a tag such as `v2.0.1` also publishes a GitHub Release.

Never share the keystore or passwords in chat or commit them to Git.
