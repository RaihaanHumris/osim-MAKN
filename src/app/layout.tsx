import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";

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

export const metadata: Metadata = {
  metadataBase: new URL("https://osim-makn.vercel.app"),
  title: "OSIM MAKN Ende — Beranda Resmi Periode 2026/2027",
  description:
    "Portal resmi Organisasi Siswa Intra Madrasah — Madrasah Aliyah Kejuruan Negeri Ende untuk program kerja, berita, galeri dokumentasi, dan kotak aspirasi siswa.",
  icons: {
    icon: [{ url: "/images/logo-osim.jpg?v=2", type: "image/jpeg" }],
    shortcut: [{ url: "/images/logo-osim.jpg?v=2", type: "image/jpeg" }],
    apple: [{ url: "/images/logo-osim.jpg?v=2", type: "image/jpeg" }],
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
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
