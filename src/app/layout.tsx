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
  title: "OSIM MAKN Ende — Beranda Resmi Periode 2026/2027",
  description:
    "Portal resmi Organisasi Siswa Intra Madrasah — Madrasah Aliyah Kejuruan Negeri Ende untuk program kerja, berita, galeri dokumentasi, dan kotak aspirasi siswa.",
  icons: {
    icon: "/images/logo-osim.jpg",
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
