import axios from "axios";
import { clearAuth, getAuthToken, TOKEN_KEY, USER_KEY } from "@/lib/authStorage";

export { TOKEN_KEY, USER_KEY };

const baseURL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

export const api = axios.create({
  baseURL,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = getAuthToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      !error.config?.url?.includes("/auth/login")
    ) {
      clearAuth();
      if (!window.location.pathname.startsWith("/login")) {
        window.location.assign("/login/");
      }
    }
    return Promise.reject(error);
  },
);

export const adminApi = {
  dashboard: () => api.get("/admin/dashboard").then((r) => r.data),
  units: () => api.get("/admin/units").then((r) => r.data),
  storeUnit: (body: unknown) => api.post("/admin/units", body).then((r) => r.data),
  items: () => api.get("/admin/items").then((r) => r.data),
  storeItem: (body: unknown) => api.post("/admin/items", body).then((r) => r.data),
  services: () => api.get("/admin/services").then((r) => r.data),
  storeService: (body: unknown) => api.post("/admin/services", body).then((r) => r.data),
  rates: () => api.get("/admin/rates").then((r) => r.data),
  storeRate: (body: unknown) => api.post("/admin/rates", body).then((r) => r.data),
  clients: () => api.get("/admin/clients").then((r) => r.data),
  storeClient: (body: unknown) => api.post("/admin/clients", body).then((r) => r.data),
  orders: () => api.get("/admin/orders").then((r) => r.data),
  updateOrder: (id: number | string, body: unknown) =>
    api.patch(`/admin/orders/${id}`, body).then((r) => r.data),
  plant: () => api.get("/admin/plant").then((r) => r.data),
  movePlant: (id: number | string, body: unknown) =>
    api.post(`/admin/plant/${id}/move`, body).then((r) => r.data),
  employees: () => api.get("/admin/employees").then((r) => r.data),
  storeEmployee: (body: unknown) => api.post("/admin/employees", body).then((r) => r.data),
  labourSheet: (date: string) =>
    api.get("/admin/labour/sheet", { params: { date } }).then((r) => r.data),
  saveAttendance: (body: unknown) =>
    api.post("/admin/labour/attendance", body).then((r) => r.data),
  saveAdvance: (body: unknown) => api.post("/admin/labour/advance", body).then((r) => r.data),
  nominatePay: (body: unknown) => api.post("/admin/labour/nominate", body).then((r) => r.data),
  accounts: () => api.get("/admin/accounts").then((r) => r.data),
  settlements: () => api.get("/admin/settlements").then((r) => r.data),
  storeSettlement: (body: unknown) =>
    api.post("/admin/settlements", body).then((r) => r.data),
  settings: () => api.get("/admin/settings").then((r) => r.data),
  updateSettings: (body: unknown) => api.put("/admin/settings", body).then((r) => r.data),
  riderLocations: () => api.get("/admin/rider-locations").then((r) => r.data),
  menus: () => api.get("/admin/menus").then((r) => r.data),
  storeMenu: (body: unknown) => api.post("/admin/menus", body).then((r) => r.data),
  destroyMenu: (id: number | string) =>
    api.delete(`/admin/menus/${id}`).then((r) => r.data),
  syncMenuRole: (body: unknown) =>
    api.post("/admin/menus/sync-role", body).then((r) => r.data),
  serverHealth: () => api.get("/admin/server-health").then((r) => r.data),
  applyMigrations: () =>
    api.post("/admin/server-health/migrate", { confirm: true }).then((r) => r.data),
};

export type MediaPurpose =
  | "weight_photo"
  | "item_image"
  | "service_icon"
  | "brand_logo_light"
  | "brand_logo_dark"
  | "brand_favicon"
  | "other";

/** Secure image upload (jpg/png/webp/ico, max 5MB). Returns public URL. */
export async function uploadMedia(file: File, purpose: MediaPurpose = "other") {
  const body = new FormData();
  body.append("file", file);
  body.append("purpose", purpose);
  const { data } = await api.post("/media/upload", body, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data as { url: string; path: string; purpose: string };
}

export const riderApi = {
  fetchRunSheet: async () => {
    const { data } = await api.get("/rider/run-sheet");
    return data.tasks ?? [];
  },
  updateOrderStatus: async (orderId: number | string, status: string) => {
    const { data } = await api.post(`/orders/${orderId}/status`, { status });
    return data;
  },
  collectPayment: async (orderId: number | string, body: unknown) => {
    const { data } = await api.post(`/rider/orders/${orderId}/collect`, body);
    return data;
  },
  fetchUpiQr: async (orderId: number | string) => {
    const { data } = await api.post("/payments/upi-qr", { order_id: orderId });
    return data;
  },
  registerDevice: async (token: string, platform: "android" | "ios" | "web" = "android") => {
    const { data } = await api.post("/devices/register", { token, platform, app: "rider" });
    return data;
  },
  pingLocation: async (body: {
    lat: number;
    lng: number;
    accuracy?: number | null;
    order_id?: number | null;
    recorded_at?: string;
  }) => {
    const { data } = await api.post("/rider/location", body);
    return data;
  },
};

export const deviceApi = {
  latestRiderLocations: () => api.get("/admin/rider-locations").then((r) => r.data),
};
