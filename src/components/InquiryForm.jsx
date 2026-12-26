import React, { useEffect, useId, useRef, useState } from 'react'
import { AlertCircle, CalendarDays, CheckCircle2, Mail, Send } from 'lucide-react'
import { useSite } from './ui.jsx'
import { formEndpoint, submitForm } from '../lib/forms.js'
import { getRef, getUtm, track, EVENTS } from '../lib/analytics.js'
import { isDev } from '../lib/env.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const URLISH = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i
const MIN_FILL_MS = 2500 // faster than this is almost certainly a bot
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date()) // YYYY-MM-DD on the Emerald Coast

const matches = (rule, values) => rule.in.includes(values[rule.field])
const isShown = (f, values) => !f.showIf || matches(f.showIf, values)
const isRequired = (f, values) => Boolean(f.required || (f.requiredIf && matches(f.requiredIf, values)))
const emptyValue = (f) => (f.type === 'checkboxes' ? [] : f.type === 'checkbox' ? false : '')

function validate(fields, values) {
	const errors = {}
	for (const f of fields) {
		if (!isShown(f, values)) continue
		const v = values[f.name]
		const empty = Array.isArray(v) ? v.length === 0 : f.type === 'checkbox' ? !v : !String(v ?? '').trim()
		const required = isRequired(f, values)
		if (required && empty) { errors[f.name] = f.errorText ?? (f.type === 'checkbox' ? 'Please check this box to continue.' : `Please ${['radio', 'checkboxes'].includes(f.type) ? 'choose' : 'enter'} ${f.errorLabel ?? f.label.toLowerCase()}.`); continue }
		if (empty) continue
		if (f.type === 'email' && !EMAIL.test(v.trim())) errors[f.name] = 'Please enter a valid email address, like name@example.com.'
		if (f.type === 'url' && !URLISH.test(v.trim())) errors[f.name] = 'Please enter a web address, like yourbusiness.com.'
		if (f.type === 'tel' && (f.usOnly ? !/^1?\d{10}$/.test(v.replace(/\D/g, '')) : v.replace(/\D/g, '').length < 10)) errors[f.name] = `Please enter a 10-digit phone number${required ? '' : ', or leave this blank'}.`
		if (f.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) errors[f.name] = 'Please choose a date, or leave this blank.'
		else if (f.type === 'date' && f.future && v < today()) errors[f.name] = 'Please choose a date in the future, or leave this blank.'
		if (f.maxLength && String(v).length > f.maxLength) errors[f.name] = `Please keep this under ${f.maxLength} characters.`
	}
	return errors
}

/** What to do when no form endpoint is configured: point people to a real channel. */
function ContactFallback({ title, include }) {
	const { content } = useSite()
	const { site } = content
	return (
		<div className="form-fallback">
			<h3>{title}</h3>
			<p>Our online form is almost ready. In the meantime, send us a message on Instagram{site.contactEmail ? ' or by email' : ''} and we'll get back to you personally.</p>
			{include?.length > 0 && (
				<>
					<p className="form-fallback__label">Please include:</p>
					<ul>{include.map((i) => <li key={i}>{i}</li>)}</ul>
				</>
			)}
			<div className="form-fallback__actions">
				<a className="btn btn--primary" href={site.instagram.dmUrl} target="_blank" rel="noopener noreferrer" data-track={EVENTS.DM_CLICK} data-track-location="form_fallback"><span>Message @{site.instagram.handle}</span><Send size={18} aria-hidden="true" /><span className="sr-only"> (opens Instagram in a new tab)</span></a>
				{site.contactEmail && <a className="btn btn--outline" href={`mailto:${site.contactEmail}`}><span>{site.contactEmail}</span><Mail size={18} aria-hidden="true" /></a>}
			</div>
		</div>
	)
}

/**
 * Config-driven, accessible inquiry form.
 * fields: [{ name, label, type, required, autoComplete, options, hint, maxLength, wide }]
 */
export function InquiryForm({ kind, fields, submitLabel, startEvent, submitEvent, successTitle, successText, fallbackTitle, fallbackInclude, prefill, trackParams, instagramLink, booking, bookingText }) {
	const uid = useId()
	const { content } = useSite()
	const configured = Boolean(formEndpoint(kind))
	const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, emptyValue(f)])))
	const [errors, setErrors] = useState({})
	const [submitted, setSubmitted] = useState(false)
	const [state, setState] = useState('idle') // idle | sending | success | error
	const started = useRef(false)
	const submissionId = useRef('') // the same for every retry, so a repeat can be recognized
	const loadedAt = useRef(0)
	const honeypot = useRef(null)
	const summaryRef = useRef(null)
	const successRef = useRef(null)

	const [minDate, setMinDate] = useState(undefined) // set after hydration so server and client HTML match
	useEffect(() => { loadedAt.current = Date.now(); setMinDate(today()) }, [])
	// Prefill from the URL (e.g. ?type=podcast-sponsor) after hydration.
	useEffect(() => {
		if (!prefill) return
		const params = new URLSearchParams(window.location.search)
		const updates = {}
		for (const [param, field] of Object.entries(prefill)) {
			const v = params.get(param)
			const f = fields.find((x) => x.name === field)
			if (!v || !f) continue
			// Accept an option's value or one of its aliases.
			const match = f.options ? f.options.find((o) => o.value === v || o.aliases?.includes(v))?.value : v
			if (match) updates[field] = match
		}
		if (Object.keys(updates).length) setValues((s) => ({ ...s, ...updates }))
	}, [prefill, fields])
	useEffect(() => { if (state === 'success') successRef.current?.focus() }, [state])

	if (!configured && !isDev) return <ContactFallback title={fallbackTitle} include={fallbackInclude} />

	// Analytics parameters from non-personal fields only (e.g. package, occasion).
	const eventParams = () => Object.fromEntries(Object.entries(trackParams ?? {}).filter(([field]) => values[field]).map(([field, param]) => [param, values[field]]))
	const set = (name, value) => {
		const next = { ...values, [name]: value }
		// A hidden field is cleared, so nothing (such as consent) is sent or reappears without a fresh choice.
		for (const f of fields) if (!isShown(f, next)) next[f.name] = emptyValue(f)
		setValues(next)
		if (submitted) setErrors(validate(fields, next))
	}
	const onFocus = () => {
		if (started.current) return
		started.current = true
		track(startEvent, { form: kind, ...eventParams() })
	}
	const onSubmit = async (e) => {
		e.preventDefault()
		setSubmitted(true)
		const errs = validate(fields, values)
		setErrors(errs)
		if (Object.keys(errs).length) {
			requestAnimationFrame(() => summaryRef.current?.focus())
			return
		}
		if (honeypot.current?.value || Date.now() - loadedAt.current < MIN_FILL_MS) { setState('error'); return }
		setState('sending')
		submissionId.current ||= window.crypto?.randomUUID?.() ?? ''
		try {
			// _hp and _elapsedMs let the server repeat the spam checks for requests that skip this page.
			await submitForm(kind, { ...values, page: window.location.pathname, utm: getUtm(), ref: getRef(), submissionId: submissionId.current, submittedAt: new Date().toISOString(), _hp: honeypot.current?.value ?? '', _elapsedMs: Date.now() - loadedAt.current })
			setState('success')
			track(submitEvent, { form: kind, ...eventParams() })
		} catch {
			setState('error')
		}
	}

	if (state === 'success') {
		return (
			<div className="form-success" role="status" tabIndex={-1} ref={successRef}>
				<CheckCircle2 size={32} aria-hidden="true" />
				<h3>{successTitle.replace('{name}', () => String(values.fullName ?? '').trim().split(/\s+/)[0])}</h3>
				<p>{successText}</p>
				{content.site.booking[booking] && (
					<div className="form-success__booking">
						<p>{bookingText ?? 'Want to save a step? Pick a time to talk now.'} Your time is booked only once the calendar confirms it.</p>
						<a className="btn btn--primary" href={content.site.booking[booking]} target="_blank" rel="noopener noreferrer" data-track={EVENTS.BOOKING_CLICK} data-track-calendar={booking}><span>Choose a time</span><CalendarDays size={18} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
					</div>
				)}
			</div>
		)
	}

	const errorList = Object.entries(errors)
	const id = (name) => `${uid}-${name}`

	return (
		<form className="form" noValidate onSubmit={onSubmit} onFocus={onFocus} aria-describedby={`${uid}-req`}>
			{!configured && isDev && <p className="form-dev-note" role="note">Development only: no form endpoint is configured (VITE_FORM_ENDPOINT), so submissions will show an error. In production this form is replaced by an Instagram/email contact card until an endpoint is set.</p>}
			<p id={`${uid}-req`} className="form__req">Fields marked <span aria-hidden="true">*</span><span className="sr-only">with an asterisk</span> are required.</p>

			{submitted && errorList.length > 0 && (
				<div className="form__summary" role="alert" tabIndex={-1} ref={summaryRef}>
					<p><AlertCircle size={18} aria-hidden="true" /> Please fix {errorList.length === 1 ? 'this field' : `these ${errorList.length} fields`}:</p>
					<ul>{errorList.map(([name, msg]) => <li key={name}><a href={`#${id(name)}`}>{msg}</a></li>)}</ul>
				</div>
			)}

			<div className="form__grid">
				{fields.filter((f) => isShown(f, values)).map((f) => {
					const required = isRequired(f, values)
					const fid = id(f.name)
					const err = errors[f.name]
					const describedBy = [f.hint && `${fid}-hint`, err && `${fid}-err`].filter(Boolean).join(' ') || undefined
					const common = { id: fid, name: f.name, 'aria-invalid': err ? true : undefined, 'aria-describedby': describedBy, required: required || undefined }
					if (f.type === 'checkbox') {
						return (
							<div key={f.name} className="field field--wide field--check">
								<input type="checkbox" {...common} checked={values[f.name]} onChange={(e) => set(f.name, e.target.checked)} />
								<label htmlFor={fid}>{f.label}{f.required && <span className="req" aria-hidden="true"> *</span>}</label>
								{err && <p className="field__error" id={`${fid}-err`}>{err}</p>}
							</div>
						)
					}
					if (f.type === 'checkboxes' || f.type === 'radio') {
						const multiple = f.type === 'checkboxes'
						return (
							<fieldset key={f.name} className="field field--wide" aria-describedby={describedBy}>
								<legend>{f.label}{f.required && <span className="req" aria-hidden="true"> *</span>}</legend>
								{f.hint && <p className="field__hint" id={`${fid}-hint`}>{f.hint}</p>}
								<div className="field__options" id={fid} tabIndex={-1}>
									{f.options.map((o) => (
										<label key={o.value} className="option">
											{multiple
												? <input type="checkbox" name={f.name} value={o.value} checked={values[f.name].includes(o.value)} onChange={(e) => set(f.name, e.target.checked ? [...values[f.name], o.value] : values[f.name].filter((v) => v !== o.value))} />
												: <input type="radio" name={f.name} value={o.value} required={required || undefined} checked={values[f.name] === o.value} onChange={() => set(f.name, o.value)} />}
											<span>{o.label}</span>
										</label>
									))}
								</div>
								{err && <p className="field__error" id={`${fid}-err`}>{err}</p>}
							</fieldset>
						)
					}
					return (
						<div key={f.name} className={`field${f.wide || f.type === 'textarea' ? ' field--wide' : ''}`}>
							<label htmlFor={fid}>{f.label}{required ? <span className="req" aria-hidden="true"> *</span> : <span className="field__optional"> (optional)</span>}</label>
							{f.hint && <p className="field__hint" id={`${fid}-hint`}>{f.hint}</p>}
							{f.type === 'textarea' ? (
								<textarea {...common} rows={f.rows ?? 4} maxLength={f.maxLength} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
							) : f.type === 'select' ? (
								<select {...common} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)}>
									<option value="">Choose one</option>
									{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
								</select>
							) : (
								<input {...common} type={f.type === 'url' ? 'text' : f.type ?? 'text'} inputMode={f.type === 'url' ? 'url' : undefined} autoComplete={f.autoComplete} maxLength={f.maxLength} {...(f.type === 'date' && f.future ? { min: minDate } : {})} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
							)}
							{err && <p className="field__error" id={`${fid}-err`}>{err}</p>}
						</div>
					)
				})}
			</div>

			{/* Spam trap: hidden from people and assistive tech, bots tend to fill it. */}
			<div className="hp" aria-hidden="true">
				<label htmlFor={`${uid}-hp`}>Leave this field empty</label>
				<input id={`${uid}-hp`} ref={honeypot} type="text" name="website_confirm" tabIndex={-1} autoComplete="off" />
			</div>

			{state === 'error' && (
				<div className="form__error" role="alert">
					<AlertCircle size={18} aria-hidden="true" />
					<p>Sorry, your message didn't go through. Please try again in a moment, or <a href={content.site.instagram.dmUrl} target="_blank" rel="noopener noreferrer">message us on Instagram</a>.</p>
				</div>
			)}

			<button type="submit" className="btn btn--primary" disabled={state === 'sending'}>
				<span>{state === 'sending' ? 'Sending…' : submitLabel}</span><Send size={18} aria-hidden="true" />
			</button>
			{instagramLink && <p className="form__alt">Prefer Instagram? <a href={content.site.instagram.dmUrl} target="_blank" rel="noopener noreferrer" data-track={EVENTS.DM_CLICK} data-track-location={`${kind}_form`}>Message @{content.site.instagram.handle}<span className="sr-only"> (opens Instagram in a new tab)</span></a></p>}
		</form>
	)
}
