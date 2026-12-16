// Saves a signup survey answer and emails the team.
//
// One-time SQL (Supabase dashboard → SQL Editor) — creates the table:
//
// create table survey_submissions (
//   id uuid default gen_random_uuid() primary key,
//   created_at timestamptz default now(),
//   first_name text,
//   email text,
//   other_contact text,
//   time_since text,
//   looking_for text,          -- comma-joined (up to 2)
//   people_to_talk_to text,
//   circle_times text,         -- comma-joined times they picked
//   circle_other text,         -- their own suggested time, if any
//   viewer_timezone text,
//   heard_from text,
//   anything_else text,
//   src text,
//   answers jsonb
// );
// alter table survey_submissions enable row level security;
// grant insert on survey_submissions to service_role;
// grant select on survey_submissions to service_role;

import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { CURRENT_CIRCLES, BACKUP_CIRCLES } from '@/lib/circles'

export type SurveyAnswers = {
  name: string
  email: string
  otherContact: string
  timeSince: string
  lookingFor: string[]
  peopleToTalkTo: string
  circleIds: string[]
  circleOther: string
  viewerZone: string
  heardFrom: string
  anythingElse: string
  src: string
}

const SLOT_LABELS: Record<string, string> = Object.fromEntries(
  [...CURRENT_CIRCLES, ...BACKUP_CIRCLES].map(s => [s.id, s.label]),
)

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export async function saveSurvey(a: SurveyAnswers): Promise<void> {
  const circleTimes = a.circleIds.map(id => SLOT_LABELS[id] ?? id).join(', ')
  const lookingFor = a.lookingFor.join(', ')

  // ── Save to Supabase ──────────────────────────────────────────────────────
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (url && key) {
    const { error } = await createClient(url, key).from('survey_submissions').insert({
      first_name: a.name,
      email: a.email,
      other_contact: a.otherContact,
      time_since: a.timeSince,
      looking_for: lookingFor,
      people_to_talk_to: a.peopleToTalkTo,
      circle_times: circleTimes,
      circle_other: a.circleOther,
      viewer_timezone: a.viewerZone,
      heard_from: a.heardFrom,
      anything_else: a.anythingElse,
      src: a.src,
      answers: a,
    })
    if (error) console.error('[survey] Supabase insert error:', error.message)
    else console.log('[survey] Saved to Supabase')
  } else {
    console.warn('[survey] Supabase env vars missing — skipping DB save')
  }

  // ── Email the team ────────────────────────────────────────────────────────
  const resendKey = process.env.RESEND_API_KEY
  if (!resendKey) {
    console.warn('[survey] RESEND_API_KEY missing — skipping email')
    return
  }
  const rows: [string, string][] = [
    ['Name', a.name],
    ['Email', a.email],
    ['Other contact', a.otherContact],
    ['Circle times that work', circleTimes || 'None of the listed times'],
    ['Their suggested time', a.circleOther],
    ['Their timezone', a.viewerZone],
    ['Time since experience', a.timeSince],
    ['Looking for', lookingFor],
    ['People to talk to', a.peopleToTalkTo],
    ['Heard about us from', a.heardFrom],
    ['Anything else', a.anythingElse],
    ['Source link', a.src],
  ]
  const html = `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;color:#281B0D;line-height:1.6">
      <h2 style="font-size:22px;margin:0 0 20px">New signup survey</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        ${rows.map(([k, v], i) => `<tr${i % 2 === 0 ? ' style="background:#F0E9DC"' : ''}><td style="padding:10px 14px;font-weight:600;vertical-align:top;width:36%">${k}</td><td style="padding:10px 14px">${v ? escape(v) : '—'}</td></tr>`).join('')}
      </table>
    </div>`
  const { error } = await new Resend(resendKey).emails.send({
    from: 'Somenta Signups <onboarding@joinsomenta.com>',
    to: 'hello@joinsomenta.com',
    subject: `New signup — ${a.name} → ${circleTimes || 'needs a new time'}`,
    html,
  })
  if (error) console.error('[survey] Resend error:', error.message)
  else console.log('[survey] Notification email sent')
}
