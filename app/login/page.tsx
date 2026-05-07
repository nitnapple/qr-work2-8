import type { Metadata } from 'next'
import AuthPage from '@/components/auth/AuthPage'

export const metadata: Metadata = {
  title: 'Log in — QR Maker',
  description: 'Log in to your QR Maker account.',
}

export default function LoginPage() {
  return <AuthPage defaultMode="login" />
}
