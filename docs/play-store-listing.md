# Google Play listing + console answers (Restau-RANT, Jovial Solutions LLC)

**Package name (permanent once uploaded): `com.restau_rant.app`**

## Store listing
- **App name (30):** Restau-RANT: Minneapolis Eats
- **Short description (80):** Honest Minneapolis restaurant reviews. No ads, no algorithms. Write a rant.
- **Category:** Food & Drink. **Tags:** Restaurants, Reviews, Local.
- **Email / website / privacy policy:** hello@restau-rant.com / https://restau-rant.com / https://restau-rant.com/legal/restau-rant-privacy-policy.pdf
- **Full description (4000):** reuse the App Store description in `docs/app-store-listing.md`.
- **Graphics (this folder `docs/play-store/`):** `icon-512.png`, `feature-graphic-1024x500.png`, `phone-screenshots/` (1080x2160, need at least 2, up to 8).

## App content (Policy > App content)
- **Privacy policy URL:** as above.
- **Ads:** No.
- **App access:** "All or some functionality is restricted". Give the demo accounts from App Store Connect (`foodie@restau-rant.com` and `biz@restau-rant.com`, passwords yours) and note: "Browsing needs no account. Sign in with email and password."
- **Content rating (IARC questionnaire):** user-generated content: Yes (reviews, photos; users can report and block; moderated). Alcohol/tobacco references: mild (restaurant listings). Violence, sexual content, gambling, drugs: No. Expect Teen / PEGI 12-ish.
- **Target audience:** 13 and over (Terms require 13+). Not designed for children.
- **Data safety:**
  - Collected: Email address; Name (username); Photos (review photos, avatar); Other user-generated content (reviews, ratings, bio); User IDs. App activity: restaurant page views (not linked to a user).
  - Purpose: App functionality, account management. Not used for advertising or analytics. **Not shared** with third parties (Supabase acts as our processor).
  - Data encrypted in transit: **Yes**. Users can request deletion: **Yes**.
  - **Account deletion URL:** https://restau-rant.com/delete-account (in-app path: Profile > Delete my account).
- **Government app / News / Health / Financial features:** No to all. (Pro subscriptions are sold on the website only; the Android app shows no purchase UI.)
- **UGC policy:** in-app Report and Block on every rant and profile, filter on posting, Terms agreement at sign-up, moderation contact hello@restau-rant.com.

## Release steps
1. Add the 4 GitHub secrets (values in `private/android/GITHUB_SECRETS.txt`, never committed).
2. Actions > "Android — Build signed release bundle" > Run workflow. Download the `.aab` from the run's Artifacts.
3. Play Console > Create app > complete the App content tasks above and the Store listing.
4. Testing > Internal testing > Create release > upload the `.aab` (accept Play App Signing). Add your email as a tester and install from the Play link to test on a real phone.
5. When happy, Production > Create release (same `.aab`, or a newer run) > Send for review. Each new upload needs a higher version code; the workflow uses the run number automatically.
