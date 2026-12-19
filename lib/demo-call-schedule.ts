const callStartStorageKey = "purple-merit-demo-call-start"
const callCancelledStorageKey = "purple-merit-demo-call-cancelled"
const callJoinedStorageKey = "purple-merit-demo-call-joined"
export const demoCallStateChangedEvent = "purple-merit-demo-call-state-changed"

export const demoCallInitialSeconds = 2 * 60 * 60 + 15 * 60
export const demoCallReminderSeconds = 30 * 60
export const demoCallLobbySeconds = 10 * 60

let fallbackCallStartsAt: number | null = null

export function getDemoCallStartsAt() {
  try {
    const storedTimestamp = Number(
      window.sessionStorage.getItem(callStartStorageKey)
    )
    if (Number.isFinite(storedTimestamp) && storedTimestamp > 0) {
      return storedTimestamp
    }

    const startsAt = Date.now() + demoCallInitialSeconds * 1000
    window.sessionStorage.setItem(callStartStorageKey, String(startsAt))
    return startsAt
  } catch {
    fallbackCallStartsAt ??= Date.now() + demoCallInitialSeconds * 1000
    return fallbackCallStartsAt
  }
}

export function isDemoCallCancelled() {
  try {
    return window.sessionStorage.getItem(callCancelledStorageKey) === "true"
  } catch {
    return false
  }
}

export function setDemoCallCancelled(cancelled: boolean) {
  try {
    window.sessionStorage.setItem(callCancelledStorageKey, String(cancelled))
  } catch {
    // The dashboard still updates locally when session storage is unavailable.
  }
  window.dispatchEvent(new Event(demoCallStateChangedEvent))
}

export function isDemoCallJoined() {
  try {
    return window.sessionStorage.getItem(callJoinedStorageKey) === "true"
  } catch {
    return false
  }
}

export function setDemoCallJoined(joined: boolean) {
  try {
    window.sessionStorage.setItem(callJoinedStorageKey, String(joined))
  } catch {
    // The dashboard still updates locally when session storage is unavailable.
  }
  window.dispatchEvent(new Event(demoCallStateChangedEvent))
}
