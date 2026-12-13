
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import Profile from './Profile'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate
  }
})

describe('Profile Component', () => {
  beforeEach(() => {
    localStorage.clear()
    mockNavigate.mockClear()
  })

  function renderProfile(user = {
    name: 'Test User',
    email: 'test@gmail.com',
    phone: '9876543210',
    city: 'Chandigarh',
    bloodGroup: 'O+',
    isBloodDonor: true
  }) {
    localStorage.setItem('lifelink_user', JSON.stringify(user))

    return render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    )
  }

  it('renders the Profile heading', () => {
    renderProfile()
    expect(screen.getByRole('heading', { name: 'Profile' })).toBeInTheDocument()
  })

  it('displays all user details', () => {
    renderProfile()

    expect(screen.getByText('Test User')).toBeInTheDocument()
    expect(screen.getByText('test@gmail.com')).toBeInTheDocument()
    expect(screen.getByText('9876543210')).toBeInTheDocument()
    expect(screen.getByText('Chandigarh')).toBeInTheDocument()
    expect(screen.getByText('O+')).toBeInTheDocument()
  })

  it('shows Registered when user is a blood donor', () => {
    renderProfile()
    expect(screen.getByText('Registered')).toBeInTheDocument()
  })

  it('shows Not registered when user is not a donor', () => {
    renderProfile({ name: 'Test User', isBloodDonor: false })
    expect(screen.getByText('Not registered')).toBeInTheDocument()
  })

  it('shows Not set for missing user details', () => {
    renderProfile({})

    expect(screen.getAllByText('Not set')).toHaveLength(5)
  })

  it('renders all four quick access links', () => {
    renderProfile()

    expect(screen.getByRole('link', { name: /Find Blood/i }))
      .toHaveAttribute('href', '/blood-requests')

    expect(screen.getByRole('link', { name: /Find Hospitals/i }))
      .toHaveAttribute('href', '/hospitals')

    expect(screen.getByRole('link', { name: /Find Medicines/i }))
      .toHaveAttribute('href', '/medicines')

    expect(screen.getByRole('link', { name: /Find Ambulance/i }))
      .toHaveAttribute('href', '/ambulance')
  })

  it('renders the Log out button', () => {
    renderProfile()
    expect(screen.getByRole('button', { name: /Log out/i })).toBeInTheDocument()
  })

  it('removes the user session when logging out', () => {
    renderProfile()

    fireEvent.click(screen.getByRole('button', { name: /Log out/i }))

    expect(localStorage.getItem('lifelink_user')).toBeNull()
  })

  it('redirects to login after logout', () => {
    renderProfile()

    fireEvent.click(screen.getByRole('button', { name: /Log out/i }))

    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true })
  })

  it('dispatches the authentication change event on logout', () => {
    const eventSpy = vi.spyOn(window, 'dispatchEvent')

    renderProfile()
    fireEvent.click(screen.getByRole('button', { name: /Log out/i }))

    expect(eventSpy).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'lifelink-auth-change' })
    )

    eventSpy.mockRestore()
  })
})
