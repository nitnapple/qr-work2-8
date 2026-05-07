'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { QrCode, LayoutGrid, Star, User } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/qr-code-generator', label: 'Create', icon: QrCode },
  { href: '/templates', label: 'Templates', icon: LayoutGrid },
  { href: '/account', label: 'Account', icon: User },
]

export default function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 md:hidden pb-safe">
      <div className="flex">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center gap-1 py-2.5 px-2 transition-colors ${
                active ? 'text-brand-600' : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              <Icon size={22} strokeWidth={active ? 2 : 1.5} />
              <span className={`text-[10px] font-medium ${active ? 'text-brand-600' : 'text-gray-400'}`}>
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
