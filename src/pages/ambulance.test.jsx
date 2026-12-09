import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Ambulance from './Ambulance'

vi.mock('../data/ambulances.js', () => ({
  default: [
    {
      id: 1,
      name: 'City Emergency Ambulance',
      location: 'Mumbai',
      distance: '2 km',
      type: 'ALS',
      availability: 'Available',
      contact: '9876543210'
    },
    {
      id: 2,
      name: 'Health Care Ambulance',
      location: 'Delhi',
      distance: '3 km',
      type: 'BLS',
      availability: 'Available',
      contact: '9876543211'
    },
    {
      id: 3,
      name: 'Quick Response Ambulance',
      location: 'Mumbai',
      distance: '1 km',
      type: 'BLS',
      availability: 'Available',
      contact: '9876543212'
    }
  ]
}))

vi.mock('../components/Notification.jsx', () => ({
  default: ({ message, onClose }) =>
    message ? (
      <div>
        <p>{message}</p>
        <button onClick={onClose}>Close notification</button>
      </div>
    ) : null
}))

vi.mock('../components/NearbyEmergencySearch.jsx', () => ({
  default: ({ kind }) => <div>Nearby search: {kind}</div>
}))

describe('Ambulance Page', () => {
  it('renders the ambulance page', () => {
    render(<Ambulance />)

    expect(
      screen.getByRole('heading', { name: 'Find an Ambulance' })
    ).toBeInTheDocument()

    expect(
      screen.getByText('Need an ambulance immediately?')
    ).toBeInTheDocument()
  })

  it('displays ambulance records', () => {
    render(<Ambulance />)

    expect(screen.getByText('City Emergency Ambulance')).toBeInTheDocument()
    expect(screen.getByText('Health Care Ambulance')).toBeInTheDocument()
    expect(screen.getByText('Quick Response Ambulance')).toBeInTheDocument()
  })

  it('searches ambulances by location', () => {
    render(<Ambulance />)

    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Mumbai' }
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Search Ambulances' })
    )

    expect(screen.getByText('City Emergency Ambulance')).toBeInTheDocument()
    expect(screen.getByText('Quick Response Ambulance')).toBeInTheDocument()
    expect(screen.queryByText('Health Care Ambulance')).not.toBeInTheDocument()
    expect(screen.getByText('2 ambulances found')).toBeInTheDocument()
  })

  it('shows an empty message when no ambulance matches', () => {
    render(<Ambulance />)

    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Unknown City' }
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Search Ambulances' })
    )

    expect(screen.getByText('No ambulances found')).toBeInTheDocument()
    expect(screen.getByText('Try another location.')).toBeInTheDocument()
  })

  it('displays ambulance types and availability', () => {
    render(<Ambulance />)

    expect(screen.getAllByText('ALS').length).toBeGreaterThan(0)
    expect(screen.getAllByText('BLS').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Available').length).toBeGreaterThan(0)
  })

  it('opens and closes the ambulance details modal', () => {
    render(<Ambulance />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'View Details' })[0]
    )

    expect(screen.getByText('AMBULANCE DETAILS')).toBeInTheDocument()
    expect(screen.getByText('9876543210')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByText('AMBULANCE DETAILS')).not.toBeInTheDocument()
  })

  it('shows ambulance contact notification', () => {
    render(<Ambulance />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'View Details' })[0]
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Contact Ambulance Service' })
    )

    expect(
      screen.getByText('Ambulance contact: 9876543210')
    ).toBeInTheDocument()
  })

  it('renders the nearby emergency search component', () => {
    render(<Ambulance />)

    expect(screen.getByText('Nearby search: ambulance')).toBeInTheDocument()
  })
})