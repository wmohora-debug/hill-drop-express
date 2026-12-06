"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  ImagePlus,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  Upload,
  User,
} from "lucide-react";
import { deliveryStore } from "@/lib/store";
import { Driver, Order, OrderStatus, SUPPORT_CONTACT } from "@/types/delivery";

const PROGRESS_STEPS: { status: OrderStatus; label: string }[] = [
  { status: "Pending", label: "1. Request Received" },
  { status: "Driver Assigned", label: "2. Driver Assigned" },
  { status: "Picked Up", label: "3. Picked Up from Lower Hill" },
  { status: "Delivered", label: "4. Delivered" },
];

function getStepIndex(status: OrderStatus): number {
  return PROGRESS_STEPS.findIndex((s) => s.status === status);
}

/**
 * Converts a QR image URL/SVG data URI to a downloadable PNG file when possible
 * so mobile phones save it cleanly into the Photos/Gallery app for GPay/PhonePe/Paytm.
 */
async function downloadQrAsImage(qrCodeUrl: string, filenameBase: string) {
  if (qrCodeUrl.startsWith("data:image/svg+xml")) {
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Image load failed"));
        img.src = qrCodeUrl;
      });

      const canvas = document.createElement("canvas");
      canvas.width = 600;
      canvas.height = 600;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = pngUrl;
        link.download = `${filenameBase}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }
    } catch {
      // Fall back to direct link download below
    }
  }

  const link = document.createElement("a");
  link.href = qrCodeUrl;
  link.download = `${filenameBase}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function TrackOrderPage() {
  const params = useParams<{ trackingCode: string }>();
  const router = useRouter();
  const rawParam = params?.trackingCode ?? "";
  const decodedQuery = decodeURIComponent(rawParam).trim();

  const [isLoading, setIsLoading] = useState(true);
  const [matchedOrders, setMatchedOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const selectedOrderIdRef = useRef<string | null>(null);
  const [driver, setDriver] = useState<Driver | null>(null);

  // Search box for trying a different code
  const [retryQuery, setRetryQuery] = useState("");

  // Payment screenshot upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDownloadingQr, setIsDownloadingQr] = useState(false);

  const loadOrderData = useCallback(async () => {
    if (!decodedQuery) {
      setMatchedOrders([]);
      setDriver(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const results = await deliveryStore.searchOrders(decodedQuery);
      setMatchedOrders(results);

      if (results.length > 0) {
        const currentSelectedId = selectedOrderIdRef.current;
        const activeOrder =
          (currentSelectedId &&
            results.find((item) => item.id === currentSelectedId)) ||
          results[0];

        selectedOrderIdRef.current = activeOrder.id;
        setSelectedOrderId(activeOrder.id);
        if (activeOrder.assignedDriverId) {
          const assigned = await deliveryStore.getDriverById(
            activeOrder.assignedDriverId
          );
          setDriver(assigned);
        } else {
          setDriver(null);
        }
      } else {
        setDriver(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, [decodedQuery]);

  useEffect(() => {
    void loadOrderData();
  }, [loadOrderData]);

  // Listen to localStorage updates from other tabs (e.g. Admin assigning a driver)
  useEffect(() => {
    function handleStorageChange() {
      void loadOrderData();
    }
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [loadOrderData]);

  const order =
    matchedOrders.find((item) => item.id === selectedOrderId) ??
    matchedOrders[0] ??
    null;

  async function handleSelectOrder(nextOrder: Order) {
    selectedOrderIdRef.current = nextOrder.id;
    setSelectedOrderId(nextOrder.id);
    setUploadFeedback(null);
    setUploadError(null);
    if (nextOrder.assignedDriverId) {
      const assigned = await deliveryStore.getDriverById(
        nextOrder.assignedDriverId
      );
      setDriver(assigned);
    } else {
      setDriver(null);
    }
  }

  async function handleDownloadQr() {
    if (!driver?.qrCodeUrl || !order) return;
    setIsDownloadingQr(true);
    try {
      await downloadQrAsImage(
        driver.qrCodeUrl,
        `HillDrop-UPI-QR-${order.trackingCode}`
      );
    } finally {
      setIsDownloadingQr(false);
    }
  }

  function handleScreenshotChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !order) return;

    setUploadError(null);
    setUploadFeedback(null);

    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose an image file (JPG, PNG, or screenshot).");
      return;
    }

    // Keep localStorage-friendly limit (3 MB)
    if (file.size > 3 * 1024 * 1024) {
      setUploadError(
        "That image is too large (over 3 MB). Please select a smaller screenshot."
      );
      return;
    }

    setIsUploadingProof(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = typeof reader.result === "string" ? reader.result : "";
        if (!dataUrl) {
          setUploadError("Could not read the selected image. Please try again.");
          return;
        }
        const updated = await deliveryStore.updateOrder(order.id, {
          paymentProofUrl: dataUrl,
          paymentStatus: "Screenshot Uploaded",
        });
        if (updated) {
          setMatchedOrders((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
          setUploadFeedback(
            "Payment screenshot saved! Our team will verify it shortly."
          );
        }
      } catch {
        setUploadError(
          "Could not save screenshot in browser storage. Please use the WhatsApp button below instead."
        );
      } finally {
        setIsUploadingProof(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };
    reader.onerror = () => {
      setIsUploadingProof(false);
      setUploadError("Could not read the image file. Please try again.");
    };
    reader.readAsDataURL(file);
  }

  function handleRetrySearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = retryQuery.trim();
    if (!cleaned) return;
    router.push(`/track/${encodeURIComponent(cleaned)}`);
  }

  const totalPayable = order
    ? order.deliveryFee + (order.isPrepaid ? 0 : order.codAmount)
    : 0;

  const whatsappNoDriverHref = order
    ? `https://wa.me/${SUPPORT_CONTACT.phoneDigits}?text=${encodeURIComponent(
        `Hello HillDrop Express, I am checking on my order ${order.trackingCode} (${order.customerName}). Could you please assign a driver from ${order.pickupHub}?`
      )}`
    : SUPPORT_CONTACT.whatsappHref;

  const whatsappPaymentProofHref = order
    ? `https://wa.me/${SUPPORT_CONTACT.phoneDigits}?text=${encodeURIComponent(
        `Hello HillDrop Express! I have paid ₹${totalPayable} for Tracking Code: ${order.trackingCode}. Name: ${order.customerName}. Sending my payment screenshot here.`
      )}`
    : SUPPORT_CONTACT.whatsappHref;

  const currentStepIndex = order ? getStepIndex(order.status) : 0;
  const isDelivered = order?.status === "Delivered";

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Header Bar */}
      <header className="sticky top-0 z-30 border-b-2 border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-lg font-bold text-[#0F172A] transition-colors hover:border-[#059669] hover:bg-[#ECFDF5]"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                <span>Home</span>
              </Link>
              <div className="flex items-center gap-3">
                <img
                  src="/logo.jpg"
                  alt="HillDrop Express logo"
                  className="h-14 w-14 shrink-0 rounded-xl border-2 border-[#E2E8F0] bg-white object-contain p-0.5"
                />
                <div>
                  <h1 className="text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                    {SUPPORT_CONTACT.serviceName}
                  </h1>
                  <p className="text-lg text-[#475569]">Order Tracking &amp; Pay</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void loadOrderData()}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-white px-4 py-2 text-lg font-bold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                <RefreshCw className="h-5 w-5" aria-hidden="true" />
                <span>Refresh</span>
              </button>
              <a
                href={SUPPORT_CONTACT.telHref}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2 text-lg font-bold text-white transition-colors hover:bg-[#047857]"
              >
                <Phone className="h-5 w-5" aria-hidden="true" />
                <span>Call Support</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-[#E2E8F0] bg-white p-12 text-center">
            <Loader2
              className="h-12 w-12 animate-spin text-[#059669]"
              aria-hidden="true"
            />
            <p className="mt-4 text-xl font-bold text-[#0F172A]">
              Looking up order &ldquo;{decodedQuery}&rdquo;...
            </p>
          </div>
        ) : !order ? (
          /* Order Not Found State */
          <section className="rounded-2xl border-2 border-[#D97706] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FFFBEB] text-[#D97706]">
                <AlertCircle className="h-8 w-8" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-[#0F172A]">
                  Order Not Found for &ldquo;{decodedQuery}&rdquo;
                </h2>
                <p className="mt-2 text-lg text-[#475569]">
                  Please double-check your 4-digit tracking code (for example{" "}
                  <strong>1042</strong> or <strong>HL-1042</strong>) or your
                  10-digit phone number.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleRetrySearchSubmit}
              className="mt-6 flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="text"
                value={retryQuery}
                onChange={(e) => setRetryQuery(e.target.value)}
                placeholder="Try 1042, HL-1043, or 9876543210"
                className="min-h-[54px] flex-1 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 text-lg font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
              />
              <button
                type="submit"
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-xl bg-[#059669] px-6 py-3 text-lg font-bold text-white hover:bg-[#047857]"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
                <span>Search Again</span>
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-3 border-t-2 border-[#E2E8F0] pt-6">
              <Link
                href="/"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3 text-lg font-bold text-[#0F172A] hover:bg-[#E2E8F0]"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                Back to Booking Home
              </Link>
              <a
                href={SUPPORT_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-[#059669] bg-[#ECFDF5] px-5 py-3 text-lg font-bold text-[#047857] hover:bg-[#D1FAE5]"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Message Us on WhatsApp
              </a>
            </div>
          </section>
        ) : (
          <div className="space-y-8">
            {/* Multiple orders switcher (if searched by phone number with >1 order) */}
            {matchedOrders.length > 1 && (
              <section className="rounded-2xl border-2 border-[#E2E8F0] bg-white p-5">
                <p className="mb-3 text-lg font-bold text-[#0F172A]">
                  We found {matchedOrders.length} orders for your search. Tap one
                  to view:
                </p>
                <div className="flex flex-wrap gap-3">
                  {matchedOrders.map((item) => {
                    const isCurrent = item.id === order.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => void handleSelectOrder(item)}
                        className={`min-h-[52px] rounded-xl border-2 px-4 py-2 text-lg font-bold transition-colors ${
                          isCurrent
                            ? "border-[#059669] bg-[#059669] text-white"
                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#059669]"
                        }`}
                      >
                        {item.trackingCode} · {item.parcelType} ({item.status})
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 1. ORDER STATUS & 4-STEP PROGRESS CARD */}
            <section className="rounded-2xl border-2 border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#E2E8F0] pb-5">
                <div>
                  <p className="text-lg font-bold uppercase tracking-wide text-[#475569]">
                    Tracking Code
                  </p>
                  <h2 className="text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
                    {order.trackingCode}
                  </h2>
                  <p className="mt-1 text-lg text-[#475569]">
                    Booked by <strong className="text-[#0F172A]">{order.customerName}</strong>{" "}
                    ({order.customerPhone})
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-2 rounded-full border-2 px-5 py-2.5 text-xl font-extrabold ${
                    isDelivered
                      ? "border-[#059669] bg-[#ECFDF5] text-[#047857]"
                      : "border-[#D97706] bg-[#FFFBEB] text-[#B45309]"
                  }`}
                >
                  {isDelivered ? (
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Clock className="h-6 w-6" aria-hidden="true" />
                  )}
                  {order.status}
                </span>
              </div>

              {/* 4-Step Visual Progress Tracker */}
              <div className="my-6">
                <h3 className="mb-4 text-xl font-extrabold text-[#0F172A]">
                  Live Delivery Progress
                </h3>
                <div className="grid gap-3 sm:grid-cols-4">
                  {PROGRESS_STEPS.map((step, index) => {
                    const isCompleted = index < currentStepIndex || isDelivered;
                    const isCurrent = index === currentStepIndex && !isDelivered;

                    return (
                      <div
                        key={step.status}
                        className={`flex items-center gap-3 rounded-2xl border-2 p-4 sm:flex-col sm:items-start sm:justify-between ${
                          isCurrent
                            ? "border-[#D97706] bg-[#FFFBEB] text-[#92400E]"
                            : isCompleted
                            ? "border-[#059669] bg-[#ECFDF5] text-[#047857]"
                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]"
                        }`}
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-extrabold ${
                            isCurrent
                              ? "bg-[#D97706] text-white"
                              : isCompleted
                              ? "bg-[#059669] text-white"
                              : "bg-white text-[#64748B] border-2 border-[#E2E8F0]"
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                          ) : (
                            index + 1
                          )}
                        </div>
                        <p className="text-lg font-extrabold leading-snug">
                          {step.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Summary Details */}
              <div className="grid gap-4 rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Package
                    className="mt-1 h-6 w-6 shrink-0 text-[#059669]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-lg font-semibold text-[#475569]">
                      Parcel &amp; Lower-Hill Pickup Hub
                    </p>
                    <p className="text-lg font-extrabold text-[#0F172A]">
                      {order.parcelType} ({order.parcelSize})
                    </p>
                    <p className="text-lg text-[#0F172A]">{order.pickupHub}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-1 h-6 w-6 shrink-0 text-[#059669]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-lg font-semibold text-[#475569]">
                      Drop-off Address
                    </p>
                    <p className="text-lg font-bold text-[#0F172A]">
                      {order.dropoffAddress}
                    </p>
                    {order.gpsLink && (
                      <a
                        href={order.gpsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 text-lg font-bold text-[#059669] underline"
                      >
                        View Your GPS Pin
                        <ExternalLink className="h-5 w-5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* 2. DRIVER & UPI QR PAYMENT CARD */}
            <section className="rounded-2xl border-2 border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#E2E8F0] pb-4">
                <div>
                  <h3 className="text-2xl font-extrabold text-[#0F172A]">
                    Driver &amp; UPI QR Payment
                  </h3>
                  <p className="text-lg text-[#475569]">
                    Pay directly using any UPI app (GPay, PhonePe, Paytm) — zero
                    extra gateway fees.
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-lg font-extrabold ${
                    order.paymentStatus === "Verified"
                      ? "border-[#059669] bg-[#ECFDF5] text-[#047857]"
                      : "border-[#D97706] bg-[#FFFBEB] text-[#B45309]"
                  }`}
                >
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  Payment: {order.paymentStatus}
                </span>
              </div>

              {/* Total Payable Breakdown */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-5">
                <div className="space-y-1 text-lg">
                  <p className="font-semibold text-[#475569]">
                    Hill Delivery Fee ({order.parcelSize}):{" "}
                    <strong className="text-[#0F172A]">₹{order.deliveryFee}</strong>
                  </p>
                  <p className="font-semibold text-[#475569]">
                    {order.isPrepaid
                      ? "Item Cost: Already Paid Online (₹0)"
                      : `Cash on Delivery (COD): `}
                    {!order.isPrepaid && (
                      <strong className="text-[#0F172A]">₹{order.codAmount}</strong>
                    )}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-lg font-bold text-[#475569]">
                    Total Amount to Pay
                  </p>
                  <p className="text-3xl font-extrabold text-[#059669]">
                    ₹{totalPayable}
                  </p>
                </div>
              </div>

              {/* Case A: No driver assigned yet */}
              {!order.assignedDriverId || !driver ? (
                <div className="mt-6 rounded-2xl border-2 border-[#D97706] bg-[#FFFBEB] p-6">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#D97706] text-white">
                        <Clock className="h-7 w-7" aria-hidden="true" />
                      </div>
                      <div>
                        <h4 className="text-xl font-extrabold text-[#92400E]">
                          Waiting for Driver Assignment
                        </h4>
                        <p className="mt-1 text-lg font-medium text-[#92400E]">
                          Assigning a driver near the lower hill. You will see
                          their payment QR here shortly
                        </p>
                      </div>
                    </div>

                    <a
                      href={whatsappNoDriverHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[54px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#059669] px-6 py-3 text-lg font-bold text-white transition-colors hover:bg-[#047857]"
                    >
                      <MessageCircle className="h-6 w-6" aria-hidden="true" />
                      <span>Message Us on WhatsApp</span>
                    </a>
                  </div>
                </div>
              ) : (
                /* Case B: Driver assigned — show Driver Details + Prominent QR + Confirm Payment Options */
                <div className="mt-6 space-y-6">
                  {/* Driver Info + Call Driver Button */}
                  <div className="flex flex-col gap-4 rounded-2xl border-2 border-[#059669] bg-[#ECFDF5] p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#059669] text-white">
                        <Truck className="h-8 w-8" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-lg font-bold uppercase tracking-wide text-[#047857]">
                          Your Assigned Hill Rider
                        </p>
                        <p className="flex items-center gap-2 text-2xl font-extrabold text-[#0F172A]">
                          <User
                            className="h-6 w-6 text-[#047857]"
                            aria-hidden="true"
                          />
                          {driver.name}
                        </p>
                        <p className="text-lg font-semibold text-[#0F172A]">
                          Phone: {driver.phone} · Vehicle: {driver.vehicleNumber}
                        </p>
                      </div>
                    </div>

                    <a
                      href={`tel:${driver.phone}`}
                      className="inline-flex min-h-[56px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#059669] px-6 py-3 text-xl font-bold text-white shadow-sm transition-colors hover:bg-[#047857]"
                    >
                      <Phone className="h-6 w-6" aria-hidden="true" />
                      <span>Call Driver</span>
                    </a>
                  </div>

                  {/* Centered Prominent Driver UPI QR Code */}
                  <div className="flex flex-col items-center rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-6 text-center">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-lg font-bold text-[#0F172A] border border-[#E2E8F0]">
                      <QrCode className="h-5 w-5 text-[#059669]" aria-hidden="true" />
                      <span>Scan &amp; Pay ₹{totalPayable} to {driver.name}</span>
                    </div>

                    <div className="mt-5 rounded-2xl border-2 border-[#E2E8F0] bg-white p-4 shadow-sm">
                      <img
                        src={driver.qrCodeUrl}
                        alt={`UPI QR Code for driver ${driver.name}`}
                        className="h-64 w-64 object-contain sm:h-72 sm:w-72"
                      />
                    </div>

                    <p className="mt-4 max-w-lg text-lg text-[#475569]">
                      Open <strong>GPay, PhonePe, or Paytm</strong> and scan this
                      QR code, or download the image below to pick it from your
                      phone gallery.
                    </p>

                    <button
                      type="button"
                      onClick={() => void handleDownloadQr()}
                      disabled={isDownloadingQr}
                      className="mt-5 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-white px-6 py-3 text-lg font-bold text-[#0F172A] transition-colors hover:border-[#059669] hover:bg-[#ECFDF5] hover:text-[#047857] disabled:opacity-60"
                    >
                      {isDownloadingQr ? (
                        <Loader2
                          className="h-5 w-5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Download className="h-5 w-5" aria-hidden="true" />
                      )}
                      <span>Download QR Image</span>
                    </button>
                  </div>

                  {/* Two Easy Ways to Confirm Payment */}
                  <div className="rounded-2xl border-2 border-[#E2E8F0] bg-white p-6">
                    <h4 className="text-xl font-extrabold text-[#0F172A]">
                      Already Paid? Confirm Payment in 1 Step
                    </h4>
                    <p className="mt-1 text-lg text-[#475569]">
                      Choose whichever option is easiest for you:
                    </p>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                      {/* Option A: Upload Payment Screenshot Directly */}
                      <div className="flex flex-col justify-between rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-5">
                        <div>
                          <p className="text-lg font-bold uppercase tracking-wide text-[#059669]">
                            Option A
                          </p>
                          <h5 className="mt-1 text-xl font-extrabold text-[#0F172A]">
                            Upload Payment Screenshot Here
                          </h5>
                          <p className="mt-1 text-lg text-[#475569]">
                            Pick the payment screenshot from your phone to attach
                            it directly to order{" "}
                            <strong>{order.trackingCode}</strong>.
                          </p>
                        </div>

                        <div className="mt-5">
                          <input
                            ref={fileInputRef}
                            id="payment-proof-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleScreenshotChange}
                            className="sr-only"
                          />
                          <label
                            htmlFor="payment-proof-upload"
                            className="inline-flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#059669] bg-white px-5 py-3 text-lg font-bold text-[#047857] transition-colors hover:bg-[#ECFDF5]"
                          >
                            {isUploadingProof ? (
                              <>
                                <Loader2
                                  className="h-6 w-6 animate-spin"
                                  aria-hidden="true"
                                />
                                <span>Saving Screenshot...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="h-6 w-6" aria-hidden="true" />
                                <span>
                                  {order.paymentProofUrl
                                    ? "Upload Different Screenshot"
                                    : "Upload Payment Screenshot"}
                                </span>
                              </>
                            )}
                          </label>
                        </div>
                      </div>

                      {/* Option B: Big Green Send Payment Screenshot on WhatsApp */}
                      <div className="flex flex-col justify-between rounded-2xl border-2 border-[#059669] bg-[#ECFDF5] p-5">
                        <div>
                          <p className="text-lg font-bold uppercase tracking-wide text-[#047857]">
                            Option B
                          </p>
                          <h5 className="mt-1 text-xl font-extrabold text-[#0F172A]">
                            Send via WhatsApp
                          </h5>
                          <p className="mt-1 text-lg text-[#0F172A]">
                            Opens WhatsApp with your Tracking Code (
                            <strong>{order.trackingCode}</strong>), Name, and
                            Amount (<strong>₹{totalPayable}</strong>) already
                            filled in.
                          </p>
                        </div>

                        <div className="mt-5">
                          <a
                            href={whatsappPaymentProofHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 py-3 text-lg font-extrabold text-white shadow-sm transition-colors hover:bg-[#047857]"
                          >
                            <MessageCircle
                              className="h-6 w-6 shrink-0"
                              aria-hidden="true"
                            />
                            <span>Send Payment Screenshot on WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Upload Feedback & Saved Screenshot Preview */}
                    {uploadError && (
                      <div
                        role="alert"
                        className="mt-5 flex items-start gap-3 rounded-xl border-2 border-[#D97706] bg-[#FFFBEB] p-4 text-lg font-bold text-[#92400E]"
                      >
                        <AlertCircle
                          className="mt-0.5 h-6 w-6 shrink-0 text-[#D97706]"
                          aria-hidden="true"
                        />
                        <span>{uploadError}</span>
                      </div>
                    )}

                    {uploadFeedback && (
                      <div
                        role="status"
                        className="mt-5 flex items-start gap-3 rounded-xl border-2 border-[#059669] bg-[#ECFDF5] p-4 text-lg font-bold text-[#047857]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-6 w-6 shrink-0 text-[#059669]"
                          aria-hidden="true"
                        />
                        <span>{uploadFeedback}</span>
                      </div>
                    )}

                    {order.paymentProofUrl && (
                      <div className="mt-5 rounded-2xl border-2 border-[#059669] bg-[#ECFDF5] p-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                          <img
                            src={order.paymentProofUrl}
                            alt={`Payment screenshot for order ${order.trackingCode}`}
                            className="h-36 w-36 rounded-xl border-2 border-white bg-white object-cover shadow-sm"
                          />
                          <div>
                            <p className="flex items-center gap-2 text-xl font-extrabold text-[#047857]">
                              <ImagePlus className="h-6 w-6" aria-hidden="true" />
                              Payment Screenshot Attached
                            </p>
                            <p className="mt-1 text-lg text-[#0F172A]">
                              Status: <strong>{order.paymentStatus}</strong>. Our
                              team and your rider can now see your payment proof.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
