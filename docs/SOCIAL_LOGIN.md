# Google and Facebook login setup

The "Continue with Google" and "Continue with Facebook" buttons on the login and signup pages work once their IDs are set. Until then they show "Google login is not available yet."

> **Before turning this on for the live site:** the backend team must confirm that `socialLogin` verifies the person with Google or Facebook.

## 1. Google client ID

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and create or choose a project.
2. Fill in the consent screen: app name, support email and contact email. Choose **External** users and add your own Google account as a test user.
3. Go to **Clients**, choose **Create client**, then **Web application**.
4. Under **Authorized JavaScript origins**, add these without a slash at the end:
   - `http://localhost`
   - `http://localhost:3000`
   - `https://localhost:3000`
   - the live site, for example `https://yourdomain.com`
5. Leave the redirect URIs empty. The app uses a popup.
6. Copy the **Client ID**.

## 2. Facebook app ID

1. Open [Meta for Developers](https://developers.facebook.com/apps) and create an app with **Facebook Login**.
2. In the Facebook Login settings, turn on **Login with the JavaScript SDK**.
3. Add the live site under **Allowed Domains for the JavaScript SDK**.
4. Make sure the `email` permission is added.
5. Copy the **App ID**.
6. Switch the app to **Live** when everyone should be able to log in. In development mode, only people with a role on the app can.

Menu names may differ slightly from these steps.

## 3. Add the IDs to the app

1. Add both values to `.env`:

   ```
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
   NEXT_PUBLIC_FACEBOOK_APP_ID=your-facebook-app-id
   ```

2. Restart `pnpm dev`.
3. For the live site, add the same two values in the hosting settings and redeploy.

Use only the IDs. The app does not need the Google client secret or the Facebook app secret, and anything starting with `NEXT_PUBLIC_` is visible in the browser.

## 4. Test it

1. Facebook login needs HTTPS, so start the app with `pnpm dev --experimental-https`.
2. Open `https://localhost:3000/login?type=user`. The browser may show a certificate warning.
3. Choose **Continue with Google** or **Continue with Facebook**. You should land on the grocery page with your name in the header.

A first login probably creates a real account on the shared backend.

## If something goes wrong

| What you see | What to check |
|---|---|
| "Google login is not available yet." | The ID is missing from `.env`, or the app was not restarted |
| Google says the origin is not allowed | The address in the browser must match an authorized origin exactly, including `http` or `https` and the port |
| The popup does not open | Allow popups for the site, and turn off ad blockers |
| Facebook login does nothing or fails on `http://` | Use the HTTPS address |
| Login fails after the popup closes | Look at the `socialLogin` request in the browser's Network tab |

The code is in `src/lib/social-auth.ts` and `src/app/(auth)/components/SocialLoginButtons.tsx`.
