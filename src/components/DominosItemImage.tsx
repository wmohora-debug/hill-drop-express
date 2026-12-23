"use client";

import React, { useState } from "react";
import { Pizza } from "lucide-react";

interface DominosItemImageProps {
  src: string;
  alt: string;
  isVeg?: boolean;
  showDietaryBadge?: boolean;
  className?: string;
}

export function DominosItemImage({
  src,
  alt,
  isVeg = true,
  showDietaryBadge = false,
  className = "h-16 w-16 rounded-xl",
}: DominosItemImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-[#F1F5F9] ${className}`}
    >
      {!hasError && src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#ECFDF5] text-[#059669]">
          <Pizza className="h-7 w-7" aria-hidden="true" />
        </div>
      )}

      {showDietaryBadge && (
        <span
          aria-label={isVeg ? "Vegetarian" : "Non-Vegetarian"}
          className={`absolute top-1.5 left-1.5 flex h-4 w-4 items-center justify-center rounded-[4px] border bg-white shadow-sm ${
            isVeg ? "border-[#15803D]" : "border-[#B91C1C]"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isVeg ? "bg-[#15803D]" : "bg-[#B91C1C]"
            }`}
          />
        </span>
      )}
    </div>
  );
}
