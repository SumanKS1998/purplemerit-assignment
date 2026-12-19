"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { useOnboardingStore } from "@/stores/onboarding-store"
import WebsitePreview from "./website-preview"
import styles from "./website-preview-route.module.css"

export function WebsitePreviewRoute() {
  const profile = useOnboardingStore((state) => state.profile)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    setIsReady(true)
  }, [])

  if (!isReady) {
    return (
      <main className={styles.status} aria-busy="true">
        Preparing your website preview…
      </main>
    )
  }

  if (!profile) {
    return (
      <main className={styles.status}>
        <div>
          <h1>Preview unavailable</h1>
          <p>Complete your profile first to see your website preview.</p>
          <Link href="/">Return to Purple Merit</Link>
        </div>
      </main>
    )
  }

  return (
    <WebsitePreview
      firstName={profile.firstName}
      lastName={profile.lastName}
      photo={profile.photo}
      username={profile.username}
    />
  )
}
