# Baldur Hunt: The Lost Relic (Android and iOS apps)

The apps are a Capacitor shell around the game. The game is in `www/` and is built from the website source (`build.mjs`, with the app settings in `conf/config.js`). The apps use the same Supabase project as the website: same accounts, same server, same Gems.

- App id (both stores): `com.baldurhunt.game`
- Played sideways only, full screen. On phones the page draws the desktop layout on a wide virtual screen and fits it to the phone (`fit.js`).
- First start: a guest account is made (Supabase anonymous sign-in). The player can save it with an email address later. Guests play everything except the market.
- The only things sold for money are the Gem packs, inside the apps (Google Play Billing, StoreKit 2), checked by the game server before the Gems are given.

## What GitHub builds

| Workflow | When | Result |
| --- | --- | --- |
| Android | every push to `main` | test APK (artifact `baldur-hunt-test-apk`), installs on any Android phone; purchases do not work in it |
| Android | Run workflow (by hand) | signed app bundle for Google Play (artifact `baldur-hunt-aab`), and the upload to the chosen track |
| Android upload key | Run workflow, once | the upload key for Google Play (artifact, kept 1 day) |
| iOS | a push that changes the iOS project | a check that the app compiles, nothing signed |
| iOS | Run workflow (by hand) | archive signed by Apple's cloud signing, sent to TestFlight |
| Game server | a push that changes `supabase/functions` | the game server published to the staging project |
| Game server | Run workflow (by hand) | the game server published to staging or production |

Test builds talk to the **staging** server (`conf/config.staging.js`); builds run by hand ask which server (staging until the public launch).

Secrets go in GitHub: **Settings > Secrets and variables > Actions > New repository secret**. Nothing secret is ever stored in the repository.

## A. Google Play (one time)

1. Add the secret `ANDROID_KEYSTORE_PASSWORD`: a password you choose, at least 8 characters. Keep it in your password manager.
2. **Actions > Android upload key > Run workflow.** When it is done, open the run, download `android-upload-key` (it is deleted after 1 day). Open `upload-key-base64.txt`, copy all its text into a new secret `ANDROID_KEYSTORE_BASE64`. Keep `upload.jks` and the password safe, outside GitHub: every update of the app is signed with it.
3. **Actions > Android > Run workflow** (track `none`). Download `baldur-hunt-aab`.
4. Google Play Console: **Create app** (name Baldur Hunt, game, free). **Test and release > Testing > Internal testing > Create new release**, upload the `.aab` from step 3. Google Play needs the first upload to be done by hand in the Play Console. Accept Play App Signing (Google keeps the app signing key; yours is only the upload key).
5. **Monetize > Products > In-app products**: create the Gem packs below (consumable, the same IDs).
6. Purchase checks on the server: in Google Cloud, a service account with access to the Google Play Developer API; in Play Console, **Users and permissions**, invite it with "View financial data" for this app. Put its JSON key in Supabase as the Edge Function secret `GOOGLE_PLAY_SERVICE_ACCOUNT`.
7. Optional, automatic uploads from GitHub: a service account with "Release to testing tracks" (and production, if wanted); its JSON key goes in the GitHub secret `PLAY_UPLOAD_SERVICE_ACCOUNT`. Then Run workflow with a track (status `draft` until the app has been published once).

## B. Apple App Store (one time)

1. developer.apple.com > **Certificates, Identifiers & Profiles > Identifiers > +**: App ID, explicit, `com.baldurhunt.game`, capability In-App Purchase (on by default).
2. App Store Connect > **Apps > + New App**: iOS, name Baldur Hunt, bundle ID `com.baldurhunt.game`, SKU `baldurhunt`.
3. App Store Connect > **Users and Access > Integrations > App Store Connect API > Team Keys > +**: access **Admin** (needed for cloud signing). Download the `.p8` file (only once possible).
4. GitHub secrets:
   - `ASC_KEY_ID`: the key ID shown next to the key
   - `ASC_ISSUER_ID`: the Issuer ID shown above the keys
   - `ASC_KEY_P8`: the whole text of the `.p8` file, including the BEGIN and END lines
   - `APPLE_TEAM_ID`: developer.apple.com > Account > Membership details > Team ID
5. **Actions > iOS > Run workflow** (upload on). After Apple processes it (about 10 to 30 minutes) the build shows in TestFlight.
6. App Store Connect > the app > **Monetization > In-App Purchases**: create the Gem packs below as **Consumable**. The Paid Apps agreement (Business) must be active before purchases work.

## C. The game server (one time)

1. supabase.com > your avatar > **Account preferences > Access Tokens > Generate new token** (name: GitHub). Copy it (shown once).
2. GitHub secret `SUPABASE_ACCESS_TOKEN`: the token.
3. **Actions > Game server > Run workflow** (staging). Production only after its database migration is in place.

The database changes (`supabase/*.sql` in the website source) are applied separately, staging first.

## Gem packs (store products)

| Product ID | Gems | Price |
| --- | --- | --- |
| `bh.gems500` | 500 | €4.99 |
| `bh.gems1000` | 1,000 | €9.99 |
| `bh.gems1500` | 1,500 | €14.49 |
| `bh.gems2000` | 2,000 | €18.99 |
| `bh.gems5000` | 5,000 | €44.99 |

The stores show the price for each country from these. The game server gives the Gems by product ID (server bundle, `iap.eur`), once per store transaction.

## Updating the game in the apps

`www/` is the website build with the app settings. From the website source:

```
BALDUR_CONFIG=<app repo>/conf/config.js BALDUR_OUT=<app repo>/www node build.mjs
```

then remove the files the app does not use (`admin.html`, `admin.js`, `econ.js`, `fin.js`, `launch.js`, `launch-math.js`, `_headers`, `robots.txt`), commit and push. The Android test build runs at once; store builds are run by hand. Raise `version` in `package.json` for every store release.

## Before the public launch

- Supabase production: Authentication > Sign In / Providers > **Allow anonymous sign-ins** on (it is on in staging only).
- An email sender (SMTP) in Supabase, so guests can save their progress with an email address.
- Store listings: screenshots (landscape), description, privacy policy link (baldur-hunt.com/privacy.html), data safety (Google) and privacy labels (Apple), age rating, the odds of paid scans shown in the game.
- Legal texts reviewed by a lawyer.
