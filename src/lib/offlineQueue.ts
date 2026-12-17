/** Lightweight offline queue for rider actions (status + GPS). Survives refresh via localStorage. */

export type LocationPingBody = {
  lat: number;
  lng: number;
  accuracy?: number | null;
  order_id?: number | null;
  recorded_at?: string;
};

export type QueuedAction =
  | {
      id: string;
      type: "order_status";
      orderId: number | string;
      status: string;
      createdAt: string;
    }
  | {
      id: string;
      type: "location";
      body: LocationPingBody;
      createdAt: string;
    };

const KEY = "sw_rider_offline_queue";

function read(): QueuedAction[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as QueuedAction[]) : [];
  } catch {
    return [];
  }
}

function write(items: QueuedAction[]) {
  localStorage.setItem(KEY, JSON.stringify(items.slice(-80)));
}

export function enqueueStatus(orderId: number | string, status: string) {
  const items = read();
  items.push({
    id: `${Date.now()}-st`,
    type: "order_status",
    orderId,
    status,
    createdAt: new Date().toISOString(),
  });
  write(items);
}

export function enqueueLocation(body: LocationPingBody) {
  const items = read();
  items.push({
    id: `${Date.now()}-loc`,
    type: "location",
    body,
    createdAt: new Date().toISOString(),
  });
  write(items);
}

export function queueLength() {
  return read().length;
}

export async function flushQueue(handlers: {
  orderStatus: (orderId: number | string, status: string) => Promise<unknown>;
  location: (body: LocationPingBody) => Promise<unknown>;
}): Promise<{ flushed: number; remaining: number }> {
  const items = read();
  if (!items.length) return { flushed: 0, remaining: 0 };

  const remaining: QueuedAction[] = [];
  let flushed = 0;

  for (const item of items) {
    try {
      if (item.type === "order_status") {
        await handlers.orderStatus(item.orderId, item.status);
      } else {
        await handlers.location(item.body);
      }
      flushed++;
    } catch {
      remaining.push(item);
    }
  }

  write(remaining);
  return { flushed, remaining: remaining.length };
}
