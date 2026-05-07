import type { Metadata } from 'next'
import AuthPage from '@/components/auth/AuthPage'

export const metadata: Metadata = {
  title: 'Create account — QR Maker',
  description: 'Create your free QR Maker account.',
}

export default function SignupPage() {
  return <AuthPage defaultMode="signup" />
}
