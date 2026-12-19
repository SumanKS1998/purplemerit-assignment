import type { Metadata } from "next"

import AvailabilityEditor from "@/components/availability-editor"

export const metadata: Metadata = {
  title: "Availability",
  description: "Set the hours when fans and brands can book calls with you.",
  robots: { index: false, follow: false },
}

export default function AvailabilityPage() {
  return <AvailabilityEditor />
}
