
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import Dashboard from './Dashboard'

vi.mock('../components/RequestCard.jsx', () => ({
  default: ({ request }) => (
    <div data-testid="request-card">{request.title}</div>
  )
}))

function renderDashboard(user = {
  name: 'Test User',
  email: 'test@gmail.com',
  phone: '9876543210',
  bloodGroup: 'O+',
  city: 'Chandigarh'
}) {
  localStorage.setItem('lifelink_user', JSON.stringify(user))

  return render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  )
}

describe('Dashboard Component', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders personalized welcome message', () => {
    renderDashboard()
    expect(screen.getByText('Hello, Test User.')).toBeInTheDocument()
  })

  it('shows the user profile details', () => {
    renderDashboard()
    expect(screen.getByText('Test User')).toBeInTheDocument()
    expect(screen.getByText('O+')).toBeInTheDocument()
    expect(screen.getByText('Chandigarh')).toBeInTheDocument()
  })

  it('shows zero statistics when there are no requests', () => {
    renderDashboard()

    expect(screen.getByText('Your requests')).toBeInTheDocument()
    expect(screen.getByText('Pending')).toBeInTheDocument()
    expect(screen.getByText('Blood requests')).toBeInTheDocument()
    expect(screen.getByText('Ambulance requests')).toBeInTheDocument()

    expect(screen.getAllByText('0')).toHaveLength(4)
  })

  it('shows the empty requests message', () => {
    renderDashboard()
    expect(screen.getByText('No requests yet')).toBeInTheDocument()
  })

  it('renders all four quick access links', () => {
    renderDashboard()

    expect(screen.getAllByRole('link', { name: /Find Blood/i })[0])
      .toHaveAttribute('href', '/blood-requests')

    expect(screen.getAllByRole('link', { name: /Find Hospitals/i })[0])
      .toHaveAttribute('href', '/hospitals')

    expect(screen.getAllByRole('link', { name: /Find Medicines/i })[0])
      .toHaveAttribute('href', '/medicines')

    expect(screen.getAllByRole('link', { name: /Find Ambulance/i })[0])
      .toHaveAttribute('href', '/ambulance')
  })

  it('shows only requests belonging to the logged-in user', () => {
    localStorage.setItem('lifelink_requests', JSON.stringify([
      {
        id: 1,
        title: 'My blood request',
        requesterEmail: 'test@gmail.com',
        type: 'blood',
        status: 'Pending'
      },
      {
        id: 2,
        title: 'Other user request',
        requesterEmail: 'other@gmail.com',
        type: 'ambulance',
        status: 'Pending'
      }
    ]))

    renderDashboard()

    expect(screen.getByText('My blood request')).toBeInTheDocument()
    expect(screen.queryByText('Other user request')).not.toBeInTheDocument()
  })

  it('calculates request statistics correctly', () => {
    localStorage.setItem('lifelink_requests', JSON.stringify([
      {
        id: 1,
        requesterEmail: 'test@gmail.com',
        type: 'blood',
        status: 'Pending'
      },
      {
        id: 2,
        requesterEmail: 'test@gmail.com',
        type: 'ambulance',
        status: 'Completed'
      },
      {
        id: 3,
        requesterEmail: 'test@gmail.com',
        type: 'blood',
        status: 'Waiting for donor'
      }
    ]))

    renderDashboard()
    expect(screen.getAllByText('3').length).toBeGreaterThan(0)
  })

  it('shows donor registration prompt when user is not a donor', () => {
    renderDashboard()

    expect(screen.getByText('Want to help someone?')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Donate blood/i }))
      .toHaveAttribute('href', '/donate-blood')
  })

  it('shows donor information for a registered donor', () => {
    localStorage.setItem('bloodDonors', JSON.stringify([
      {
        email: 'test@gmail.com',
        bloodGroup: 'O+',
        location: 'Chandigarh',
        available: true
      }
    ]))

    renderDashboard({
      name: 'Test User',
      email: 'test@gmail.com',
      isBloodDonor: true
    })

    expect(screen.getByText('You are registered as a blood donor')).toBeInTheDocument()
    expect(screen.getByText('Available')).toBeInTheDocument()
  })

  it('renders the resource discovery section', () => {
    renderDashboard()

    expect(screen.getByText('Resource discovery')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Explore resources/i }))
      .toHaveAttribute('href', '/resources')
  })
})
