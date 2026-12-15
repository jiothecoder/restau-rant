# App Store listing draft (Restau-RANT)

Character limits are Apple's. Edit freely; nothing here is submitted automatically.

## Basics
- **Name (30):** Restau-RANT
- **Subtitle (30):** Honest Minneapolis reviews
- **Category:** Food & Drink (secondary: Social Networking)
- **Support URL:** https://restau-rant.com  (needs a page or mailto-backed contact; footer has hello@restau-rant.com)
- **Privacy Policy URL:** https://restau-rant.com/legal/restau-rant-privacy-policy.pdf
- **Marketing URL (optional):** https://restau-rant.com/for-foodies
- **Copyright:** 2026 Restau-RANT

## Promotional text (170, editable without a new build)
Honest restaurant reviews from real Minneapolis diners. No ads, no algorithms. Write a rant, earn points, climb from Mumbler to RANTER.

## Keywords (100, comma-separated, no spaces)
restaurant,reviews,minneapolis,dining,food,eats,foodie,twin cities,local,rant,ratings,menu

## Description
Restau-RANT is where Minneapolis tells the truth about where it eats.

No ads. No pay-to-play rankings. Just real diners writing real reviews, we call them rants, about the restaurants you're deciding between tonight.

BROWSE
Find restaurants by neighborhood, cuisine and price. See hours, tags, photos and what people actually thought.

WRITE A RANT
Rate food, service, ambiance and value, add photos and say your piece. Detailed reviews earn more points.

CLIMB THE TIERS
Every rant, photo and helpful vote earns points. Start as a Mumbler, grow into a Yapper, Blabber and Jabber Jaw, and earn the top title: RANTER.

FOR RESTAURANTS
Claim your listing for free, respond to reviews and see how people find you.

SAFE AND FAIR
Report any review, block any user, and delete your account any time from your profile.

Questions? hello@restau-rant.com

## What's New (first release)
Welcome to Restau-RANT! Browse Minneapolis restaurants, write rants, and climb the tiers.

## Age rating questionnaire (suggested answers)
- User-generated content: **Yes** (reviews and photos), with report/block/filter, so a 12+ rating is typical.
- Alcohol, Tobacco, or Drug Use or References: **Infrequent/Mild** (restaurant and bar listings; reviews may mention alcohol).
- Everything else (violence, sexual content, gambling, horror, profanity as content type): **None**.
- Unrestricted web access: **No**.
- Terms of Use require users be 13+.

## App Privacy ("nutrition labels"), derived from the code
Mark data as **linked to the user**, used for **App Functionality** only unless noted. **No tracking** (no ad SDKs or analytics libraries are in package.json), so no ATT prompt is needed.

| Apple data type | Collected? | Why / where |
|---|---|---|
| Contact Info > Email Address | Yes | Account sign-up (Supabase Auth); waitlist; claim verification |
| Contact Info > Name (username) | Yes | Public username on profile and rants |
| User Content > Photos | Yes | Review photos, avatar, banner, kitchen photos |
| User Content > Other User Content | Yes | Review text, ratings, bio, reports |
| Identifiers > User ID | Yes | Supabase account ID |
| Usage Data > Product Interaction | Yes | Restaurant view counts (`restaurant_views`: restaurant, time, optional city; not linked to the user) |
| Purchases | Only if you sell in-app | Pro/claim subscriptions go through Stripe on the web, not StoreKit (see risk note) |
| Location, Contacts, Health, Financial, Browsing, Diagnostics | No | Not collected |

Password handling: Supabase Auth (hashed); nothing to declare beyond Email.

## Known risks to check before submitting
1. **Phone verification isn't built.** The Tiers page and marketing mention "Verify your phone (+25)" and a Verified badge, but the app has no phone-verification flow (grep finds no OTP/SMS code). Either build it, or remove those lines before launch.
2. **Stripe subscriptions in the app (Guideline 3.1.1).** If a restaurant can buy Pro inside the iOS app, Apple expects In-App Purchase for digital subscriptions. Safest options: hide the upgrade button on native, or confirm the claim/Pro purchase happens only on the website.
3. **Password reset / email confirm links open in Safari**, not the app. Sign-in still works afterward; the reviewer demo accounts should be pre-confirmed.
4. **Support URL** must load a real page. Consider a simple /support page that shows hello@restau-rant.com.
