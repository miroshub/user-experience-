import { useEffect, useRef, useState } from 'react'
import { matchApi } from '../services/MatchApi'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { Icon } from './Icon'
import './TestDialogs.css'

function clock(seconds) {
  const m = Math.floor(seconds / 60)
  const s = String(seconds % 60).padStart(2, '0')
  return `${m}:${s}`
}

// the seeker takes the test with a timer kept by the server and the answers are sent when time runs out
export function TakeTestDialog({ test, onClose, onDone }) {
  const [running, setRunning] = useState(null) // the started test with its questions and time left
  const [answers, setAnswers] = useState([])
  const [secondsLeft, setSecondsLeft] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const sent = useRef(false)

  async function start() {
    setError('')
    try {
      const started = await matchApi.startTest(test.id)
      setRunning(started)
      setAnswers(started.questions.map(() => null))
      setSecondsLeft(started.secondsLeft)
    } catch (err) {
      setError(err.message)
    }
  }

  async function submit() {
    if (sent.current) return
    sent.current = true
    setSending(true)
    try {
      setResult(await matchApi.submitTest(test.id, answers))
      onDone()
    } catch (err) {
      sent.current = false
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  // the timer always calls the newest submit with the newest answers
  const submitRef = useRef(submit)
  useEffect(() => {
    submitRef.current = submit
  })

  // one tick a second and at zero the answers are sent
  useEffect(() => {
    if (secondsLeft === null || result) return undefined
    if (secondsLeft <= 0) {
      submitRef.current()
      return undefined
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft, result])

  if (result) {
    return (
      <Dialog title="Test sent" subtitle={result.title} onClose={onClose} footer={<Button onClick={onClose}>Back to the chat</Button>}>
        <p className="test-score">
          You scored <strong>{result.result}</strong>
        </p>
        <p className="dialog__subtitle">The company sees the same score in the chat.</p>
      </Dialog>
    )
  }

  if (!running) {
    return (
      <Dialog
        title={`Quick test · ${test.title}`}
        subtitle={`${test.questionCount} question${test.questionCount === 1 ? '' : 's'} · ${test.timeLimit} minutes`}
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" className="dialog__cancel" onClick={onClose}>
              Not now
            </Button>
            <Button className="dialog__submit" onClick={start}>
              {test.status === 'started' ? 'Go back to the test' : 'Start the timer'}
            </Button>
          </>
        }
      >
        <p className="dialog__note">
          <Icon name="timer-small" />
          The timer starts when you press Start and keeps running even if you close this window. Answers still count if
          you’re a little late, but the result says so.
        </p>
        {error && (
          <p className="dialog__error" role="alert">
            {error}
          </p>
        )}
      </Dialog>
    )
  }

  const answered = answers.filter((a) => a !== null).length
  const low = secondsLeft <= 60

  return (
    <Dialog
      title={running.title}
      subtitle={`${answered} of ${answers.length} answered`}
      onClose={onClose}
      footer={
        <Button className="dialog__submit" onClick={submit} disabled={sending}>
          Submit answers
        </Button>
      }
    >
      <p className={`test-timer${low ? ' test-timer--low' : ''}`} role="timer" aria-live={low ? 'polite' : 'off'}>
        <Icon name={low ? 'clock-amber' : 'timer-small'} />
        {clock(Math.max(0, secondsLeft))} left{low && ' · less than a minute'}
      </p>
      {running.questions.map((q, qi) => (
        <fieldset key={qi} className="test-question">
          <legend className="test-question__legend">
            {qi + 1}. {q.question}
          </legend>
          <div className="test-answers">
            {q.options.map((option, oi) => (
              <label key={oi} className={`test-answer${answers[qi] === oi ? ' test-answer--on' : ''}`}>
                <input
                  type="radio"
                  name={`answer-${qi}`}
                  checked={answers[qi] === oi}
                  onChange={() => setAnswers(answers.map((a, i) => (i === qi ? oi : a)))}
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {error && (
        <p className="dialog__error" role="alert">
          {error}
        </p>
      )}
    </Dialog>
  )
}
