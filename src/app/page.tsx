"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Pizza,
  Plus,
  Search,
  Send,
  ShoppingBag,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { DominosItemImage } from "@/components/DominosItemImage";
import { DominosMenuModal } from "@/components/DominosMenuModal";
import {
  DOMINOS_CATEGORIES,
  DOMINOS_CRUST_OPTIONS,
  getDominosItemUnitPrice,
} from "@/data/dominosMenu";
import {
  BRAND_OPTIONS,
  BrandOption,
  DELIVERY_AREAS,
  EMERGENCY_ITEM_CATEGORIES,
  EMERGENCY_PAYMENT_OPTIONS,
  EMERGENCY_URGENCY_OPTIONS,
  EmergencyItemCategory,
  EmergencyPaymentHandling,
  EmergencyUrgency,
  OrderPaymentType,
  SUPPORT_CONTACT,
  WHATSAPP_FULL_DIGITS,
} from "@/types/delivery";

interface DominosOrderItem {
  id: string;
  categoryId: string;
  itemName: string;
  customItemName: string;
  size: string;
  crust: string;
  quantity: number;
}

const CUSTOM_ITEM_VALUE = "__CUSTOM__";
const TOTAL_DOMINOS_ITEMS = DOMINOS_CATEGORIES.reduce(
  (sum, category) => sum + category.items.length,
  0
);

function createDefaultDominosItem(): DominosOrderItem {
  const firstCategory = DOMINOS_CATEGORIES[0];
  return {
    id: `dom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    categoryId: firstCategory.id,
    itemName: firstCategory.items[0].name,
    customItemName: "",
    size: firstCategory.availableSizes[1] ?? firstCategory.availableSizes[0],
    crust: firstCategory.defaultCrust ?? DOMINOS_CRUST_OPTIONS[0],
    quantity: 1,
  };
}

export default function HomePage() {
  // Mobile 2-step navigation (1 = Order Details, 2 = Address & Send)
  const [step, setStep] = useState<1 | 2>(1);

  // Order Source & Details
  const [brand, setBrand] = useState<BrandOption>("Flipkart");

  // Non-Domino's Fields
  const [paymentType, setPaymentType] = useState<OrderPaymentType>("Prepaid");
  const [codAmountInput, setCodAmountInput] = useState("");
  const [parcelNote, setParcelNote] = useState("");

  // Domino's Fields
  const [dominosItems, setDominosItems] = useState<DominosOrderItem[]>([
    createDefaultDominosItem(),
  ]);
  const [dominosNotes, setDominosNotes] = useState("");
  const [menuModalItemId, setMenuModalItemId] = useState<string | null>(null);

  // Emergency Courier Drop Fields
  const [emergencyCategory, setEmergencyCategory] =
    useState<EmergencyItemCategory>(EMERGENCY_ITEM_CATEGORIES[0]);
  const [emergencyUrgency, setEmergencyUrgency] = useState<EmergencyUrgency>(
    EMERGENCY_URGENCY_OPTIONS[0]
  );
  const [emergencyPickupFrom, setEmergencyPickupFrom] = useState("");
  const [emergencyItemDetails, setEmergencyItemDetails] = useState("");
  const [emergencyPaymentHandling, setEmergencyPaymentHandling] =
    useState<EmergencyPaymentHandling>(EMERGENCY_PAYMENT_OPTIONS[0]);
  const [emergencyCashAmount, setEmergencyCashAmount] = useState("");
  const [emergencyReceiverInfo, setEmergencyReceiverInfo] = useState("");

  // Customer & Delivery Location
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryArea, setDeliveryArea] = useState<string>(DELIVERY_AREAS[0]);
  const [landmarkDetails, setLandmarkDetails] = useState("");
  const [gpsLink, setGpsLink] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Submission & Confirmation State
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedPayload, setSubmittedPayload] = useState<{
    message: string;
    whatsappUrl: string;
  } | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const isDominos = brand === "Domino's";
  const isEmergency = brand === "Emergency Courier Drop";
  const cleanPhonePreview = customerPhone.replace(/\D/g, "");

  function handleDominosCategoryChange(itemId: string, nextCategoryId: string) {
    const category =
      DOMINOS_CATEGORIES.find((c) => c.id === nextCategoryId) ??
      DOMINOS_CATEGORIES[0];
    setDominosItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              categoryId: category.id,
              itemName: category.items[0].name,
              customItemName: "",
              size: category.availableSizes[0],
              crust: category.hasSizeAndCrust
                ? category.defaultCrust ??
                  (item.crust || DOMINOS_CRUST_OPTIONS[0])
                : "",
            }
          : item
      )
    );
  }

  function handleSelectFromMenuModal(
    itemId: string,
    categoryId: string,
    itemName: string
  ) {
    const category =
      DOMINOS_CATEGORIES.find((c) => c.id === categoryId) ??
      DOMINOS_CATEGORIES[0];
    setDominosItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              categoryId: category.id,
              itemName,
              customItemName: "",
              size: category.availableSizes.includes(item.size)
                ? item.size
                : category.availableSizes[0],
              crust: category.hasSizeAndCrust
                ? category.defaultCrust ??
                  (item.crust || DOMINOS_CRUST_OPTIONS[0])
                : "",
            }
          : item
      )
    );
  }

  function updateDominosItem(
    itemId: string,
    patch: Partial<Omit<DominosOrderItem, "id">>
  ) {
    setDominosItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, ...patch } : item))
    );
  }

  function handleAddDominosItem() {
    setDominosItems((prev) => [...prev, createDefaultDominosItem()]);
  }

  function handleRemoveDominosItem(itemId: string) {
    setDominosItems((prev) =>
      prev.length > 1 ? prev.filter((item) => item.id !== itemId) : prev
    );
  }

  function handleShareGpsLocation() {
    setGpsError(null);

    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGpsError(
        "GPS is not supported on this phone. Area + landmark are enough."
      );
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        setGpsLink(`https://maps.google.com/?q=${lat},${lng}`);
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError(
            "Location is blocked. Allow it in browser settings or just add a landmark."
          );
        } else {
          setGpsError("Could not detect GPS right now. Please type a landmark.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function validateStepOne(): string | null {
    if (isDominos) {
      for (let i = 0; i < dominosItems.length; i++) {
        const entry = dominosItems[i];
        if (
          entry.itemName === CUSTOM_ITEM_VALUE &&
          entry.customItemName.trim().length < 2
        ) {
          return `Please type the item name for Domino's Item #${i + 1}.`;
        }
      }
    }

    if (isEmergency) {
      if (emergencyPickupFrom.trim().length < 3) {
        return "Please enter where our rider should pick up the urgent item.";
      }
      if (emergencyItemDetails.trim().length < 3) {
        return "Please describe what needs to be dropped urgently.";
      }
    }

    return null;
  }

  function validateStepTwo(): string | null {
    if (customerName.trim().length < 2) {
      return "Please enter your name so our rider knows who to ask for.";
    }
    if (cleanPhonePreview.length !== 10) {
      return "Please enter a valid 10-digit mobile or WhatsApp number.";
    }
    if (!deliveryArea.trim()) {
      return "Please select your delivery area.";
    }
    return null;
  }

  function handleNextStep() {
    setFormError(null);
    const error = validateStepOne();
    if (error) {
      setFormError(error);
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSwitchStep(target: 1 | 2) {
    setFormError(null);
    if (target === 2) {
      const error = validateStepOne();
      if (error) {
        setFormError(error);
        return;
      }
    }
    setStep(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getResolvedDominosSummaryLines() {
    return dominosItems.map((entry) => {
      const category = DOMINOS_CATEGORIES.find(
        (c) => c.id === entry.categoryId
      );
      const selectedMeta = category?.items.find(
        (m) => m.name === entry.itemName
      );
      const showSizeAndCrust =
        Boolean(category?.hasSizeAndCrust) &&
        !selectedMeta?.isFixedPriceFormat;
      const itemName =
        entry.itemName === CUSTOM_ITEM_VALUE
          ? entry.customItemName.trim() || "Custom Item"
          : entry.itemName;
      const unitPrice =
        entry.itemName === CUSTOM_ITEM_VALUE
          ? null
          : getDominosItemUnitPrice(
              entry.categoryId,
              entry.itemName,
              entry.size,
              entry.crust
            );
      const linePrice =
        unitPrice !== null ? Math.round(unitPrice * entry.quantity) : null;

      return {
        id: entry.id,
        quantity: entry.quantity,
        itemName,
        size: entry.size,
        crust: showSizeAndCrust ? entry.crust : "",
        categoryName: category?.name ?? "Menu",
        unitPrice,
        linePrice,
      };
    });
  }

  function buildWhatsAppMessage(): string {
    const lines: string[] = [];

    if (isDominos) {
      const resolvedItems = getResolvedDominosSummaryLines();
      const approxSum = resolvedItems.reduce(
        (sum, item) => sum + (item.linePrice ?? 0),
        0
      );
      const hasAnyUnpriced = resolvedItems.some(
        (item) => item.linePrice === null
      );

      lines.push("*NEW DOMINO'S ORDER REQUEST*");
      lines.push("*Order From:* Domino's");
      lines.push("");
      lines.push("*Domino's Items:*");
      resolvedItems.forEach((item, index) => {
        const crustPart = item.crust ? ` | Crust: ${item.crust}` : "";
        const pricePart =
          item.linePrice !== null ? ` ~ Approx. ₹${item.linePrice}` : "";
        lines.push(
          `${index + 1}. ${item.quantity}x ${item.itemName} (${item.size}${crustPart}) [${item.categoryName}]${pricePart}`
        );
      });
      if (approxSum > 0) {
        lines.push(
          `*Approx. Domino's Total:* ₹${approxSum}${
            hasAnyUnpriced ? " + custom/unpriced item" : ""
          } (Without delivery charges & GST)`
        );
      }
      if (dominosNotes.trim()) {
        lines.push(`*Extra Instructions:* ${dominosNotes.trim()}`);
      }
    } else if (isEmergency) {
      lines.push("*URGENT: EMERGENCY COURIER DROP*");
      lines.push(`*Priority:* ${emergencyUrgency}`);
      lines.push(`*Item Category:* ${emergencyCategory}`);
      lines.push(`*Item Details:* ${emergencyItemDetails.trim()}`);
      lines.push(`*Pickup From:* ${emergencyPickupFrom.trim()}`);
      const cashClean = emergencyCashAmount.trim();
      const cashLine =
        emergencyPaymentHandling === "Prepaid / No Cash Needed"
          ? emergencyPaymentHandling
          : cashClean
          ? `${emergencyPaymentHandling} (₹${cashClean})`
          : emergencyPaymentHandling;
      lines.push(`*Cash Handling:* ${cashLine}`);
      if (emergencyReceiverInfo.trim()) {
        lines.push(`*Receiver Contact:* ${emergencyReceiverInfo.trim()}`);
      }
    } else {
      lines.push("*NEW ONLINE ORDER PICKUP REQUEST*");
      lines.push(`*Brand / Store:* ${brand}`);
      const codClean = codAmountInput.trim();
      const paymentLine =
        paymentType === "Prepaid"
          ? "Prepaid (Already Paid Online)"
          : codClean
          ? `Postpaid (Cash on Delivery - ₹${codClean})`
          : "Postpaid (Cash on Delivery)";
      lines.push(`*Payment Type:* ${paymentLine}`);
      if (parcelNote.trim()) {
        lines.push(`*Parcel Details / Note:* ${parcelNote.trim()}`);
      }
    }

    lines.push("");
    lines.push(
      `*${isEmergency ? "Booked By" : "Customer Name"}:* ${customerName.trim()}`
    );
    lines.push(`*Phone / WhatsApp:* ${cleanPhonePreview}`);
    lines.push(
      `*${isEmergency ? "Drop-off Area" : "Address Area"}:* ${deliveryArea}`
    );
    if (landmarkDetails.trim()) {
      lines.push(`*House / Landmark:* ${landmarkDetails.trim()}`);
    }
    if (gpsLink) {
      lines.push(`*GPS Pin:* ${gpsLink}`);
    }

    return lines.join("\n");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const step1Err = validateStepOne();
    if (step1Err) {
      setStep(1);
      setFormError(step1Err);
      return;
    }

    const step2Err = validateStepTwo();
    if (step2Err) {
      setFormError(step2Err);
      return;
    }

    const message = buildWhatsAppMessage();
    const whatsappUrl = `https://wa.me/${WHATSAPP_FULL_DIGITS}?text=${encodeURIComponent(
      message
    )}`;

    setSubmittedPayload({ message, whatsappUrl });
    setCopiedMessage(false);

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleResetForm() {
    setSubmittedPayload(null);
    setStep(1);
    setBrand("Flipkart");
    setPaymentType("Prepaid");
    setCodAmountInput("");
    setParcelNote("");
    setDominosItems([createDefaultDominosItem()]);
    setDominosNotes("");
    setMenuModalItemId(null);
    setEmergencyCategory(EMERGENCY_ITEM_CATEGORIES[0]);
    setEmergencyUrgency(EMERGENCY_URGENCY_OPTIONS[0]);
    setEmergencyPickupFrom("");
    setEmergencyItemDetails("");
    setEmergencyPaymentHandling(EMERGENCY_PAYMENT_OPTIONS[0]);
    setEmergencyCashAmount("");
    setEmergencyReceiverInfo("");
    setCustomerName("");
    setCustomerPhone("");
    setDeliveryArea(DELIVERY_AREAS[0]);
    setLandmarkDetails("");
    setGpsLink("");
    setGpsError(null);
    setFormError(null);
  }

  async function handleCopyMessage(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  const resolvedDominosPreview = getResolvedDominosSummaryLines();
  const dominosApproxTotal = resolvedDominosPreview.reduce(
    (sum, item) => sum + (item.linePrice ?? 0),
    0
  );
  const hasUnpricedDominosItem = resolvedDominosPreview.some(
    (item) => item.linePrice === null
  );

  const compactOrderPreview = isDominos
    ? `${resolvedDominosPreview
        .map((i) => `${i.quantity}x ${i.itemName} (${i.size})`)
        .join(", ")}`
    : isEmergency
    ? `${emergencyItemDetails.trim() || emergencyCategory} · From ${
        emergencyPickupFrom.trim() || "Pickup"
      }`
    : `${brand} · ${paymentType}${
        paymentType === "Postpaid" && codAmountInput.trim()
          ? ` (₹${codAmountInput.trim()})`
          : ""
      }`;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-[#F8FAFC] text-[#0F172A] sm:border-x sm:border-[#E2E8F0] sm:shadow-sm">
      {/* Compact Sticky Mobile Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 px-4 py-2.5 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="HillDrop Express logo"
              className="h-11 w-11 shrink-0 rounded-xl border border-[#E2E8F0] bg-white object-contain p-0.5"
            />
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold leading-tight text-[#0F172A]">
                {SUPPORT_CONTACT.serviceName}
              </h1>
              <p className="truncate text-sm font-semibold text-[#047857]">
                Assam Lingzey &amp; Nearby
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={SUPPORT_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Support"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-[#E2E8F0] bg-white px-3 text-base font-bold text-[#0F172A] active:scale-[0.98]"
            >
              <MessageCircle
                className="h-5 w-5 text-[#059669]"
                aria-hidden="true"
              />
              <span>Help</span>
            </a>
            <a
              href={SUPPORT_CONTACT.telHref}
              aria-label={`Call ${SUPPORT_CONTACT.phoneDisplay}`}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#059669] px-3.5 text-base font-bold text-white shadow-sm active:scale-[0.98]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      {submittedPayload ? (
        <main className="flex-1 px-4 py-5">
          <section
            aria-live="polite"
            className="rounded-2xl border-2 border-[#E2E8F0] bg-white p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#059669]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-[#047857]">
                  Ready to Send
                </p>
                <h2 className="text-xl font-extrabold text-[#0F172A]">
                  Order Prepared for WhatsApp
                </h2>
              </div>
            </div>

            <p className="mt-3 text-base text-[#475569]">
              Tap below if WhatsApp didn&apos;t open automatically to{" "}
              <strong className="tabular-nums text-[#0F172A]">
                {SUPPORT_CONTACT.phoneDisplay}
              </strong>
              .
            </p>

            <a
              href={submittedPayload.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 py-3 text-lg font-extrabold text-white shadow-sm active:scale-[0.99]"
            >
              <MessageCircle className="h-6 w-6" aria-hidden="true" />
              <span>Open WhatsApp &amp; Send</span>
            </a>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopyMessage(submittedPayload.message)}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border-2 border-[#E2E8F0] bg-white px-3 py-2 text-base font-bold text-[#0F172A]"
              >
                {copiedMessage ? (
                  <>
                    <Check
                      className="h-5 w-5 text-[#059669]"
                      aria-hidden="true"
                    />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-5 w-5" aria-hidden="true" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetForm}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-base font-bold text-[#0F172A]"
              >
                <Package className="h-5 w-5" aria-hidden="true" />
                <span>New Order</span>
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <p className="mb-1.5 text-sm font-bold uppercase tracking-wide text-[#475569]">
                Message Preview
              </p>
              <pre className="whitespace-pre-wrap break-words font-sans text-base leading-relaxed text-[#334155]">
                {submittedPayload.message}
              </pre>
            </div>
          </section>
        </main>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col"
        >
          {/* Compact 2-Step Switcher Bar */}
          <div className="border-b border-[#E2E8F0] bg-white px-4 py-2.5">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F1F5F9] p-1">
              <button
                type="button"
                onClick={() => handleSwitchStep(1)}
                className={`min-h-[42px] rounded-lg px-3 py-1.5 text-base font-extrabold transition-all ${
                  step === 1
                    ? "bg-white text-[#0F172A] shadow-sm"
                    : "text-[#475569]"
                }`}
              >
                1. Order Details
              </button>
              <button
                type="button"
                onClick={() => handleSwitchStep(2)}
                className={`min-h-[42px] rounded-lg px-3 py-1.5 text-base font-extrabold transition-all ${
                  step === 2
                    ? "bg-white text-[#0F172A] shadow-sm"
                    : "text-[#475569]"
                }`}
              >
                2. Address &amp; Send
              </button>
            </div>
          </div>

          {/* Step Content (Fits cleanly on mobile screen with minimal scrolling) */}
          <main className="flex-1 px-4 py-4 pb-6">
            {step === 1 ? (
              <div className="space-y-4">
                {/* Brand / Service Selector Card */}
                <section className="min-w-0 overflow-hidden rounded-2xl border-2 border-[#E2E8F0] bg-white p-4 shadow-sm">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <label
                      htmlFor="brand-select"
                      className="flex items-center gap-2 text-lg font-extrabold text-[#0F172A]"
                    >
                      {isDominos ? (
                        <Pizza
                          className="h-5 w-5 text-[#059669]"
                          aria-hidden="true"
                        />
                      ) : isEmergency ? (
                        <Zap
                          className="h-5 w-5 text-[#D97706]"
                          aria-hidden="true"
                        />
                      ) : (
                        <ShoppingBag
                          className="h-5 w-5 text-[#059669]"
                          aria-hidden="true"
                        />
                      )}
                      <span>Select Store / Service</span>
                    </label>

                    {!isDominos && (
                      <button
                        type="button"
                        onClick={() => {
                          setBrand("Domino's");
                          setFormError(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-sm font-bold text-[#047857] shadow-sm active:scale-[0.98]"
                      >
                        <Pizza className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Order Domino&apos;s</span>
                      </button>
                    )}
                  </div>

                  <select
                    id="brand-select"
                    value={brand}
                    onChange={(e) => {
                      setBrand(e.target.value as BrandOption);
                      setFormError(null);
                    }}
                    className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-lg font-bold text-[#0F172A] focus:border-[#059669] focus:bg-white"
                  >
                    {BRAND_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  {/* Conditional Forms Inside Same Compact Card */}
                  {isDominos ? (
                    <div className="mt-4 space-y-3 border-t border-[#E2E8F0] pt-4">
                      {dominosItems.map((entry, idx) => {
                        const currentCategory =
                          DOMINOS_CATEGORIES.find(
                            (c) => c.id === entry.categoryId
                          ) ?? DOMINOS_CATEGORIES[0];

                        return (
                          <div
                            key={entry.id}
                            className="min-w-0 space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-base font-extrabold text-[#0F172A]">
                                Domino&apos;s Item #{idx + 1}
                              </span>
                              {dominosItems.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveDominosItem(entry.id)
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-bold text-[#B45309] hover:bg-[#FFFBEB]"
                                >
                                  <Trash2
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>

                            {/* Category & Item stacked cleanly */}
                            <div className="space-y-2.5">
                              <div>
                                <label
                                  htmlFor={`dom-cat-${entry.id}`}
                                  className="mb-1 block text-base font-bold text-[#0F172A]"
                                >
                                  Category
                                </label>
                                <select
                                  id={`dom-cat-${entry.id}`}
                                  value={entry.categoryId}
                                  onChange={(e) =>
                                    handleDominosCategoryChange(
                                      entry.id,
                                      e.target.value
                                    )
                                  }
                                  className="min-h-[48px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-3 py-2 text-base font-semibold text-[#0F172A] focus:border-[#059669]"
                                >
                                  {DOMINOS_CATEGORIES.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                      {cat.name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <div className="mb-1 flex items-center justify-between gap-2">
                                  <label
                                    htmlFor={`dom-item-${entry.id}`}
                                    className="text-base font-bold text-[#0F172A]"
                                  >
                                    {currentCategory.hasSizeAndCrust
                                      ? "Pizza / Item"
                                      : "Item"}
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => setMenuModalItemId(entry.id)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-sm font-bold text-[#047857]"
                                  >
                                    <Search
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    <span>All {TOTAL_DOMINOS_ITEMS} Photos</span>
                                  </button>
                                </div>

                                {/* Selected Domino's Item Card with Photo & Live Approx Price */}
                                {(() => {
                                  const selectedMeta =
                                    currentCategory.items.find(
                                      (m) => m.name === entry.itemName
                                    );
                                  const unitPrice =
                                    entry.itemName === CUSTOM_ITEM_VALUE
                                      ? null
                                      : getDominosItemUnitPrice(
                                          entry.categoryId,
                                          entry.itemName,
                                          entry.size,
                                          entry.crust
                                        );
                                  const linePrice =
                                    unitPrice !== null
                                      ? Math.round(unitPrice * entry.quantity)
                                      : null;
                                  return (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setMenuModalItemId(entry.id)
                                      }
                                      className="mb-2.5 flex w-full items-center gap-3 rounded-xl border-2 border-[#059669] bg-white p-2 text-left shadow-sm active:scale-[0.99]"
                                    >
                                      <DominosItemImage
                                        src={selectedMeta?.imageUrl ?? ""}
                                        alt={
                                          selectedMeta?.name ??
                                          "Custom Domino's Item"
                                        }
                                        isVeg={selectedMeta?.isVeg ?? true}
                                        showDietaryBadge={Boolean(selectedMeta)}
                                        className="h-16 w-16 rounded-lg"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <p className="line-clamp-2 text-base font-extrabold leading-snug text-[#0F172A]">
                                          {entry.itemName === CUSTOM_ITEM_VALUE
                                            ? entry.customItemName.trim() ||
                                              "Custom Item (Type below)"
                                            : entry.itemName}
                                        </p>
                                        <div className="mt-0.5 flex flex-wrap items-center justify-between gap-1">
                                          <span className="text-sm font-extrabold tabular-nums text-[#047857]">
                                            {linePrice !== null
                                              ? `Approx. ₹${linePrice}`
                                              : "Price on WhatsApp"}
                                          </span>
                                          <span className="text-xs font-semibold text-[#475569]">
                                            Tap to change
                                          </span>
                                        </div>
                                      </div>
                                    </button>
                                  );
                                })()}

                                {/* 1-Tap Horizontal Swipeable Photo Strip for this Category */}
                                <div className="no-scrollbar mb-2 flex gap-2 overflow-x-auto pb-1">
                                  {currentCategory.items.map((menuItem, mIdx) => {
                                    const active =
                                      entry.itemName === menuItem.name;
                                    return (
                                      <button
                                        key={`${currentCategory.id}-${menuItem.name}-${mIdx}`}
                                        type="button"
                                        onClick={() =>
                                          updateDominosItem(entry.id, {
                                            itemName: menuItem.name,
                                            customItemName: "",
                                          })
                                        }
                                        className={`flex w-24 shrink-0 flex-col overflow-hidden rounded-xl border-2 bg-white text-left transition-all active:scale-[0.97] ${
                                          active
                                            ? "border-[#059669] ring-2 ring-[#059669]/20"
                                            : "border-[#E2E8F0]"
                                        }`}
                                      >
                                        <DominosItemImage
                                          src={menuItem.imageUrl}
                                          alt={menuItem.name}
                                          isVeg={menuItem.isVeg}
                                          showDietaryBadge
                                          className="h-16 w-full"
                                        />
                                        <div className="flex flex-1 flex-col justify-between px-1.5 py-1">
                                          <span className="line-clamp-2 text-xs font-bold leading-tight text-[#0F172A]">
                                            {menuItem.name}
                                          </span>
                                          {menuItem.basePrice !== null && (
                                            <span className="mt-0.5 text-xs font-extrabold tabular-nums text-[#047857]">
                                              ₹{Math.round(menuItem.basePrice)}
                                            </span>
                                          )}
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Accessible Select Fallback */}
                                <select
                                  id={`dom-item-${entry.id}`}
                                  value={entry.itemName}
                                  onChange={(e) =>
                                    updateDominosItem(entry.id, {
                                      itemName: e.target.value,
                                    })
                                  }
                                  className="min-h-[46px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-3 py-2 text-base font-semibold text-[#0F172A] focus:border-[#059669]"
                                >
                                  {currentCategory.items.map(
                                    (menuItem, mIdx) => (
                                      <option
                                        key={`${currentCategory.id}-opt-${menuItem.name}-${mIdx}`}
                                        value={menuItem.name}
                                      >
                                        {menuItem.isVeg ? "🟢 " : "🔴 "}
                                        {menuItem.name}
                                        {menuItem.basePrice !== null
                                          ? ` (~₹${Math.round(
                                              menuItem.basePrice
                                            )})`
                                          : ""}
                                      </option>
                                    )
                                  )}
                                  <option value={CUSTOM_ITEM_VALUE}>
                                    Other (Type item manually)
                                  </option>
                                </select>
                              </div>

                              {entry.itemName === CUSTOM_ITEM_VALUE && (
                                <input
                                  type="text"
                                  value={entry.customItemName}
                                  onChange={(e) =>
                                    updateDominosItem(entry.id, {
                                      customItemName: e.target.value,
                                    })
                                  }
                                  placeholder="Type exact Domino's item name"
                                  className="min-h-[48px] w-full rounded-xl border-2 border-[#059669] bg-white px-3.5 py-2 text-base font-medium text-[#0F172A] placeholder:text-[#64748B]"
                                />
                              )}

                              {/* Size + Quantity Side-by-Side to save vertical mobile space */}
                              {(() => {
                                const selectedMeta =
                                  currentCategory.items.find(
                                    (m) => m.name === entry.itemName
                                  );
                                const showSizeAndCrust =
                                  currentCategory.hasSizeAndCrust &&
                                  !selectedMeta?.isFixedPriceFormat;
                                const isLargeSize = entry.size
                                  .toLowerCase()
                                  .includes("large");

                                return (
                                  <>
                                    <div className="grid grid-cols-5 gap-2.5">
                                      <div className="col-span-3">
                                        <label
                                          htmlFor={`dom-size-${entry.id}`}
                                          className="mb-1 block text-base font-bold text-[#0F172A]"
                                        >
                                          Size
                                        </label>
                                        {showSizeAndCrust ? (
                                          <select
                                            id={`dom-size-${entry.id}`}
                                            value={entry.size}
                                            onChange={(e) => {
                                              const nextSize = e.target.value;
                                              const nextIsLarge = nextSize
                                                .toLowerCase()
                                                .includes("large");
                                              updateDominosItem(entry.id, {
                                                size: nextSize,
                                                ...(nextIsLarge
                                                  ? {
                                                      crust:
                                                        DOMINOS_CRUST_OPTIONS[0],
                                                    }
                                                  : {}),
                                              });
                                            }}
                                            className="min-h-[48px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-2.5 py-2 text-base font-semibold text-[#0F172A] focus:border-[#059669]"
                                          >
                                            {currentCategory.availableSizes.map(
                                              (sz) => (
                                                <option key={sz} value={sz}>
                                                  {sz}
                                                </option>
                                              )
                                            )}
                                          </select>
                                        ) : (
                                          <div className="flex min-h-[48px] items-center rounded-xl border-2 border-[#E2E8F0] bg-white px-3 py-2 text-sm font-bold text-[#475569]">
                                            {selectedMeta?.isFixedPriceFormat &&
                                            selectedMeta.name
                                              .toLowerCase()
                                              .includes("volcano")
                                              ? "Regular Plus (Cheese Volcano)"
                                              : currentCategory
                                                  .availableSizes[0] ??
                                                "Standard Pack"}
                                          </div>
                                        )}
                                      </div>

                                      <div className="col-span-2">
                                        <span className="mb-1 block text-base font-bold text-[#0F172A]">
                                          Qty
                                        </span>
                                        <div className="flex min-h-[48px] items-center justify-between rounded-xl border-2 border-[#E2E8F0] bg-white px-1">
                                          <button
                                            type="button"
                                            aria-label="Decrease quantity"
                                            onClick={() =>
                                              updateDominosItem(entry.id, {
                                                quantity: Math.max(
                                                  1,
                                                  entry.quantity - 1
                                                ),
                                              })
                                            }
                                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#0F172A]"
                                          >
                                            <Minus
                                              className="h-4 w-4"
                                              aria-hidden="true"
                                            />
                                          </button>
                                          <span className="text-lg font-extrabold tabular-nums text-[#0F172A]">
                                            {entry.quantity}
                                          </span>
                                          <button
                                            type="button"
                                            aria-label="Increase quantity"
                                            onClick={() =>
                                              updateDominosItem(entry.id, {
                                                quantity: Math.min(
                                                  20,
                                                  entry.quantity + 1
                                                ),
                                              })
                                            }
                                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#059669] text-white"
                                          >
                                            <Plus
                                              className="h-4 w-4"
                                              aria-hidden="true"
                                            />
                                          </button>
                                        </div>
                                      </div>
                                    </div>

                                    {showSizeAndCrust && (
                                      <div>
                                        <label
                                          htmlFor={`dom-crust-${entry.id}`}
                                          className="mb-1 block text-base font-bold text-[#0F172A]"
                                        >
                                          Crust
                                        </label>
                                        <select
                                          id={`dom-crust-${entry.id}`}
                                          value={
                                            isLargeSize
                                              ? DOMINOS_CRUST_OPTIONS[0]
                                              : entry.crust
                                          }
                                          disabled={isLargeSize}
                                          onChange={(e) =>
                                            updateDominosItem(entry.id, {
                                              crust: e.target.value,
                                            })
                                          }
                                          className="min-h-[48px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-3 py-2 text-base font-semibold text-[#0F172A] focus:border-[#059669] disabled:bg-[#F1F5F9] disabled:text-[#475569]"
                                        >
                                          {(isLargeSize
                                            ? [DOMINOS_CRUST_OPTIONS[0]]
                                            : DOMINOS_CRUST_OPTIONS
                                          ).map((crustOpt) => (
                                            <option
                                              key={crustOpt}
                                              value={crustOpt}
                                            >
                                              {crustOpt}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    )}
                                  </>
                                );
                              })()}
                            </div>
                          </div>
                        );
                      })}

                      <button
                        type="button"
                        onClick={handleAddDominosItem}
                        className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#CBD5E1] bg-white px-4 py-2 text-base font-bold text-[#0F172A] hover:border-[#059669]"
                      >
                        <Plus className="h-5 w-5" aria-hidden="true" />
                        <span>Add Another Domino&apos;s Item</span>
                      </button>

                      <input
                        id="dominos-notes-input"
                        type="text"
                        value={dominosNotes}
                        onChange={(e) => setDominosNotes(e.target.value)}
                        placeholder="Extra notes (optional, e.g. oregano)"
                        className="min-h-[48px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-base font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                      />

                      {/* Live Estimated Domino's Total + Small "Without Delivery Charges" Note */}
                      <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-base font-bold text-[#0F172A]">
                            Approx. Domino&apos;s Total
                          </span>
                          <span className="text-lg font-extrabold tabular-nums text-[#047857]">
                            {dominosApproxTotal > 0
                              ? `₹${dominosApproxTotal}${
                                  hasUnpricedDominosItem ? " +" : ""
                                }`
                              : "Confirmed on WhatsApp"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold leading-snug text-[#047857]">
                          Note: Approximate Domino&apos;s menu price only —
                          without delivery charges &amp; GST. Exact bill
                          confirmed on WhatsApp.
                        </p>
                      </div>
                    </div>
                  ) : isEmergency ? (
                    /* Emergency Courier Drop Compact Mobile Fields */
                    <div className="mt-4 space-y-3 border-t border-[#E2E8F0] pt-4">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label
                            htmlFor="emergency-category-select"
                            className="mb-1 block text-base font-bold text-[#0F172A]"
                          >
                            Item Type
                          </label>
                          <select
                            id="emergency-category-select"
                            value={emergencyCategory}
                            onChange={(e) =>
                              setEmergencyCategory(
                                e.target.value as EmergencyItemCategory
                              )
                            }
                            className="min-h-[48px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 text-base font-semibold text-[#0F172A] focus:border-[#059669]"
                          >
                            {EMERGENCY_ITEM_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="emergency-urgency-select"
                            className="mb-1 block text-base font-bold text-[#92400E]"
                          >
                            Urgency
                          </label>
                          <select
                            id="emergency-urgency-select"
                            value={emergencyUrgency}
                            onChange={(e) =>
                              setEmergencyUrgency(
                                e.target.value as EmergencyUrgency
                              )
                            }
                            className="min-h-[48px] w-full rounded-xl border-2 border-[#D97706] bg-[#FFFBEB] px-2.5 py-2 text-base font-bold text-[#92400E]"
                          >
                            {EMERGENCY_URGENCY_OPTIONS.map((urg) => (
                              <option key={urg} value={urg}>
                                {urg}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="emergency-pickup-input"
                          className="mb-1 block text-base font-bold text-[#0F172A]"
                        >
                          Pickup From (Required)
                        </label>
                        <input
                          id="emergency-pickup-input"
                          type="text"
                          value={emergencyPickupFrom}
                          onChange={(e) =>
                            setEmergencyPickupFrom(e.target.value)
                          }
                          placeholder="e.g., Singtam Pharmacy or Sahil niwas gate"
                          className="min-h-[50px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-base font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="emergency-details-input"
                          className="mb-1 block text-base font-bold text-[#0F172A]"
                        >
                          What Needs Urgent Drop? (Required)
                        </label>
                        <input
                          id="emergency-details-input"
                          type="text"
                          value={emergencyItemDetails}
                          onChange={(e) =>
                            setEmergencyItemDetails(e.target.value)
                          }
                          placeholder="e.g., Medicine bag, house keys, envelope"
                          className="min-h-[50px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-base font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="emergency-payment-select"
                            className="mb-1 block text-base font-bold text-[#0F172A]"
                          >
                            Cash Handling
                          </label>
                          <select
                            id="emergency-payment-select"
                            value={emergencyPaymentHandling}
                            onChange={(e) =>
                              setEmergencyPaymentHandling(
                                e.target.value as EmergencyPaymentHandling
                              )
                            }
                            className="min-h-[48px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-base font-semibold text-[#0F172A]"
                          >
                            {EMERGENCY_PAYMENT_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>

                        {emergencyPaymentHandling !==
                          "Prepaid / No Cash Needed" && (
                          <div>
                            <label
                              htmlFor="emergency-cash-input"
                              className="mb-1 block text-base font-bold text-[#92400E]"
                            >
                              Amount ₹ (Optional)
                            </label>
                            <input
                              id="emergency-cash-input"
                              type="number"
                              inputMode="numeric"
                              min={0}
                              value={emergencyCashAmount}
                              onChange={(e) =>
                                setEmergencyCashAmount(e.target.value)
                              }
                              placeholder="e.g., 500"
                              className="min-h-[48px] w-full rounded-xl border-2 border-[#D97706] bg-[#FFFBEB] px-3.5 py-2 text-base font-bold tabular-nums text-[#0F172A]"
                            />
                          </div>
                        )}
                      </div>

                      <input
                        id="emergency-receiver-input"
                        type="text"
                        value={emergencyReceiverInfo}
                        onChange={(e) =>
                          setEmergencyReceiverInfo(e.target.value)
                        }
                        placeholder="Receiver name & phone (optional if different)"
                        className="min-h-[48px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-base font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                      />
                    </div>
                  ) : (
                    /* Standard E-Commerce Brand (Flipkart, Amazon, Nykaa, Myntra, Ajio, Meesho) */
                    <div className="mt-4 space-y-3 border-t border-[#E2E8F0] pt-4">
                      <div>
                        <label
                          htmlFor="payment-type-select"
                          className="mb-1.5 block text-base font-bold text-[#0F172A]"
                        >
                          Is This {brand} Order Prepaid or Postpaid?
                        </label>
                        <select
                          id="payment-type-select"
                          value={paymentType}
                          onChange={(e) =>
                            setPaymentType(e.target.value as OrderPaymentType)
                          }
                          className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-lg font-bold text-[#0F172A] focus:border-[#059669] focus:bg-white"
                        >
                          <option value="Prepaid">
                            Prepaid (Already Paid Online)
                          </option>
                          <option value="Postpaid">
                            Postpaid (Cash on Delivery)
                          </option>
                        </select>
                      </div>

                      {paymentType === "Postpaid" && (
                        <div>
                          <label
                            htmlFor="cod-amount-input"
                            className="mb-1 block text-base font-bold text-[#92400E]"
                          >
                            COD Amount in ₹ (Optional)
                          </label>
                          <input
                            id="cod-amount-input"
                            type="number"
                            inputMode="numeric"
                            min={0}
                            value={codAmountInput}
                            onChange={(e) => setCodAmountInput(e.target.value)}
                            placeholder="e.g., 799"
                            className="min-h-[50px] w-full rounded-xl border-2 border-[#D97706] bg-[#FFFBEB] px-3.5 py-2 text-lg font-bold tabular-nums text-[#0F172A] placeholder:font-medium placeholder:text-[#94A3B8]"
                          />
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="parcel-note-input"
                          className="mb-1 block text-base font-bold text-[#0F172A]"
                        >
                          Parcel Note / Name on Box (Optional)
                        </label>
                        <input
                          id="parcel-note-input"
                          type="text"
                          value={parcelNote}
                          onChange={(e) => setParcelNote(e.target.value)}
                          placeholder="e.g., 1 shoe box under Kiran"
                          className="min-h-[50px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-base font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                        />
                      </div>
                    </div>
                  )}
                </section>
              </div>
            ) : (
              /* STEP 2: Address & Send */
              <div className="space-y-4">
                <section className="space-y-3.5 rounded-2xl border-2 border-[#E2E8F0] bg-white p-4 shadow-sm">
                  <div>
                    <label
                      htmlFor="customer-name-input"
                      className="mb-1 block text-base font-bold text-[#0F172A]"
                    >
                      Your Full Name
                    </label>
                    <input
                      id="customer-name-input"
                      type="text"
                      autoComplete="name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g., Pemba Sherpa"
                      className="min-h-[50px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-lg font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="customer-phone-input"
                      className="mb-1 block text-base font-bold text-[#0F172A]"
                    >
                      10-Digit Mobile / WhatsApp
                    </label>
                    <input
                      id="customer-phone-input"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      maxLength={10}
                      value={customerPhone}
                      onChange={(e) =>
                        setCustomerPhone(
                          e.target.value.replace(/\D/g, "").slice(0, 10)
                        )
                      }
                      placeholder="9876543210"
                      className="min-h-[50px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-lg font-bold tracking-wider tabular-nums text-[#0F172A] placeholder:font-medium placeholder:tracking-normal placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="address-area-select"
                      className="mb-1 block text-base font-bold text-[#0F172A]"
                    >
                      {isEmergency ? "Drop-off Area" : "Select Delivery Area"}
                    </label>
                    <select
                      id="address-area-select"
                      value={deliveryArea}
                      onChange={(e) => setDeliveryArea(e.target.value)}
                      className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-lg font-bold text-[#0F172A] focus:border-[#059669] focus:bg-white"
                    >
                      {DELIVERY_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="landmark-input"
                      className="mb-1 block text-base font-bold text-[#0F172A]"
                    >
                      House / Landmark (Optional)
                    </label>
                    <input
                      id="landmark-input"
                      type="text"
                      value={landmarkDetails}
                      onChange={(e) => setLandmarkDetails(e.target.value)}
                      placeholder="e.g., Near white gate, 2nd floor"
                      className="min-h-[50px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-base font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                    />
                  </div>

                  {/* Compact Single-Row GPS Share */}
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    {gpsLink ? (
                      <div className="flex items-center justify-between gap-2">
                        <a
                          href={gpsLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-base font-bold text-[#047857] underline"
                        >
                          <CheckCircle2
                            className="h-5 w-5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>GPS Pin Attached</span>
                          <ExternalLink
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </a>
                        <button
                          type="button"
                          onClick={() => setGpsLink("")}
                          aria-label="Remove GPS pin"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#475569] shadow-sm"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleShareGpsLocation}
                        disabled={isLocating}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#059669] bg-white px-4 py-2 text-base font-bold text-[#047857] active:scale-[0.99] disabled:opacity-60"
                      >
                        {isLocating ? (
                          <Loader2
                            className="h-5 w-5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <MapPin className="h-5 w-5" aria-hidden="true" />
                        )}
                        <span>
                          {isLocating
                            ? "Finding Location..."
                            : "Share Current GPS Pin (Optional)"}
                        </span>
                      </button>
                    )}

                    {gpsError && (
                      <p
                        role="alert"
                        className="mt-2 text-sm font-semibold text-[#B45309]"
                      >
                        {gpsError}
                      </p>
                    )}
                  </div>
                </section>

                {/* Compact Order Summary Strip */}
                <section className="rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 text-base">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#475569]">Order</span>
                    <span className="truncate font-bold text-[#0F172A]">
                      {compactOrderPreview}
                    </span>
                  </div>
                  {isDominos && dominosApproxTotal > 0 && (
                    <div className="mt-1.5 border-t border-[#F1F5F9] pt-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#475569]">
                          Approx. Menu Total
                        </span>
                        <span className="font-extrabold tabular-nums text-[#047857]">
                          ₹{dominosApproxTotal}
                          {hasUnpricedDominosItem ? " +" : ""}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-[#64748B]">
                        Without delivery charges &amp; GST (confirmed on WhatsApp)
                      </p>
                    </div>
                  )}
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#475569]">Area</span>
                    <span className="font-bold text-[#0F172A]">
                      {deliveryArea}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#475569]">
                      WhatsApp
                    </span>
                    <span className="font-extrabold tabular-nums text-[#059669]">
                      {SUPPORT_CONTACT.phoneDisplay}
                    </span>
                  </div>
                </section>
              </div>
            )}
          </main>

          {/* Sticky Thumb-Friendly Bottom Action Bar */}
          <div className="sticky bottom-0 z-30 border-t-2 border-[#E2E8F0] bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
            {formError && (
              <div
                role="alert"
                className="mb-2.5 flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-base font-bold text-[#92400E]"
              >
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]"
                  aria-hidden="true"
                />
                <span>{formError}</span>
              </div>
            )}

            {step === 1 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 py-3 text-lg font-extrabold text-white shadow-sm active:scale-[0.99]"
              >
                <span>Next: Delivery Address</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSwitchStep(1)}
                  className="inline-flex min-h-[54px] items-center justify-center gap-1.5 rounded-xl border-2 border-[#E2E8F0] bg-white px-4 py-3 text-base font-bold text-[#0F172A] active:scale-[0.99]"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 py-3 text-lg font-extrabold text-white shadow-sm active:scale-[0.99]"
                >
                  <Send className="h-5 w-5" aria-hidden="true" />
                  <span>Send on WhatsApp</span>
                </button>
              </div>
            )}
          </div>
        </form>
      )}

      {/* Visual Mobile Bottom-Sheet Menu Picker */}
      {(() => {
        const activeModalItem = menuModalItemId
          ? dominosItems.find((i) => i.id === menuModalItemId)
          : null;
        if (!activeModalItem) return null;
        return (
          <DominosMenuModal
            key={`${activeModalItem.id}-${activeModalItem.categoryId}`}
            isOpen
            initialCategoryId={activeModalItem.categoryId}
            selectedItemName={activeModalItem.itemName}
            onSelectItem={(categoryId, itemName) =>
              handleSelectFromMenuModal(
                activeModalItem.id,
                categoryId,
                itemName
              )
            }
            onSelectCustom={() =>
              updateDominosItem(activeModalItem.id, {
                itemName: CUSTOM_ITEM_VALUE,
              })
            }
            onClose={() => setMenuModalItemId(null)}
          />
        );
      })()}
    </div>
  );
}
