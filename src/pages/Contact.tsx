import { useState, type FormEvent, type ReactNode } from 'react'
import { site, waLink, telHref } from '../lib/data'
import { useLive, saveEnquiry } from '../lib/live'
import { useSeo, breadcrumbLd, SITE_URL } from '../lib/seo'
import { PageHero, Pill, Reveal, WaIcon, Eyebrow, SectionTitle } from '../components/pages/kit'

const CORP = 'Apple Avenues, Plot No. 50, Peddaamberpet, Near ORR–Vijayawada Highway, Beside Indian Oil Petrol Pump, 501505'
const MAP = `https://www.google.com/maps?q=${encodeURIComponent('Indus Crop Care, Apple Avenues, Plot No. 50, Peddaamberpet, Hyderabad 501505')}&output=embed`
const STATES = ['Telangana', 'Andhra Pradesh', 'Karnataka', 'Maharashtra', 'Tamil Nadu', 'Other']
const TOPICS = ['Product enquiry', 'INDAS seeds', 'Become a dealer', 'Field demo / advice', 'Other']

export default function Contact() {
  useLive()
  const phone = site.phoneSecondary ?? '+91 88860 69143'
  const tel = site.telephone ?? '040-24110478'
  const email = site.email ?? 'info@induscropcare.com'
  const [f, setF] = useState({ name: '', phone: '', place: '', state: 'Telangana', topic: TOPICS[0], message: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF(v => ({ ...v, [k]: e.target.value }))

  const text = () => [
    `Hello Indus Crop Care,`, ``, `Topic: ${f.topic}`, `Name: ${f.name.trim()}`, `Phone: ${f.phone.trim()}`,
    f.place.trim() ? `Village / District: ${f.place.trim()}` : null, `State: ${f.state}`, f.message.trim() ? `Message: ${f.message.trim()}` : null,
  ].filter((x): x is string => x !== null).join('\n')

  const validate = () => {
    const e: Record<string, string> = {}
    if (f.name.trim().length < 2) e.name = 'Please enter your name.'
    if (!/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(f.phone.replace(/[\s-]/g, ''))) e.phone = 'Please enter a valid 10-digit mobile number.'
    setErr(e)
    return !Object.keys(e).length
  }
  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    window.open(waLink(text()), '_blank', 'noopener')
    void saveEnquiry({ name: f.name, phone: f.phone, state: f.state, district: f.place.trim() || undefined, interestedProduct: f.topic, message: f.message })
    setSent(true)
  }
  const mailto = () => `mailto:${email}?subject=${encodeURIComponent(`${f.topic} - ${f.name || 'Website enquiry'}`)}&body=${encodeURIComponent(text())}`

  useSeo({
    title: 'Contact Indus Crop Care, Hyderabad',
    description: 'Contact Indus Crop Care: WhatsApp +91 88860 69143, telephone 040-24110478, info@induscropcare.com. Corporate office at Peddaamberpet, near ORR–Vijayawada Highway, Hyderabad.',
    path: '/contact',
    jsonLd: [
      breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
      { '@context': 'https://schema.org', '@type': 'ContactPage', url: `${SITE_URL}/contact`, name: 'Contact Indus Crop Care' },
    ],
  })

  return (
    <div className="bg-paper">
      <PageHero
        image="/media/v2/crops/maize-1600.webp" imgPos="center 40%" ghost="HELLO"
        eyebrow="Customer care · WhatsApp +91 88860 69143"
        title="Talk to our" accent="crop experts."
        crumbs={[{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]}
        sub="Product details, seed advice, dealership or a field visit: message us and our team will reply."
      >
        <Pill href={waLink('Hello Indus Crop Care,')} external variant="gold"><WaIcon /> WhatsApp now</Pill>
        <Pill href="tel:04024110478" variant="ghost">Call 040-24110478</Pill>
      </PageHero>

      <section className="container-site grid grid-cols-1 gap-6 py-14 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-8">
        <Reveal className="pg-card p-5 sm:p-7 md:p-10">
          <Eyebrow>Send an enquiry</Eyebrow>
          <h2 className="mt-4 font-display text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-ink md:text-[42px]">Tell us about <span className="text-leaf-700">your crop.</span></h2>
          <p className="mt-2 text-[15px] text-ink/60">Your message opens in WhatsApp, ready to send. A copy also reaches our team so we can call you back.</p>
          <form onSubmit={submit} noValidate className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Your name" error={err.name} id="c-name">
              <input id="c-name" value={f.name} onChange={set('name')} autoComplete="name" required aria-invalid={!!err.name} aria-describedby={err.name ? 'c-name-err' : undefined} className={inputCls} placeholder="Full name" />
            </Field>
            <Field label="Mobile number" error={err.phone} id="c-phone">
              <input id="c-phone" value={f.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={!!err.phone} aria-describedby={err.phone ? 'c-phone-err' : undefined} className={inputCls} placeholder="98xxxxxxxx" />
            </Field>
            <Field label="Village / district" id="c-place">
              <input id="c-place" value={f.place} onChange={set('place')} autoComplete="address-level2" className={inputCls} placeholder="e.g. Jagtial" />
            </Field>
            <Field label="State" id="c-state">
              <select id="c-state" value={f.state} onChange={set('state')} className={inputCls}>{STATES.map(s => <option key={s}>{s}</option>)}</select>
            </Field>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-[13.5px] font-semibold text-ink/75">I am looking for</legend>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map(t => (
                  <label key={t} className={`cursor-pointer rounded-full px-4 py-2.5 text-[14px] font-semibold ring-1 transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-leaf-500 ${f.topic === t ? 'bg-leaf-700 text-white ring-leaf-700' : 'bg-paper text-ink/75 ring-ink/10 hover:ring-ink/25'}`}>
                    <input type="radio" name="topic" value={t} checked={f.topic === t} onChange={set('topic')} className="sr-only" />{t}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Message (optional)" id="c-msg" className="sm:col-span-2">
              <textarea id="c-msg" value={f.message} onChange={set('message')} rows={4} className={`${inputCls} h-auto rounded-[20px] py-3`} placeholder="Crop, problem or product name" />
            </Field>
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <Pill type="submit"><WaIcon /> Send on WhatsApp</Pill>
              <a href={mailto()} onClick={e => { if (!validate()) e.preventDefault() }} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-leaf-800 ring-1 ring-leaf-700/25 transition hover:bg-leaf-50 hover:ring-leaf-700/60">
                Send by email instead
              </a>
            </div>
            {sent && <p role="status" className="rounded-[16px] bg-leaf-50 px-4 py-3 text-[14.5px] font-medium text-leaf-800 sm:col-span-2">WhatsApp opened with your message. Didn’t open? Call {tel} or use email.</p>}
          </form>
        </Reveal>

        <div className="grid min-w-0 grid-cols-1 content-start gap-4">
          {[
            { k: 'WhatsApp & customer care', v: phone, href: waLink('Hello Indus Crop Care,'), ext: true, icon: <WaIcon className="h-6 w-6" /> },
            { k: 'Telephone', v: tel, href: telHref(tel), icon: <PhoneIcon /> },
            { k: 'Email', v: email, href: `mailto:${email}`, icon: <MailIcon /> },
          ].map((c, i) => (
            <Reveal key={c.k} delay={i * 90}>
              <a href={c.href} {...(c.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="pg-card pg-lift flex items-center gap-4 p-4 md:p-5">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] bg-leaf-700 text-white shadow-[0_10px_24px_-12px_rgba(31,109,66,.8)]">{c.icon}</span>
                <span className="min-w-0">
                  <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-ink/70">{c.k}</span>
                  <span className="mt-0.5 block font-display text-[20px] [overflow-wrap:anywhere] font-extrabold text-ink md:text-[22px]">{c.v}</span>
                </span>
              </a>
            </Reveal>
          ))}
          {[
            { t: 'Corporate / head office', a: site.corporateOfficeAddress ?? CORP },
            { t: 'Registered office', a: site.registeredOfficeAddress },
          ].map((o, i) => (
            <Reveal key={o.t} delay={270 + i * 90} className="pg-card p-5 md:p-6">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-leaf-700">{o.t}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{o.a}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-site pb-20 md:pb-28">
        <SectionTitle eyebrow="Find us" title="Visit our" accent="corporate office." sub="Near the ORR–Vijayawada Highway, beside the Indian Oil petrol pump, Peddaamberpet." />
        <Reveal className="pg-card mt-8 overflow-hidden p-2">
          <iframe title="Indus Crop Care corporate office on Google Maps" src={MAP} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            className="block h-[360px] w-full rounded-[20px] border-0 md:h-[480px]" />
        </Reveal>
        <div className="mt-5 flex flex-wrap gap-3">
          <Pill href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Apple Avenues, Plot No. 50, Peddaamberpet, Hyderabad 501505')}`} external variant="outline">Open in Google Maps</Pill>
        </div>
      </section>
    </div>
  )
}

const inputCls = 'h-12 w-full rounded-full bg-paper px-5 text-[15px] text-ink ring-1 ring-ink/10 placeholder:text-ink/70 focus:outline-none focus:ring-2 focus:ring-leaf-500 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-500'

function Field({ label, id, error, children, className = '' }: { label: string; id: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[13.5px] font-semibold text-ink/75">{label}</label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1.5 pl-4 text-[13px] font-medium text-red-700">{error}</p>}
    </div>
  )
}
const PhoneIcon = () => <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" strokeLinejoin="round" /></svg>
const MailIcon = () => <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" strokeLinejoin="round" /></svg>
