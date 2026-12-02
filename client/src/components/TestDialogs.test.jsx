import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TakeTestDialog } from './TakeTestDialog'
import { TestBuilderDialog } from './TestBuilderDialog'
import { matchApi } from '../services/MatchApi'

vi.mock('../services/MatchApi', () => ({ matchApi: { startTest: vi.fn(), submitTest: vi.fn() } }))

describe('FR-26 test builder (company)', () => {
  it('checks the test before sending, then sends title, time limit and questions', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<TestBuilderDialog otherName="Salma" onCancel={vi.fn()} onSubmit={onSubmit} />)
    const dialog = screen.getByRole('dialog', { name: 'Send a quick test' })
    const send = () => userEvent.click(within(dialog).getByRole('button', { name: 'Send test' }))

    await send()
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Give the test a title')

    await userEvent.type(within(dialog).getByLabelText('Title'), 'React basics')
    await userEvent.click(within(dialog).getByRole('radio', { name: '5 minutes' }))
    await userEvent.type(within(dialog).getByLabelText('Question'), 'What is JSX?')
    await userEvent.type(within(dialog).getByLabelText('Question 1, answer 1'), 'A syntax')
    await userEvent.type(within(dialog).getByLabelText('Question 1, answer 2'), 'A database')
    await send()
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Mark the right answer for question 1')

    await userEvent.click(within(dialog).getByLabelText('Answer 1 is the right one'))
    await send()
    expect(onSubmit).toHaveBeenCalledWith({
      title: 'React basics',
      timeLimit: 5,
      questions: [{ question: 'What is JSX?', options: ['A syntax', 'A database'], correct: 0 }],
    })
  })

  it('adds questions up to 10 and answers up to 4', async () => {
    render(<TestBuilderDialog otherName="Salma" onCancel={vi.fn()} onSubmit={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: '+ Add an answer' }))
    await userEvent.click(screen.getByRole('button', { name: '+ Add an answer' }))
    expect(screen.queryByRole('button', { name: '+ Add an answer' })).not.toBeInTheDocument()
    for (let i = 1; i < 10; i++) await userEvent.click(screen.getByRole('button', { name: /\+ Add question/ }))
    expect(screen.getByText('Question 10 of 10')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /\+ Add question/ })).not.toBeInTheDocument()
  })
})

describe('FR-26 taking the test (seeker)', () => {
  const test = { id: 'i1', title: 'React basics', questionCount: 2, timeLimit: 5, status: 'sent' }
  const started = {
    title: 'React basics',
    secondsLeft: 3,
    questions: [
      { question: 'What is JSX?', options: ['A syntax', 'A database'] },
      { question: 'Who makes React?', options: ['Meta', 'Google'] },
    ],
  }

  beforeEach(() => {
    vi.resetAllMocks()
    matchApi.startTest.mockResolvedValue(started)
    matchApi.submitTest.mockResolvedValue({ title: 'React basics', result: '1/2' })
  })
  afterEach(() => vi.useRealTimers())

  it('starts the timer, sends the picked answers and shows the score', async () => {
    const onDone = vi.fn()
    render(<TakeTestDialog test={test} onClose={vi.fn()} onDone={onDone} />)
    await userEvent.click(screen.getByRole('button', { name: 'Start the timer' }))
    expect(matchApi.startTest).toHaveBeenCalledWith('i1')
    expect(await screen.findByRole('timer')).toHaveTextContent('0:03 left')

    await userEvent.click(screen.getByRole('radio', { name: 'A syntax' }))
    expect(screen.getByText('1 of 2 answered')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Submit answers' }))

    expect(matchApi.submitTest).toHaveBeenCalledWith('i1', [0, null])
    expect(await screen.findByText('1/2')).toBeInTheDocument()
    expect(onDone).toHaveBeenCalled()
  })

  it('sends the answers by itself when the time runs out', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    render(<TakeTestDialog test={test} onClose={vi.fn()} onDone={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Start the timer' }))
    await screen.findByRole('timer')
    for (let i = 0; i < 4; i++) {
      await act(async () => {
        vi.advanceTimersByTime(1000)
      })
    }
    expect(matchApi.submitTest).toHaveBeenCalledTimes(1)
    expect(matchApi.submitTest).toHaveBeenCalledWith('i1', [null, null])
  })
})
