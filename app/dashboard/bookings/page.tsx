import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, CalendarDays, Handshake } from "lucide-react"

import styles from "./page.module.css"

export const metadata: Metadata = {
  title: "Bookings",
  description:
    "Set up paid calls with fans and brands on your creator website.",
  robots: { index: false, follow: false },
}

export default function DashboardPage() {
  return (
    <div className={styles.pageContent}>
      <header className={styles.pageHeader}>
        <h1>Bookings</h1>
        <p>Get booked for 1:1 calls by fans and brands.</p>
      </header>

      <section className={styles.hero} aria-labelledby="bookings-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Bookings · 1:1 calls</p>
          <h2 id="bookings-title">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className={styles.heroDescription}>
            Fans book paid video or voice calls with you. Brands book calls to
            talk collabs. You set the hours and prices — and approve every
            request.
          </p>
          <a className={styles.heroButton} href="#get-started">
            Set up bookings <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <p className={styles.heroFootnote}>
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>

        <div className={styles.heroArtwork} aria-hidden="true">
          <div className={`${styles.orbit} ${styles.orbitOuter}`} />
          <div className={`${styles.orbit} ${styles.orbitMiddle}`} />
          <div className={`${styles.orbit} ${styles.orbitInner}`} />
          <div className={styles.bookingRequest}>
            <span className={styles.requestAvatar}>P</span>
            <div className={styles.requestDetails}>
              <strong>Priya Sharma</strong>
              <span>Video · 30 min · Thu 4:00 PM</span>
            </div>
            <strong className={styles.requestPrice}>₹1,500</strong>
            <div className={styles.requestActions}>
              <span>Decline</span>
              <span>Accept</span>
            </div>
          </div>
          <div className={styles.brandRequest}>
            <Handshake size={13} strokeWidth={1.8} />
            Nike wants a collab call
          </div>
        </div>
      </section>

      <section
        className={styles.setupCard}
        id="get-started"
        aria-labelledby="setup-heading"
      >
        <div className={styles.setupHeader}>
          <h2 id="setup-heading">Get started · 2 steps + 2 optional</h2>
          <div className={styles.progress} aria-label="0 of 2 done">
            <span className={styles.progressBars} aria-hidden="true">
              <i />
              <i />
            </span>
            <span>0 of 2 done</span>
          </div>
        </div>

        <div className={styles.setupSteps}>
          <article className={styles.step}>
            <span className={styles.stepNumber}>1</span>
            <h3>Set your hours &amp; prices</h3>
            <p>
              Pick when people can book you and what each call costs — all on
              one page.
            </p>
            <Link
              className={styles.stepButton}
              href="/dashboard/bookings/availability"
            >
              <CalendarDays size={13} strokeWidth={1.8} aria-hidden="true" />
              Set hours &amp; prices
            </Link>
          </article>

          <article className={styles.step}>
            <span className={styles.stepNumber}>2</span>
            <div className={styles.optionalTitle}>
              <h3>Let AI take brand calls</h3>
              <span>Optional</span>
            </div>
            <p>
              Your AI agent talks in your voice, finds out budget and timeline,
              and sends you a summary.
            </p>
          </article>
        </div>
      </section>
    </div>
  )
}
