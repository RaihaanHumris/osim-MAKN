import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";
import { PWARegister } from "@/components/PWARegister";
import { OfflineIndicator } from "@/components/OfflineIndicator";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#065F46",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://osim-makn.vercel.app"),
  title: "OSIM MAKN Ende — Beranda Resmi Periode 2026/2027",
  description:
    "Portal resmi Organisasi Siswa Intra Madrasah — Madrasah Aliyah Kejuruan Negeri Ende untuk program kerja, berita, galeri dokumentasi, dan kotak aspirasi siswa.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "OSIM MAKN",
  },
  icons: {
    icon: [
      { url: "/pwa-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/images/logo-osim.jpg?v=2", type: "image/jpeg" },
    ],
    shortcut: [{ url: "/pwa-192x192.png", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "OSIM MAKN Ende — Portal Resmi",
    description:
      "Portal resmi Organisasi Siswa Intra Madrasah — Madrasah Aliyah Kejuruan Negeri Ende.",
    images: [{ url: "/images/logo-osim.jpg", alt: "Logo OSIM MAKN Ende" }],
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#FBF9F2] text-[#1C1917]">
        <PWARegister />
        <ToastProvider>
          {children}
          <OfflineIndicator />
        </ToastProvider>
      </body>
    </html>
  );
}
