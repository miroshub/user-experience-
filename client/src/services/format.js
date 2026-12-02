// small text helpers for the swipe and job pages

const WORK_MODE_TEXT = { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' }
const DAY_MS = 24 * 60 * 60 * 1000

export function workModeText(mode) {
  return WORK_MODE_TEXT[mode] || mode
}

// turns 14000 into 14k
export function shortMoney(amount) {
  if (amount >= 1000) return `${Math.round(amount / 100) / 10}k`
  return String(amount)
}

// the pay range per month
export function salaryText(min, max) {
  const range = min === max ? shortMoney(min) : `${shortMoney(min)}–${shortMoney(max)}`
  return `EGP ${range} / month`
}

// the work mode and city and remote jobs have no city
export function placeText(job) {
  return [workModeText(job.workMode), job.city].filter(Boolean).join(' · ')
}

// a company shows its company name and everyone else their own name
export function displayName(user) {
  return user.role === 'company' ? user.companyName || user.fullName : user.fullName
}

// the initials of a name
export function initials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

// candidates show a first name and last initial until there is a match
export function shortName(fullName = '') {
  const words = fullName.trim().split(/\s+/).filter(Boolean)
  if (words.length < 2) return words[0] || ''
  return `${words[0]} ${words[1][0]}.`
}

// dates and times are shown in cairo time
const ZONE = 'Africa/Cairo'
const dayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, weekday: 'short', day: 'numeric', month: 'short' })
const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const INTERVIEW_MINUTES = 30

// the day and date
export function dayText(when) {
  return dayFormat.format(new Date(when))
}

// the time
export function timeText(when) {
  return timeFormat.format(new Date(when))
}

// the day date and time
export function dayTimeText(when) {
  return `${dayText(when)}, ${timeText(when)}`
}

// the full interview line with day time length and type
export function meetingText(interview) {
  const start = new Date(interview.dateTime)
  const end = new Date(start.getTime() + INTERVIEW_MINUTES * 60 * 1000)
  const how = interview.type === 'video' ? 'Video call in Wuzzufny' : 'In person'
  return `${dayText(start)} · ${timeText(start)}–${timeText(end)} · ${how}`
}

// how long ago something happened
export function agoText(when, now = new Date()) {
  const minutes = Math.max(0, Math.round((now - new Date(when)) / 60000))
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

function daysText(days) {
  return `${days} day${days === 1 ? '' : 's'}`
}

// the next meeting still ahead and tests are not meetings
export function nextMeeting(match, now = new Date()) {
  return (match.interviews || [])
    .filter((i) => i.type !== 'test' && new Date(i.dateTime) > now)
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime))[0]
}

// the words under each status bar so colour is never alone and side is whose list it is
export function matchLabel(match, side = 'seeker', now = new Date()) {
  const days = match.quietDays ?? Math.floor((now - new Date(match.lastActivity)) / DAY_MS)
  if (match.status === 'closed') return { text: 'Closed', tone: 'muted', icon: null }
  if (side === 'seeker' && match.isWaiting) {
    return { text: `Waiting on them · ${daysText(Math.max(1, days))}`, tone: 'pending', icon: 'clock-amber' }
  }
  if (side === 'company' && match.lastActor !== 'company' && match.lastActor && days >= 1) {
    return { text: `Your reply is due · ${daysText(days)}`, tone: 'pending', icon: 'clock-amber' }
  }
  const meeting = nextMeeting(match, now)
  if (match.status === 'interview' && meeting) {
    return { text: `Interview · ${dayTimeText(meeting.dateTime)}`, tone: 'brand', icon: 'calendar-small' }
  }
  if (match.status === 'matched') return { text: 'Matched · say hi first', tone: 'brand', icon: 'chat-small' }
  if (match.status === 'chatting') {
    const theyWroteLast = match.lastActor && match.lastActor !== side
    const text = theyWroteLast ? `Chatting · replied ${agoText(match.lastActivity, now)}` : 'Chatting'
    return { text, tone: 'brand', icon: 'chat-small' }
  }
  const words = { interview: 'Interview', offer: 'Offer made', hired: 'Hired' }[match.status]
  return { text: words || match.status, tone: 'brand', icon: 'chat-small' }
}

const STEPS = ['matched', 'chatting', 'interview', 'offer', 'hired']

// a closed match still shows how far it got
export function barStatus(match) {
  if (match.status !== 'closed') return match.status
  return STEPS.filter((step) => match.stepDates?.[step]).pop() || 'matched'
}
