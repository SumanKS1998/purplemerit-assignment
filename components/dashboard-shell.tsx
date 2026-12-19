"use client"

import type { CSSProperties, ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Handshake,
  House,
  Image as ImageIcon,
  MessageCircle,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react"

import { creatorFontFamilies } from "@/lib/creator-theme"
import { useOnboardingStore } from "@/stores/onboarding-store"
import { UpcomingCallNotification } from "@/components/upcoming-call-notification"
import styles from "./dashboard-shell.module.css"

type NavigationItem = {
  label: string
  icon: LucideIcon
  href?: string
  badge?: string
}

const overviewItems: NavigationItem[] = [
  { label: "Home", icon: House, href: "/dashboard" },
  {
    label: "Bookings",
    icon: CalendarDays,
    href: "/dashboard/bookings",
  },
  { label: "Messages", icon: MessageCircle, href: "/dashboard/messages" },
  { label: "Analytics", icon: BarChart3, href: "/dashboard/analytics" },
]

const mainItems: NavigationItem[] = [
  {
    label: "Brands & Work",
    icon: Handshake,
    href: "/dashboard/brands",
    badge: "3",
  },
  { label: "DM Automation", icon: Zap, href: "/dashboard/dm-automation" },
  { label: "Scheduling Posts", icon: ImageIcon, href: "/dashboard/scheduling" },
]

const moreItems: NavigationItem[] = [
  { label: "Wallet & Earnings", icon: Wallet, href: "/dashboard/wallet" },
  { label: "Learn & Earn", icon: BookOpen, href: "/dashboard/learn" },
]

function NavigationGroup({
  title,
  items,
}: {
  title: string
  items: NavigationItem[]
}) {
  const pathname = usePathname()
  return (
    <section className={styles.navigationGroup}>
      <p className={styles.sectionLabel}>{title}</p>
      <div className={styles.navigationItems}>
        {items.map(({ label, icon: Icon, href, badge }) => {
          const active =
            href === "/dashboard"
              ? pathname === href
              : Boolean(
                  href && (pathname === href || pathname.startsWith(`${href}/`))
                )
          const className = `${styles.navigationItem} ${active ? styles.activeNavigationItem : ""}`

          return href ? (
            <Link
              aria-current={active ? "page" : undefined}
              className={className}
              href={href}
              key={label}
            >
              <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>{label}</span>
              {badge && (
                <span className={styles.notificationBadge}>{badge}</span>
              )}
            </Link>
          ) : (
            <button
              aria-current={active ? "page" : undefined}
              className={className}
              key={label}
              type="button"
            >
              <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>{label}</span>
              {badge && (
                <span className={styles.notificationBadge}>{badge}</span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const profile = useOnboardingStore((state) => state.profile)
  const selectedColor = useOnboardingStore((state) => state.selectedColor)
  const selectedFont = useOnboardingStore((state) => state.selectedFont)
  const displayName = profile
    ? `${profile.firstName} ${profile.lastName}`.trim()
    : "Karina Dang"
  const contact = profile?.contact || "karinadang.design@gmail.com"
  const username = profile?.username || "aanya"
  const initials = profile
    ? `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase()
    : "KD"
  const dashboardStyle = {
    "--dashboard-accent": selectedColor,
    fontFamily: creatorFontFamilies[selectedFont],
  } as CSSProperties

  return (
    <div className={styles.shell} style={dashboardStyle}>
      <aside className={styles.sidebar} aria-label="Dashboard navigation">
        <Link className={styles.brand} href="/dashboard">
          <span className={styles.brandMark} aria-hidden="true" />
          <span>Creators.app</span>
        </Link>

        <section className={styles.websiteSection}>
          <p className={styles.sectionLabel}>Your website</p>
          <button className={styles.websiteButton} type="button">
            <span
              className={styles.websiteAvatar}
              style={
                profile?.photo
                  ? { backgroundImage: `url("${profile.photo}")` }
                  : undefined
              }
              aria-hidden="true"
            >
              {!profile?.photo && initials}
            </span>
            <span className={styles.websiteAddress}>
              creators.app/{username}
            </span>
            <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </section>

        <nav className={styles.navigation} aria-label="Creator dashboard">
          <NavigationGroup title="Overview" items={overviewItems} />
          <NavigationGroup title="Main" items={mainItems} />
          <NavigationGroup title="More" items={moreItems} />
        </nav>

        <button className={styles.accountButton} type="button">
          <span
            className={styles.accountAvatar}
            style={
              profile?.photo
                ? { backgroundImage: `url("${profile.photo}")` }
                : undefined
            }
            aria-hidden="true"
          >
            {!profile?.photo && initials}
          </span>
          <span className={styles.accountDetails}>
            <span className={styles.accountName}>{displayName}</span>
            <span className={styles.accountContact}>{contact}</span>
          </span>
          <span className={styles.accountChevrons} aria-hidden="true">
            <ChevronUp size={14} strokeWidth={1.5} />
            <ChevronDown size={14} strokeWidth={1.5} />
          </span>
        </button>
      </aside>

      <main className={styles.main}>{children}</main>
      <UpcomingCallNotification />
    </div>
  )
}
