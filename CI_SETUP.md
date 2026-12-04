# iOS CI/CD — GitHub Actions Setup

The workflow at `.github/workflows/ios-deploy.yml` builds and ships the app to
App Store Connect on every push to `main`. It runs on GitHub's M1 Mac runner,
so no local Mac with Apple Silicon is required.

---

## Step 1 — Commit the ios/ folder

The Xcode project must be in git for the runner to build it.

```bash
# In the restau-rant repo root:
git add ios/
git status   # make sure ios/App/ and ios/Podfile are included
git commit -m "chore: add iOS native project"
git push
```

---

## Step 2 — Create an App Store Connect API Key

1. Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
2. Users and Access → Integrations → App Store Connect API
3. Click **+** → Role: **App Manager** → Generate
4. Download the `.p8` file **once** (Apple won't show it again)
5. Note the **Key ID** and **Issuer ID** shown on that page

---

## Step 3 — Create a Distribution Certificate

1. Open **Keychain Access** on any Mac (even your Intel one)
2. Keychain Access → Certificate Assistant → Request a Certificate from a Certificate Authority
   - Email: your Apple ID email
   - Check "Save to disk"
3. Go to [developer.apple.com/account/resources/certificates](https://developer.apple.com/account/resources/certificates)
4. Click **+** → Apple Distribution → upload the `.certSigningRequest` file
5. Download the resulting `.cer` file
6. Double-click it to install in Keychain
7. In Keychain Access, find **Apple Distribution: Your Name**, right-click → Export
   - Save as `distribution.p12`, set a password (remember it)

Base64-encode it for the secret:
```bash
base64 -i distribution.p12 | pbcopy   # copies to clipboard
```

---

## Step 4 — Create an App Store Provisioning Profile

1. Go to [developer.apple.com/account/resources/profiles](https://developer.apple.com/account/resources/profiles)
2. Click **+** → App Store Connect → select your App ID (`com.restaurant.app`)
3. Select your Distribution certificate
4. Name it exactly: **Restau-RANT Distribution**
5. Download the `.mobileprovision` file

Base64-encode it:
```bash
base64 -i Restau-RANT_Distribution.mobileprovision | pbcopy
```

---

## Step 5 — Add GitHub Secrets

In your GitHub repo → Settings → Secrets and variables → Actions → **New repository secret**

| Secret name | Value |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon key |
| `APPLE_TEAM_ID` | Your 10-char team ID (visible at developer.apple.com/account → Membership) |
| `APP_STORE_CONNECT_API_KEY_ID` | Key ID from Step 2 |
| `APP_STORE_CONNECT_API_ISSUER_ID` | Issuer ID from Step 2 |
| `APP_STORE_CONNECT_API_KEY_CONTENT` | base64 of the `.p8` file: `base64 -i AuthKey_XXXX.p8 \| pbcopy` |
| `DISTRIBUTION_CERTIFICATE_P12` | base64 of `distribution.p12` from Step 3 |
| `DISTRIBUTION_CERTIFICATE_PASSWORD` | Password you set when exporting the .p12 |
| `PROVISIONING_PROFILE` | base64 of the `.mobileprovision` from Step 4 |

---

## Step 6 — Create the app in App Store Connect

Before the first upload succeeds, the app record must exist:

1. Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com) → My Apps → **+**
2. New App → iOS → Name: **Restau-RANT** → Bundle ID: `com.restau-rant.app`
3. Fill in the required metadata (description, screenshots, etc.) — you can do this later,
   but the record must exist for the upload to land somewhere

---

## Step 7 — Push and watch it run

```bash
git push origin main
```

Go to your GitHub repo → **Actions** tab to watch the build.
On success the build appears in App Store Connect → TestFlight within ~10 minutes.

---

## Triggering manually

Go to Actions → **iOS — Build & Deploy to App Store** → **Run workflow** → Run.
Useful for releases without a code push.

---

## App ID registration (if not done yet)

If `com.restaurant.app` isn't registered:

1. [developer.apple.com/account/resources/identifiers](https://developer.apple.com/account/resources/identifiers) → **+**
2. App IDs → App → Description: Restau-RANT → Bundle ID: `com.restau-rant.app` (Explicit)
3. Enable capabilities: **Push Notifications** (if used), **Sign In with Apple** (if used)
4. Register
