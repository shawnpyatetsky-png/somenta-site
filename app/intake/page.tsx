import { redirect } from 'next/navigation'

// The old intake form is now part of the one signup survey at /quiz.
// Old /intake links (including ?c=s / ?c=j) land there instead.
export default function IntakePage() {
  redirect('/quiz')
}
