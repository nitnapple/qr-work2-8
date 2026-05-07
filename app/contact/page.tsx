import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import { Mail, MessageSquare, Clock } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Contact Us — QR Maker Support',
  description: 'Get in touch with QR Maker support. We\'re here to help with technical questions and general inquiries.',
  alternates: { canonical: 'https://qr-maker.dev/contact' },
}

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen pb-24 md:pb-8 bg-gray-50">
        <div className="bg-white border-b border-gray-100 py-12 text-center">
          <span className="chip mb-4">Contact</span>
          <h1 className="font-display text-4xl font-bold text-gray-900 mb-3">
            We're here to help
          </h1>
          <p className="text-gray-500">
            Average response time: under 4 hours on business days.
          </p>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Info */}
            <div className="space-y-4">
              {[
                { icon: Mail, title: 'Email support', text: 'hello@qr-maker.dev', sub: 'For general questions' },
                { icon: MessageSquare, title: 'Live chat', text: 'Available for all users', sub: 'In-app chat when logged in' },
                { icon: Clock, title: 'Hours', text: 'Mon–Fri, 9am–6pm ET', sub: 'US Eastern Time' },
              ].map(({ icon: Icon, title, text, sub }) => (
                <div key={title} className="bg-white rounded-2xl border border-gray-100 shadow-soft p-5 flex gap-4">
                  <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Icon size={18} className="text-brand-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{title}</p>
                    <p className="text-sm text-gray-700 mt-0.5">{text}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Form */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-soft p-6">
              <h2 className="font-display font-semibold text-gray-900 text-xl mb-5">Send us a message</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-base">First name</label>
                    <input type="text" placeholder="John" className="input-base" />
                  </div>
                  <div>
                    <label className="label-base">Last name</label>
                    <input type="text" placeholder="Smith" className="input-base" />
                  </div>
                </div>
                <div>
                  <label className="label-base">Email address</label>
                  <input type="email" placeholder="you@company.com" className="input-base" />
                </div>
                <div>
                  <label className="label-base">Subject</label>
                  <select className="input-base">
                    <option>General question</option>
                    <option>Billing / subscription</option>
                    <option>Technical support</option>
                    <option>Enterprise / API inquiry</option>
                    <option>Feature request</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="label-base">Message</label>
                  <textarea placeholder="How can we help?" rows={5} className="input-base resize-none" />
                </div>
                <button className="btn-primary w-full justify-center py-3">
                  Send message
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <MobileNav />
    </>
  )
}
