// CountdownTimer — real-time countdown to Jardin Lagos opening.
//
// Target: June 1, 2026 00:00:00 WAT (West Africa Time, UTC+1).
// JavaScript Date constructor: new Date('2026-06-01T00:00:00+01:00')
// This is equivalent to: May 31, 2026 23:00:00 UTC.
//
// Updates every 60 seconds (minutes precision) — consistent with displaying only D/H/M.
// A 1-second interval would waste CPU cycles for a display that only shows minutes.
//
// If the target date has passed, all units display '00'.

import { useState, useEffect } from 'react'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
}

// WAT = UTC+1. No DST observed in Nigeria.
// ISO 8601 offset notation guarantees correct interpretation regardless of user TZ.
const TARGET = new Date('2026-06-01T00:00:00+01:00')

function getTimeLeft(): TimeLeft {
  const now = new Date()
  const diff = TARGET.getTime() - now.getTime()

  if (diff <= 0) return { days: 0, hours: 0, minutes: 0 }

  const totalMinutes = Math.floor(diff / 1000 / 60)
  const days = Math.floor(totalMinutes / 60 / 24)
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60

  return { days, hours, minutes }
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

export function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft)

  useEffect(() => {
    // Update every 60 seconds — minutes precision matches display (no seconds shown).
    // Update immediately on mount to handle the edge case where the component mounts
    // near a minute boundary and the initial state is slightly stale.
    const tick = () => setTimeLeft(getTimeLeft())

    tick() // Immediate update on mount

    const id = setInterval(tick, 60_000)
    return () => clearInterval(id)
  }, [])

  const { days, hours, minutes } = timeLeft

  return (
    <div
      className="countdown"
      aria-label={`${days} days, ${hours} hours, ${minutes} minutes until opening`}
      role="timer"
    >
      <div className="countdown__unit">
        <span className="countdown__value">{pad(days)}</span>
        <span className="countdown__label">Days</span>
      </div>

      <span className="countdown__sep" aria-hidden="true">·</span>

      <div className="countdown__unit">
        <span className="countdown__value">{pad(hours)}</span>
        <span className="countdown__label">Hours</span>
      </div>

      <span className="countdown__sep" aria-hidden="true">·</span>

      <div className="countdown__unit">
        <span className="countdown__value">{pad(minutes)}</span>
        <span className="countdown__label">Minutes</span>
      </div>
    </div>
  )
}
