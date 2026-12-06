import {
  CreateOrderInput,
  DeliveryDataAdapter,
  Driver,
  Order,
  PARCEL_SIZE_PRICING,
  PICKUP_HUBS,
  UpdateOrderInput,
} from "@/types/delivery";

const STORAGE_KEYS = {
  ORDERS: "hilldrop_orders_v1",
  DRIVERS: "hilldrop_drivers_v1",
} as const;

/** Generates a clean inline SVG QR code placeholder as a data URI for offline/mock testing. */
function buildMockQrDataUri(label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
    <rect width="180" height="180" rx="12" fill="#FFFFFF" stroke="#0F172A" stroke-width="4"/>
    <rect x="18" y="18" width="42" height="42" fill="#0F172A"/>
    <rect x="26" y="26" width="26" height="26" fill="#FFFFFF"/>
    <rect x="33" y="33" width="12" height="12" fill="#0F172A"/>
    <rect x="120" y="18" width="42" height="42" fill="#0F172A"/>
    <rect x="128" y="26" width="26" height="26" fill="#FFFFFF"/>
    <rect x="135" y="33" width="12" height="12" fill="#0F172A"/>
    <rect x="18" y="120" width="42" height="42" fill="#0F172A"/>
    <rect x="26" y="128" width="26" height="26" fill="#FFFFFF"/>
    <rect x="33" y="135" width="12" height="12" fill="#0F172A"/>
    <rect x="74" y="24" width="12" height="12" fill="#0F172A"/>
    <rect x="94" y="36" width="14" height="14" fill="#0F172A"/>
    <rect x="74" y="74" width="32" height="32" rx="6" fill="#059669"/>
    <rect x="122" y="78" width="16" height="16" fill="#0F172A"/>
    <rect x="80" y="122" width="14" height="14" fill="#0F172A"/>
    <rect x="108" y="128" width="18" height="18" fill="#0F172A"/>
    <rect x="138" y="122" width="16" height="32" fill="#0F172A"/>
    <text x="90" y="170" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" fill="#0F172A">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SEED_DRIVERS: Driver[] = [
  {
    id: "drv-1",
    name: "Ramesh Thakur",
    phone: "9816011223",
    vehicleNumber: "HP-01-A-4821",
    qrCodeUrl: buildMockQrDataUri("UPI: RAMESH THAKUR"),
    isActive: true,
  },
  {
    id: "drv-2",
    name: "Vikram Negi",
    phone: "9816044556",
    vehicleNumber: "HP-01-B-7190",
    qrCodeUrl: buildMockQrDataUri("UPI: VIKRAM NEGI"),
    isActive: true,
  },
  {
    id: "drv-3",
    name: "Suresh Chauhan",
    phone: "9816077889",
    vehicleNumber: "HP-01-C-2055",
    qrCodeUrl: buildMockQrDataUri("UPI: SURESH CHAUHAN"),
    isActive: false,
  },
];

const SEED_ORDERS: Order[] = [
  {
    id: "ord-1042",
    trackingCode: "HL-1042",
    customerName: "Meera Devi",
    customerPhone: "9876543210",
    parcelType: "Amazon / Flipkart",
    pickupHub: PICKUP_HUBS[0],
    parcelSize: "Medium Box",
    isPrepaid: true,
    codAmount: 0,
    dropoffAddress: "Near Old Post Office, Upper Ridge Road, House No. 14",
    gpsLink: "https://maps.google.com/?q=31.1048,77.1734",
    deliveryFee: 100,
    assignedDriverId: "drv-1",
    paymentStatus: "Unpaid",
    status: "Driver Assigned",
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-1043",
    trackingCode: "HL-1043",
    customerName: "Anil Sharma",
    customerPhone: "9812345678",
    parcelType: "Domino's / Food",
    pickupHub: PICKUP_HUBS[3],
    parcelSize: "Small / Food",
    isPrepaid: false,
    codAmount: 480,
    dropoffAddress: "Pine View Cottage, Behind Kali Temple",
    deliveryFee: 50,
    assignedDriverId: "drv-2",
    paymentStatus: "Verified",
    status: "Picked Up",
    createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-1044",
    trackingCode: "HL-1044",
    customerName: "Kamla Verma",
    customerPhone: "9805012345",
    parcelType: "Other",
    pickupHub: PICKUP_HUBS[1],
    parcelSize: "Heavy / Large",
    isPrepaid: true,
    codAmount: 0,
    dropoffAddress: "Green Valley Apartments, Block B, Flat 3",
    deliveryFee: 150,
    paymentStatus: "Unpaid",
    status: "Pending",
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
  },
];

// In-memory fallback for SSR or restricted environments where localStorage is unavailable
let memoryOrders: Order[] = [...SEED_ORDERS];
let memoryDrivers: Driver[] = [...SEED_DRIVERS];

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readOrdersFromStorage(): Order[] {
  if (!isBrowser()) return [...memoryOrders];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(SEED_ORDERS));
      return [...SEED_ORDERS];
    }
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [...SEED_ORDERS];
  } catch {
    return [...memoryOrders];
  }
}

function writeOrdersToStorage(orders: Order[]): void {
  memoryOrders = [...orders];
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

function readDriversFromStorage(): Driver[] {
  if (!isBrowser()) return [...memoryDrivers];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.DRIVERS);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEYS.DRIVERS, JSON.stringify(SEED_DRIVERS));
      return [...SEED_DRIVERS];
    }
    const parsed = JSON.parse(raw) as Driver[];
    return Array.isArray(parsed) ? parsed : [...SEED_DRIVERS];
  } catch {
    return [...memoryDrivers];
  }
}

function generateNextTrackingCode(existingOrders: Order[]): string {
  let maxNumber = 1044;
  for (const order of existingOrders) {
    const match = order.trackingCode.match(/(\d{4,})$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNumber) {
        maxNumber = parsed;
      }
    }
  }
  return `HL-${maxNumber + 1}`;
}

function normalizePhone(input: string): string {
  return input.replace(/\D/g, "").slice(-10);
}

/**
 * LocalStorage-backed implementation of `DeliveryDataAdapter`.
 * Ready to be swapped for a Supabase adapter using the same async method signatures:
 * e.g., `const { data } = await supabase.from("orders").select("*")`
 */
export const localStorageAdapter: DeliveryDataAdapter = {
  async getOrders(): Promise<Order[]> {
    const orders = readOrdersFromStorage();
    return [...orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async getOrderById(id: string): Promise<Order | null> {
    const orders = readOrdersFromStorage();
    return orders.find((order) => order.id === id) ?? null;
  },

  async searchOrders(query: string): Promise<Order[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const orders = readOrdersFromStorage();
    const upperQuery = trimmed.toUpperCase();
    const digitsOnly = trimmed.replace(/\D/g, "");

    const matched = orders.filter((order) => {
      const codeUpper = order.trackingCode.toUpperCase();
      const fourDigitCode = codeUpper.replace(/^HL-/, "");
      const phoneDigits = normalizePhone(order.customerPhone);

      const matchesCode =
        codeUpper === upperQuery ||
        fourDigitCode === upperQuery ||
        (digitsOnly.length === 4 && fourDigitCode === digitsOnly);

      const matchesPhone =
        digitsOnly.length >= 6 && phoneDigits.includes(digitsOnly.slice(-10));

      return matchesCode || matchesPhone;
    });

    return matched.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const orders = readOrdersFromStorage();
    const trackingCode = generateNextTrackingCode(orders);
    const deliveryFee = PARCEL_SIZE_PRICING[input.parcelSize].fee;
    const cleanPhone = normalizePhone(input.customerPhone);
    const safeCodAmount = input.isPrepaid
      ? 0
      : Math.max(0, Math.round(Number(input.codAmount) || 0));

    const newOrder: Order = {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      trackingCode,
      customerName: input.customerName.trim(),
      customerPhone: cleanPhone,
      parcelType: input.parcelType,
      pickupHub: input.pickupHub,
      parcelSize: input.parcelSize,
      isPrepaid: input.isPrepaid,
      codAmount: safeCodAmount,
      dropoffAddress: input.dropoffAddress.trim(),
      gpsLink: input.gpsLink?.trim() ? input.gpsLink.trim() : undefined,
      deliveryFee,
      paymentStatus: "Unpaid",
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    const updatedOrders = [newOrder, ...orders];
    writeOrdersToStorage(updatedOrders);
    return newOrder;
  },

  async updateOrder(id: string, patch: UpdateOrderInput): Promise<Order | null> {
    const orders = readOrdersFromStorage();
    const index = orders.findIndex((order) => order.id === id);
    if (index === -1) return null;

    const updatedOrder: Order = {
      ...orders[index],
      ...patch,
    };
    const nextOrders = [...orders];
    nextOrders[index] = updatedOrder;
    writeOrdersToStorage(nextOrders);
    return updatedOrder;
  },

  async getDrivers(): Promise<Driver[]> {
    return readDriversFromStorage();
  },

  async getActiveDrivers(): Promise<Driver[]> {
    return readDriversFromStorage().filter((driver) => driver.isActive);
  },

  async getDriverById(id: string): Promise<Driver | null> {
    const drivers = readDriversFromStorage();
    return drivers.find((driver) => driver.id === id) ?? null;
  },

  async resetDemoData(): Promise<void> {
    memoryOrders = [...SEED_ORDERS];
    memoryDrivers = [...SEED_DRIVERS];
    if (!isBrowser()) return;
    window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(SEED_ORDERS));
    window.localStorage.setItem(STORAGE_KEYS.DRIVERS, JSON.stringify(SEED_DRIVERS));
  },
};

/**
 * Primary store export used by all UI components.
 * To migrate to Supabase, replace `localStorageAdapter` with `supabaseAdapter`.
 */
export const deliveryStore: DeliveryDataAdapter = localStorageAdapter;
