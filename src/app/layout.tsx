import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// Ganti dengan domain produksi yang benar setelah deployment.
const siteUrl = "https://laskar-anti-kuman.vercel.app/";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Laskar Anti Kuman | Game Edukasi Pencegahan TBC",
    template: "%s | Laskar Anti Kuman",
  },

  description:
    "Laskar Anti Kuman adalah game edukasi interaktif untuk mengenal tuberkulosis (TBC), memahami cara penularannya, dan mempelajari langkah pencegahan melalui permainan yang menyenangkan.",

  applicationName: "Laskar Anti Kuman",

  category: "education",

  keywords: [
    "Laskar Anti Kuman",
    "game edukasi TBC",
    "game pencegahan TBC",
    "edukasi tuberkulosis",
    "pencegahan tuberkulosis",
    "media edukasi kesehatan",
    "edukasi kesehatan interaktif",
    "game kesehatan",
    "literasi kesehatan masyarakat",
  ],

  authors: [
    {
      name: "Tim Laskar Anti Kuman",
    },
  ],

  creator: "Tim Laskar Anti Kuman",

  publisher: "Tim Laskar Anti Kuman",

  alternates: {
    canonical: "/",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "Laskar Anti Kuman",
    title: "Laskar Anti Kuman | Game Edukasi Pencegahan TBC",
    description:
      "Belajar mengenali TBC dan memahami langkah pencegahannya melalui game edukasi interaktif.",
    // Aktifkan setelah gambar tersedia di public/og-image.png.
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Laskar Anti Kuman - Game Edukasi Pencegahan TBC",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Laskar Anti Kuman | Game Edukasi Pencegahan TBC",
    description: "Game edukasi interaktif untuk belajar tentang TBC dan pencegahannya.",
    images: ["/og-image.png"],
  },

  // Isi dengan kode verifikasi dari Google Search Console.
  verification: {
    google: "L84BRxhPhd1yH63MSQ9ulTUNomYpjkKG9py_L8sI-5s",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#10b981",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
