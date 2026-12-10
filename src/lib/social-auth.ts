import type { SocialProfile } from "@/services/auth";

export type SocialProvider = SocialProfile["socialType"];

const CLIENT_IDS: Record<SocialProvider, string | undefined> = {
  google: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID,
};

const SDK_URLS: Record<SocialProvider, string> = {
  google: "https://accounts.google.com/gsi/client",
  facebook: "https://connect.facebook.net/en_US/sdk.js",
};

interface GoogleTokenResponse {
  access_token?: string;
}

interface FacebookProfile {
  id?: string;
  name?: string;
  email?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: GoogleTokenResponse) => void;
            error_callback: (error: { type?: string }) => void;
          }) => { requestAccessToken: () => void };
        };
      };
    };
    FB?: {
      init: (config: { appId: string; version: string }) => void;
      login: (
        callback: (response: { authResponse?: object | null }) => void,
        options: { scope: string },
      ) => void;
      api: (
        path: string,
        params: { fields: string },
        callback: (profile: FacebookProfile) => void,
      ) => void;
    };
  }
}

export const isSocialLoginConfigured = (provider: SocialProvider) =>
  Boolean(CLIENT_IDS[provider]);

const sdkLoads: Partial<Record<SocialProvider, Promise<void>>> = {};

/**
 * Loads the provider's script. Call it before the button is clicked: browsers
 * block the login popup if it opens too long after the click.
 */
export function loadSocialSdk(provider: SocialProvider): Promise<void> {
  sdkLoads[provider] ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SDK_URLS[provider];
    script.async = true;
    script.onload = () => {
      if (provider === "facebook") {
        window.FB?.init({ appId: CLIENT_IDS.facebook ?? "", version: "v23.0" });
      }
      resolve();
    };
    script.onerror = () => {
      script.remove();
      delete sdkLoads[provider];
      reject(new Error(`Could not load the ${provider} script`));
    };
    document.head.append(script);
  });
  return sdkLoads[provider];
}

/** Resolves to `null` when the person closes the popup. */
function requestGoogleToken(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const oauth = window.google?.accounts.oauth2;
    if (!oauth) throw new Error("Google login did not load");
    oauth
      .initTokenClient({
        client_id: CLIENT_IDS.google ?? "",
        scope: "openid email profile",
        callback: (response) => resolve(response.access_token ?? null),
        error_callback: ({ type }) =>
          type === "popup_closed" ? resolve(null) : reject(new Error(type)),
      })
      .requestAccessToken();
  });
}

async function getGoogleProfile(): Promise<SocialProfile | null> {
  const token = await requestGoogleToken();
  if (!token) return null;
  const response = await fetch(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!response.ok) throw new Error("Could not read the Google profile");
  const { sub, email, name } = await response.json();
  return { socialId: sub, socialType: "google", email, fullName: name };
}

function getFacebookProfile(): Promise<SocialProfile | null> {
  return new Promise((resolve, reject) => {
    const facebook = window.FB;
    if (!facebook) throw new Error("Facebook login did not load");
    facebook.login(
      ({ authResponse }) => {
        if (!authResponse) return resolve(null);
        facebook.api("/me", { fields: "id,name,email" }, (profile) => {
          if (!profile.id) {
            return reject(new Error("Could not read the Facebook profile"));
          }
          resolve({
            socialId: profile.id,
            socialType: "facebook",
            email: profile.email,
            fullName: profile.name,
          });
        });
      },
      { scope: "public_profile,email" },
    );
  });
}

/** Opens the provider's popup. Resolves to `null` when the person cancels. */
export async function getSocialProfile(
  provider: SocialProvider,
): Promise<SocialProfile | null> {
  await loadSocialSdk(provider);
  return provider === "google" ? getGoogleProfile() : getFacebookProfile();
}
