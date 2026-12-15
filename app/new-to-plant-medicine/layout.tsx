import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Curious about plant medicine? · Somenta',
  description: 'A free WhatsApp group to ask integration coaches your questions, hear about live events, and meet people who have been there.',
  openGraph: {
    title: 'Curious about plant medicine? · Somenta',
    description: 'A free WhatsApp group to ask integration coaches your questions, hear about live events, and meet people who have been there.',
  },
}

export default function NewToPlantMedicineLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
