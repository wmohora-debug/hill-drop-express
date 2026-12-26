"use client";

import React, { useMemo, useState } from "react";
import { Check, Edit3, Search, X } from "lucide-react";
import { DominosItemImage } from "@/components/DominosItemImage";
import {
  DOMINOS_CATEGORIES,
  DominosMenuItem,
} from "@/data/dominosMenu";

interface DominosMenuModalProps {
  isOpen: boolean;
  initialCategoryId: string;
  selectedItemName: string;
  onSelectItem: (categoryId: string, itemName: string) => void;
  onSelectCustom: () => void;
  onClose: () => void;
}

type DietaryFilter = "all" | "veg" | "non-veg";

export function DominosMenuModal({
  isOpen,
  initialCategoryId,
  selectedItemName,
  onSelectItem,
  onSelectCustom,
  onClose,
}: DominosMenuModalProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    initialCategoryId || DOMINOS_CATEGORIES[0].id
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>("all");

  const filteredEntries = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    const list: {
      categoryId: string;
      categoryName: string;
      item: DominosMenuItem;
    }[] = [];

    const categoriesToScan = trimmed
      ? DOMINOS_CATEGORIES
      : DOMINOS_CATEGORIES.filter((c) => c.id === activeCategoryId);

    for (const cat of categoriesToScan) {
      for (const item of cat.items) {
        if (dietaryFilter === "veg" && !item.isVeg) continue;
        if (dietaryFilter === "non-veg" && item.isVeg) continue;
        if (
          trimmed &&
          !item.name.toLowerCase().includes(trimmed) &&
          !cat.name.toLowerCase().includes(trimmed)
        ) {
          continue;
        }
        list.push({
          categoryId: cat.id,
          categoryName: cat.name,
          item,
        });
      }
    }
    return list;
  }, [activeCategoryId, dietaryFilter, searchQuery]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Browse Domino's Menu"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] sm:items-center"
      onClick={onClose}
    >
      <div
        className="flex h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#F8FAFC] shadow-xl sm:h-[85dvh] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="border-b border-[#E2E8F0] bg-white px-4 pt-3 pb-3">
          <div className="mx-auto mb-2.5 h-1.5 w-12 rounded-full bg-[#CBD5E1] sm:hidden" />

          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-[#0F172A]">
                Domino&apos;s Menu Photos
              </h3>
              <p className="text-sm text-[#475569]">
                Tap any item to add it to your order
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu picker"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Search Input */}
          <div className="relative mt-3">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Farmhouse, Peppy Paneer, Coke..."
              className="min-h-[46px] w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-10 text-base font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#059669] focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#475569]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Dietary Filter Pills */}
          <div className="mt-2.5 flex items-center gap-2">
            {(
              [
                { id: "all", label: "All Items" },
                { id: "veg", label: "Veg Only" },
                { id: "non-veg", label: "Non-Veg" },
              ] as const
            ).map((filter) => {
              const active = dietaryFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setDietaryFilter(filter.id)}
                  className={`rounded-full border px-3 py-1 text-sm font-bold transition-colors ${
                    active
                      ? "border-[#059669] bg-[#ECFDF5] text-[#047857]"
                      : "border-[#E2E8F0] bg-white text-[#475569]"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {/* Horizontal Scrollable Category Tabs (hidden while searching across all categories) */}
          {!searchQuery.trim() && (
            <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto pb-1">
              {DOMINOS_CATEGORIES.map((cat) => {
                const active = activeCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={`shrink-0 rounded-xl border px-3 py-1.5 text-sm font-bold transition-colors ${
                      active
                        ? "border-[#0F172A] bg-[#0F172A] text-white"
                        : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable 2-Column Photo Grid */}
        <div className="flex-1 overflow-y-auto p-3.5">
          {filteredEntries.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center">
              <p className="text-base font-bold text-[#0F172A]">
                No menu items matched &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSelectCustom();
                  onClose();
                }}
                className="mt-3 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#059669] px-4 py-2 text-base font-bold text-white"
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                <span>Type Custom Item Manually</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredEntries.map(({ categoryId, categoryName, item }, idx) => {
                const isSelected =
                  selectedItemName === item.name &&
                  (searchQuery.trim() !== "" ||
                    categoryId === activeCategoryId);
                return (
                  <button
                    key={`${categoryId}-${item.name}-${idx}`}
                    type="button"
                    onClick={() => {
                      onSelectItem(categoryId, item.name);
                      onClose();
                    }}
                    className={`group flex flex-col overflow-hidden rounded-2xl border-2 bg-white text-left shadow-sm transition-all active:scale-[0.98] ${
                      isSelected
                        ? "border-[#059669] ring-2 ring-[#059669]/20"
                        : "border-[#E2E8F0] hover:border-[#94A3B8]"
                    }`}
                  >
                    <div className="relative w-full">
                      <DominosItemImage
                        src={item.imageUrl}
                        alt={item.name}
                        isVeg={item.isVeg}
                        showDietaryBadge
                        className="aspect-[4/3] w-full"
                      />
                      {isSelected && (
                        <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#059669] text-white shadow">
                          <Check className="h-4 w-4" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-2.5">
                      <p className="line-clamp-2 text-sm font-extrabold leading-snug text-[#0F172A]">
                        {item.name}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between gap-1.5">
                        <span className="text-sm font-extrabold tabular-nums text-[#047857]">
                          {item.basePrice !== null
                            ? `Approx. ₹${Math.round(item.basePrice)}`
                            : "Ask on WhatsApp"}
                        </span>
                        {searchQuery.trim() && (
                          <span className="truncate text-xs font-semibold text-[#64748B]">
                            {categoryName}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Bottom Custom Entry Footer */}
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-3">
          <button
            type="button"
            onClick={() => {
              onSelectCustom();
              onClose();
            }}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-base font-bold text-[#0F172A]"
          >
            <Edit3 className="h-4 w-4 text-[#059669]" aria-hidden="true" />
            <span>Other Item? Type Manually</span>
          </button>
        </div>
      </div>
    </div>
  );
}
