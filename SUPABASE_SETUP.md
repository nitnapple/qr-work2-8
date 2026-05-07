# Supabase Setup Guide for QR Maker

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**
2. Give it a name (e.g. `qr-maker-prod`), choose a region closest to your users, set a strong DB password
3. Wait ~2 minutes for provisioning

---

## 2. Get your API keys

**Dashboard → Settings → API**

Copy these three values into your `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # ← keep this secret, server-side only
```

---

## 3. Install the Supabase packages

```bash
npm install @supabase/supabase-js @supabase/ssr
```

---

## 4. Enable Google OAuth

1. **Supabase Dashboard → Authentication → Providers → Google** → toggle **Enable**
2. You need a Google OAuth Client ID + Secret. Create one at:
   - [console.cloud.google.com](https://console.cloud.google.com)
   - APIs & Services → Credentials → **Create OAuth 2.0 Client ID**
   - Application type: **Web application**
   - Authorised redirect URIs:
     ```
     https://xxxx.supabase.co/auth/v1/callback
     ```
     (replace `xxxx` with your project ref — found in your Supabase URL)
3. Paste the Client ID and Client Secret back into Supabase → Save
4. Supabase also shows you a **Callback URL** — make sure it matches what you set in Google Console

---

## 5. Set the Site URL & Redirect URLs

**Supabase Dashboard → Authentication → URL Configuration**

| Field | Value |
|---|---|
| Site URL | `https://qr-maker.dev` |
| Redirect URLs | `https://qr-maker.dev/auth/callback` |

For local dev also add:
```
http://localhost:3000/auth/callback
```

---

## 6. View wishlist signups

All wishlist emails land in **Supabase Dashboard → Authentication → Users**.

You can also query them with SQL:

```sql
-- All wishlist users, newest first
select email, created_at, raw_user_meta_data->>'source' as source
from auth.users
where raw_user_meta_data->>'source' = 'wishlist'
order by created_at desc;
```

Or export them as CSV from the **Users** table view.

---

## 7. Middleware (protect /account route)

Create `middleware.ts` at the project root:

```ts
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return request.cookies.get(name)?.value },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Redirect unauthenticated users away from /account
  if (!user && request.nextUrl.pathname.startsWith('/account')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Redirect logged-in users away from /login and /signup
  if (user && (request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/signup')) {
    return NextResponse.redirect(new URL('/account', request.url))
  }

  return response
}

export const config = {
  matcher: ['/account/:path*', '/login', '/signup'],
}
```

---

## 8. When Stripe is ready

1. Add `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` to `.env.local`
2. Install: `npm install stripe @stripe/stripe-js`
3. Replace the **"Join the wishlist"** buttons in `PricingSection.tsx` with real Stripe Checkout links
4. Send wishlist users a launch email via Resend or any email provider using the SQL query above

---

## Quick recap of files added/changed

| File | What it does |
|---|---|
| `lib/supabase.ts` | Browser + server Supabase client helpers |
| `app/api/wishlist/route.ts` | POST endpoint — saves email to Supabase Auth |
| `app/auth/callback/route.ts` | OAuth & magic-link redirect handler |
| `components/auth/AuthPage.tsx` | Full login/signup UI with Google + email |
| `app/login/page.tsx` | `/login` route |
| `app/signup/page.tsx` | `/signup` route |
| `.env.example` | Updated with all Supabase keys |
