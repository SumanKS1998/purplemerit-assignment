"use client"

import type { CSSProperties } from "react"
import { useRouter } from "next/navigation"
import {
  Send,
  ChevronDown,
  CreditCard,
  Image as ImageIcon,
  Link as LinkIcon,
  Pin,
} from "lucide-react"

import { creatorFontFamilies, type CreatorFont } from "@/lib/creator-theme"
import { useOnboardingStore } from "@/stores/onboarding-store"
import styles from "./website-preview.module.css"

type WebsitePreviewProps = {
  firstName: string
  lastName: string
  photo: string | null
  username: string
}

const colors = [
  { name: "Purple", value: "#592eff" },
  { name: "Charcoal", value: "#111111" },
  { name: "Orange", value: "#ff5000" },
  { name: "Red", value: "#ed2929" },
]

const fonts: CreatorFont[] = ["Geist", "Figtree", "DM Sans", "Urbanist"]

const benefits = [
  { icon: ImageIcon, text: "Post exclusive content for your subscribers" },
  { icon: CreditCard, text: "Sell memberships & one-off unlocks" },
  { icon: LinkIcon, text: "Replace every other bio link with this one" },
]

function MediaPlaceholder({ large = false }: { large?: boolean }) {
  return (
    <div
      className={`${styles.mediaPlaceholder} ${large ? styles.mediaLarge : ""}`}
    >
      <ImageIcon size={13} strokeWidth={1.6} aria-hidden="true" />
    </div>
  )
}

export default function WebsitePreview({
  firstName,
  lastName,
  photo,
  username,
}: WebsitePreviewProps) {
  const router = useRouter()
  const selectedColor = useOnboardingStore((state) => state.selectedColor)
  const selectedFont = useOnboardingStore((state) => state.selectedFont)
  const setSelectedColor = useOnboardingStore((state) => state.setSelectedColor)
  const setSelectedFont = useOnboardingStore((state) => state.setSelectedFont)
  const previewStyle = {
    "--preview-accent": selectedColor,
    fontFamily: creatorFontFamilies[selectedFont],
  } as CSSProperties
  const name = [firstName, lastName].filter(Boolean).join(" ") || "Your Name"

  return (
    <main className={styles.page} style={previewStyle}>
      <header className={styles.pageHeader}>
        <h1>Here&apos;s your website</h1>
        <p>
          Preview and customize the look — you can always change this later.
        </p>
      </header>

      <div className={styles.previewLayout}>
        <section className={styles.browserPreview} aria-label="Website preview">
          <div className={styles.browserControls}>
            <span className={styles.windowDots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className={styles.addressBar}>
              creators.app/{username || "username"}
            </span>
          </div>

          <div className={styles.creatorScroll}>
            <nav className={styles.creatorNav} aria-label="Creator website">
              <div className={styles.navLinks}>
                <button className={styles.activeNav} type="button">
                  Home
                </button>
                <button type="button">Exclusive</button>
              </div>
              <div className={styles.siteActions}>
                <button type="button">Log In</button>
                <button className={styles.joinButton} type="button">
                  Join
                </button>
                <button
                  className={styles.shareButton}
                  aria-label="Share site"
                  type="button"
                >
                  <Send size={10} strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>
            </nav>

            <div className={styles.creatorColumns}>
              <aside className={styles.profileColumn}>
                <div
                  className={styles.coverPhoto}
                  style={
                    photo
                      ? {
                          backgroundImage: `linear-gradient(180deg, transparent 58%, rgb(28 25 38 / 25%)), url("${photo}")`,
                        }
                      : undefined
                  }
                  aria-hidden="true"
                />
                <div
                  className={styles.creatorAvatar}
                  style={
                    photo ? { backgroundImage: `url("${photo}")` } : undefined
                  }
                  aria-label={`${name} profile photo`}
                  role="img"
                />
                <div className={styles.creatorIdentity}>
                  <strong>{name}</strong>
                  <span aria-label="Verified creator">✓</span>
                </div>
                <p className={styles.creatorBio}>
                  Yoga teacher &amp; wellness coach · slow living advocate.
                  Sharing what&apos;s helping me build a life that feels good,
                  one mindful step at a time.
                </p>
                <div className={styles.profileActions}>
                  <button className={styles.enquiryButton} type="button">
                    Send Enquiry
                  </button>
                  <button className={styles.connectButton} type="button">
                    Connect <ChevronDown size={10} />
                  </button>
                </div>
                <div className={styles.highlights}>
                  <strong>Highlights</strong>
                  <div className={styles.highlightRow}>
                    {[
                      ["Yoga", "#e2e4dc"],
                      ["Recipes", "#e6ddd6"],
                      ["Studio", "#dcdde5"],
                      ["Q&A", "#e5e0d6"],
                      ["Travel", "#dce4e3"],
                      ["Tips", "#e2dfd8"],
                    ].map(([label, color]) => (
                      <div className={styles.highlight} key={label}>
                        <span style={{ background: color }} />
                        <small>{label}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>

              <section className={styles.feedColumn} aria-label="Creator posts">
                <div className={styles.filters}>
                  <button className={styles.filterSelected} type="button">
                    All
                  </button>
                  <button type="button">Members Only</button>
                  <button type="button">Public</button>
                </div>
                <span className={styles.recent}>Recent</span>
                <div className={styles.pinned}>
                  <Pin size={10} /> Pinned <span>1h ago</span>
                </div>
                <div className={styles.postGrid}>
                  <MediaPlaceholder large />
                  <MediaPlaceholder />
                  <MediaPlaceholder />
                  <MediaPlaceholder />
                  <div className={styles.moreMedia}>+3</div>
                </div>
                <p className={styles.postCaption}>
                  Sunday market haul + what&apos;s in my studio bag this week
                </p>
                <div className={styles.postDivider} aria-hidden="true" />
                <div className={styles.postMeta}>2h ago</div>
                <p className={styles.postText}>
                  Three things I wish someone told me before my first year of
                  teaching yoga: your body will not always feel rested, but
                  you&apos;ll find a practice that brings you back.
                </p>
                <button className={styles.seeMore} type="button">
                  see more
                </button>
                <div className={styles.postDivider} aria-hidden="true" />
                <div className={styles.postMeta}>5h ago</div>
                <div className={styles.secondPostGrid}>
                  <MediaPlaceholder large />
                  <MediaPlaceholder />
                  <MediaPlaceholder />
                </div>
                <p className={styles.postCaption}>Studio shoot</p>
                <div className={styles.postMeta}>18h ago</div>
              </section>

              <aside className={styles.rightColumn}>
                <div className={styles.eventCard}>
                  <span className={styles.eventTag}>
                    <span className={styles.eventDot} aria-hidden="true" />
                    UPCOMING EVENT
                  </span>
                  <strong>Live Q&amp;A: Building a Slow Morning Routine</strong>
                  <small>Sunday · 10:00 AM</small>
                  <button type="button">Set Reminder</button>
                </div>
                <div className={styles.subscriptionHeader}>
                  <strong>Subscriptions</strong>
                  <button type="button">View all ›</button>
                </div>
                <div className={styles.subscriptionCard}>
                  <strong>Community</strong>
                  <b>
                    ₹199 <small>/mo</small>
                  </b>
                  <span>Community posts &amp; Lives</span>
                  <button type="button">Subscribe</button>
                </div>
                <div className={styles.subscriptionCard}>
                  <strong>Inner Circle</strong>
                  <b>
                    ₹599 <small>/mo</small>
                  </b>
                  <span>Everything + 1:1 access</span>
                  <button type="button">Subscribe</button>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <aside className={styles.customizeColumn}>
          <section className={styles.customizeCard}>
            <h2>Make it yours</h2>
            <p className={styles.cardIntro}>
              Pick a look for your site. You can change this anytime.
            </p>

            <h3>Color</h3>
            <div className={styles.colorOptions}>
              {colors.map((color) => (
                <button
                  aria-label={color.name}
                  aria-pressed={selectedColor === color.value}
                  className={styles.colorOption}
                  key={color.value}
                  onClick={() => setSelectedColor(color.value)}
                  type="button"
                >
                  <span
                    className={styles.colorSwatch}
                    style={{ background: color.value }}
                  />
                  <small>{color.name}</small>
                </button>
              ))}
            </div>

            <h3 className={styles.fontLabel}>Font</h3>
            <div className={styles.fontOptions}>
              {fonts.map((font) => (
                <button
                  aria-pressed={selectedFont === font}
                  className={`${styles.fontOption} ${selectedFont === font ? styles.selectedFont : ""}`}
                  key={font}
                  onClick={() => setSelectedFont(font)}
                  style={{ fontFamily: creatorFontFamilies[font] }}
                  type="button"
                >
                  <span>Aa</span>
                  {font}
                </button>
              ))}
            </div>
          </section>

          <section
            className={styles.benefitCard}
            aria-label="Creator website features"
          >
            {benefits.map(({ icon: Icon, text }) => (
              <div className={styles.benefit} key={text}>
                <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                <span>{text}</span>
              </div>
            ))}
          </section>
        </aside>
      </div>

      <div className={styles.bottomActions}>
        <button className={styles.completeButton} type="button">
          Complete Building the Website
        </button>
        <button
          className={styles.skipButton}
          onClick={() => router.push("/dashboard/bookings")}
          type="button"
        >
          Skip to Dashboard
        </button>
      </div>
    </main>
  )
}
