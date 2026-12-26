export type BrandOption =
  | "Flipkart"
  | "Amazon"
  | "Nykaa"
  | "Myntra"
  | "Ajio"
  | "Meesho"
  | "Mama Earth"
  | "Savana"
  | "Cakes"
  | "Domino's"
  | "Emergency Courier Drop";

export type CakeFlavour =
  | "Black Forest"
  | "Pineapple"
  | "Strawberry"
  | "Blueberry";

export type OrderPaymentType = "Prepaid" | "Postpaid";

export type EmergencyItemCategory =
  | "Medicines / Medical"
  | "Urgent Documents / Keys"
  | "Important Parcel / Box"
  | "Other Urgent Item";

export type EmergencyUrgency =
  | "Immediate Dispatch (ASAP)"
  | "Within 1–2 Hours";

export type EmergencyPaymentHandling =
  | "Prepaid / No Cash Needed"
  | "Collect Cash at Drop"
  | "Pay at Pickup";

export type ParcelType = "Amazon / Flipkart" | "Domino's / Food" | "Other";

export type ParcelSize = "Small / Food" | "Medium Box" | "Heavy / Large";

export type PaymentStatus = "Unpaid" | "Screenshot Uploaded" | "Verified";

export type OrderStatus =
  | "Pending"
  | "Driver Assigned"
  | "Picked Up"
  | "Delivered";

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicleNumber: string;
  qrCodeUrl: string;
  isActive: boolean;
}

export interface Order {
  id: string;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  parcelType: ParcelType;
  pickupHub: string;
  parcelSize: ParcelSize;
  isPrepaid: boolean;
  codAmount: number;
  dropoffAddress: string;
  gpsLink?: string;
  deliveryFee: number;
  assignedDriverId?: string;
  paymentStatus: PaymentStatus;
  paymentProofUrl?: string;
  status: OrderStatus;
  createdAt: string;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  parcelType: ParcelType;
  pickupHub: string;
  parcelSize: ParcelSize;
  isPrepaid: boolean;
  codAmount: number;
  dropoffAddress: string;
  gpsLink?: string;
}

export type UpdateOrderInput = Partial<
  Pick<
    Order,
    | "assignedDriverId"
    | "paymentStatus"
    | "paymentProofUrl"
    | "status"
    | "codAmount"
    | "dropoffAddress"
    | "gpsLink"
  >
>;

export interface DeliveryDataAdapter {
  getOrders: () => Promise<Order[]>;
  getOrderById: (id: string) => Promise<Order | null>;
  searchOrders: (query: string) => Promise<Order[]>;
  createOrder: (input: CreateOrderInput) => Promise<Order>;
  updateOrder: (id: string, patch: UpdateOrderInput) => Promise<Order | null>;
  getDrivers: () => Promise<Driver[]>;
  getActiveDrivers: () => Promise<Driver[]>;
  getDriverById: (id: string) => Promise<Driver | null>;
  resetDemoData: () => Promise<void>;
}

/**
 * Single place to update the business WhatsApp / support phone number.
 * Change `WHATSAPP_LOCAL_NUMBER` here whenever you switch numbers.
 */
export const WHATSAPP_LOCAL_NUMBER = "9933018508";
export const WHATSAPP_COUNTRY_CODE = "91";
export const WHATSAPP_FULL_DIGITS = `${WHATSAPP_COUNTRY_CODE}${WHATSAPP_LOCAL_NUMBER}`;

export const SUPPORT_CONTACT = {
  serviceName: "HillDrop Express",
  tagline: "Online Order & Domino's Hill Pickup Service",
  phoneDisplay: "+91 99330 18508",
  phoneDigits: WHATSAPP_FULL_DIGITS,
  telHref: `tel:+${WHATSAPP_FULL_DIGITS}`,
  whatsappHref: `https://wa.me/${WHATSAPP_FULL_DIGITS}?text=${encodeURIComponent(
    "Hello! I need help with a delivery order."
  )}`,
} as const;

export const BRAND_OPTIONS: {
  value: BrandOption;
  label: string;
  hint: string;
}[] = [
  {
    value: "Flipkart",
    label: "Flipkart",
    hint: "Flipkart online shopping parcel",
  },
  {
    value: "Amazon",
    label: "Amazon",
    hint: "Amazon courier box or packet",
  },
  {
    value: "Nykaa",
    label: "Nykaa",
    hint: "Nykaa beauty & skincare order",
  },
  {
    value: "Myntra",
    label: "Myntra",
    hint: "Myntra clothing & fashion parcel",
  },
  {
    value: "Ajio",
    label: "Ajio",
    hint: "Ajio fashion & footwear parcel",
  },
  {
    value: "Meesho",
    label: "Meesho",
    hint: "Meesho online shopping & fashion parcel",
  },
  {
    value: "Mama Earth",
    label: "Mama Earth",
    hint: "Mama Earth personal care & wellness parcel",
  },
  {
    value: "Savana",
    label: "Savana",
    hint: "Savana fashion & accessories parcel",
  },
  {
    value: "Cakes",
    label: "Cakes",
    hint: "Fresh celebration & birthday cakes",
  },
  {
    value: "Domino's",
    label: "Domino's",
    hint: "Fresh Domino's pizza, sides, drinks & desserts",
  },
  {
    value: "Emergency Courier Drop",
    label: "Emergency Courier Drop",
    hint: "Priority pickup & drop for medicines, documents, keys, or urgent parcels",
  },
];

export const CAKE_FLAVOURS: readonly CakeFlavour[] = [
  "Black Forest",
  "Pineapple",
  "Strawberry",
  "Blueberry",
];

export const ECOMMERCE_BRAND_OPTIONS = BRAND_OPTIONS.filter(
  (opt) =>
    opt.value !== "Cakes" &&
    opt.value !== "Domino's" &&
    opt.value !== "Emergency Courier Drop"
);

export const EMERGENCY_ITEM_CATEGORIES: readonly EmergencyItemCategory[] = [
  "Medicines / Medical",
  "Urgent Documents / Keys",
  "Important Parcel / Box",
  "Other Urgent Item",
];

export const EMERGENCY_URGENCY_OPTIONS: readonly EmergencyUrgency[] = [
  "Immediate Dispatch (ASAP)",
  "Within 1–2 Hours",
];

export const EMERGENCY_PAYMENT_OPTIONS: readonly EmergencyPaymentHandling[] = [
  "Prepaid / No Cash Needed",
  "Collect Cash at Drop",
  "Pay at Pickup",
];

export const DELIVERY_AREAS: readonly string[] = [
  "Sahil niwas",
  "Saureni",
  "Chota singtam",
  "Tamla",
  "Daragoan",
  "Subba Goan",
  "Assam Lingzey Sr Sec Area",
  "Sicun area",
  "TRI area",
  "Zero Point",
  "Kadamtam",
  "Mandir Darah",
  "Khola Goan",
  "Gairi Goan",
  "Raja Kharka",
  "Pastenga",
];

export const PARCEL_SIZE_PRICING: Record<
  ParcelSize,
  {
    fee: number;
    weightHint: string;
    examples: string;
  }
> = {
  "Small / Food": {
    fee: 50,
    weightHint: "Up to 2 kg",
    examples: "Pizza box, cosmetics, small packet, clothes",
  },
  "Medium Box": {
    fee: 100,
    weightHint: "2 kg – 8 kg",
    examples: "Shoe box, groceries, kitchen items, electronics",
  },
  "Heavy / Large": {
    fee: 150,
    weightHint: "8 kg – 20 kg",
    examples: "Large cartons, appliances, bulk bags",
  },
};

export const PICKUP_HUBS: readonly string[] = [
  "Lower Mall Road Hub (Near Bus Stand)",
  "Valley Gate Petrol Pump Pickup Point",
  "Railway Foothill Counter (Gate 2)",
  "Domino's / Foothill Market Junction",
  "Highway Toll Plaza Delivery Bay",
];
