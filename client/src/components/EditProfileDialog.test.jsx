import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EditProfileDialog } from './EditProfileDialog'

const NILE = { id: 'c1', role: 'company', fullName: 'Nile HR', companyName: 'Nile Tech', industry: '', location: 'Cairo', size: '', about: '' }

describe('FR-11 company profile', () => {
  it('saves only what changed: size, about and a logo', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<EditProfileDialog user={NILE} onCancel={vi.fn()} onSubmit={onSubmit} />)
    expect(screen.getByRole('dialog', { name: 'Company profile' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('radio', { name: '11-50' }))
    await userEvent.type(screen.getByLabelText(/What it’s like to work here/), 'Small, friendly team')
    const logo = new File(['x'], 'logo.png', { type: 'image/png' })
    await userEvent.upload(screen.getByLabelText('Logo'), logo)
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    // the empty industry was never touched so it is not sent
    expect(onSubmit).toHaveBeenCalledWith({ size: '11-50', about: 'Small, friendly team' }, logo)
  })

  it('a seeker only gets the seeker fields', () => {
    render(<EditProfileDialog user={{ role: 'seeker', fullName: 'Salma' }} onCancel={vi.fn()} onSubmit={vi.fn()} />)
    expect(screen.getByLabelText('Headline')).toBeInTheDocument()
    expect(screen.queryByLabelText('Logo')).not.toBeInTheDocument()
  })
})
