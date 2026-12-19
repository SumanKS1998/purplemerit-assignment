"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import {
  ArrowDownRight,
  ArrowUpRight,
  AudioLines,
  CalendarDays,
  CalendarCheck,
  Check,
  ChevronRight,
  CircleCheck,
  CreditCard,
  Clock3,
  Ellipsis,
  Handshake,
  Mic,
  Sparkles,
  Radio,
  TrendingUp,
  Video,
  X,
} from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  demoCallInitialSeconds,
  demoCallLobbySeconds,
  demoCallStateChangedEvent,
  getDemoCallStartsAt,
  isDemoCallCancelled,
  isDemoCallJoined,
  setDemoCallCancelled,
  setDemoCallJoined,
} from "@/lib/demo-call-schedule"
import styles from "./bookings-dashboard.module.css"

type BookingRequest = {
  id: string
  name: string
  initials: string
  handle: string
  note: string
  category: "Brands" | "Fans"
  since: string
  message: string
  otherRequestCount: number
  paymentStatus: string
  paymentDetails: string
  date: string
  dayLabel: string
  dayNumber: string
  time: string
  type: "Video" | "Voice"
  duration: string
  price: string
  responseIn: string
}

type UpcomingBooking = {
  id: string
  name: string
  initials: string
  dayLabel: string
  dayNumber: string
  time: string
  type: "Video" | "Voice"
  duration: string
  price: string
  status: "Confirmed" | "Completed"
  startsSoon?: boolean
}

const initialRequests: BookingRequest[] = [
  {
    id: "priya-sharma",
    name: "Priya Sharma",
    initials: "P",
    handle: "@priya.wellness",
    note: "First-time booking",
    category: "Fans",
    since: "Fan since Aug 2026",
    message:
      "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
    otherRequestCount: 1,
    paymentStatus: "₹1,500 paid",
    paymentDetails:
      "Held safely until you accept. Refunded to Priya automatically if you decline.",
    date: "Thu, Oct 8 · 4:00–4:30 PM",
    dayLabel: "THU",
    dayNumber: "8",
    time: "4:00–4:30 PM",
    type: "Video",
    duration: "30 min",
    price: "₹1,500",
    responseIn: "Respond in 22h",
  },
  {
    id: "rohan-mehta",
    name: "Rohan Mehta",
    initials: "R",
    handle: "@rohan.lifts",
    note: "Booked 2 calls before",
    category: "Fans",
    since: "Fan since Jul 2026",
    message: "Quick fitness Q&A, following up on your last reel.",
    otherRequestCount: 0,
    paymentStatus: "₹800 paid",
    paymentDetails:
      "Held safely until you accept. Refunded to Rohan automatically if you decline.",
    date: "Fri, Oct 9 · 11:00–11:15 AM",
    dayLabel: "FRI",
    dayNumber: "9",
    time: "11:00–11:15 AM",
    type: "Voice",
    duration: "15 min",
    price: "₹800",
    responseIn: "Respond in 40h",
  },
  {
    id: "zomato-brand",
    name: "Zomato",
    initials: "Z",
    handle: "Zomato · Brand request",
    note: "Campaign discussion",
    category: "Brands",
    since: "Brand partner request",
    message: "We’d love to discuss an upcoming campaign with you.",
    otherRequestCount: 0,
    paymentStatus: "₹15,000 requested",
    paymentDetails: "The brand will be charged after you accept the booking.",
    date: "Mon, Oct 12 · 2:00–2:30 PM",
    dayLabel: "MON",
    dayNumber: "12",
    time: "2:00–2:30 PM",
    type: "Video",
    duration: "30 min",
    price: "₹15,000",
    responseIn: "Respond in 38h",
  },
]

const initialUpcoming: UpcomingBooking[] = [
  {
    id: "kabir-singh",
    name: "Kabir Singh",
    initials: "K",
    dayLabel: "TODAY",
    dayNumber: "5",
    time: "4:00–4:30 PM",
    type: "Video",
    duration: "30 min",
    price: "₹1,500",
    status: "Confirmed",
    startsSoon: true,
  },
  {
    id: "ananya-rao",
    name: "Ananya Rao",
    initials: "A",
    dayLabel: "WED",
    dayNumber: "7",
    time: "6:00–6:15 PM",
    type: "Voice",
    duration: "15 min",
    price: "₹800",
    status: "Confirmed",
  },
  {
    id: "meera-iyer",
    name: "Meera Iyer",
    initials: "M",
    dayLabel: "SAT",
    dayNumber: "10",
    time: "12:00–12:30 PM",
    type: "Video",
    duration: "30 min",
    price: "₹1,500",
    status: "Confirmed",
  },
]

const pastBookings: UpcomingBooking[] = [
  {
    id: "riya-kapoor",
    name: "Riya Kapoor",
    initials: "R",
    dayLabel: "WED",
    dayNumber: "1",
    time: "3:00–3:30 PM",
    type: "Video",
    duration: "30 min",
    price: "₹1,500",
    status: "Completed",
  },
  {
    id: "dev-malhotra",
    name: "Dev Malhotra",
    initials: "D",
    dayLabel: "FRI",
    dayNumber: "3",
    time: "11:00–11:15 AM",
    type: "Voice",
    duration: "15 min",
    price: "₹800",
    status: "Completed",
  },
]

function makeUpcomingBooking(request: BookingRequest): UpcomingBooking {
  return {
    id: request.id,
    name: request.name,
    initials: request.initials,
    dayLabel: request.dayLabel,
    dayNumber: request.dayNumber,
    time: request.time,
    type: request.type,
    duration: request.duration,
    price: request.price,
    status: "Confirmed",
  }
}

function timeUntilCall(seconds: number) {
  if (seconds <= 0) return "Starting now"

  const totalMinutes = Math.ceil(seconds / 60)
  if (totalMinutes < 60) return `in ${totalMinutes} min`

  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return minutes ? `in ${hours}h ${minutes} min` : `in ${hours}h`
}

function startTimeLabel(timeRange: string) {
  const [start, end] = timeRange.split("–")
  const period = end.trim().slice(-2)
  return `${start.trim()} ${period}`
}

function timeSinceCallStarted(seconds: number) {
  if (seconds < 60) return "just now"
  const minutes = Math.floor(seconds / 60)
  return `${minutes} min ago`
}

const bookingSetupKey = "creators-booking-setup-complete"

function subscribeToBookingSetup(onChange: () => void) {
  window.addEventListener("storage", onChange)
  window.addEventListener(bookingSetupKey, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(bookingSetupKey, onChange)
  }
}

function getBookingSetup() {
  return window.localStorage.getItem(bookingSetupKey) === "true"
}

function getServerBookingSetup() {
  return false
}

function BookingIntro() {
  return (
    <>
      <header className={styles.introHeader}>
        <h1>Bookings</h1>
        <p>Get booked for 1:1 calls by fans and brands.</p>
      </header>
      <section className={styles.introHero}>
        <div className={styles.introCopy}>
          <p className={styles.introEyebrow}>Bookings · 1:1 calls</p>
          <h2>
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className={styles.introDescription}>
            Fans book paid video or voice calls with you. Brands book calls to
            talk collabs. You set the hours and prices — and approve every
            request.
          </p>
          <Link
            className={styles.introAction}
            href="/dashboard/bookings/availability"
          >
            Set up bookings <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <p className={styles.introHint}>
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>
        <div className={styles.introIllustration} aria-hidden="true">
          <div className={styles.heroRequest}>
            <div className={styles.heroRequestTop}>
              <span className={styles.heroInitial}>P</span>
              <div>
                <strong>Priya Sharma</strong>
                <small>Video · 30 min · Thu 4:00 PM</small>
              </div>
              <b>₹1,500</b>
            </div>
            <div className={styles.heroRequestActions}>
              <span>Decline</span>
              <span>Accept</span>
            </div>
          </div>
          <span className={styles.heroPill}>
            <Handshake size={12} aria-hidden="true" /> Nike wants a collab call
          </span>
        </div>
      </section>
      <section className={styles.introSteps}>
        <header>
          <span>Get started · 2 steps</span>
          <span>━ ━ &nbsp;0 of 2 done</span>
        </header>
        <div className={styles.introStepGrid}>
          <article>
            <span>1</span>
            <h2>Set your hours &amp; prices</h2>
            <p>
              Pick when people can book you and what each call costs — all on
              one page.
            </p>
            <Link href="/dashboard/bookings/availability">
              <CalendarCheck size={14} aria-hidden="true" /> Set hours &amp;
              prices
            </Link>
          </article>
          <article>
            <span>2</span>
            <h2>
              Let AI take brand calls <small>Optional</small>
            </h2>
            <p>
              Your AI agent talks in your voice, finds out budget and timeline,
              and sends you a summary.
            </p>
          </article>
        </div>
      </section>
    </>
  )
}

function BookingMetrics() {
  const metrics = [
    { label: "Total live streams", icon: Radio },
    { label: "Total video calls", icon: Video },
    { label: "Total audio calls", icon: AudioLines },
    { label: "Total bookings", icon: CalendarCheck },
  ]
  return (
    <section className={styles.metrics} aria-label="Booking statistics">
      {metrics.map(({ label, icon: Icon }) => (
        <article className={styles.metricCard} key={label}>
          <div className={styles.metricTop}>
            <Icon size={16} aria-hidden="true" />
            <div>
              <span>{label}</span>
              <strong>1,000</strong>
            </div>
          </div>
          <p>
            <TrendingUp size={15} aria-hidden="true" /> <b>+12</b> from last
            week
          </p>
        </article>
      ))}
    </section>
  )
}

export function BookingsDashboard() {
  const setupComplete = useSyncExternalStore(
    subscribeToBookingSetup,
    getBookingSetup,
    getServerBookingSetup
  )
  const [requests, setRequests] = useState(initialRequests)
  const [upcoming, setUpcoming] = useState(initialUpcoming)
  const [activeBookingType, setActiveBookingType] = useState<"Brands" | "Fans">(
    "Fans"
  )
  const [selectedRequest, setSelectedRequest] = useState<BookingRequest | null>(
    null
  )
  const panelCloseButtonRef = useRef<HTMLButtonElement>(null)
  const [declineRequest, setDeclineRequest] = useState<BookingRequest | null>(
    null
  )
  const [declineReason, setDeclineReason] = useState("I’m not available then")
  const [declineMessage, setDeclineMessage] = useState("")
  const [sendBookingLink, setSendBookingLink] = useState(true)
  const [undoRequest, setUndoRequest] = useState<BookingRequest | null>(null)
  const [openBooking, setOpenBooking] = useState<string | null>(null)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [showPastCalls, setShowPastCalls] = useState(false)
  const [cancelAllOpen, setCancelAllOpen] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(
    demoCallInitialSeconds
  )
  const [sessionStartedSeconds, setSessionStartedSeconds] = useState(0)
  const [callLobbyOpen, setCallLobbyOpen] = useState(false)
  const [lateReminderShown, setLateReminderShown] = useState(false)
  const [inCallLobby, setInCallLobby] = useState(false)
  const [callCancelled, setCallCancelled] = useState(false)
  const [notice, setNotice] = useState("")
  const sessionIsLive = remainingSeconds === 0
  const visibleRequests = requests.filter(
    (request) => request.category === activeBookingType
  )
  useEffect(() => {
    const startsAt = getDemoCallStartsAt()

    function updateCallState() {
      const cancelled = isDemoCallCancelled()
      setCallCancelled(cancelled)
      setInCallLobby(isDemoCallJoined())

      if (cancelled) {
        setUpcoming((current) =>
          current.filter((booking) => !booking.startsSoon)
        )
        setCallLobbyOpen(false)
      }
    }

    function updateCountdown() {
      const now = Date.now()
      setRemainingSeconds(Math.max(0, Math.ceil((startsAt - now) / 1000)))
      setSessionStartedSeconds(Math.max(0, Math.floor((now - startsAt) / 1000)))
    }

    updateCallState()
    updateCountdown()
    const timer = window.setInterval(updateCountdown, 1000)
    window.addEventListener(demoCallStateChangedEvent, updateCallState)

    return () => {
      window.clearInterval(timer)
      window.removeEventListener(demoCallStateChangedEvent, updateCallState)
    }
  }, [])

  useEffect(() => {
    if (
      !callCancelled &&
      sessionIsLive &&
      sessionStartedSeconds >= 2 * 60 &&
      !inCallLobby &&
      !lateReminderShown
    ) {
      setLateReminderShown(true)
      setCallLobbyOpen(true)
    }
  }, [
    callCancelled,
    inCallLobby,
    lateReminderShown,
    sessionIsLive,
    sessionStartedSeconds,
  ])

  useEffect(() => {
    const key = "creators-availability-saved-notice"
    if (window.sessionStorage.getItem(key) === "true") {
      window.sessionStorage.removeItem(key)
      setNotice("Availability saved · Your booked calls stay as they are")
    }
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => {
      setNotice("")
      setUndoRequest(null)
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function respondToRequest(
    request: BookingRequest,
    response: "Confirmed" | "Declined"
  ) {
    setRequests((current) => current.filter((item) => item.id !== request.id))

    if (response === "Confirmed") {
      setUpcoming((current) => [makeUpcomingBooking(request), ...current])
      setUndoRequest(null)
      setNotice(`${request.name}’s booking is confirmed.`)
    } else {
      setUndoRequest(request)
      setNotice(
        `Request declined · ${request.name} is refunded ${request.price}`
      )
    }
  }

  function openDeclineDialog(request: BookingRequest) {
    setSelectedRequest(null)
    setDeclineRequest(request)
    setDeclineReason("I’m not available then")
    setDeclineMessage("")
    setSendBookingLink(true)
  }

  function confirmDecline() {
    if (!declineRequest) return
    respondToRequest(declineRequest, "Declined")
    setDeclineRequest(null)
  }

  function undoDecline() {
    if (!undoRequest) return
    setRequests((current) => [undoRequest, ...current])
    setNotice(`Decline undone · ${undoRequest.name}’s request is restored.`)
    setUndoRequest(null)
  }

  function confirmCancelAllCalls() {
    if (upcoming.length === 0) return
    const cancelledCount = upcoming.length
    setDemoCallCancelled(true)
    setUpcoming([])
    setCancelAllOpen(false)
    setUndoRequest(null)
    setNotice(`${cancelledCount} upcoming calls canceled.`)
  }

  function openCallLobby() {
    if (remainingSeconds > demoCallLobbySeconds) return
    setCallLobbyOpen(true)
  }

  function cancelBooking(booking: UpcomingBooking) {
    if (booking.startsSoon) setDemoCallCancelled(true)
    setUpcoming((current) => current.filter((item) => item.id !== booking.id))
    setOpenMenu(null)
    setUndoRequest(null)
    setNotice(`${booking.name}’s booking was removed.`)
  }

  function renderUpcomingBooking(booking: UpcomingBooking) {
    const isExpanded = openBooking === booking.id
    const isMenuOpen = openMenu === booking.id
    const KindIcon = booking.type === "Video" ? Video : Mic

    return (
      <article className={styles.upcomingRow} key={booking.id}>
        <div
          className={`${styles.bookingDate} ${booking.startsSoon ? styles.nearestDate : ""}`}
        >
          <span>{booking.dayLabel}</span>
          <strong>{booking.dayNumber}</strong>
        </div>
        <div className={styles.upcomingDetails}>
          <div className={styles.upcomingNameLine}>
            <span className={styles.personAvatar}>{booking.initials}</span>
            <strong>{booking.name}</strong>
            {!booking.startsSoon && (
              <span className={styles.confirmedBadge}>
                <CircleCheck size={11} aria-hidden="true" />
                {booking.status}
              </span>
            )}
          </div>
          <div className={styles.callSummary}>
            <KindIcon size={11} aria-hidden="true" />
            <span>
              {booking.time} · {booking.type} · {booking.duration} ·{" "}
              {booking.price}
            </span>
          </div>
          {isExpanded && (
            <p className={styles.expandedDetails}>
              {booking.status === "Completed"
                ? "This call is complete. Your booking history is saved here."
                : `Booking confirmed for ${booking.dayLabel.toLowerCase()} ${booking.dayNumber}.`}
            </p>
          )}
        </div>
        <div className={styles.upcomingActions}>
          {booking.startsSoon ? (
            <>
              {sessionIsLive ? (
                <span className={styles.liveBadge}>
                  <span className={styles.liveDot} />
                  Live
                </span>
              ) : (
                <span className={styles.startsSoonBadge}>
                  <Clock3 size={11} aria-hidden="true" />
                  Starts {timeUntilCall(remainingSeconds)}
                </span>
              )}
              {(sessionIsLive || remainingSeconds <= demoCallLobbySeconds) && (
                <button
                  className={`${styles.joinButton} ${sessionIsLive ? styles.liveJoinButton : ""}`}
                  onClick={openCallLobby}
                  type="button"
                >
                  <Video size={12} aria-hidden="true" />
                  {sessionIsLive
                    ? inCallLobby
                      ? "Rejoin"
                      : "Join now"
                    : inCallLobby
                      ? "In lobby"
                      : "Join"}
                </button>
              )}
            </>
          ) : (
            <button
              className={styles.detailsButton}
              onClick={() => setOpenBooking(isExpanded ? null : booking.id)}
              type="button"
            >
              {isExpanded ? "Hide details" : "Details"}
            </button>
          )}
          {booking.status !== "Completed" && (
            <div className={styles.menuWrap}>
              <button
                aria-label={`More options for ${booking.name}’s booking`}
                aria-expanded={isMenuOpen}
                className={styles.moreButton}
                onClick={() => setOpenMenu(isMenuOpen ? null : booking.id)}
                type="button"
              >
                <Ellipsis size={16} aria-hidden="true" />
              </button>
              {isMenuOpen && (
                <div className={styles.bookingMenu}>
                  <button onClick={() => cancelBooking(booking)} type="button">
                    Cancel booking
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </article>
    )
  }

  if (!setupComplete) {
    return (
      <div className={styles.pageContent}>
        <BookingIntro />
      </div>
    )
  }

  return (
    <div className={styles.pageContent}>
      <header className={styles.pageHeader}>
        <div>
          <h1>Bookings</h1>
          <p>
            Manage 1:1 call requests from fans and brands, and your upcoming
            calls.
          </p>
        </div>
        <Link
          className={styles.manageButton}
          href="/dashboard/bookings/availability"
        >
          <CalendarDays size={14} aria-hidden="true" />
          Manage availability &amp; Pricing
        </Link>
      </header>

      <BookingMetrics />
      <div
        className={styles.bookingTabs}
        role="group"
        aria-label="Booking type"
      >
        {(["Brands", "Fans"] as const).map((category) => (
          <button
            aria-pressed={activeBookingType === category}
            className={`${styles.bookingTab} ${activeBookingType === category ? styles.activeBookingTab : ""}`}
            key={category}
            onClick={() => setActiveBookingType(category)}
            type="button"
          >
            {category}
          </button>
        ))}
      </div>

      <div className={styles.dashboardGrid}>
        <section className={styles.bookingColumn} aria-label="Your bookings">
          <div className={styles.callSectionHeader}>
            <div className={styles.headingWithCount}>
              <h2>Needs your response</h2>
              <span className={styles.countBadge}>
                {visibleRequests.length}
              </span>
            </div>
            <span className={styles.expiryNote}>
              Unanswered requests expire after 48h, or 2h before the call
            </span>
          </div>

          {visibleRequests.length > 0 ? (
            <div className={styles.requestList}>
              {visibleRequests.map((request) => {
                const KindIcon = request.type === "Video" ? Video : Mic

                return (
                  <article
                    className={`${styles.requestCard} ${selectedRequest?.id === request.id ? styles.selectedRequestCard : ""}`}
                    key={request.id}
                  >
                    <div className={styles.requestMain}>
                      <span className={styles.personAvatar}>
                        {request.initials}
                      </span>
                      <div className={styles.requestIdentity}>
                        <div className={styles.requestNameLine}>
                          <strong>{request.name}</strong>
                          <span className={styles.requestType}>
                            <KindIcon size={11} aria-hidden="true" />
                            {request.type} · {request.duration}
                          </span>
                        </div>
                        <span className={styles.requestSubline}>
                          {request.handle} · {request.note}
                        </span>
                      </div>
                      <div className={styles.requestPriceBlock}>
                        <strong>{request.price}</strong>
                        <span className={styles.waitingBadge}>
                          <Clock3 size={10} aria-hidden="true" />
                          {request.responseIn}
                        </span>
                      </div>
                    </div>

                    <div className={styles.requestDate}>
                      <CalendarDays size={12} aria-hidden="true" />
                      {request.date}
                    </div>

                    {request.otherRequestCount > 0 && (
                      <p className={styles.conflictNote}>
                        <Clock3 size={11} aria-hidden="true" />
                        {request.otherRequestCount} other request for this time
                        — the first one you accept gets the slot
                      </p>
                    )}
                    <p className={styles.requestMessage}>“{request.message}”</p>

                    <div className={styles.requestFooter}>
                      <button
                        className={styles.viewDetailsButton}
                        onClick={() => setSelectedRequest(request)}
                        type="button"
                      >
                        View details
                        <ChevronRight size={13} aria-hidden="true" />
                      </button>
                      <div className={styles.responseActions}>
                        <button
                          className={styles.declineButton}
                          onClick={() => openDeclineDialog(request)}
                          type="button"
                        >
                          Decline
                        </button>
                        <button
                          className={styles.acceptButton}
                          onClick={() => respondToRequest(request, "Confirmed")}
                          type="button"
                        >
                          Accept
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className={styles.emptyRequests}>
              <CircleCheck size={17} aria-hidden="true" />
              <span>
                You’re all caught up. New booking requests will show here.
              </span>
            </div>
          )}

          <div className={styles.upcomingHeading}>
            <div className={styles.headingWithCount}>
              <h2>Upcoming</h2>
              <span className={styles.countBadge}>{upcoming.length}</span>
            </div>
            <button
              aria-expanded={showPastCalls}
              className={styles.pastCallsButton}
              onClick={() => setShowPastCalls((visible) => !visible)}
              type="button"
            >
              {showPastCalls ? "Hide past calls" : "Past calls"}
              {showPastCalls ? (
                <ArrowDownRight size={13} aria-hidden="true" />
              ) : (
                <ChevronRight size={13} aria-hidden="true" />
              )}
            </button>
          </div>

          <div className={styles.upcomingList}>
            {upcoming.length > 0 ? (
              upcoming.map(renderUpcomingBooking)
            ) : (
              <div className={styles.emptyUpcoming}>No upcoming calls.</div>
            )}
          </div>

          {showPastCalls && (
            <section className={styles.pastSection} aria-label="Past calls">
              <h3>Past calls</h3>
              <div className={styles.upcomingList}>
                {pastBookings.map(renderUpcomingBooking)}
              </div>
            </section>
          )}

          <div className={styles.cancelAllSection}>
            <button
              className={styles.cancelAllButton}
              disabled={upcoming.length === 0}
              onClick={() => setCancelAllOpen(true)}
              type="button"
            >
              Cancel all upcoming calls
            </button>
          </div>
        </section>

        <aside className={styles.rightRail} aria-label="Next call and updates">
          {!callCancelled && (
            <section
              className={styles.nextCallCard}
              aria-labelledby="next-call-title"
            >
              <div className={styles.nextCallTopline}>
                <span>{sessionIsLive ? "Live now" : "Next call"}</span>
                <span>
                  {sessionIsLive
                    ? `Started ${timeSinceCallStarted(sessionStartedSeconds)}`
                    : timeUntilCall(remainingSeconds)}
                </span>
              </div>
              <div className={styles.nextCallIdentity}>
                <span className={styles.nextCallAvatar}>K</span>
                <div>
                  <h2 id="next-call-title">Kabir Singh</h2>
                  <p>Today · 4:00 PM · Video · 30 min</p>
                </div>
              </div>
              <button
                className={`${styles.nextCallJoin} ${sessionIsLive ? styles.nextCallLive : ""}`}
                disabled={remainingSeconds > demoCallLobbySeconds}
                onClick={openCallLobby}
                type="button"
              >
                {(sessionIsLive ||
                  remainingSeconds <= demoCallLobbySeconds) && (
                  <Video size={13} aria-hidden="true" />
                )}
                {sessionIsLive
                  ? inCallLobby
                    ? "Rejoin call"
                    : "Join now"
                  : remainingSeconds > demoCallLobbySeconds
                    ? "Opens at 3:50 PM"
                    : inCallLobby
                      ? "Open call lobby"
                      : "Join call"}
              </button>
              <p className={styles.nextCallHint}>
                {sessionIsLive
                  ? "Kabir is waiting for you."
                  : remainingSeconds > demoCallLobbySeconds
                    ? "You can join 10 minutes before the call."
                    : "Check your camera and mic in the lobby before Kabir joins."}
              </p>
            </section>
          )}

          <section className={styles.agentUpdate}>
            <Sparkles size={15} aria-hidden="true" />
            <p>Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
            <button
              onClick={() => {
                setUndoRequest(null)
                setNotice("Your brand call summaries are up to date.")
              }}
              type="button"
            >
              View all <ChevronRight size={13} aria-hidden="true" />
            </button>
          </section>
        </aside>
      </div>

      {notice && (
        <div className={styles.toast} role="status">
          <Check size={14} aria-hidden="true" />
          {notice}
          {undoRequest && (
            <button
              className={styles.undoButton}
              onClick={undoDecline}
              type="button"
            >
              Undo
            </button>
          )}
          <button
            aria-label="Dismiss notification"
            onClick={() => {
              setNotice("")
              setUndoRequest(null)
            }}
            type="button"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}

      <Sheet
        open={Boolean(selectedRequest)}
        onOpenChange={(open) => {
          if (!open) setSelectedRequest(null)
        }}
      >
        <SheetContent
          className={styles.requestPanel}
          overlayClassName={styles.requestPanelOverlay}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            panelCloseButtonRef.current?.focus({ preventScroll: true })
          }}
          side="right"
        >
          {selectedRequest && (
            <>
              <div className={styles.panelBody}>
                <header className={styles.panelHeader}>
                  <span className={styles.panelAvatar}>
                    {selectedRequest.initials}
                  </span>
                  <div className={styles.panelIdentity}>
                    <SheetTitle className={styles.panelName}>
                      {selectedRequest.name}
                    </SheetTitle>
                    <SheetDescription className={styles.panelSubtitle}>
                      {selectedRequest.handle} · {selectedRequest.since}
                    </SheetDescription>
                    <div className={styles.panelBadges}>
                      <span className={styles.panelTag}>
                        {selectedRequest.note}
                      </span>
                      <span className={styles.panelDeadline}>
                        <Clock3 size={10} aria-hidden="true" />
                        {selectedRequest.responseIn}
                      </span>
                    </div>
                  </div>
                  <button
                    aria-label="Close booking details"
                    className={styles.panelCloseButton}
                    onClick={() => setSelectedRequest(null)}
                    ref={panelCloseButtonRef}
                    type="button"
                  >
                    <X size={17} aria-hidden="true" />
                  </button>
                </header>

                <div className={styles.panelDivider} />

                <div className={styles.panelDetails}>
                  <article className={styles.panelDetailRow}>
                    <span className={styles.panelDetailIcon}>
                      {selectedRequest.type === "Video" ? (
                        <Video size={15} aria-hidden="true" />
                      ) : (
                        <Mic size={15} aria-hidden="true" />
                      )}
                    </span>
                    <div className={styles.panelDetailCopy}>
                      <span>Call</span>
                      <strong>
                        {selectedRequest.type} call · {selectedRequest.duration}
                      </strong>
                    </div>
                  </article>

                  <article className={styles.panelDetailRow}>
                    <span className={styles.panelDetailIcon}>
                      <CalendarDays size={15} aria-hidden="true" />
                    </span>
                    <div className={styles.panelDetailCopy}>
                      <span>When</span>
                      <strong>{selectedRequest.date} IST</strong>
                      {selectedRequest.otherRequestCount > 0 && (
                        <small>
                          {selectedRequest.otherRequestCount} other request for
                          this time — the first one you accept gets the slot
                        </small>
                      )}
                    </div>
                  </article>

                  <article className={styles.panelDetailRow}>
                    <span className={styles.panelDetailIcon}>
                      <CreditCard size={15} aria-hidden="true" />
                    </span>
                    <div className={styles.panelDetailCopy}>
                      <span>Payment</span>
                      <strong>{selectedRequest.paymentStatus}</strong>
                      <small>{selectedRequest.paymentDetails}</small>
                    </div>
                  </article>
                </div>

                <blockquote className={styles.panelMessage}>
                  <strong>Message from {selectedRequest.name}</strong>
                  <p>“{selectedRequest.message}”</p>
                </blockquote>
              </div>

              <footer className={styles.panelFooter}>
                <button
                  className={styles.panelDeclineButton}
                  onClick={() => openDeclineDialog(selectedRequest)}
                  type="button"
                >
                  Decline
                </button>
                <button
                  className={styles.panelAcceptButton}
                  onClick={() => {
                    respondToRequest(selectedRequest, "Confirmed")
                    setSelectedRequest(null)
                  }}
                  type="button"
                >
                  Accept
                </button>
              </footer>
            </>
          )}
        </SheetContent>
      </Sheet>

      <Dialog
        open={Boolean(declineRequest)}
        onOpenChange={(open) => {
          if (!open) setDeclineRequest(null)
        }}
      >
        <DialogContent
          className={styles.declineDialog}
          overlayClassName={styles.declineOverlay}
          showCloseButton={false}
        >
          {declineRequest && (
            <>
              <button
                aria-label="Close decline request dialog"
                className={styles.declineCloseButton}
                onClick={() => setDeclineRequest(null)}
                type="button"
              >
                <X size={17} aria-hidden="true" />
              </button>
              <DialogHeader className={styles.declineHeader}>
                <DialogTitle className={styles.declineTitle}>
                  Decline {declineRequest.name}’s request?
                </DialogTitle>
                <DialogDescription className={styles.declineSubtitle}>
                  {declineRequest.date.split(" · ")[0]} ·{" "}
                  {startTimeLabel(declineRequest.time)} · {declineRequest.type}{" "}
                  · {declineRequest.duration} · {declineRequest.price}
                </DialogDescription>
              </DialogHeader>

              <fieldset className={styles.reasonFieldset}>
                <legend>Reason</legend>
                <div className={styles.reasonOptions}>
                  {[
                    "I’m not available then",
                    "Not something I offer",
                    "Fully booked this week",
                    "Other",
                  ].map((reason) => (
                    <button
                      aria-pressed={declineReason === reason}
                      className={`${styles.reasonOption} ${declineReason === reason ? styles.selectedReasonOption : ""}`}
                      key={reason}
                      onClick={() => setDeclineReason(reason)}
                      type="button"
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className={styles.messageLabel} htmlFor="decline-message">
                Message for {declineRequest.name} <span>(optional)</span>
              </label>
              <p className={styles.messageHelper}>
                {declineRequest.name} will see this. A short note on why helps.
              </p>
              <div className={styles.messageInputWrap}>
                <textarea
                  id="decline-message"
                  maxLength={300}
                  onChange={(event) => setDeclineMessage(event.target.value)}
                  placeholder={`e.g. “Sorry ${declineRequest.name.split(" ")[0]}, I’m travelling that day — would love to chat another time!”`}
                  value={declineMessage}
                />
                <span>{declineMessage.length} / 300</span>
              </div>

              <label className={styles.sendLinkOption}>
                <input
                  checked={sendBookingLink}
                  onChange={(event) => setSendBookingLink(event.target.checked)}
                  type="checkbox"
                />
                <span>
                  <strong>
                    Send my booking link so {declineRequest.name.split(" ")[0]}{" "}
                    can pick another time
                  </strong>
                  <small>
                    They’ll see your open times for the next 30 days.
                  </small>
                </span>
              </label>

              <div className={styles.refundNotice}>
                <CreditCard size={13} aria-hidden="true" />
                <span>
                  {declineRequest.name} gets {declineRequest.price} back
                  automatically. The slot opens up for others.
                </span>
              </div>

              <div className={styles.declineActions}>
                <button
                  className={styles.cancelDeclineButton}
                  onClick={() => setDeclineRequest(null)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className={styles.confirmDeclineButton}
                  onClick={confirmDecline}
                  type="button"
                >
                  Decline request
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={cancelAllOpen} onOpenChange={setCancelAllOpen}>
        <DialogContent
          className={styles.cancelAllDialog}
          overlayClassName={styles.cancelAllOverlay}
          showCloseButton={false}
        >
          <DialogHeader className={styles.cancelAllHeader}>
            <DialogTitle className={styles.cancelAllTitle}>
              Cancel all upcoming calls?
            </DialogTitle>
            <DialogDescription className={styles.cancelAllDescription}>
              This will remove all {upcoming.length} upcoming calls from your
              schedule.
            </DialogDescription>
          </DialogHeader>
          <div className={styles.cancelAllActions}>
            <button
              className={styles.keepCallsButton}
              onClick={() => setCancelAllOpen(false)}
              type="button"
            >
              Keep calls
            </button>
            <button
              className={styles.confirmCancelAllButton}
              onClick={confirmCancelAllCalls}
              type="button"
            >
              Cancel all calls
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={callLobbyOpen} onOpenChange={setCallLobbyOpen}>
        <DialogContent
          className={styles.callDialog}
          overlayClassName={styles.callOverlay}
          showCloseButton={false}
        >
          <button
            aria-label="Close call lobby"
            className={styles.closeDialogButton}
            onClick={() => setCallLobbyOpen(false)}
            type="button"
          >
            <X size={17} aria-hidden="true" />
          </button>
          <DialogHeader className={styles.callDialogHeader}>
            <span
              className={`${styles.callDialogIcon} ${sessionIsLive ? styles.callDialogLive : ""}`}
            >
              <Video size={19} aria-hidden="true" />
            </span>
            <DialogTitle className={styles.callDialogTitle}>
              {sessionIsLive ? "Your call is live" : "Your call is coming up"}
            </DialogTitle>
            <DialogDescription className={styles.callDialogDescription}>
              {sessionIsLive
                ? `Kabir has been waiting for you for ${timeSinceCallStarted(sessionStartedSeconds)}. Join now to start your call.`
                : "The lobby is available 10 minutes before the session. Check your camera and mic before Kabir joins."}
            </DialogDescription>
          </DialogHeader>

          <div className={styles.lobbyBooking}>
            <span className={styles.personAvatar}>K</span>
            <div>
              <strong>Kabir Singh</strong>
              <span>Today · 4:00 PM · Video · 30 min</span>
            </div>
            <span className={styles.lobbyCountdown}>
              {sessionIsLive
                ? `Started ${timeSinceCallStarted(sessionStartedSeconds)}`
                : timeUntilCall(remainingSeconds)}
            </span>
          </div>

          <div className={styles.lobbyReadyNote}>
            <CircleCheck size={15} aria-hidden="true" />
            {sessionIsLive
              ? inCallLobby
                ? "You’re connected to Kabir’s live session."
                : "Kabir is waiting in the live session. Join now to connect."
              : inCallLobby
                ? "You’re in the call lobby. Your camera and microphone are ready to check."
                : "You can join now and wait in the lobby until your call starts."}
          </div>

          <div className={styles.callDialogActions}>
            <button
              className={styles.cancelLobbyButton}
              onClick={() => setCallLobbyOpen(false)}
              type="button"
            >
              Not now
            </button>
            <button
              className={`${styles.enterLobbyButton} ${sessionIsLive ? styles.enterLiveButton : ""}`}
              onClick={() => {
                setDemoCallJoined(true)
                setInCallLobby(true)
                setCallLobbyOpen(false)
              }}
              type="button"
            >
              {sessionIsLive
                ? inCallLobby
                  ? "Return to call"
                  : "Join now"
                : inCallLobby
                  ? "Return to lobby"
                  : "Join call"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
