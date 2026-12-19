import type { Metadata } from "next"
import { Geist, Inter } from "next/font/google"
import localFont from "next/font/local"

import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  preload: false,
})

const figtree = localFont({
  src: "./fonts/figtree-latin.woff2",
  variable: "--font-figtree",
  weight: "400 700",
  display: "swap",
  preload: false,
})
const dmSans = localFont({
  src: "./fonts/dm-sans-latin.woff2",
  variable: "--font-dm-sans",
  weight: "400 700",
  display: "swap",
  preload: false,
})
const urbanist = localFont({
  src: "./fonts/urbanist-latin.woff2",
  variable: "--font-urbanist",
  weight: "400 700",
  display: "swap",
  preload: false,
})

export const metadata: Metadata = {
  applicationName: "Purple Merit",
  title: {
    default: "Purple Merit",
    template: "%s | Purple Merit",
  },
  description: "Purple Merit landing page.",
  openGraph: {
    title: "Purple Merit",
    description: "Purple Merit landing page.",
    siteName: "Purple Merit",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Purple Merit",
    description: "Purple Merit landing page.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geist.variable} ${figtree.variable} ${dmSans.variable} ${urbanist.variable}`}
    >
      <body>{children}</body>
    </html>
  )
}
