# Android Signed Release

The debug APK workflow is already working. The signed release workflow builds both a signed APK and AAB using the existing encrypted signing-key backup. The keystore itself and its password must never be committed to this repository.

## One-time setup (Google Drive)

1. In Google Drive, open the encrypted backup ZIP already saved in the **Life Manager Secure Backup** folder.
2. Open **Share** and set **General access** to **Anyone with the link — Viewer**. This makes the encrypted backup downloadable to GitHub Actions; the keystore inside remains GPG-encrypted.
3. Copy the file ID from the Drive URL. It is the value after `/d/` (or after `id=`).
4. In GitHub, open **Settings → Secrets and variables → Actions** and add/update this repository secret:
   - `GDRIVE_FILE_ID` — the Drive file ID (not the whole URL).
5. Confirm the existing secret `KEY_BACKUP_ENCRYPTION_PASSWORD` is present. Do not send its value in chat.

## Build

Open **Actions → Android Signed Release → Run workflow**. The workflow downloads the encrypted ZIP, decrypts it on the temporary GitHub runner, validates the signing identity, and builds the signed APK and AAB. The keystore is not saved in the repository or as a workflow artifact.

A tag beginning with `v` also publishes a GitHub Release. If the repository is private, that release download is private too; public Android in-app APK updates require a publicly reachable APK host.

## Security

Anyone with the Drive link can download the encrypted backup, but cannot use the signing key without the separate encryption password. Keep the Drive link and password private, and keep a second offline backup. Never share the password or key in chat.
