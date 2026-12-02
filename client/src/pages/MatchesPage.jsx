import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppLayout } from '../components/AppLayout'
import { BookInterviewDialog } from '../components/BookInterviewDialog'
import { ChatPanel } from '../components/ChatPanel'
import { CloseMatchDialog } from '../components/CloseMatchDialog'
import { MatchDetails } from '../components/MatchDetails'
import { TakeTestDialog } from '../components/TakeTestDialog'
import { TestBuilderDialog } from '../components/TestBuilderDialog'
import { MatchList } from '../components/MatchList'
import { useAuth } from '../context/AuthContext'
import { liveSocket } from '../services/LiveSocket'
import { matchApi } from '../services/MatchApi'
import { displayName, shortName } from '../services/format'
import './MatchesPage.css'

// matches and chat for both sides and the page only talks to the api and socket services
export function MatchesPage() {
  const { user } = useAuth()
  const { id } = useParams()
  const navigate = useNavigate()

  const [matches, setMatches] = useState([])
  const [listLoaded, setListLoaded] = useState(false)
  const [tab, setTab] = useState('active')
  // the open match remembers its id so a slow answer for an old match never shows
  const [detail, setDetail] = useState({ forId: null, data: null, error: '' })
  const [chat, setChat] = useState({ forId: null, list: [] })
  const [dialog, setDialog] = useState(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [actionError, setActionError] = useState('')
  const [detailsOpen, setDetailsOpen] = useState(false)
  const openId = useRef(id)

  const loadList = useCallback(() => {
    return matchApi.list().then((found) => {
      setMatches(found)
      setListLoaded(true)
    })
  }, [])

  const loadDetail = useCallback((matchId) => {
    return matchApi
      .get(matchId)
      .then((data) => setDetail({ forId: matchId, data, error: '' }))
      .catch((error) => setDetail({ forId: matchId, data: null, error: error.message }))
  }, [])

  const loadMessages = useCallback((matchId) => {
    return matchApi.messages(matchId).then((list) => setChat({ forId: matchId, list })).catch(() => {})
  }, [])

  // load the list once and the open match when the address changes
  useEffect(() => {
    loadList().catch(() => setListLoaded(true))
  }, [loadList])

  useEffect(() => {
    openId.current = id
    if (!id) return undefined
    loadDetail(id)
    loadMessages(id)
    liveSocket.joinMatch(id)
    return () => liveSocket.leaveMatch(id)
  }, [id, loadDetail, loadMessages])

  // on a wide screen open the newest active match
  useEffect(() => {
    if (id || !listLoaded) return
    const first = matches.find((m) => m.status !== 'closed')
    const wide = typeof window.matchMedia === 'function' && window.matchMedia('(min-width: 768px)').matches
    if (first && wide) navigate(`/matches/${first.id}`, { replace: true })
  }, [id, listLoaded, matches, navigate])

  // reload whatever changed in a live event
  useEffect(() => {
    const stops = [
      liveSocket.on('message:new', ({ matchId }) => {
        loadList()
        if (matchId === openId.current) loadMessages(matchId)
      }),
      liveSocket.on('match:status', ({ matchId }) => {
        loadList()
        if (matchId === openId.current) loadDetail(matchId)
      }),
      liveSocket.on('match:new', () => loadList()),
      liveSocket.on('notice:new', ({ text }) => setToast(text)),
    ]
    return () => stops.forEach((stop) => stop())
  }, [loadList, loadDetail, loadMessages])

  const match = detail.forId === id ? detail.data : null
  const messages = chat.forId === id ? chat.list : []
  const side = user.role === 'company' ? 'company' : 'seeker'
  const other = match?.with || { name: 'Deleted user' }
  const names = {
    company: side === 'seeker' ? other.name : displayName(user),
    seeker: side === 'company' ? other.name.split(' ')[0] : user.fullName.split(' ')[0],
    other: other.name,
    job: match?.job?.title || 'the job',
  }
  const withText = `with ${side === 'company' ? shortName(other.name) : other.name} · ${names.job}`
  const otherFirstName = side === 'company' ? names.seeker : names.company

  async function refresh() {
    await Promise.all([loadDetail(id), loadMessages(id), loadList()])
  }

  // run one change show its error if it fails then reload the match
  async function act(change) {
    setBusy(true)
    setActionError('')
    try {
      await change()
      await refresh()
    } catch (error) {
      setActionError(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function finishDialog(change) {
    await change()
    setDialog(null)
    await refresh()
  }

  const actions = {
    bookInterview: () => setDialog({ kind: 'book' }),
    // open the call at once so the popup blocker allows it then post a card in the chat
    startCall: () => {
      window.open(match.callLink, '_blank', 'noopener')
      act(() => matchApi.startCall(id))
    },
    accept: (interview) => act(() => matchApi.accept(interview.id)),
    askNewTime: (interview) => setDialog({ kind: 'ask', interview }),
    takeTime: (interview) => act(() => matchApi.reschedule(interview.id, interview.requestedTime)),
    suggestTime: (interview) => setDialog({ kind: 'suggest', interview }),
    // open the test builder or the test
    sendTest: () => setDialog({ kind: 'test' }),
    takeTest: (interview) => setDialog({ kind: 'take', interview }),
  }

  async function send(text) {
    await matchApi.send(id, text)
    await Promise.all([loadMessages(id), loadList()])
  }

  const newMatches = matches.filter((m) => m.status === 'matched').length

  return (
    <AppLayout flush newMatches={newMatches}>
      <div className={`matches-page${id ? ' matches-page--open' : ''}`}>
        <MatchList matches={matches} side={side} selectedId={id} tab={tab} onTab={setTab} />

        {match ? (
          <>
            <ChatPanel
              match={match}
              messages={messages}
              me={user.id}
              names={names}
              actions={actions}
              busy={busy}
              onSend={send}
              onToggleDetails={() => setDetailsOpen((open) => !open)}
            />
            <MatchDetails
              match={match}
              names={names}
              busy={busy}
              open={detailsOpen}
              onClose={() => setDialog({ kind: 'close' })}
              onMoveStatus={(status) => act(() => matchApi.moveStatus(id, status))}
            />
          </>
        ) : (
          <div className="matches-page__empty">
            <p>{detail.forId === id && detail.error ? detail.error : id ? 'Loading the chat…' : 'Pick a match to see the chat.'}</p>
          </div>
        )}
      </div>

      {(toast || actionError) && (
        <div className={`toast${actionError ? ' toast--error' : ''}`} role={actionError ? 'alert' : 'status'}>
          <span>{actionError || toast}</span>
          <button
            type="button"
            className="toast__close"
            onClick={() => {
              setToast('')
              setActionError('')
            }}
          >
            OK
          </button>
        </div>
      )}

      {dialog?.kind === 'book' && (
        <BookInterviewDialog
          mode="book"
          matchId={id}
          withText={withText}
          otherFirstName={otherFirstName}
          onCancel={() => setDialog(null)}
          onSubmit={(details) => finishDialog(() => matchApi.book(id, details))}
        />
      )}
      {(dialog?.kind === 'ask' || dialog?.kind === 'suggest') && (
        <BookInterviewDialog
          mode={dialog.kind}
          matchId={id}
          withText={withText}
          otherFirstName={otherFirstName}
          onCancel={() => setDialog(null)}
          onSubmit={(time) =>
            finishDialog(() =>
              dialog.kind === 'ask' ? matchApi.askNewTime(dialog.interview.id, time) : matchApi.reschedule(dialog.interview.id, time),
            )
          }
        />
      )}
      {dialog?.kind === 'test' && (
        <TestBuilderDialog
          otherName={shortName(other.name)}
          onCancel={() => setDialog(null)}
          onSubmit={(test) => finishDialog(() => matchApi.sendTest(id, test))}
        />
      )}
      {dialog?.kind === 'take' && (
        <TakeTestDialog test={dialog.interview} onClose={() => setDialog(null)} onDone={refresh} />
      )}
      {dialog?.kind === 'close' && (
        <CloseMatchDialog
          side={side}
          otherName={side === 'company' ? shortName(other.name) : other.name}
          jobTitle={names.job}
          onCancel={() => setDialog(null)}
          onSubmit={(reason) => finishDialog(() => matchApi.close(id, reason))}
        />
      )}
    </AppLayout>
  )
}
