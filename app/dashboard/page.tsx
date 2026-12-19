import type { Metadata } from "next"

import { DashboardSkeleton } from "@/components/dashboard-skeleton"

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
}

export default function DashboardPage() {
  return (
    <DashboardSkeleton
      title="Good afternoon, Aanya"
      description="Here’s what’s happening with your page today."
    />
  )
}
