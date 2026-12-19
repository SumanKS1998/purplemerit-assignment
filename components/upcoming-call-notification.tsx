"use client"

import { useEffect, useState } from "react"
import { Check, Clock3, Video, X } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  demoCallInitialSeconds,
  demoCallReminderSeconds,
  demoCallStateChangedEvent,
  getDemoCallStartsAt,
  isDemoCallCancelled,
  isDemoCallJoined,
  setDemoCallJoined,
} from "@/lib/demo-call-schedule"
import styles from "./upcoming-call-notification.module.css"

function formatRemainingMinutes(seconds: number) {
  return Math.max(1, Math.ceil(seconds / 60))
}

export function UpcomingCallNotification() {
  const [remainingSeconds, setRemainingSeconds] = useState(
    demoCallInitialSeconds
  )
  const [callCancelled, setCallCancelled] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [notificationDismissed, setNotificationDismissed] = useState(false)
  const [liveNotificationDismissed, setLiveNotificationDismissed] =
    useState(false)
  const [snoozedUntil, setSnoozedUntil] = useState(0)
  const [lobbyOpen, setLobbyOpen] = useState(false)
  const [inLobby, setInLobby] = useState(false)
  const callIsLive = remainingSeconds === 0

  useEffect(() => {
    const startsAt = getDemoCallStartsAt()

    function syncCallState() {
      setCallCancelled(isDemoCallCancelled())
      setInLobby(isDemoCallJoined())
    }

    function updateCountdown() {
      setRemainingSeconds(
        Math.max(0, Math.ceil((startsAt - Date.now()) / 1000))
      )
    }

    syncCallState()
    updateCountdown()
    const timer = window.setInterval(updateCountdown, 1000)
    window.addEventListener(demoCallStateChangedEvent, syncCallState)

    return () => {
      window.clearInterval(timer)
      window.removeEventListener(demoCallStateChangedEvent, syncCallState)
    }
  }, [])

  useEffect(() => {
    const shouldShow =
      !callCancelled &&
      (callIsLive
        ? !liveNotificationDismissed
        : !inLobby &&
          !notificationDismissed &&
          remainingSeconds <= demoCallReminderSeconds &&
          Date.now() >= snoozedUntil)

    setNotificationOpen(shouldShow)
  }, [
    callCancelled,
    callIsLive,
    inLobby,
    liveNotificationDismissed,
    notificationDismissed,
    remainingSeconds,
    snoozedUntil,
  ])

  function remindInFiveMinutes() {
    setSnoozedUntil(Date.now() + 5 * 60 * 1000)
    setNotificationOpen(false)
  }

  function dismissNotification() {
    if (callIsLive) setLiveNotificationDismissed(true)
    else setNotificationDismissed(true)
    setNotificationOpen(false)
  }

  function openLobby() {
    if (callIsLive) setLiveNotificationDismissed(true)
    else setNotificationDismissed(true)
    setNotificationOpen(false)
    setLobbyOpen(true)
  }

  function joinLobby() {
    setDemoCallJoined(true)
    setInLobby(true)
    setLobbyOpen(false)
  }

  if (callCancelled) return null

  return (
    <>
      {notificationOpen && (
        <aside
          aria-label={
            callIsLive ? "Call started notification" : "Upcoming call reminder"
          }
          className={styles.notification}
          role="status"
        >
          <span className={styles.creatorAvatar} aria-hidden="true">
            K
          </span>
          <div className={styles.notificationCopy}>
            <span
              className={`${styles.eyebrow} ${callIsLive ? styles.liveEyebrow : ""}`}
            >
              {callIsLive && <span className={styles.liveDot} />}
              {callIsLive
                ? "Live now"
                : `Starts in ${formatRemainingMinutes(remainingSeconds)} min`}
            </span>
            <strong>
              {callIsLive
                ? "Kabir is waiting — your call has started"
                : "Your call with Kabir is coming up"}
            </strong>
            <span className={styles.callDetails}>
              Kabir Singh · Video · 30 min
            </span>
          </div>
          <button
            aria-label="Dismiss call reminder"
            className={styles.dismissButton}
            onClick={dismissNotification}
            type="button"
          >
            <X size={15} aria-hidden="true" />
          </button>
          <div className={styles.actions}>
            {callIsLive ? (
              <>
                <button
                  className={styles.snoozeButton}
                  onClick={dismissNotification}
                  type="button"
                >
                  Dismiss
                </button>
                <button
                  className={styles.joinNowButton}
                  onClick={openLobby}
                  type="button"
                >
                  <Video size={13} aria-hidden="true" />
                  Join now
                </button>
              </>
            ) : (
              <>
                <button
                  className={styles.snoozeButton}
                  onClick={remindInFiveMinutes}
                  type="button"
                >
                  Remind me in 5 min
                </button>
                <button
                  className={styles.openLobbyButton}
                  onClick={openLobby}
                  type="button"
                >
                  <Video size={13} aria-hidden="true" />
                  Open lobby
                </button>
              </>
            )}
          </div>
        </aside>
      )}

      <Dialog open={lobbyOpen} onOpenChange={setLobbyOpen}>
        <DialogContent
          className={styles.lobbyDialog}
          overlayClassName={styles.lobbyOverlay}
          showCloseButton={false}
        >
          <button
            aria-label="Close call lobby"
            className={styles.lobbyCloseButton}
            onClick={() => setLobbyOpen(false)}
            type="button"
          >
            <X size={16} aria-hidden="true" />
          </button>
          <DialogHeader className={styles.lobbyHeader}>
            <span className={styles.lobbyIcon}>
              <Video size={19} aria-hidden="true" />
            </span>
            <DialogTitle className={styles.lobbyTitle}>
              {remainingSeconds === 0
                ? "Your call is live"
                : "Your call with Kabir"}
            </DialogTitle>
            <DialogDescription className={styles.lobbyDescription}>
              {remainingSeconds === 0
                ? "Kabir Singh is waiting in your live session."
                : `Kabir Singh · Video · 30 min · Starts in ${formatRemainingMinutes(remainingSeconds)} min`}
            </DialogDescription>
          </DialogHeader>
          <div className={styles.lobbyStatus}>
            <Clock3 size={14} aria-hidden="true" />
            {remainingSeconds === 0
              ? "Your call has started. Join now to connect."
              : "You can wait here until your call starts."}
          </div>
          <button
            className={styles.joinCallButton}
            onClick={joinLobby}
            type="button"
          >
            <Check size={14} aria-hidden="true" />
            {remainingSeconds === 0 ? "Join now" : "Join lobby"}
          </button>
        </DialogContent>
      </Dialog>
    </>
  )
}
