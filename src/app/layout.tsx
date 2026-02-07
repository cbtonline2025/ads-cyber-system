import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ADS-Cyber-System - Aplikasi Digital SPEGSAKU",
  description: "Aplikasi administrasi kelas untuk guru SMP PGRI 1 Kuwarasan tahun ajaran 2025/2026",
  keywords: ["ADS", "SPEGSAKU", "SMP PGRI 1 Kuwarasan", "Administrasi Kelas", "Pendidikan"],
  authors: [{ name: "Catur Pamungkas, S.Pd.Gr." }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "ADS-Cyber-System",
    description: "Aplikasi administrasi kelas modern untuk guru",
    siteName: "ADS-Cyber-System",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ADS-Cyber-System",
    description: "Aplikasi administrasi kelas modern",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
