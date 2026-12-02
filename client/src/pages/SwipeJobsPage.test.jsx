import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SwipeJobsPage } from './SwipeJobsPage'
import { swipeApi } from '../services/SwipeApi'
import { cvApi } from '../services/CvApi'
import { trustApi } from '../services/TrustApi'

// the page gets a fake seeker and a fake api so no server is needed
const replaceUser = vi.hoisted(() => vi.fn())
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 's1', fullName: 'Salma Ali', role: 'seeker' }, replaceUser }),
}))
vi.mock('../services/TrustApi', () => ({ trustApi: { verifyId: vi.fn() } }))
vi.mock('../services/SwipeApi', () => ({
  swipeApi: { jobCards: vi.fn(), swipe: vi.fn(), undo: vi.fn(), matches: vi.fn() },
}))

vi.mock('../services/CvApi', () => ({
  cvApi: { get: vi.fn() },
}))

function card(id, title, company) {
  return {
    id,
    title,
    salaryMin: 14000,
    salaryMax: 18000,
    workMode: 'hybrid',
    city: 'Maadi',
    description: 'A small team.',
    fit: 82,
    whyItFits: ['React'],
    missingSkills: ['TypeScript'],
    company: { id: 'c1', name: company, isVerified: true, location: 'Cairo' },
  }
}

function showPage() {
  render(
    <MemoryRouter>
      <SwipeJobsPage />
    </MemoryRouter>,
  )
}

describe('H2 Swipe jobs', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    swipeApi.jobCards.mockResolvedValue([card('j1', 'Junior Frontend Developer', 'Nile Byte'), card('j2', 'QA Tester', 'Delta Bank')])
    swipeApi.matches.mockResolvedValue([])
    cvApi.get.mockResolvedValue({ ats: { score: 74, potential: 92, tips: [{}, {}, {}] } })
  })

  it('links to H7 from the Ask bar and to H6 from the CV check card', async () => {
    showPage()
    expect(await screen.findByRole('link', { name: /Ask: “remote React jobs/ })).toHaveAttribute('href', '/swipe/ask')
    expect(await screen.findByText('3 quick fixes could take you to about 92.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Fix my CV →' })).toHaveAttribute('href', '/cv')
  })

  it('shows the top card with its fit, reasons and missing skills', async () => {
    showPage()
    expect(await screen.findByRole('heading', { name: 'Junior Frontend Developer' })).toBeInTheDocument()
    expect(screen.getByText('82% fit')).toBeInTheDocument()
    expect(screen.getByText('React ✓')).toBeInTheDocument()
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
  })

  it('→ says Interested and opens "It\'s a match" when both said yes', async () => {
    swipeApi.swipe.mockResolvedValue({ match: { id: 'm1' } })
    showPage()
    await screen.findByRole('heading', { name: 'Junior Frontend Developer' })

    await userEvent.keyboard('{ArrowRight}')

    expect(swipeApi.swipe).toHaveBeenCalledWith({ jobId: 'j1', interested: true })
    const dialog = await screen.findByRole('dialog', { name: 'It’s a match' })
    expect(dialog).toHaveTextContent('You and Nile Byte both want to talk about Junior Frontend Developer.')

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('← skips, then Z brings the same card back', async () => {
    swipeApi.swipe.mockResolvedValue({ match: null })
    swipeApi.undo.mockResolvedValue({ id: 'j1', title: 'Junior Frontend Developer' })
    showPage()
    await screen.findByRole('heading', { name: 'Junior Frontend Developer' })

    await userEvent.keyboard('{ArrowLeft}')
    expect(swipeApi.swipe).toHaveBeenCalledWith({ jobId: 'j1', interested: false })
    expect(await screen.findByRole('heading', { name: 'QA Tester' })).toBeInTheDocument()

    await userEvent.keyboard('z')
    expect(await screen.findByRole('heading', { name: 'Junior Frontend Developer' })).toBeInTheDocument()
    expect(screen.getByText('Nile Byte')).toBeInTheDocument() // the full card not just the job
  })

  it('puts the card back and explains why when the server refuses', async () => {
    swipeApi.swipe.mockRejectedValue(new Error('You can say Interested to 50 jobs a day. Come back tomorrow!'))
    showPage()
    await screen.findByRole('heading', { name: 'Junior Frontend Developer' })

    await userEvent.click(screen.getByRole('button', { name: 'Interested' }))

    expect(await screen.findByText(/50 jobs a day/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Junior Frontend Developer' })).toBeInTheDocument()
  })

  it('FR-03: the first Interested asks for the ID once, then sends the same swipe again', async () => {
    const error = Object.assign(new Error('Please verify your ID'), { code: 'VERIFY_REQUIRED' })
    swipeApi.swipe.mockRejectedValueOnce(error).mockResolvedValue({ match: null })
    trustApi.verifyId.mockResolvedValue({ id: 's1', fullName: 'Salma Ali', role: 'seeker', isVerified: true })
    showPage()
    await screen.findByRole('heading', { name: 'Junior Frontend Developer' })

    await userEvent.click(screen.getByRole('button', { name: 'Interested' }))
    const dialog = await screen.findByRole('dialog', { name: 'Verify your ID once' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Send and continue' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Choose a photo or scan of your ID')

    const id = new File(['x'], 'id.png', { type: 'image/png' })
    await userEvent.upload(within(dialog).getByLabelText('Photo or scan of your ID'), id)
    expect(within(dialog).getByText('id.png')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Send and continue' }))

    expect(trustApi.verifyId).toHaveBeenCalledWith(id)
    expect(replaceUser).toHaveBeenCalledWith(expect.objectContaining({ isVerified: true }))
    await waitFor(() => expect(swipeApi.swipe).toHaveBeenCalledTimes(2))
    expect(swipeApi.swipe).toHaveBeenLastCalledWith({ jobId: 'j1', interested: true })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('FR-13: dragging the card far enough to the right says Interested; a short drag springs back', async () => {
    swipeApi.swipe.mockResolvedValue({ match: null })
    showPage()
    const top = (await screen.findByRole('heading', { name: 'Junior Frontend Developer' })).closest('article')

    fireEvent.pointerDown(top, { clientX: 100, button: 0 })
    fireEvent.pointerMove(top, { clientX: 160 })
    expect(top).toHaveAttribute('data-drag', 'yes')
    fireEvent.pointerUp(top)
    expect(swipeApi.swipe).not.toHaveBeenCalled()

    fireEvent.pointerDown(top, { clientX: 100, button: 0 })
    fireEvent.pointerMove(top, { clientX: 300 })
    fireEvent.pointerUp(top)
    expect(swipeApi.swipe).toHaveBeenCalledWith({ jobId: 'j1', interested: true })
  })

  it('ignores the arrow keys while the user types in a filter box', async () => {
    showPage()
    await screen.findByRole('heading', { name: 'Junior Frontend Developer' })
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))

    await userEvent.type(screen.getByLabelText('City'), 'Cairo{ArrowLeft}')

    expect(swipeApi.swipe).not.toHaveBeenCalled()
  })

  it('sends the chosen filters and shows them as chips', async () => {
    showPage()
    await screen.findByRole('heading', { name: 'Junior Frontend Developer' })
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
    await userEvent.type(screen.getByLabelText('City'), 'Cairo')
    await userEvent.click(screen.getByRole('button', { name: 'Show jobs' }))

    await waitFor(() => expect(swipeApi.jobCards).toHaveBeenLastCalledWith({ city: 'Cairo' }))
    expect(screen.getByRole('button', { name: 'Remove filter Cairo' })).toBeInTheDocument()
  })
})
