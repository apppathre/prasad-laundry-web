/**
 * Thin bridge for Capacitor Android shell + browser/PWA fallbacks.
 * Safe to import in web-only builds — native modules load dynamically when present.
 */

import { WEB_APP_VERSION } from "@/lib/appVersion";

export type GeoPoint = {
  lat: number;
  lng: number;
  accuracy?: number | null;
  recorded_at?: string;
};

export type PushPayload = {
  order_id?: string;
  order_number?: string;
  status?: string;
  path?: string;
};

export function isNativeApp() {
  if (typeof window === "undefined") return false;
  const w = window as Window & { Capacitor?: { isNativePlatform?: () => boolean } };
  return !!w.Capacitor?.isNativePlatform?.();
}

export async function getNativeAppVersion(): Promise<string> {
  if (isNativeApp()) {
    try {
      const { App } = await import("@capacitor/app");
      const info = await App.getInfo();
      return info.version || WEB_APP_VERSION;
    } catch {
      /* fall through */
    }
  }
  return WEB_APP_VERSION;
}

export async function getCurrentPosition(): Promise<GeoPoint | null> {
  if (typeof window === "undefined") return null;

  if (isNativeApp()) {
    try {
      const { Geolocation } = await import("@capacitor/geolocation");
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
      });
      return {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        recorded_at: new Date().toISOString(),
      };
    } catch {
      /* fall through to browser */
    }
  }

  if (!("geolocation" in navigator)) return null;

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          recorded_at: new Date().toISOString(),
        }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 },
    );
  });
}

function parsePushData(data: Record<string, unknown> | undefined): PushPayload {
  if (!data) return {};
  return {
    order_id: data.order_id != null ? String(data.order_id) : undefined,
    order_number: data.order_number != null ? String(data.order_number) : undefined,
    status: data.status != null ? String(data.status) : undefined,
    path: data.path != null ? String(data.path) : undefined,
  };
}

/**
 * Register for FCM and wire tap / receive handlers.
 * Returns false when not in a native shell.
 */
export async function registerPushNotifications(
  onToken: (token: string) => void | Promise<void>,
  onOpen?: (payload: PushPayload) => void,
): Promise<boolean> {
  if (!isNativeApp()) return false;
  try {
    const { PushNotifications } = await import("@capacitor/push-notifications");
    const perm = await PushNotifications.requestPermissions();
    if (perm.receive !== "granted") return false;
    await PushNotifications.register();

    await PushNotifications.addListener("registration", (token) => {
      void onToken(token.value);
    });
    await PushNotifications.addListener("registrationError", () => {
      /* ignore */
    });

    await PushNotifications.addListener("pushNotificationReceived", () => {
      /* foreground — optional toast later */
    });

    await PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
      const payload = parsePushData(action.notification?.data as Record<string, unknown> | undefined);
      onOpen?.(payload);
    });

    return true;
  } catch {
    return false;
  }
}

export async function keepAwake(enable: boolean) {
  if (!isNativeApp()) return;
  try {
    const { KeepAwake } = await import("@capacitor-community/keep-awake");
    if (enable) await KeepAwake.keepAwake();
    else await KeepAwake.allowSleep();
  } catch {
    /* optional plugin */
  }
}
