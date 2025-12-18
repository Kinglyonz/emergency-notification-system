export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const APP_TITLE = "Emergency Notification System";

export const APP_LOGO = "/orus-logo.png";

// Emergency Notification System (ENS) - Rapid Communication with Representatives
export const APP_TAGLINE = "Rapid Communication with Your Representatives";

// Generate login URL at runtime so redirect URI reflects the current origin.
// Emergency Notification System (ENS): Rapid alert system for school district communication
export const getLoginUrl = () => {
  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
  const appId = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  const url = new URL(`${oauthPortalUrl}/app-auth`);
  url.searchParams.set("appId", appId);
  url.searchParams.set("redirectUri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("type", "signIn");

  return url.toString();
};
