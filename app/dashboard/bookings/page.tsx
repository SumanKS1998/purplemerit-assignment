import type { Metadata } from "next"

import { BookingsDashboard } from "@/components/bookings-dashboard"

export const metadata: Metadata = {
  title: "Bookings",
  description:
    "Review booking requests, upcoming calls, and your call status in Creators.app.",
  robots: { index: false, follow: false },
}

export default function BookingsPage() {
  return <BookingsDashboard />
}
