'use client'
import type { QRType } from '@/types'

interface Props {
  type: QRType
  fields: Record<string, string>
  onChange: (fields: Record<string, string>) => void
}

function Field({
  label, name, placeholder, type = 'text', required = false, fields, onChange,
}: {
  label: string; name: string; placeholder: string; type?: string
  required?: boolean; fields: Record<string, string>; onChange: (f: Record<string, string>) => void
}) {
  return (
    <div>
      <label className="label-base">
        {label}{required && <span className="text-brand-500 ml-0.5">*</span>}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={fields[name] || ''}
        onChange={(e) => onChange({ ...fields, [name]: e.target.value })}
        className="input-base"
        autoComplete="off"
      />
    </div>
  )
}

function TextArea({
  label, name, placeholder, rows = 2, fields, onChange,
}: {
  label: string; name: string; placeholder: string; rows?: number
  fields: Record<string, string>; onChange: (f: Record<string, string>) => void
}) {
  return (
    <div>
      <label className="label-base">{label}</label>
      <textarea
        placeholder={placeholder}
        value={fields[name] || ''}
        onChange={(e) => onChange({ ...fields, [name]: e.target.value })}
        rows={rows}
        className="input-base resize-none"
      />
    </div>
  )
}

function Select({
  label, name, options, fields, onChange,
}: {
  label: string; name: string; options: { value: string; label: string }[]
  fields: Record<string, string>; onChange: (f: Record<string, string>) => void
}) {
  return (
    <div>
      <label className="label-base">{label}</label>
      <select
        value={fields[name] || options[0].value}
        onChange={(e) => onChange({ ...fields, [name]: e.target.value })}
        className="input-base"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

export default function QRFieldInputs({ type, fields, onChange }: Props) {
  switch (type) {
    case 'URL':
    case 'App':
    case 'YouTube':
    case 'Review':
      return <Field label="URL / Link" name="url" placeholder="https://yourwebsite.com" type="url" required fields={fields} onChange={onChange} />

    case 'Social':
      return (
        <div className="space-y-3">
          <Select
            label="Platform"
            name="platform"
            options={[
              { value: 'instagram', label: 'Instagram' },
              { value: 'tiktok',    label: 'TikTok' },
              { value: 'linkedin',  label: 'LinkedIn' },
              { value: 'twitter',   label: 'X / Twitter' },
              { value: 'facebook',  label: 'Facebook' },
              { value: 'other',     label: 'Other' },
            ]}
            fields={fields}
            onChange={onChange}
          />
          <Field label="Profile URL" name="url" placeholder="https://instagram.com/yourbrand" type="url" fields={fields} onChange={onChange} />
        </div>
      )

    case 'Text':
      return <TextArea label="Text message" name="text" placeholder="Enter your message…" rows={3} fields={fields} onChange={onChange} />

    case 'WiFi':
      return (
        <div className="space-y-3">
          <Field label="Network name (SSID)" name="ssid" placeholder="My Network" required fields={fields} onChange={onChange} />
          <Field label="Password" name="password" placeholder="Enter Wi-Fi password" type="password" fields={fields} onChange={onChange} />
          <Select
            label="Security type"
            name="security"
            options={[
              { value: 'WPA', label: 'WPA / WPA2 (recommended)' },
              { value: 'WEP', label: 'WEP' },
              { value: 'nopass', label: 'None (open network)' },
            ]}
            fields={fields}
            onChange={onChange}
          />
        </div>
      )

    case 'vCard':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" name="firstName" placeholder="Jane" required fields={fields} onChange={onChange} />
            <Field label="Last name"  name="lastName"  placeholder="Smith" fields={fields} onChange={onChange} />
          </div>
          <Field label="Job title"   name="title"   placeholder="Marketing Director" fields={fields} onChange={onChange} />
          <Field label="Company"     name="company" placeholder="Acme Corp"           fields={fields} onChange={onChange} />
          <Field label="Phone"       name="phone"   placeholder="+1 (555) 000-0000" type="tel"   fields={fields} onChange={onChange} />
          <Field label="Email"       name="email"   placeholder="jane@acme.com"      type="email" fields={fields} onChange={onChange} />
          <Field label="Website"     name="website" placeholder="https://acme.com"   type="url"   fields={fields} onChange={onChange} />
          <Field label="Address"     name="address" placeholder="123 Main St, New York, NY" fields={fields} onChange={onChange} />
        </div>
      )

    case 'Email':
      return (
        <div className="space-y-3">
          <Field label="Email address" name="email"   placeholder="recipient@example.com" type="email" required fields={fields} onChange={onChange} />
          <Field label="Subject"       name="subject" placeholder="Subject line (optional)"             fields={fields} onChange={onChange} />
          <TextArea label="Body (optional)" name="body" placeholder="Pre-filled message…" rows={2} fields={fields} onChange={onChange} />
        </div>
      )

    case 'SMS':
      return (
        <div className="space-y-3">
          <Field label="Phone number" name="phone" placeholder="+1 (555) 000-0000" type="tel" required fields={fields} onChange={onChange} />
          <TextArea label="Pre-filled message (optional)" name="message" placeholder="Enter message text…" rows={2} fields={fields} onChange={onChange} />
        </div>
      )

    case 'Phone':
      return <Field label="Phone number" name="phone" placeholder="+1 (555) 000-0000" type="tel" required fields={fields} onChange={onChange} />

    case 'WhatsApp':
      return (
        <div className="space-y-3">
          <Field label="WhatsApp number (with country code)" name="phone" placeholder="+1 5550001234" type="tel" required fields={fields} onChange={onChange} />
          <TextArea label="Pre-filled message (optional)" name="message" placeholder="Hello! I'd like to…" rows={2} fields={fields} onChange={onChange} />
        </div>
      )

    case 'Location':
      return (
        <div className="space-y-3">
          <Field label="Address or place name" name="address" placeholder="123 Main St, New York, NY 10001" required fields={fields} onChange={onChange} />
          <p className="text-xs text-gray-400">Tip: paste a Google Maps URL above for pinpoint accuracy.</p>
        </div>
      )

    case 'Event':
      return (
        <div className="space-y-3">
          <Field label="Event title" name="title" placeholder="Annual Conference 2025" required fields={fields} onChange={onChange} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start date & time" name="startDate" placeholder="" type="datetime-local" fields={fields} onChange={onChange} />
            <Field label="End date & time"   name="endDate"   placeholder="" type="datetime-local" fields={fields} onChange={onChange} />
          </div>
          <Field label="Location"    name="location"    placeholder="Madison Square Garden, New York" fields={fields} onChange={onChange} />
          <TextArea label="Description (optional)" name="description" placeholder="Join us for…" rows={2} fields={fields} onChange={onChange} />
        </div>
      )

    case 'PDF':
      return (
        <div className="space-y-3">
          <Field label="PDF link" name="url" placeholder="https://docs.example.com/menu.pdf" type="url" required fields={fields} onChange={onChange} />
          <p className="text-xs text-gray-400">Upload your PDF to a host (Google Drive, Dropbox, your website) and paste the public link above.</p>
        </div>
      )

    case 'Payment':
      return (
        <div className="space-y-3">
          <Select
            label="Payment platform"
            name="platform"
            options={[
              { value: 'stripe',  label: 'Stripe' },
              { value: 'paypal',  label: 'PayPal' },
              { value: 'venmo',   label: 'Venmo' },
              { value: 'cashapp', label: 'Cash App' },
              { value: 'square',  label: 'Square' },
              { value: 'other',   label: 'Other' },
            ]}
            fields={fields}
            onChange={onChange}
          />
          <Field label="Payment link" name="url" placeholder="https://checkout.stripe.com/…" type="url" required fields={fields} onChange={onChange} />
        </div>
      )

    case 'Menu':
      return (
        <div className="space-y-3">
          <Field label="Menu URL" name="url" placeholder="https://yourrestaurant.com/menu" type="url" required fields={fields} onChange={onChange} />
          <p className="text-xs text-gray-400">Works with any menu platform — Toast, Square, Clover, or your own site.</p>
        </div>
      )

    case 'Coupon':
      return (
        <div className="space-y-3">
          <Field label="Promo code" name="coupon" placeholder="SAVE20" required fields={fields} onChange={onChange} />
          <Field label="Offer description (optional)" name="description" placeholder="20% off your next visit" fields={fields} onChange={onChange} />
          <Field label="Redemption URL (optional)" name="url" placeholder="https://yoursite.com/redeem" type="url" fields={fields} onChange={onChange} />
        </div>
      )

    case 'DigitalCard':
      return (
        <div className="space-y-3">
          <Field label="Card URL" name="url" placeholder="https://mycard.example.com" type="url" required fields={fields} onChange={onChange} />
          <p className="text-xs text-gray-400">Point to your digital business card page (e.g. Linktree, Bento, or your own site).</p>
        </div>
      )

    case 'Audio':
      return (
        <div className="space-y-3">
          <Field label="Audio URL" name="url" placeholder="https://open.spotify.com/track/…" type="url" required fields={fields} onChange={onChange} />
          <p className="text-xs text-gray-400">Works with Spotify, Apple Music, SoundCloud, Anchor, or a direct MP3 link.</p>
        </div>
      )

    case 'ImageGallery':
      return (
        <div className="space-y-3">
          <Field label="Gallery URL" name="url" placeholder="https://photos.example.com/album" type="url" required fields={fields} onChange={onChange} />
          <p className="text-xs text-gray-400">Link to a Google Photos album, Flickr set, or your own gallery page.</p>
        </div>
      )

    case 'LandingPage':
      return (
        <div className="space-y-3">
          <Field label="Landing page URL" name="url" placeholder="https://youroffer.com/promo" type="url" required fields={fields} onChange={onChange} />
          <p className="text-xs text-gray-400">Perfect for campaigns — send scanners to a dedicated page with your offer, images, and links.</p>
        </div>
      )

    case 'Feedback':
      return (
        <div className="space-y-3">
          <Field label="Form / survey URL" name="url" placeholder="https://forms.google.com/…" type="url" required fields={fields} onChange={onChange} />
          <p className="text-xs text-gray-400">Works with Google Forms, Typeform, SurveyMonkey, Tally, or any feedback platform.</p>
        </div>
      )

    case 'MeCard':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" name="firstName" placeholder="Jane" required fields={fields} onChange={onChange} />
            <Field label="Last name"  name="lastName"  placeholder="Smith"        fields={fields} onChange={onChange} />
          </div>
          <Field label="Phone"   name="phone"   placeholder="+1 (555) 000-0000" type="tel"   fields={fields} onChange={onChange} />
          <Field label="Email"   name="email"   placeholder="jane@example.com"  type="email" fields={fields} onChange={onChange} />
          <Field label="Website" name="url"     placeholder="https://jane.me"   type="url"   fields={fields} onChange={onChange} />
          <Field label="Address" name="address" placeholder="123 Main St, New York, NY"      fields={fields} onChange={onChange} />
          <Field label="Note"    name="note"    placeholder="Short note (optional)"           fields={fields} onChange={onChange} />
          <p className="text-xs text-gray-400">MeCard is instantly saved to Contacts on most phones — no vCard app needed.</p>
        </div>
      )

    default:
      return <Field label="URL or link" name="url" placeholder="https://example.com" type="url" required fields={fields} onChange={onChange} />
  }
}
