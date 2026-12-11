"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronRight,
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
  Send,
  ShoppingBag,
  Trash2,
  Zap,
} from "lucide-react";
import {
  DOMINOS_CATEGORIES,
  DOMINOS_CRUST_OPTIONS,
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

function createDefaultDominosItem(): DominosOrderItem {
  const firstCategory = DOMINOS_CATEGORIES[0];
  return {
    id: `dom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    categoryId: firstCategory.id,
    itemName: firstCategory.items[0],
    customItemName: "",
    size: firstCategory.availableSizes[1] ?? firstCategory.availableSizes[0],
    crust: DOMINOS_CRUST_OPTIONS[0],
    quantity: 1,
  };
}

export default function HomePage() {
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
  const selectedBrandInfo = BRAND_OPTIONS.find((b) => b.value === brand);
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
              itemName: category.items[0],
              customItemName: "",
              size: category.availableSizes[0],
              crust: category.hasSizeAndCrust
                ? item.crust || DOMINOS_CRUST_OPTIONS[0]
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
        "GPS is not supported on this device. Your selected area and landmark are enough."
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
            "Location permission is blocked in your browser. Allow it in site settings, or just add a house landmark above."
          );
        } else {
          setGpsError(
            "Unable to detect GPS right now. Please add your landmark above."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function validateForm(): string | null {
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
        return "Please describe what needs to be dropped urgently (e.g., medicines, keys, documents).";
      }
    }

    if (customerName.trim().length < 2) {
      return "Please enter your full name so our rider knows who to ask for.";
    }

    if (cleanPhonePreview.length !== 10) {
      return "Please enter a valid 10-digit mobile or WhatsApp number.";
    }

    if (!deliveryArea.trim()) {
      return "Please select your delivery area from the address dropdown.";
    }

    return null;
  }

  function getResolvedDominosSummaryLines() {
    return dominosItems.map((entry) => {
      const category = DOMINOS_CATEGORIES.find(
        (c) => c.id === entry.categoryId
      );
      const itemName =
        entry.itemName === CUSTOM_ITEM_VALUE
          ? entry.customItemName.trim() || "Custom Item"
          : entry.itemName;
      return {
        id: entry.id,
        quantity: entry.quantity,
        itemName,
        size: entry.size,
        crust: category?.hasSizeAndCrust ? entry.crust : "",
        categoryName: category?.name ?? "Menu",
      };
    });
  }

  function buildWhatsAppMessage(): string {
    const lines: string[] = [];

    if (isDominos) {
      lines.push("*NEW DOMINO'S ORDER REQUEST*");
      lines.push("*Order From:* Domino's");
      lines.push("");
      lines.push("*Domino's Items:*");
      getResolvedDominosSummaryLines().forEach((item, index) => {
        const crustPart = item.crust ? ` | Crust: ${item.crust}` : "";
        lines.push(
          `${index + 1}. ${item.quantity}x ${item.itemName} (${item.size}${crustPart}) [${item.categoryName}]`
        );
      });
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

    const error = validateForm();
    if (error) {
      setFormError(error);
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
    setBrand("Flipkart");
    setPaymentType("Prepaid");
    setCodAmountInput("");
    setParcelNote("");
    setDominosItems([createDefaultDominosItem()]);
    setDominosNotes("");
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Sticky SaaS Top Navigation */}
      <header className="sticky top-0 z-30 border-b-2 border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.jpg"
              alt="HillDrop Express logo"
              className="h-14 w-14 shrink-0 rounded-xl border border-[#E2E8F0] bg-white object-contain p-0.5 shadow-sm sm:h-16 sm:w-16"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-2xl">
                  {SUPPORT_CONTACT.serviceName}
                </h1>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-0.5 text-sm font-bold text-[#047857]">
                  <span className="h-2 w-2 rounded-full bg-[#059669]" />
                  Assam Lingzey
                </span>
              </div>
              <p className="text-lg text-[#475569]">
                {SUPPORT_CONTACT.tagline}
              </p>
            </div>
          </div>

          {/* 1-Tap Support Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={SUPPORT_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-white px-4 py-2.5 text-lg font-bold text-[#0F172A] transition-colors hover:border-[#059669] hover:bg-[#ECFDF5] hover:text-[#047857]"
            >
              <MessageCircle
                className="h-5 w-5 shrink-0 text-[#059669]"
                aria-hidden="true"
              />
              <span>WhatsApp Help</span>
            </a>
            <a
              href={SUPPORT_CONTACT.telHref}
              aria-label={`Call Support ${SUPPORT_CONTACT.phoneDisplay}`}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-lg font-bold text-white shadow-sm transition-colors hover:bg-[#047857]"
            >
              <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">{SUPPORT_CONTACT.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        {submittedPayload ? (
          /* Refined Order Dispatch Confirmation Screen */
          <section
            aria-live="polite"
            className="mx-auto max-w-3xl rounded-2xl border-2 border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-10"
          >
            <div className="flex flex-col items-start gap-4 border-b-2 border-[#E2E8F0] pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#059669]">
                  <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-[#ECFDF5] px-3 py-0.5 text-sm font-bold uppercase tracking-wider text-[#047857]">
                    Ready to Send
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
                    Your Order Is Prepared for WhatsApp
                  </h2>
                </div>
              </div>
            </div>

            <p className="mt-5 text-lg text-[#475569]">
              WhatsApp has been opened to{" "}
              <strong className="tabular-nums text-[#0F172A]">
                {SUPPORT_CONTACT.phoneDisplay}
              </strong>
              . Tap <strong>Send</strong> inside WhatsApp, or use the button
              below if it didn&apos;t open automatically.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={submittedPayload.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[56px] flex-1 items-center justify-center gap-2.5 rounded-xl bg-[#059669] px-6 py-3.5 text-xl font-bold text-white shadow-sm transition-colors hover:bg-[#047857]"
              >
                <MessageCircle className="h-6 w-6" aria-hidden="true" />
                <span>Open WhatsApp &amp; Send</span>
              </a>
              <button
                type="button"
                onClick={() =>
                  void handleCopyMessage(submittedPayload.message)
                }
                className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-white px-5 py-3.5 text-lg font-bold text-[#0F172A] transition-colors hover:border-[#059669] hover:bg-[#F8FAFC]"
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
                    <span>Copy Message</span>
                  </>
                )}
              </button>
            </div>

            {/* Structured Message Receipt Preview */}
            <div className="mt-7 rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
              <p className="mb-3 text-lg font-bold text-[#0F172A]">
                Message Summary
              </p>
              <pre className="whitespace-pre-wrap break-words font-sans text-lg leading-relaxed text-[#334155]">
                {submittedPayload.message}
              </pre>
            </div>

            <div className="mt-6 flex justify-end border-t-2 border-[#E2E8F0] pt-6">
              <button
                type="button"
                onClick={handleResetForm}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-white px-6 py-3 text-lg font-bold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                <Package className="h-5 w-5" aria-hidden="true" />
                <span>Place Another Order</span>
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Calm Editorial Intro */}
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
                Request a Hill Delivery
              </h2>
              <p className="mt-2 max-w-2xl text-lg text-[#475569]">
                Select your online store (including Meesho), Domino&apos;s order,
                or an emergency courier drop, choose your delivery area, and
                send directly to our WhatsApp dispatch.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="grid items-start gap-8 lg:grid-cols-12"
            >
              {/* LEFT COLUMN: Form Controls */}
              <div className="space-y-6 lg:col-span-7">
                {/* SECTION 1: Store / Brand & Item Details */}
                <section className="rounded-2xl border-2 border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-7">
                  <div className="mb-5 flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#F1F5F9] text-lg font-extrabold text-[#0F172A] tabular-nums">
                        01
                      </span>
                      <h3 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
                        Order Details
                      </h3>
                    </div>
                    <span className="text-lg font-semibold text-[#475569]">
                      Required
                    </span>
                  </div>

                  {/* Quick-select Brand Chips + Required Brand Dropdown */}
                  <div>
                    <label
                      htmlFor="brand-select"
                      className="mb-2.5 flex items-center gap-2 text-lg font-bold text-[#0F172A]"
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
                      <span>Brand / Service Type</span>
                    </label>

                    <select
                      id="brand-select"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value as BrandOption)}
                      className="min-h-[54px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-lg font-bold text-[#0F172A] transition-colors focus:border-[#059669] focus:bg-white"
                    >
                      {BRAND_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    {/* Quick 1-Tap Brand Chips synced with dropdown */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {BRAND_OPTIONS.map((opt) => {
                        const active = brand === opt.value;
                        const isEmergencyOpt =
                          opt.value === "Emergency Courier Drop";
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setBrand(opt.value)}
                            aria-pressed={active}
                            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-lg font-bold transition-all ${
                              active
                                ? isEmergencyOpt
                                  ? "border-[#D97706] bg-[#FFFBEB] text-[#B45309]"
                                  : "border-[#059669] bg-[#ECFDF5] text-[#047857]"
                                : isEmergencyOpt
                                ? "border-[#FDE68A] bg-[#FFFBEB]/60 text-[#B45309] hover:border-[#D97706]"
                                : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                            }`}
                          >
                            {isEmergencyOpt && (
                              <Zap
                                className="h-4 w-4 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedBrandInfo && (
                      <p className="mt-2.5 text-lg text-[#475569]">
                        {selectedBrandInfo.hint}
                      </p>
                    )}
                  </div>

                  {/* CONDITIONAL: DOMINO'S CONFIGURATOR */}
                  {isDominos ? (
                    <div className="mt-6 space-y-4 rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-lg font-extrabold text-[#0F172A]">
                          Domino&apos;s Menu Selection
                        </p>
                        <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-0.5 text-sm font-bold text-[#B45309]">
                          Domino&apos;s India Categories
                        </span>
                      </div>

                      {dominosItems.map((entry, idx) => {
                        const currentCategory =
                          DOMINOS_CATEGORIES.find(
                            (c) => c.id === entry.categoryId
                          ) ?? DOMINOS_CATEGORIES[0];

                        return (
                          <div
                            key={entry.id}
                            className="space-y-4 rounded-xl border-2 border-[#E2E8F0] bg-white p-4 sm:p-5"
                          >
                            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                              <span className="text-lg font-extrabold text-[#0F172A]">
                                Item {idx + 1}
                              </span>
                              {dominosItems.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveDominosItem(entry.id)
                                  }
                                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-lg font-bold text-[#B45309] transition-colors hover:bg-[#FFFBEB]"
                                >
                                  <Trash2
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                  />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                              {/* Category Dropdown */}
                              <div>
                                <label
                                  htmlFor={`dom-cat-${entry.id}`}
                                  className="mb-1.5 block text-lg font-bold text-[#0F172A]"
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
                                  className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-lg font-semibold text-[#0F172A] focus:border-[#059669] focus:bg-white"
                                >
                                  {DOMINOS_CATEGORIES.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                      {cat.name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* Item / Pizza Name Dropdown */}
                              <div>
                                <label
                                  htmlFor={`dom-item-${entry.id}`}
                                  className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                                >
                                  {currentCategory.hasSizeAndCrust
                                    ? "Pizza Type"
                                    : "Item Type"}
                                </label>
                                <select
                                  id={`dom-item-${entry.id}`}
                                  value={entry.itemName}
                                  onChange={(e) =>
                                    updateDominosItem(entry.id, {
                                      itemName: e.target.value,
                                    })
                                  }
                                  className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-lg font-semibold text-[#0F172A] focus:border-[#059669] focus:bg-white"
                                >
                                  {currentCategory.items.map((menuItem) => (
                                    <option key={menuItem} value={menuItem}>
                                      {menuItem}
                                    </option>
                                  ))}
                                  <option value={CUSTOM_ITEM_VALUE}>
                                    Other (Type item manually)
                                  </option>
                                </select>
                              </div>

                              {/* Custom Item Input */}
                              {entry.itemName === CUSTOM_ITEM_VALUE && (
                                <div className="sm:col-span-2">
                                  <label
                                    htmlFor={`dom-custom-${entry.id}`}
                                    className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                                  >
                                    Enter Exact Domino&apos;s Item Name
                                  </label>
                                  <input
                                    id={`dom-custom-${entry.id}`}
                                    type="text"
                                    value={entry.customItemName}
                                    onChange={(e) =>
                                      updateDominosItem(entry.id, {
                                        customItemName: e.target.value,
                                      })
                                    }
                                    placeholder="e.g., Blazing Onion & Paprika"
                                    className="min-h-[52px] w-full rounded-xl border-2 border-[#059669] bg-white px-4 py-2.5 text-lg font-medium text-[#0F172A] placeholder:text-[#64748B]"
                                  />
                                </div>
                              )}

                              {/* Size Dropdown */}
                              <div>
                                <label
                                  htmlFor={`dom-size-${entry.id}`}
                                  className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                                >
                                  Size
                                </label>
                                <select
                                  id={`dom-size-${entry.id}`}
                                  value={entry.size}
                                  onChange={(e) =>
                                    updateDominosItem(entry.id, {
                                      size: e.target.value,
                                    })
                                  }
                                  className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-lg font-semibold text-[#0F172A] focus:border-[#059669] focus:bg-white"
                                >
                                  {currentCategory.availableSizes.map((sz) => (
                                    <option key={sz} value={sz}>
                                      {sz}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* Crust Dropdown */}
                              {currentCategory.hasSizeAndCrust && (
                                <div>
                                  <label
                                    htmlFor={`dom-crust-${entry.id}`}
                                    className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                                  >
                                    Crust
                                  </label>
                                  <select
                                    id={`dom-crust-${entry.id}`}
                                    value={entry.crust}
                                    onChange={(e) =>
                                      updateDominosItem(entry.id, {
                                        crust: e.target.value,
                                      })
                                    }
                                    className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-lg font-semibold text-[#0F172A] focus:border-[#059669] focus:bg-white"
                                  >
                                    {DOMINOS_CRUST_OPTIONS.map((crustOpt) => (
                                      <option key={crustOpt} value={crustOpt}>
                                        {crustOpt}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              )}

                              {/* Quantity Stepper */}
                              <div>
                                <span className="mb-1.5 block text-lg font-bold text-[#0F172A]">
                                  Quantity
                                </span>
                                <div className="inline-flex items-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-1">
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
                                    className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#0F172A] shadow-sm transition-colors hover:bg-[#E2E8F0]"
                                  >
                                    <Minus
                                      className="h-5 w-5"
                                      aria-hidden="true"
                                    />
                                  </button>
                                  <span className="min-w-[2.5rem] text-center text-xl font-extrabold tabular-nums text-[#0F172A]">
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
                                    className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#059669] text-white shadow-sm transition-colors hover:bg-[#047857]"
                                  >
                                    <Plus
                                      className="h-5 w-5"
                                      aria-hidden="true"
                                    />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      <button
                        type="button"
                        onClick={handleAddDominosItem}
                        className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#CBD5E1] bg-white px-4 py-3 text-lg font-bold text-[#0F172A] transition-colors hover:border-[#059669] hover:bg-[#ECFDF5] hover:text-[#047857]"
                      >
                        <Plus className="h-5 w-5" aria-hidden="true" />
                        <span>Add Another Domino&apos;s Item</span>
                      </button>

                      <div>
                        <label
                          htmlFor="dominos-notes-input"
                          className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                        >
                          Special Instructions (Optional)
                        </label>
                        <input
                          id="dominos-notes-input"
                          type="text"
                          value={dominosNotes}
                          onChange={(e) => setDominosNotes(e.target.value)}
                          placeholder="e.g., Extra oregano packets or less spicy"
                          className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-4 py-2.5 text-lg font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669]"
                        />
                      </div>
                    </div>
                  ) : isEmergency ? (
                    /* CONDITIONAL: EMERGENCY COURIER DROP CONFIGURATOR */
                    <div className="mt-6 space-y-4 rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB]/60 p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
                          <Zap
                            className="h-5 w-5 text-[#D97706]"
                            aria-hidden="true"
                          />
                          <span>Emergency Courier Drop Details</span>
                        </p>
                        <span className="rounded-full border border-[#D97706] bg-white px-3 py-0.5 text-sm font-bold text-[#B45309]">
                          Priority Dispatch
                        </span>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="emergency-category-select"
                            className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                          >
                            What Are You Sending?
                          </label>
                          <select
                            id="emergency-category-select"
                            value={emergencyCategory}
                            onChange={(e) =>
                              setEmergencyCategory(
                                e.target.value as EmergencyItemCategory
                              )
                            }
                            className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-3.5 py-2.5 text-lg font-semibold text-[#0F172A] focus:border-[#059669]"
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
                            className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                          >
                            Urgency Level
                          </label>
                          <select
                            id="emergency-urgency-select"
                            value={emergencyUrgency}
                            onChange={(e) =>
                              setEmergencyUrgency(
                                e.target.value as EmergencyUrgency
                              )
                            }
                            className="min-h-[52px] w-full rounded-xl border-2 border-[#D97706] bg-white px-3.5 py-2.5 text-lg font-bold text-[#92400E] focus:border-[#059669]"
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
                          className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                        >
                          Pickup From (Exact Shop, Hub, or Locality)
                        </label>
                        <input
                          id="emergency-pickup-input"
                          type="text"
                          value={emergencyPickupFrom}
                          onChange={(e) =>
                            setEmergencyPickupFrom(e.target.value)
                          }
                          placeholder="e.g., Singtam Medical Hall or Sahil niwas Main Gate"
                          className="min-h-[54px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-4 py-3 text-lg font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="emergency-details-input"
                          className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                        >
                          Item Description
                        </label>
                        <input
                          id="emergency-details-input"
                          type="text"
                          value={emergencyItemDetails}
                          onChange={(e) =>
                            setEmergencyItemDetails(e.target.value)
                          }
                          placeholder="e.g., Prescription medicine bag, house keys, or urgent envelope"
                          className="min-h-[54px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-4 py-3 text-lg font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669]"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="emergency-payment-select"
                            className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                          >
                            Cash / Payment Handling
                          </label>
                          <select
                            id="emergency-payment-select"
                            value={emergencyPaymentHandling}
                            onChange={(e) =>
                              setEmergencyPaymentHandling(
                                e.target.value as EmergencyPaymentHandling
                              )
                            }
                            className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-3.5 py-2.5 text-lg font-semibold text-[#0F172A] focus:border-[#059669]"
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
                              className="mb-1.5 block text-lg font-bold text-[#92400E]"
                            >
                              Amount in ₹ (Optional)
                            </label>
                            <div className="relative">
                              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl font-extrabold text-[#0F172A]">
                                ₹
                              </span>
                              <input
                                id="emergency-cash-input"
                                type="number"
                                inputMode="numeric"
                                min={0}
                                value={emergencyCashAmount}
                                onChange={(e) =>
                                  setEmergencyCashAmount(e.target.value)
                                }
                                placeholder="500"
                                className="min-h-[52px] w-full rounded-xl border-2 border-[#D97706] bg-white pl-10 pr-4 text-xl font-bold tabular-nums text-[#0F172A] placeholder:font-medium placeholder:text-[#94A3B8]"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="emergency-receiver-input"
                          className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                        >
                          Receiver Name &amp; Phone (Optional if different)
                        </label>
                        <input
                          id="emergency-receiver-input"
                          type="text"
                          value={emergencyReceiverInfo}
                          onChange={(e) =>
                            setEmergencyReceiverInfo(e.target.value)
                          }
                          placeholder="e.g., Dawa Lepcha - 9800011223"
                          className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-4 py-2.5 text-lg font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669]"
                        />
                      </div>
                    </div>
                  ) : (
                    /* CONDITIONAL: NON-DOMINO'S PREPAID / POSTPAID */
                    <div className="mt-6 space-y-4 rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5">
                      <div>
                        <label
                          htmlFor="payment-type-select"
                          className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                        >
                          Order Payment Status ({brand})
                        </label>
                        <select
                          id="payment-type-select"
                          value={paymentType}
                          onChange={(e) =>
                            setPaymentType(e.target.value as OrderPaymentType)
                          }
                          className="min-h-[54px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-4 py-3 text-lg font-bold text-[#0F172A] focus:border-[#059669]"
                        >
                          <option value="Prepaid">
                            Prepaid (Already Paid Online)
                          </option>
                          <option value="Postpaid">
                            Postpaid (Cash on Delivery / Pay Later)
                          </option>
                        </select>
                      </div>

                      {paymentType === "Postpaid" && (
                        <div className="rounded-xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-4">
                          <label
                            htmlFor="cod-amount-input"
                            className="mb-1.5 block text-lg font-bold text-[#92400E]"
                          >
                            COD Amount in ₹ (Optional)
                          </label>
                          <div className="relative max-w-xs">
                            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl font-extrabold text-[#0F172A]">
                              ₹
                            </span>
                            <input
                              id="cod-amount-input"
                              type="number"
                              inputMode="numeric"
                              min={0}
                              value={codAmountInput}
                              onChange={(e) =>
                                setCodAmountInput(e.target.value)
                              }
                              placeholder="799"
                              className="min-h-[52px] w-full rounded-xl border-2 border-[#D97706] bg-white pl-10 pr-4 text-xl font-bold tabular-nums text-[#0F172A] placeholder:font-medium placeholder:text-[#94A3B8]"
                            />
                          </div>
                          <p className="mt-1.5 text-lg text-[#92400E]">
                            Helps our rider bring exact change at pickup.
                          </p>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="parcel-note-input"
                          className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                        >
                          Parcel Details / Recipient Name on Box (Optional)
                        </label>
                        <input
                          id="parcel-note-input"
                          type="text"
                          value={parcelNote}
                          onChange={(e) => setParcelNote(e.target.value)}
                          placeholder="e.g., 1 shoe box under name Kiran"
                          className="min-h-[52px] w-full rounded-xl border-2 border-[#E2E8F0] bg-white px-4 py-2.5 text-lg font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669]"
                        />
                      </div>
                    </div>
                  )}
                </section>

                {/* SECTION 2: Customer & Delivery Address */}
                <section className="rounded-2xl border-2 border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-7">
                  <div className="mb-5 flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#F1F5F9] text-lg font-extrabold text-[#0F172A] tabular-nums">
                        02
                      </span>
                      <h3 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
                        {isEmergency ? "Drop-off Address" : "Delivery Address"}
                      </h3>
                    </div>
                    <span className="text-lg font-semibold text-[#475569]">
                      Required
                    </span>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="customer-name-input"
                        className="mb-1.5 block text-lg font-bold text-[#0F172A]"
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
                        className="min-h-[54px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-lg font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customer-phone-input"
                        className="mb-1.5 block text-lg font-bold text-[#0F172A]"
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
                        className="min-h-[54px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-lg font-bold tracking-wider tabular-nums text-[#0F172A] placeholder:font-medium placeholder:tracking-normal placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Address Dropdown */}
                  <div className="mt-5">
                    <label
                      htmlFor="address-area-select"
                      className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                    >
                      Select Area / Locality
                    </label>
                    <select
                      id="address-area-select"
                      value={deliveryArea}
                      onChange={(e) => setDeliveryArea(e.target.value)}
                      className="min-h-[54px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-lg font-bold text-[#0F172A] focus:border-[#059669] focus:bg-white"
                    >
                      {DELIVERY_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* House / Landmark */}
                  <div className="mt-5">
                    <label
                      htmlFor="landmark-input"
                      className="mb-1.5 block text-lg font-bold text-[#0F172A]"
                    >
                      House Name / Landmark (Optional)
                    </label>
                    <textarea
                      id="landmark-input"
                      rows={2}
                      value={landmarkDetails}
                      onChange={(e) => setLandmarkDetails(e.target.value)}
                      placeholder="e.g., Near white gate, second floor, beside shop"
                      className="w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-lg font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
                    />
                  </div>

                  {/* Optional GPS Pin */}
                  <div className="mt-5 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-lg font-bold text-[#0F172A]">
                          Live GPS Pin (Optional)
                        </p>
                        <p className="text-lg text-[#475569]">
                          Sends a Google Maps link with your order.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleShareGpsLocation}
                        disabled={isLocating}
                        className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-[#059669] bg-white px-4 py-2.5 text-lg font-bold text-[#047857] transition-colors hover:bg-[#ECFDF5] disabled:opacity-60"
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
                            ? "Locating..."
                            : gpsLink
                            ? "Update GPS Pin"
                            : "Share Current GPS"}
                        </span>
                      </button>
                    </div>

                    {gpsLink && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3">
                        <a
                          href={gpsLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-lg font-bold text-[#047857] underline"
                        >
                          <CheckCircle2
                            className="h-5 w-5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>GPS Location Ready</span>
                          <ExternalLink
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </a>
                        <button
                          type="button"
                          onClick={() => setGpsLink("")}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-white px-3 py-1 text-lg font-bold text-[#0F172A] hover:bg-[#F1F5F9]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    )}

                    {gpsError && (
                      <div
                        role="alert"
                        className="mt-3 flex items-start gap-2 rounded-xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-lg font-medium text-[#92400E]"
                      >
                        <AlertCircle
                          className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]"
                          aria-hidden="true"
                        />
                        <span>{gpsError}</span>
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {/* RIGHT COLUMN: Sticky Live Order Ticket & Submit */}
              <aside className="lg:sticky lg:top-24 lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border-2 border-[#E2E8F0] bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b-2 border-[#E2E8F0] bg-[#0F172A] px-6 py-4 text-white">
                    <h3 className="text-xl font-extrabold tracking-tight">
                      Live Order Ticket
                    </h3>
                    <span
                      className={`rounded-full px-3 py-0.5 text-sm font-bold ${
                        isEmergency ? "bg-[#D97706]" : "bg-[#059669]"
                      }`}
                    >
                      {isEmergency ? "Urgent Priority" : "WhatsApp Direct"}
                    </span>
                  </div>

                  <div className="space-y-5 p-6">
                    {/* Brand Row */}
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
                      <span className="text-lg text-[#475569]">
                        {isEmergency ? "Service" : "Order From"}
                      </span>
                      <span className="text-right text-lg font-extrabold text-[#0F172A]">
                        {brand}
                      </span>
                    </div>

                    {/* Items, Emergency Details, or Payment Status */}
                    {isDominos ? (
                      <div className="border-b border-[#E2E8F0] pb-4">
                        <p className="mb-2.5 text-lg font-bold text-[#475569]">
                          Domino&apos;s Items ({resolvedDominosPreview.length})
                        </p>
                        <ul className="space-y-2.5">
                          {resolvedDominosPreview.map((item) => (
                            <li
                              key={item.id}
                              className="rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 text-lg"
                            >
                              <p className="font-bold text-[#0F172A]">
                                <span className="tabular-nums text-[#059669]">
                                  {item.quantity}x
                                </span>{" "}
                                {item.itemName}
                              </p>
                              <p className="text-[#475569]">
                                {item.size}
                                {item.crust ? ` · ${item.crust}` : ""}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : isEmergency ? (
                      <div className="space-y-2 border-b border-[#E2E8F0] pb-4 text-lg">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#475569]">Priority</span>
                          <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-0.5 font-bold text-[#B45309]">
                            {emergencyUrgency}
                          </span>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="shrink-0 text-[#475569]">Item</span>
                          <span className="text-right font-bold text-[#0F172A]">
                            {emergencyItemDetails.trim() || emergencyCategory}
                          </span>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="shrink-0 text-[#475569]">
                            Pickup
                          </span>
                          <span
                            className={`text-right font-bold ${
                              emergencyPickupFrom.trim()
                                ? "text-[#0F172A]"
                                : "text-[#94A3B8]"
                            }`}
                          >
                            {emergencyPickupFrom.trim() ||
                              "Enter pickup point"}
                          </span>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="shrink-0 text-[#475569]">Cash</span>
                          <span className="text-right font-bold text-[#0F172A]">
                            {emergencyPaymentHandling}
                            {emergencyPaymentHandling !==
                              "Prepaid / No Cash Needed" &&
                            emergencyCashAmount.trim()
                              ? ` · ₹${emergencyCashAmount.trim()}`
                              : ""}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
                        <span className="text-lg text-[#475569]">Payment</span>
                        <span
                          className={`rounded-full border px-3 py-0.5 text-lg font-bold ${
                            paymentType === "Prepaid"
                              ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
                              : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                          }`}
                        >
                          {paymentType}
                          {paymentType === "Postpaid" && codAmountInput.trim()
                            ? ` · ₹${codAmountInput.trim()}`
                            : ""}
                        </span>
                      </div>
                    )}

                    {/* Customer Summary */}
                    <div className="space-y-2 border-b border-[#E2E8F0] pb-4 text-lg">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#475569]">Customer</span>
                        <span
                          className={`font-bold ${
                            customerName.trim()
                              ? "text-[#0F172A]"
                              : "text-[#94A3B8]"
                          }`}
                        >
                          {customerName.trim() || "Enter name"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#475569]">Phone</span>
                        <span
                          className={`font-bold tabular-nums ${
                            cleanPhonePreview
                              ? "text-[#0F172A]"
                              : "text-[#94A3B8]"
                          }`}
                        >
                          {cleanPhonePreview || "10-digit number"}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="shrink-0 text-[#475569]">Area</span>
                        <span className="text-right font-bold text-[#0F172A]">
                          {deliveryArea}
                        </span>
                      </div>
                      {gpsLink && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#475569]">GPS Pin</span>
                          <span className="font-bold text-[#059669]">
                            Attached
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Dispatch Target */}
                    <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-4 py-3 text-lg">
                      <span className="text-[#475569]">Dispatch To</span>
                      <span className="font-extrabold tabular-nums text-[#0F172A]">
                        {SUPPORT_CONTACT.phoneDisplay}
                      </span>
                    </div>

                    {formError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-lg font-bold text-[#92400E]"
                      >
                        <AlertCircle
                          className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]"
                          aria-hidden="true"
                        />
                        <span>{formError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="inline-flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#059669] px-6 py-4 text-xl font-extrabold text-white shadow-sm transition-colors hover:bg-[#047857]"
                    >
                      <Send className="h-5 w-5" aria-hidden="true" />
                      <span>Send Order on WhatsApp</span>
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>

                    <p className="text-center text-lg text-[#475569]">
                      Opens WhatsApp with your filled order ready to send.
                    </p>
                  </div>
                </div>
              </aside>
            </form>
          </>
        )}
      </main>

      <footer className="mt-12 border-t-2 border-[#E2E8F0] bg-white py-8 text-lg text-[#475569]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="HillDrop Express logo"
              className="h-10 w-10 rounded-lg border border-[#E2E8F0] object-contain"
            />
            <p className="font-bold text-[#0F172A]">
              {SUPPORT_CONTACT.serviceName} · Serving Assam Lingzey &amp; Nearby
              Areas
            </p>
          </div>
          <p>
            WhatsApp &amp; Helpline:{" "}
            <a
              href={SUPPORT_CONTACT.telHref}
              className="font-bold tabular-nums text-[#059669] underline"
            >
              {SUPPORT_CONTACT.phoneDisplay}
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
