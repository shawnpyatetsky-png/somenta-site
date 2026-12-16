import { NextResponse } from 'next/server'
import { saveSurvey, type SurveyAnswers } from '@/lib/survey'

const str = (v: unknown, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const list = (v: unknown) => (Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, 10) : [])

export async function POST(req: Request) {
  console.log('[api/survey] POST received')

  const body = await req.json().catch(() => null)
  const email = str(body?.email, 200)
  if (!body || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.log('[api/survey] Rejected: missing or invalid email')
    return NextResponse.json({ ok: false, error: 'A valid email is required.' }, { status: 400 })
  }

  const answers: SurveyAnswers = {
    name: str(body.name, 100),
    email,
    otherContact: str(body.otherContact, 200),
    timeSince: str(body.timeSince, 100),
    lookingFor: list(body.lookingFor),
    peopleToTalkTo: str(body.peopleToTalkTo, 100),
    circleIds: list(body.circleIds),
    circleOther: str(body.circleOther, 300),
    viewerZone: str(body.viewerZone, 100),
    heardFrom: str(body.heardFrom, 200),
    anythingElse: str(body.anythingElse),
    src: str(body.src, 100),
  }

  await saveSurvey(answers)

  console.log('[api/survey] Done')
  return NextResponse.json({ ok: true })
}
