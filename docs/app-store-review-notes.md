# App Store review notes (paste into App Store Connect > App Review Information)

Do NOT commit real credentials here (this repo is public). Put them only in App Store Connect.

## Demo accounts (create before submitting; email-confirmed)
- Foodie account: email `<reviewer-foodie@...>` / password `<set in App Store Connect>`
- Restaurant account: email `<reviewer-business@...>` / password `<set in App Store Connect>`

Create each via the app's Sign up screen, confirm the email, then in Supabase SQL editor give the foodie a
few rants so tiers/points are visible, and (for the business account) claim one seeded listing.

## Notes for the reviewer
Restau-RANT is a restaurant review app for Minneapolis. Browse without an account; sign in to write a "rant".

User-generated content safeguards (Guideline 1.2):
- Users must agree to the Terms of Use (no tolerance for objectionable content or abusive users) at sign up.
- Every rant has Report and Block buttons (Restaurant page > any rant by another user). Profiles also have Report/Block.
- Blocked users' rants are hidden immediately; blocked users can be managed under Profile > Blocked users.
- Server-side filter rejects rants containing blocked terms.
- Reports are reviewed by our team, typically within 24 hours; offending content is removed and users banned.
- Contact: hello@restau-rant.com (Footer > Contact us).

Account deletion (Guideline 5.1.1(v)): Profile > scroll to bottom > Delete my account.

Sign in: email + password only (no third-party login), so Sign in with Apple does not apply.

Points / tiers: earned by writing rants; see Footer > Tiers & points.
