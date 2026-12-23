import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "HillDrop Express | Mobile Hill Delivery",
  description:
    "Order pickup for Flipkart, Amazon, Meesho, Nykaa, Myntra, Ajio, Domino's, and Emergency Courier Drop straight on WhatsApp.",
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${plusJakartaSans.className} min-h-dvh bg-[#F1F5F9] text-[#0F172A]`}
      >
        {children}
      </body>
    </html>
  );
}
