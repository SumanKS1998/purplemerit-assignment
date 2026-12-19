import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { DashboardSkeleton } from "@/components/dashboard-skeleton"

const sections: Record<string, string> = {
  messages: "Messages",
  analytics: "Analytics",
  brands: "Brands & Work",
  "dm-automation": "DM Automation",
  scheduling: "Scheduling Posts",
  wallet: "Wallet & Earnings",
  learn: "Learn & Earn",
}

type PageProps = { params: Promise<{ section: string }> }

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { section } = await params
  return {
    title: sections[section] ?? "Dashboard",
    robots: { index: false, follow: false },
  }
}

export default async function DashboardSection({ params }: PageProps) {
  const { section } = await params
  const title = sections[section]
  if (!title) notFound()
  return (
    <DashboardSkeleton
      title={title}
      description={`Your ${title.toLowerCase()} dashboard.`}
    />
  )
}
