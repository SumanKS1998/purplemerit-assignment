import type { Metadata } from "next"

import { WebsitePreviewRoute } from "@/components/website-preview-route"

export const metadata: Metadata = {
  title: "Your Website Preview",
  robots: {
    index: false,
    follow: false,
  },
}

export default function WebsitePreviewPage() {
  return <WebsitePreviewRoute />
}
