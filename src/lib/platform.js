// True inside the Capacitor iOS/Android app, false on the website.
// Used to hide web-only payment UI (Apple requires In-App Purchase for digital subscriptions).
export const isNativeApp =
  typeof window !== 'undefined' && !!window.Capacitor?.isNativePlatform?.()
