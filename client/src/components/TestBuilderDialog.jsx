import { useState } from 'react'
import { Button } from './Button'
import { Chip } from './Chip'
import { Dialog } from './Dialog'
import { Icon } from './Icon'
import { TextField } from './TextField'
import './TestDialogs.css'

const MAX_QUESTIONS = 10
const TIME_LIMITS = [5, 10, 15, 20]

function emptyQuestion() {
  return { question: '', options: ['', ''], correct: null }
}

// the same checks as the server so the company sees problems before sending
function problemWith(title, questions) {
  if (!title.trim()) return 'Give the test a title'
  for (const [i, q] of questions.entries()) {
    const n = i + 1
    if (!q.question.trim()) return `Question ${n} needs some text`
    if (q.options.some((o) => !o.trim())) return `Fill in every answer for question ${n}, or remove the empty one`
    if (q.correct === null) return `Mark the right answer for question ${n}`
  }
  return ''
}

// the company builds a test with up to ten questions and a time limit
export function TestBuilderDialog({ otherName, onCancel, onSubmit }) {
  const [title, setTitle] = useState('')
  const [timeLimit, setTimeLimit] = useState(10)
  const [questions, setQuestions] = useState([emptyQuestion()])
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  function change(index, update) {
    setQuestions(questions.map((q, i) => (i === index ? { ...q, ...update(q) } : q)))
  }

  function removeOption(qIndex, oIndex) {
    change(qIndex, (q) => ({
      options: q.options.filter((_, i) => i !== oIndex),
      // the right answer moves with its option or is cleared if its option was removed
      correct: q.correct === oIndex ? null : q.correct > oIndex ? q.correct - 1 : q.correct,
    }))
  }

  async function handleSubmit() {
    const problem = problemWith(title, questions)
    if (problem) return setError(problem)
    setSending(true)
    setError('')
    try {
      await onSubmit({
        title: title.trim(),
        timeLimit,
        questions: questions.map((q) => ({ question: q.question.trim(), options: q.options.map((o) => o.trim()), correct: q.correct })),
      })
    } catch (err) {
      setError(err.message)
      setSending(false)
    }
  }

  return (
    <Dialog
      title="Send a quick test"
      subtitle={`to ${otherName} · multiple choice, timed`}
      onClose={onCancel}
      footer={
        <>
          <Button variant="secondary" className="dialog__cancel" onClick={onCancel}>
            Cancel
          </Button>
          <Button className="dialog__submit" onClick={handleSubmit} disabled={sending}>
            Send test
          </Button>
        </>
      }
    >
      <TextField label="Title" value={title} maxLength={80} placeholder="For example: React basics" onChange={(e) => setTitle(e.target.value)} />

      <div className="dialog__group" role="radiogroup" aria-labelledby="limit-label">
        <p className="overline" id="limit-label">
          Time limit
        </p>
        <div className="chip-row">
          {TIME_LIMITS.map((m) => (
            <Chip key={m} role="radio" aria-checked={timeLimit === m} state={timeLimit === m ? 'selected' : 'default'} onClick={() => setTimeLimit(m)}>
              {m} minutes
            </Chip>
          ))}
        </div>
      </div>

      {questions.map((q, qi) => (
        <fieldset key={qi} className="test-question">
          <legend className="test-question__legend">
            Question {qi + 1} of {questions.length}
          </legend>
          <TextField label="Question" value={q.question} maxLength={300} onChange={(e) => change(qi, () => ({ question: e.target.value }))} />
          <p className="dialog__label" id={`correct-${qi}`}>
            Answers (pick the right one)
          </p>
          <div className="test-options" role="radiogroup" aria-labelledby={`correct-${qi}`}>
            {q.options.map((option, oi) => (
              <div key={oi} className="test-option">
                <input
                  type="radio"
                  name={`correct-${qi}`}
                  className="test-option__radio"
                  checked={q.correct === oi}
                  onChange={() => change(qi, () => ({ correct: oi }))}
                  aria-label={`Answer ${oi + 1} is the right one`}
                />
                <input
                  className="text-field__input test-option__text"
                  value={option}
                  maxLength={120}
                  aria-label={`Question ${qi + 1}, answer ${oi + 1}`}
                  onChange={(e) => change(qi, (cur) => ({ options: cur.options.map((o, i) => (i === oi ? e.target.value : o)) }))}
                />
                {q.options.length > 2 && (
                  <button type="button" className="test-option__remove" onClick={() => removeOption(qi, oi)} aria-label={`Remove answer ${oi + 1}`}>
                    <Icon name="close" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="test-question__tools">
            {q.options.length < 4 && (
              <Button variant="ghost" onClick={() => change(qi, (cur) => ({ options: [...cur.options, ''] }))}>
                + Add an answer
              </Button>
            )}
            {questions.length > 1 && (
              <Button variant="ghost" className="test-question__delete" onClick={() => setQuestions(questions.filter((_, i) => i !== qi))}>
                Remove question
              </Button>
            )}
          </div>
        </fieldset>
      ))}

      {questions.length < MAX_QUESTIONS && (
        <Button variant="secondary" onClick={() => setQuestions([...questions, emptyQuestion()])}>
          + Add question ({questions.length}/{MAX_QUESTIONS})
        </Button>
      )}

      <p className="dialog__note">
        <Icon name="timer-small" />
        {otherName} sees a “Quick test” card in the chat. The timer starts when they press Start, and you both see the score.
      </p>
      {error && (
        <p className="dialog__error" role="alert">
          {error}
        </p>
      )}
    </Dialog>
  )
}
