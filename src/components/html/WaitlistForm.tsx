// WaitlistForm — email capture form powered by Formspree (zero backend).
//
// States: idle → submitting → success | error
//
// Formspree endpoint read from import.meta.env.VITE_FORMSPREE_ID.
// If env var is missing, the form renders but logs a warning in dev —
// it does NOT crash so the UI can be tested visually without Formspree configured.
//
// Success state: animated confirmation (ring + checkmark SVG + text).
// Error state: inline message below form, email field retains its value.

import { useState, useId } from 'react'

type FormState = 'idle' | 'submitting' | 'success' | 'error'

export function WaitlistForm() {
  const [email, setEmail] = useState('')
  const [formState, setFormState] = useState<FormState>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const inputId = useId()

  const FORM_ID = import.meta.env.VITE_FORMSPREE_ID as string | undefined

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!FORM_ID) {
      // Dev-only warning — form ID not yet configured.
      // Silently enter error state so UI renders correctly.
      console.warn('[WaitlistForm] VITE_FORMSPREE_ID is not set. Add it to .env.local.')
      setErrorMessage('Form not yet configured — check setup instructions.')
      setFormState('error')
      return
    }

    // Basic email validation before network call
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage('Please enter a valid email address.')
      setFormState('error')
      return
    }

    setFormState('submitting')
    setErrorMessage('')

    try {
      const res = await fetch(`https://formspree.io/f/${FORM_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email }),
      })

      if (res.ok) {
        setFormState('success')
      } else {
        // Formspree returns JSON error details on 4xx
        const data = await res.json().catch(() => ({}))
        const msg = (data?.errors as Array<{ message: string }> | undefined)
          ?.map((e) => e.message)
          .join(' ') || 'Something went wrong. Please try again.'
        setErrorMessage(msg)
        setFormState('error')
      }
    } catch {
      setErrorMessage('Unable to connect. Please check your connection and try again.')
      setFormState('error')
    }
  }

  // Success state — animated confirmation replaces the form
  if (formState === 'success') {
    return (
      <section className="waitlist">
        <div className="waitlist__success">
          <div className="waitlist__success-mark" aria-hidden="true">
            {/* SVG checkmark drawn via stroke-dashoffset animation */}
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <polyline
                className="waitlist__success-check"
                points="4,10 8,14 16,6"
              />
            </svg>
          </div>
          <p className="waitlist__success-text">You&rsquo;re on the list</p>
          <p className="waitlist__success-sub">
            Expect a note from us before the doors open.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="waitlist">
      <span className="waitlist__eyebrow">Reserve your place</span>
      <h2 className="waitlist__heading">Join the Waitlist</h2>
      <p className="waitlist__sub">
        Before Jardin opens its doors, a select few will know first.
        Be among them.
      </p>
      <form
        className="waitlist__form"
        onSubmit={handleSubmit}
        noValidate
        aria-label="Waitlist signup"
      >
        <label htmlFor={inputId} className="sr-only">
          Email address
        </label>
        <input
          id={inputId}
          type="email"
          className="waitlist__input"
          placeholder="Your email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            // Clear error as soon as the user starts correcting
            if (formState === 'error') setFormState('idle')
          }}
          disabled={formState === 'submitting'}
          autoComplete="email"
          required
        />
        <button
          type="submit"
          className="waitlist__btn"
          disabled={formState === 'submitting'}
        >
          {formState === 'submitting' ? 'Sending\u2026' : 'Join the List'}
        </button>
      </form>
      {formState === 'error' && errorMessage && (
        <p className="waitlist__error" role="alert">
          {errorMessage}
        </p>
      )}
    </section>
  )
}
