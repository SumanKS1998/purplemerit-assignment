"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Popover, Select } from "radix-ui"
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  ExternalLink,
  Globe,
  Plus,
  Shield,
  X,
} from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import styles from "./availability-editor.module.css"

type TimeInterval = {
  id: string
  start: string
  end: string
}

type WeeklyDay = {
  name: string
  enabled: boolean
  intervals: TimeInterval[]
}

type EditDraft = {
  day: string
  id: string
  start: string
  end: string
  isNew: boolean
}

type DateRange = {
  start: Date
  end: Date
}

type UnavailableDay = DateRange & {
  id: string
  note: string
}

type SelectOption = {
  value: string
  label: string
  disabled?: boolean
}

type AvailabilityTab = "availability" | "pricing"
type BookingRules = {
  break: string
  notice: string
  horizon: string
}
const availabilityStorageKey = "creators-booking-availability"
const availabilitySavedNoticeKey = "creators-availability-saved-notice"

type AvailabilitySnapshot = {
  weeklyHours: WeeklyDay[]
  timezone: string
  rules: BookingRules
  unavailableDays: UnavailableDay[]
}

const dayNames = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]

const initialWeeklyHours: WeeklyDay[] = [
  {
    name: "Monday",
    enabled: true,
    intervals: [
      { id: "monday-1", start: "10:00 AM", end: "1:00 PM" },
      { id: "monday-2", start: "3:00 PM", end: "6:00 PM" },
    ],
  },
  {
    name: "Tuesday",
    enabled: true,
    intervals: [
      { id: "tuesday-1", start: "10:00 AM", end: "1:00 PM" },
      { id: "tuesday-2", start: "2:00 PM", end: "6:00 PM" },
    ],
  },
  {
    name: "Wednesday",
    enabled: true,
    intervals: [{ id: "wednesday-1", start: "10:00 AM", end: "2:00 PM" }],
  },
  {
    name: "Thursday",
    enabled: true,
    intervals: [
      { id: "thursday-1", start: "11:00 AM", end: "1:00 PM" },
      { id: "thursday-2", start: "2:00 PM", end: "6:00 PM" },
    ],
  },
  {
    name: "Friday",
    enabled: true,
    intervals: [{ id: "friday-1", start: "10:00 AM", end: "4:00 PM" }],
  },
  {
    name: "Saturday",
    enabled: true,
    intervals: [{ id: "saturday-1", start: "11:00 AM", end: "2:00 PM" }],
  },
  { name: "Sunday", enabled: false, intervals: [] },
]

const timeOptions = Array.from({ length: 36 }, (_, index) => {
  const totalMinutes = 6 * 60 + index * 30
  const hour = Math.floor(totalMinutes / 60) % 12 || 12
  const minute = totalMinutes % 60
  const period = totalMinutes >= 12 * 60 ? "PM" : "AM"
  const value = `${hour}:${minute.toString().padStart(2, "0")} ${period}`

  return { value, label: value }
})

const timeZones: SelectOption[] = [
  { value: "Asia/Kolkata (IST)", label: "Asia/Kolkata (IST)" },
  { value: "America/Los_Angeles (PDT)", label: "America/Los_Angeles (PDT)" },
  { value: "Europe/London (BST)", label: "Europe/London (BST)" },
]

const defaultTimezone = "Asia/Kolkata (IST)"

const recommendedRules: BookingRules = {
  break: "15 min",
  notice: "24 hours",
  horizon: "30 days ahead",
}

const initialUnavailableDays: UnavailableDay[] = [
  {
    id: "travelling",
    start: new Date(2026, 9, 15),
    end: new Date(2026, 9, 18),
    note: "Travelling",
  },
]

const bookedCalls = [
  {
    date: new Date(2026, 9, 21),
    name: "Ananya Rao",
    detail: "Wed, Oct 21 · 6:00 PM · Voice",
  },
  {
    date: new Date(2026, 9, 22),
    name: "Mamaearth",
    detail: "Thu, Oct 22 · 2:00 PM · Video",
  },
]

function copyWeeklyHours(days: WeeklyDay[]) {
  return days.map((day) => ({
    ...day,
    intervals: day.intervals.map((interval) => ({ ...interval })),
  }))
}

function copyUnavailableDays(days: UnavailableDay[]) {
  return days.map((day) => ({
    ...day,
    start: new Date(day.start),
    end: new Date(day.end),
  }))
}

function initialAvailabilitySnapshot(): AvailabilitySnapshot {
  return {
    weeklyHours: copyWeeklyHours(initialWeeklyHours),
    timezone: defaultTimezone,
    rules: { ...recommendedRules },
    unavailableDays: copyUnavailableDays(initialUnavailableDays),
  }
}

function PickerSelect({
  value,
  onValueChange,
  options,
  ariaLabel,
  className = "",
}: {
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  ariaLabel: string
  className?: string
}) {
  return (
    <Select.Root value={value} onValueChange={onValueChange}>
      <Select.Trigger
        aria-label={ariaLabel}
        className={`${styles.selectTrigger} ${className}`}
      >
        <Select.Value />
        <Select.Icon>
          <ChevronDown size={13} aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          align="start"
          className={styles.selectContent}
          position="popper"
          sideOffset={5}
        >
          <Select.Viewport>
            {options.map((option) => (
              <Select.Item
                className={styles.selectItem}
                disabled={option.disabled}
                key={option.value}
                value={option.value}
              >
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={14} aria-hidden="true" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}

function TimeIntervalEditor({
  start,
  end,
  options,
  onStartChange,
  onEndChange,
  onSave,
  onCancel,
}: {
  start: string
  end: string
  options: SelectOption[]
  onStartChange: (value: string) => void
  onEndChange: (value: string) => void
  onSave: () => void
  onCancel: () => void
}) {
  return (
    <div className={styles.intervalEditor}>
      <PickerSelect
        ariaLabel="Start time"
        className={styles.timeSelect}
        onValueChange={onStartChange}
        options={options}
        value={start}
      />
      <span className={styles.intervalDash}>–</span>
      <PickerSelect
        ariaLabel="End time"
        className={styles.timeSelect}
        onValueChange={onEndChange}
        options={options}
        value={end}
      />
      <button
        aria-label="Save hours"
        className={styles.confirmInterval}
        onClick={onSave}
        type="button"
      >
        <Check size={15} aria-hidden="true" />
      </button>
      <button
        aria-label="Cancel editing hours"
        className={styles.cancelInterval}
        onClick={onCancel}
        type="button"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  )
}

function toMinutes(value: string) {
  const [time, period] = value.split(" ")
  const [rawHour, minute] = time.split(":").map(Number)
  const hour = (rawHour % 12) + (period === "PM" ? 12 : 0)

  return hour * 60 + minute
}

function sameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

function dateValue(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

function dateIsBetween(date: Date, start: Date, end: Date) {
  return (
    dateValue(date) >= dateValue(start) && dateValue(date) <= dateValue(end)
  )
}

function hasSameHours(source: WeeklyDay, target: WeeklyDay) {
  return (
    source.enabled === target.enabled &&
    source.intervals.length === target.intervals.length &&
    source.intervals.every(
      (interval, index) =>
        interval.start === target.intervals[index]?.start &&
        interval.end === target.intervals[index]?.end
    )
  )
}

function shortDayName(name: string) {
  return name.slice(0, 3)
}

function joinDayNames(names: string[]) {
  if (names.length < 2) return names[0] ?? ""
  if (names.length === 2) return `${names[0]} and ${names[1]}`

  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

function formatLongDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  })
}

export default function AvailabilityEditor() {
  const router = useRouter()
  const [weeklyHours, setWeeklyHours] = useState<WeeklyDay[]>(() =>
    copyWeeklyHours(initialWeeklyHours)
  )
  const [draft, setDraft] = useState<EditDraft | null>(null)
  const [draftError, setDraftError] = useState("")
  const [copySource, setCopySource] = useState<string | null>(null)
  const [copyTargets, setCopyTargets] = useState<string[]>([])
  const [timezone, setTimezone] = useState(defaultTimezone)
  const [rules, setRules] = useState<BookingRules>(recommendedRules)
  const [activeTab, setActiveTab] = useState<AvailabilityTab>("availability")
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">(
    "idle"
  )
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false)
  const [pendingDestination, setPendingDestination] = useState<string | null>(
    null
  )
  const [pendingTab, setPendingTab] = useState<AvailabilityTab | null>(null)
  const saveTimeout = useRef<number | null>(null)
  const savedAvailability = useRef<AvailabilitySnapshot | null>(null)
  if (savedAvailability.current === null) {
    savedAvailability.current = initialAvailabilitySnapshot()
  }
  const [unavailableOpen, setUnavailableOpen] = useState(false)
  const [unavailableDays, setUnavailableDays] = useState<UnavailableDay[]>(() =>
    copyUnavailableDays(initialUnavailableDays)
  )
  const [visibleMonth, setVisibleMonth] = useState(new Date(2026, 9, 1))
  const [selectedStart, setSelectedStart] = useState<Date | null>(null)
  const [selectedEnd, setSelectedEnd] = useState<Date | null>(null)
  const [unavailableNote, setUnavailableNote] = useState("")
  const [bookingLinkCopied, setBookingLinkCopied] = useState(false)

  const virtualToday = new Date(2026, 9, 19)
  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0
  ).getDate()
  const firstDayOffset =
    (new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).getDay() +
      6) %
    7
  const calendarCells = [
    ...Array.from({ length: firstDayOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]
  const selectionEnd = selectedEnd ?? selectedStart
  const conflicts =
    selectedStart && selectionEnd
      ? bookedCalls.filter((call) =>
          dateIsBetween(call.date, selectedStart, selectionEnd)
        )
      : []

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(availabilityStorageKey)
      if (!stored) return
      const saved = JSON.parse(stored) as AvailabilitySnapshot
      if (
        !Array.isArray(saved.weeklyHours) ||
        !Array.isArray(saved.unavailableDays) ||
        !saved.rules ||
        !saved.timezone
      )
        return
      const snapshot = {
        ...saved,
        unavailableDays: copyUnavailableDays(saved.unavailableDays),
      }
      savedAvailability.current = snapshot
      setWeeklyHours(copyWeeklyHours(snapshot.weeklyHours))
      setTimezone(snapshot.timezone)
      setRules({ ...snapshot.rules })
      setUnavailableDays(copyUnavailableDays(snapshot.unavailableDays))
    } catch {
      // Keep the initial settings if stored data is unavailable.
    }
  }, [])

  useEffect(
    () => () => {
      if (saveTimeout.current !== null) {
        window.clearTimeout(saveTimeout.current)
      }
    },
    []
  )

  useEffect(() => {
    if (!hasUnsavedChanges) return

    function guardInternalNavigation(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      ) {
        return
      }

      const anchor = event.target.closest<HTMLAnchorElement>("a[href]")
      if (
        !anchor ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return
      }

      const destination = new URL(anchor.href)
      if (
        destination.origin !== window.location.origin ||
        destination.pathname === window.location.pathname
      ) {
        return
      }

      event.preventDefault()
      event.stopPropagation()
      setPendingDestination(
        `${destination.pathname}${destination.search}${destination.hash}`
      )
      setPendingTab(null)
      setLeaveDialogOpen(true)
    }

    function warnBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ""
    }

    document.addEventListener("click", guardInternalNavigation, true)
    window.addEventListener("beforeunload", warnBeforeUnload)

    return () => {
      document.removeEventListener("click", guardInternalNavigation, true)
      window.removeEventListener("beforeunload", warnBeforeUnload)
    }
  }, [hasUnsavedChanges])

  function markUnsaved() {
    if (saveTimeout.current !== null) {
      window.clearTimeout(saveTimeout.current)
      saveTimeout.current = null
    }
    setSaveStatus("idle")
    setHasUnsavedChanges(true)
  }

  function beginSave(destination?: string, nextTab?: AvailabilityTab) {
    const snapshot: AvailabilitySnapshot = {
      weeklyHours: copyWeeklyHours(weeklyHours),
      timezone,
      rules: { ...rules },
      unavailableDays: copyUnavailableDays(unavailableDays),
    }

    if (saveTimeout.current !== null) {
      window.clearTimeout(saveTimeout.current)
    }

    setSaveStatus("saving")
    saveTimeout.current = window.setTimeout(() => {
      savedAvailability.current = snapshot
      window.localStorage.setItem(
        availabilityStorageKey,
        JSON.stringify(snapshot)
      )
      window.localStorage.setItem("creators-booking-setup-complete", "true")
      window.dispatchEvent(new Event("creators-booking-setup-complete"))
      setSaveStatus("saved")
      setHasUnsavedChanges(false)
      saveTimeout.current = null
      if (destination) {
        router.push(destination)
        return
      }
      if (nextTab) {
        setActiveTab(nextTab)
        return
      }

      window.sessionStorage.setItem(availabilitySavedNoticeKey, "true")
      router.push("/dashboard/bookings")
    }, 900)
  }

  function saveAvailability() {
    if (saveStatus !== "idle") return
    beginSave()
  }

  function requestTabChange(tab: AvailabilityTab) {
    if (tab === activeTab) return
    if (!hasUnsavedChanges) {
      setActiveTab(tab)
      return
    }

    setPendingDestination(null)
    setPendingTab(tab)
    setLeaveDialogOpen(true)
  }

  function discardPendingChanges() {
    const destination = pendingDestination
    const tab = pendingTab
    if (saveTimeout.current !== null) {
      window.clearTimeout(saveTimeout.current)
      saveTimeout.current = null
    }
    setLeaveDialogOpen(false)
    setPendingDestination(null)
    setPendingTab(null)

    if (tab) {
      const saved = savedAvailability.current
      if (!saved) return
      setWeeklyHours(copyWeeklyHours(saved.weeklyHours))
      setTimezone(saved.timezone)
      setRules({ ...saved.rules })
      setUnavailableDays(copyUnavailableDays(saved.unavailableDays))
      setSaveStatus("saved")
      setHasUnsavedChanges(false)
      setActiveTab(tab)
      return
    }

    setHasUnsavedChanges(false)
    if (destination) router.push(destination)
  }

  function saveAndContinue() {
    const destination = pendingDestination
    const tab = pendingTab
    if (!destination && !tab) return

    setLeaveDialogOpen(false)
    setPendingDestination(null)
    setPendingTab(null)
    beginSave(destination ?? undefined, tab ?? undefined)
  }

  function stayHere() {
    setLeaveDialogOpen(false)
    setPendingDestination(null)
    setPendingTab(null)
  }

  function updateDay(dayName: string, update: (day: WeeklyDay) => WeeklyDay) {
    markUnsaved()
    setWeeklyHours((days) =>
      days.map((day) => (day.name === dayName ? update(day) : day))
    )
  }

  function startEditing(day: WeeklyDay, interval?: TimeInterval) {
    setDraftError("")
    setDraft({
      day: day.name,
      id: interval?.id ?? `new-${Date.now()}`,
      start: interval?.start ?? "7:00 PM",
      end: interval?.end ?? "9:00 PM",
      isNew: !interval,
    })
  }

  function saveDraft() {
    if (!draft) return

    if (toMinutes(draft.start) >= toMinutes(draft.end)) {
      setDraftError("End time must be later than start time.")
      return
    }

    const day = weeklyHours.find((item) => item.name === draft.day)
    const overlaps = day?.intervals.some((interval) => {
      if (interval.id === draft.id) return false
      return (
        toMinutes(draft.start) < toMinutes(interval.end) &&
        toMinutes(draft.end) > toMinutes(interval.start)
      )
    })

    if (overlaps) {
      setDraftError("These hours overlap another time range.")
      return
    }

    updateDay(draft.day, (currentDay) => {
      const interval = { id: draft.id, start: draft.start, end: draft.end }
      const intervals = draft.isNew
        ? [...currentDay.intervals, interval]
        : currentDay.intervals.map((current) =>
            current.id === draft.id ? interval : current
          )

      return {
        ...currentDay,
        intervals: intervals.sort(
          (left, right) => toMinutes(left.start) - toMinutes(right.start)
        ),
      }
    })
    setDraft(null)
    setDraftError("")
  }

  function openCopyPopover(dayName: string) {
    const source = weeklyHours.find((day) => day.name === dayName)
    setCopySource(dayName)
    setCopyTargets(
      dayNames.slice(0, 5).filter((name) => {
        if (name === dayName || !source) return false
        const target = weeklyHours.find((day) => day.name === name)
        return target?.enabled && !hasSameHours(source, target)
      })
    )
  }

  function applyCopiedHours() {
    if (!copySource || copyTargets.length === 0) return
    const source = weeklyHours.find((day) => day.name === copySource)
    if (!source) return

    const copiedIntervals = source.intervals.map((interval, index) => ({
      ...interval,
      id: `copy-${Date.now()}-${index}`,
    }))

    markUnsaved()
    setWeeklyHours((days) =>
      days.map((day) =>
        copyTargets.includes(day.name)
          ? { ...day, enabled: true, intervals: copiedIntervals }
          : day
      )
    )
    setCopySource(null)
  }

  function isUnavailable(date: Date) {
    return unavailableDays.some((range) =>
      dateIsBetween(date, range.start, range.end)
    )
  }

  function selectDate(date: Date) {
    if (!selectedStart || selectedEnd) {
      setSelectedStart(date)
      setSelectedEnd(null)
      return
    }

    if (dateValue(date) < dateValue(selectedStart)) {
      setSelectedStart(date)
      return
    }

    setSelectedEnd(date)
  }

  function addUnavailableDays() {
    if (!selectedStart) return
    const end = selectedEnd ?? selectedStart

    markUnsaved()
    setUnavailableDays((days) => [
      ...days,
      {
        id: `unavailable-${Date.now()}`,
        start: selectedStart,
        end,
        note: unavailableNote.trim() || "Unavailable",
      },
    ])
    setUnavailableOpen(false)
    setSelectedStart(null)
    setSelectedEnd(null)
    setUnavailableNote("")
  }

  function toggleCopyTarget(dayName: string) {
    setCopyTargets((targets) =>
      targets.includes(dayName)
        ? targets.filter((target) => target !== dayName)
        : [...targets, dayName]
    )
  }

  function availableTimes(day: WeeklyDay, editedIntervalId: string) {
    const otherIntervals = day.intervals.filter(
      (interval) => interval.id !== editedIntervalId
    )

    return timeOptions.map((option) => {
      const minutes = toMinutes(option.value)
      const disabled = otherIntervals.some(
        (interval) =>
          minutes >= toMinutes(interval.start) &&
          minutes <= toMinutes(interval.end)
      )

      return { ...option, disabled }
    })
  }

  function renderDayRow(day: WeeklyDay) {
    const dayDraft = draft?.day === day.name ? draft : null
    const matchingDays = weeklyHours
      .filter((target) => target.name !== day.name && hasSameHours(day, target))
      .map((target) => shortDayName(target.name))
    const copyActionLabel =
      copyTargets.length === 1
        ? `Copy to ${copyTargets[0]}`
        : copyTargets.length > 1
          ? `Copy to ${copyTargets.length} days`
          : "Choose days"

    return (
      <div className={styles.dayRow} key={day.name}>
        <button
          aria-checked={day.enabled}
          aria-label={`${day.name} availability`}
          className={`${styles.dayCheckbox} ${day.enabled ? styles.dayChecked : ""}`}
          onClick={() =>
            updateDay(day.name, (current) => ({
              ...current,
              enabled: !current.enabled,
            }))
          }
          role="checkbox"
          type="button"
        >
          {day.enabled && (
            <Check size={14} strokeWidth={2} aria-hidden="true" />
          )}
        </button>
        <span
          className={`${styles.dayName} ${!day.enabled ? styles.dayDisabled : ""}`}
        >
          {day.name}
        </span>

        <div className={styles.dayHours}>
          {day.enabled ? (
            <>
              {day.intervals.map((interval) =>
                dayDraft?.id === interval.id ? (
                  <TimeIntervalEditor
                    end={dayDraft.end}
                    key={interval.id}
                    options={availableTimes(day, dayDraft.id)}
                    onCancel={() => {
                      setDraft(null)
                      setDraftError("")
                    }}
                    onEndChange={(end) => {
                      setDraft((current) => current && { ...current, end })
                      setDraftError("")
                    }}
                    onSave={saveDraft}
                    onStartChange={(start) => {
                      setDraft((current) => current && { ...current, start })
                      setDraftError("")
                    }}
                    start={dayDraft.start}
                  />
                ) : (
                  <button
                    className={styles.timeRange}
                    key={interval.id}
                    onClick={() => startEditing(day, interval)}
                    type="button"
                  >
                    {interval.start} <span>–</span> {interval.end}
                  </button>
                )
              )}
              {dayDraft?.isNew && (
                <TimeIntervalEditor
                  end={dayDraft.end}
                  options={availableTimes(day, dayDraft.id)}
                  onCancel={() => {
                    setDraft(null)
                    setDraftError("")
                  }}
                  onEndChange={(end) => {
                    setDraft((current) => current && { ...current, end })
                    setDraftError("")
                  }}
                  onSave={saveDraft}
                  onStartChange={(start) => {
                    setDraft((current) => current && { ...current, start })
                    setDraftError("")
                  }}
                  start={dayDraft.start}
                />
              )}
              {!dayDraft && (
                <button
                  aria-label={`Add hours to ${day.name}`}
                  className={styles.addInterval}
                  onClick={() => startEditing(day)}
                  type="button"
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              )}
            </>
          ) : (
            <span className={styles.unavailableLabel}>Unavailable</span>
          )}
        </div>

        <Popover.Root
          onOpenChange={(open) =>
            open ? openCopyPopover(day.name) : setCopySource(null)
          }
          open={copySource === day.name}
        >
          <Popover.Trigger asChild>
            <button
              className={`${styles.copyTrigger} ${copySource === day.name ? styles.copyTriggerActive : ""}`}
              type="button"
            >
              Copy
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="end"
              className={styles.copyPopover}
              side="left"
              sideOffset={14}
            >
              <strong>Copy {day.name}&apos;s hours to</strong>
              <p className={styles.copySummary}>
                {day.intervals.length
                  ? day.intervals
                      .map((interval) => `${interval.start} – ${interval.end}`)
                      .join(", ")
                  : "No hours set"}
              </p>
              {matchingDays.length > 0 && (
                <p className={styles.copyNotice}>
                  {joinDayNames(matchingDays)} already have these hours —
                  nothing to copy there.
                </p>
              )}
              <div className={styles.copyTargets}>
                {dayNames
                  .filter((name) => name !== day.name)
                  .map((name) => {
                    const target = weeklyHours.find(
                      (item) => item.name === name
                    )
                    const alreadyMatches = Boolean(
                      target && hasSameHours(day, target)
                    )
                    const checked = alreadyMatches || copyTargets.includes(name)

                    return (
                      <button
                        aria-checked={checked}
                        className={`${styles.copyTarget} ${alreadyMatches ? styles.sameHoursTarget : ""}`}
                        disabled={alreadyMatches}
                        key={name}
                        onClick={() => toggleCopyTarget(name)}
                        role="checkbox"
                        type="button"
                      >
                        <span
                          className={`${styles.copyCheckbox} ${checked ? styles.copyChecked : ""}`}
                        >
                          {checked && <Check size={12} aria-hidden="true" />}
                        </span>
                        <span>{name}</span>
                        {alreadyMatches ? (
                          <small>Same hours</small>
                        ) : (
                          !checked &&
                          !target?.enabled && <small>Turns it on</small>
                        )}
                      </button>
                    )
                  })}
              </div>
              <p className={styles.copyHint}>
                Replaces the hours on the days you pick.
              </p>
              <div className={styles.copyActions}>
                <button
                  className={styles.secondaryAction}
                  onClick={() => setCopySource(null)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className={styles.darkAction}
                  disabled={copyTargets.length === 0}
                  onClick={applyCopiedHours}
                  type="button"
                >
                  {copyActionLabel}
                </button>
              </div>
              <Popover.Arrow className={styles.popoverArrow} />
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        {dayDraft && draftError && (
          <p className={styles.intervalError}>{draftError}</p>
        )}
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <Link className={styles.backLink} href="/dashboard/bookings">
        <ArrowLeft size={15} strokeWidth={1.7} aria-hidden="true" />
        Bookings
      </Link>

      <header className={styles.pageHeader}>
        <div>
          <h1>Availability &amp; pricing</h1>
          <p>Set when people can book you, and what your calls cost.</p>
        </div>
        <div className={styles.pageActions}>
          <div className={styles.timezonePicker}>
            <Globe size={14} strokeWidth={1.7} aria-hidden="true" />
            <PickerSelect
              ariaLabel="Timezone"
              className={styles.timezoneSelect}
              onValueChange={(value) => {
                setTimezone(value)
                markUnsaved()
              }}
              options={timeZones}
              value={timezone}
            />
          </div>
          <button
            className={styles.saveAvailability}
            aria-busy={saveStatus === "saving"}
            disabled={saveStatus !== "idle"}
            onClick={saveAvailability}
            type="button"
          >
            {saveStatus === "saving" ? "Saving..." : "Save availability"}
          </button>
        </div>
      </header>

      <div
        className={styles.settingsTabs}
        role="tablist"
        aria-label="Booking settings"
      >
        <button
          aria-selected={activeTab === "availability"}
          className={`${styles.settingsTab} ${activeTab === "availability" ? styles.activeSettingsTab : ""}`}
          aria-controls="availability-panel"
          id="availability-tab"
          onClick={() => requestTabChange("availability")}
          role="tab"
          type="button"
        >
          <CalendarDays size={13} aria-hidden="true" />
          Availability
        </button>
        <button
          aria-selected={activeTab === "pricing"}
          className={`${styles.settingsTab} ${activeTab === "pricing" ? styles.activeSettingsTab : ""}`}
          aria-controls="pricing-panel"
          id="pricing-tab"
          onClick={() => requestTabChange("pricing")}
          role="tab"
          type="button"
        >
          Pricing
        </button>
      </div>

      {activeTab === "availability" ? (
        <div
          aria-labelledby="availability-tab"
          className={styles.availabilityGrid}
          id="availability-panel"
          role="tabpanel"
        >
          <section
            className={styles.weeklyCard}
            aria-labelledby="weekly-heading"
          >
            <header className={styles.cardHeader}>
              <h2 id="weekly-heading">Weekly hours</h2>
              <p>
                Set when you’re free. Fans and brands book from these hours —
                you approve every request. Brand calls follow your AI agent’s
                hours while it’s on.
              </p>
            </header>
            <div className={styles.weekRows}>
              {weeklyHours.map(renderDayRow)}
            </div>
            <div className={styles.notice}>
              <Shield size={14} strokeWidth={1.6} aria-hidden="true" />
              <p>
                Changes to your hours only apply to new bookings — calls already
                booked won’t change. Every request needs your approval, and
                unanswered requests expire after 48h or 2h before the call.
              </p>
            </div>
          </section>

          <aside className={styles.rightRail}>
            <section
              className={styles.sideCard}
              aria-labelledby="unavailable-heading"
            >
              <h2 id="unavailable-heading">Unavailable days</h2>
              <p>
                No one can book you on these days. If your AI agent is on, it
                still takes brand calls.
              </p>
              {unavailableDays.map((range) => (
                <div className={styles.unavailableItem} key={range.id}>
                  <div className={styles.dateStamp}>
                    <span>
                      {range.start
                        .toLocaleDateString("en-US", { month: "short" })
                        .toUpperCase()}
                    </span>
                    <strong>
                      {range.start.getDate() === range.end.getDate()
                        ? range.start.getDate()
                        : `${range.start.getDate()}–${range.end.getDate()}`}
                    </strong>
                  </div>
                  <div className={styles.unavailableDetails}>
                    <strong>{range.note}</strong>
                    <span>Unavailable all day</span>
                  </div>
                  <button
                    aria-label={`Remove ${range.note} dates`}
                    className={styles.removeUnavailable}
                    onClick={() => {
                      markUnsaved()
                      setUnavailableDays((days) =>
                        days.filter((item) => item.id !== range.id)
                      )
                    }}
                    type="button"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              ))}
              <button
                className={styles.addUnavailable}
                onClick={() => {
                  setSelectedStart(null)
                  setSelectedEnd(null)
                  setUnavailableNote("")
                  setUnavailableOpen(true)
                }}
                type="button"
              >
                Add unavailable days
              </button>
            </section>

            <section
              className={styles.sideCard}
              aria-labelledby="rules-heading"
            >
              <h2 id="rules-heading">Booking rules</h2>
              <p>Recommended settings — most creators keep these.</p>
              <div className={styles.ruleRow}>
                <span>Break between calls</span>
                <PickerSelect
                  ariaLabel="Break between calls"
                  className={styles.ruleSelect}
                  onValueChange={(breakValue) => {
                    setRules((current) => ({ ...current, break: breakValue }))
                    markUnsaved()
                  }}
                  options={[
                    { value: "0 min", label: "No break" },
                    { value: "15 min", label: "15 min" },
                    { value: "30 min", label: "30 min" },
                    { value: "60 min", label: "60 min" },
                  ]}
                  value={rules.break}
                />
              </div>
              <div className={styles.ruleRow}>
                <span>Notice before a booking</span>
                <PickerSelect
                  ariaLabel="Notice before a booking"
                  className={styles.ruleSelect}
                  onValueChange={(notice) => {
                    setRules((current) => ({ ...current, notice }))
                    markUnsaved()
                  }}
                  options={[
                    { value: "1 hour", label: "1 hour" },
                    { value: "6 hours", label: "6 hours" },
                    { value: "12 hours", label: "12 hours" },
                    { value: "24 hours", label: "24 hours" },
                    { value: "48 hours", label: "48 hours" },
                  ]}
                  value={rules.notice}
                />
              </div>
              <div className={styles.ruleRow}>
                <span>Book up to</span>
                <PickerSelect
                  ariaLabel="How far ahead people can book"
                  className={styles.ruleSelect}
                  onValueChange={(horizon) => {
                    setRules((current) => ({ ...current, horizon }))
                    markUnsaved()
                  }}
                  options={[
                    { value: "7 days ahead", label: "7 days ahead" },
                    { value: "14 days ahead", label: "14 days ahead" },
                    { value: "30 days ahead", label: "30 days ahead" },
                    { value: "60 days ahead", label: "60 days ahead" },
                    { value: "90 days ahead", label: "90 days ahead" },
                  ]}
                  value={rules.horizon}
                />
              </div>
              <button
                className={styles.resetRules}
                onClick={() => {
                  setRules(recommendedRules)
                  markUnsaved()
                }}
                type="button"
              >
                Reset to recommended
              </button>
            </section>
          </aside>
        </div>
      ) : (
        <section
          aria-labelledby="pricing-tab"
          className={styles.pricingPlaceholder}
          id="pricing-panel"
          role="tabpanel"
        >
          <h2>Pricing</h2>
          <p>Pricing setup will go here.</p>
        </section>
      )}

      <div className={styles.bookingPagePill}>
        <Globe size={14} strokeWidth={1.7} aria-hidden="true" />
        <div>
          <span>Your booking page</span>
          <strong>creator.link/aisha</strong>
        </div>
        <button
          className={styles.copyLinkButton}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText("https://creator.link/aisha")
              setBookingLinkCopied(true)
            } catch {
              setBookingLinkCopied(false)
            }
          }}
          type="button"
        >
          {bookingLinkCopied ? "Copied" : "Copy"}
        </button>
        <a
          aria-label="Open booking page"
          className={styles.openLinkButton}
          href="https://creator.link/aisha"
          rel="noreferrer"
          target="_blank"
        >
          <ExternalLink size={13} aria-hidden="true" />
          Open
        </a>
      </div>

      <Dialog open={unavailableOpen} onOpenChange={setUnavailableOpen}>
        <DialogContent
          className={styles.unavailableDialog}
          overlayClassName={styles.unavailableOverlay}
        >
          <DialogHeader className={styles.modalHeader}>
            <DialogTitle className={styles.modalTitle}>
              Add unavailable days
            </DialogTitle>
            <DialogDescription className={styles.modalDescription}>
              Pick the days you’re not available. No one can book you on these
              days.
            </DialogDescription>
          </DialogHeader>

          <div className={styles.calendarPanel}>
            <div className={styles.calendarHeader}>
              <button
                aria-label="Previous month"
                className={styles.monthArrow}
                onClick={() =>
                  setVisibleMonth(
                    (month) =>
                      new Date(month.getFullYear(), month.getMonth() - 1, 1)
                  )
                }
                type="button"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <strong>
                {visibleMonth.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </strong>
              <button
                aria-label="Next month"
                className={styles.monthArrow}
                onClick={() =>
                  setVisibleMonth(
                    (month) =>
                      new Date(month.getFullYear(), month.getMonth() + 1, 1)
                  )
                }
                type="button"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
            <div className={styles.weekdayLabels} aria-hidden="true">
              {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <div className={styles.calendarDays}>
              {calendarCells.map((dayNumber, index) => {
                if (!dayNumber) {
                  return (
                    <span className={styles.emptyDate} key={`empty-${index}`} />
                  )
                }

                const date = new Date(
                  visibleMonth.getFullYear(),
                  visibleMonth.getMonth(),
                  dayNumber
                )
                const pastDate = dateValue(date) < dateValue(virtualToday)
                const alreadyUnavailable = isUnavailable(date)
                const selected =
                  Boolean(selectedStart && sameDay(date, selectedStart)) ||
                  Boolean(selectedEnd && sameDay(date, selectedEnd))
                const inRange = Boolean(
                  selectedStart &&
                  selectionEnd &&
                  dateValue(date) >= dateValue(selectedStart) &&
                  dateValue(date) <= dateValue(selectionEnd)
                )

                return (
                  <button
                    aria-label={date.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                    aria-pressed={inRange}
                    className={`${styles.dateCell} ${pastDate ? styles.pastDate : ""} ${alreadyUnavailable ? styles.blockedDate : ""} ${inRange ? styles.dateInRange : ""} ${selected ? styles.selectedDate : ""}`}
                    disabled={pastDate || alreadyUnavailable}
                    key={dayNumber}
                    onClick={() => selectDate(date)}
                    type="button"
                  >
                    {dayNumber}
                  </button>
                )
              })}
            </div>
            <p className={styles.calendarNote}>
              Oct 15–18 is already unavailable (Travelling)
            </p>
          </div>

          <div className={styles.selectionSummary}>
            <CalendarDays size={14} aria-hidden="true" />
            <strong>
              {selectedStart
                ? `${formatLongDate(selectedStart)}${selectedEnd ? ` – ${formatLongDate(selectedEnd)}` : ""} · ${
                    selectionEnd
                      ? Math.round(
                          (dateValue(selectionEnd) - dateValue(selectedStart)) /
                            86400000
                        ) + 1
                      : 1
                  } ${selectionEnd && !sameDay(selectedStart, selectionEnd) ? "days" : "day"} unavailable`
                : "Select a date or range"}
            </strong>
          </div>

          <label className={styles.noteLabel} htmlFor="unavailable-note">
            Note for yourself (optional)
          </label>
          <input
            autoComplete="off"
            className={styles.noteInput}
            id="unavailable-note"
            onChange={(event) => setUnavailableNote(event.target.value)}
            placeholder="e.g. Travelling"
            value={unavailableNote}
          />

          {conflicts.length > 0 && (
            <div className={styles.conflictNotice}>
              <strong>
                <CircleAlert size={14} aria-hidden="true" />
                {conflicts.length} booked{" "}
                {conflicts.length === 1 ? "call falls" : "calls fall"} on these
                days
              </strong>
              <div className={styles.conflictList}>
                {conflicts.map((call) => (
                  <p key={call.name}>
                    <b>{call.name}</b>
                    <span>{call.detail}</span>
                  </p>
                ))}
              </div>
              <p>
                These calls stay booked. If you can’t make one, cancel it from
                Upcoming — they’ll get your booking link to pick another time.
              </p>
            </div>
          )}

          <div className={styles.modalActions}>
            <button
              className={styles.secondaryAction}
              onClick={() => setUnavailableOpen(false)}
              type="button"
            >
              Cancel
            </button>
            <button
              className={styles.darkAction}
              disabled={!selectedStart}
              onClick={addUnavailableDays}
              type="button"
            >
              Add unavailable days
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={leaveDialogOpen}
        onOpenChange={(open) => {
          setLeaveDialogOpen(open)
          if (!open) {
            setPendingDestination(null)
            setPendingTab(null)
          }
        }}
      >
        <DialogContent
          className={styles.leaveDialog}
          overlayClassName={styles.unavailableOverlay}
          showCloseButton={false}
        >
          <DialogHeader className={styles.leaveHeader}>
            <DialogTitle className={styles.leaveTitle}>
              Save changes to availability?
            </DialogTitle>
            <DialogDescription className={styles.leaveDescription}>
              {pendingTab
                ? "You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost."
                : "You changed your weekly hours. If you leave now, these changes won’t be saved."}
            </DialogDescription>
          </DialogHeader>
          <div className={styles.leaveActions}>
            <button
              className={styles.leaveDiscard}
              onClick={discardPendingChanges}
              type="button"
            >
              Discard
            </button>
            <button
              className={styles.leaveSave}
              onClick={saveAndContinue}
              type="button"
            >
              {pendingTab ? "Save availability" : "Save and leave"}
            </button>
          </div>
          <button
            className={styles.keepEditing}
            onClick={stayHere}
            type="button"
          >
            {pendingTab ? "Stay on Availability" : "Keep editing"}
          </button>
        </DialogContent>
      </Dialog>
    </div>
  )
}
