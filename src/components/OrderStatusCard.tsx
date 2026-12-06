"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Package,
  Phone,
  QrCode,
  Truck,
  User,
} from "lucide-react";
import { Driver, Order, OrderStatus } from "@/types/delivery";

interface OrderStatusCardProps {
  order: Order;
  driver: Driver | null;
}

const ORDER_STEPS: OrderStatus[] = [
  "Pending",
  "Driver Assigned",
  "Picked Up",
  "Delivered",
];

function getStepIndex(status: OrderStatus): number {
  return ORDER_STEPS.indexOf(status);
}

export function OrderStatusCard({ order, driver }: OrderStatusCardProps) {
  const currentStep = getStepIndex(order.status);
  const totalPayable = order.deliveryFee + (order.isPrepaid ? 0 : order.codAmount);
  const isDelivered = order.status === "Delivered";

  return (
    <div className="rounded-2xl border-2 border-[#E2E8F0] bg-white p-6 shadow-sm">
      {/* Top Row: Tracking Code + High-Contrast Status Badge */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#E2E8F0] pb-4">
        <div>
          <p className="text-lg font-semibold uppercase tracking-wide text-[#475569]">
            Tracking Code
          </p>
          <p className="text-3xl font-extrabold text-[#0F172A]">
            {order.trackingCode}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-lg font-bold ${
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

      {/* Visual 4-Step Progress Bar */}
      <div className="my-6">
        <p className="mb-3 text-lg font-bold text-[#0F172A]">Delivery Progress</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ORDER_STEPS.map((step, index) => {
            const isCompleted = index <= currentStep;
            const isCurrent = index === currentStep;
            return (
              <div
                key={step}
                className={`rounded-xl border-2 p-3 text-center transition-colors ${
                  isCurrent && !isDelivered
                    ? "border-[#D97706] bg-[#FFFBEB] text-[#92400E]"
                    : isCompleted
                    ? "border-[#059669] bg-[#ECFDF5] text-[#047857]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]"
                }`}
              >
                <div className="mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-full bg-white font-extrabold shadow-sm">
                  {index + 1}
                </div>
                <p className="text-lg font-bold leading-snug">{step}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Details Grid */}
      <div className="grid gap-4 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <Package
            className="mt-1 h-6 w-6 shrink-0 text-[#059669]"
            aria-hidden="true"
          />
          <div>
            <p className="text-lg font-semibold text-[#475569]">
              Parcel & Pickup Hub
            </p>
            <p className="text-lg font-bold text-[#0F172A]">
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
              Drop-off Address ({order.customerName})
            </p>
            <p className="text-lg font-medium text-[#0F172A]">
              {order.dropoffAddress}
            </p>
            {order.gpsLink && (
              <a
                href={order.gpsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 text-lg font-bold text-[#059669] underline"
              >
                Open GPS Pin
                <ExternalLink className="h-5 w-5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Payment Breakdown */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-[#E2E8F0] bg-white p-4">
        <div>
          <p className="text-lg font-semibold text-[#475569]">
            Payment Summary ({order.isPrepaid ? "Prepaid Order" : "Cash on Delivery"})
          </p>
          <p className="text-lg font-bold text-[#0F172A]">
            Delivery Fee: ₹{order.deliveryFee}
            {!order.isPrepaid && order.codAmount > 0
              ? ` + COD ₹${order.codAmount}`
              : ""}
            {" · "}
            <span className="text-[#059669]">Total ₹{totalPayable}</span>
          </p>
        </div>

        <span
          className={`rounded-full border-2 px-4 py-1.5 text-lg font-bold ${
            order.paymentStatus === "Verified"
              ? "border-[#059669] bg-[#ECFDF5] text-[#047857]"
              : "border-[#D97706] bg-[#FFFBEB] text-[#B45309]"
          }`}
        >
          Payment: {order.paymentStatus}
        </span>
      </div>

      {/* Assigned Driver Details (if assigned) */}
      {driver ? (
        <div className="mt-4 rounded-xl border-2 border-[#059669] bg-[#ECFDF5] p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#059669] text-white">
                <Truck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-lg font-bold uppercase tracking-wide text-[#047857]">
                  Assigned Hill Rider
                </p>
                <p className="flex items-center gap-2 text-xl font-extrabold text-[#0F172A]">
                  <User className="h-5 w-5 text-[#047857]" aria-hidden="true" />
                  {driver.name}
                </p>
                <p className="text-lg font-semibold text-[#0F172A]">
                  Vehicle: {driver.vehicleNumber}
                </p>
              </div>
            </div>

            <a
              href={`tel:${driver.phone}`}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 py-3 text-lg font-bold text-white transition-colors hover:bg-[#047857]"
            >
              <Phone className="h-5 w-5" aria-hidden="true" />
              Call Driver ({driver.phone})
            </a>
          </div>

          {driver.qrCodeUrl && order.paymentStatus !== "Verified" && (
            <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border-2 border-[#E2E8F0] bg-white p-4">
              <img
                src={driver.qrCodeUrl}
                alt={`UPI QR Code for driver ${driver.name}`}
                className="h-28 w-28 rounded-lg border border-[#E2E8F0] object-contain"
              />
              <div>
                <p className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                  <QrCode className="h-5 w-5 text-[#059669]" aria-hidden="true" />
                  Pay Rider via UPI QR
                </p>
                <p className="text-lg text-[#475569]">
                  Scan to pay ₹{totalPayable} directly to {driver.name} when your
                  parcel arrives.
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-4 text-lg text-[#475569]">
          A hill rider will be assigned shortly. You will receive updates on{" "}
          <span className="font-bold text-[#0F172A]">{order.customerPhone}</span>.
        </div>
      )}
    </div>
  );
}
