import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "HillDrop Express | Lower-Hill to Doorstep Delivery",
  description:
    "Fast, reliable parcel and food pickup from lower-hill delivery hubs straight to your doorstep. No login required.",
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${plusJakartaSans.className} min-h-screen bg-[#F8FAFC] text-[#0F172A]`}>
        {children}
      </body>
    </html>
  );
}
