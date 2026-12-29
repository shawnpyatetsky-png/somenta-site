import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Our approach · Somenta',
  description: 'Integration isn\u2019t one size fits all. Somenta breaks it down into 6 domains: Mind, Body, Spirit, Lifestyle, Relationships and Nature, with a new theme every week.',
  openGraph: {
    title: 'Our approach · Somenta',
    description: 'Integration isn\u2019t one size fits all. Somenta breaks it down into 6 domains: Mind, Body, Spirit, Lifestyle, Relationships and Nature, with a new theme every week.',
  },
}

export default function ApproachLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
