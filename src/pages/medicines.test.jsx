import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Medicines from './Medicines'

vi.mock('../data/medicines.js', () => ({
  default: [
    {
      id: 1,
      name: 'Paracetamol',
      pharmacy: 'City Pharmacy',
      location: 'Mumbai',
      distance: '2 km',
      quantity: 50,
      availability: 'Available',
      contact: '9876543210'
    },
    {
      id: 2,
      name: 'Azithromycin',
      pharmacy: 'Health Pharmacy',
      location: 'Delhi',
      distance: '3 km',
      quantity: 0,
      availability: 'Unavailable',
      contact: '9876543211'
    },
    {
      id: 3,
      name: 'Cetirizine',
      pharmacy: 'Care Pharmacy',
      location: 'Mumbai',
      distance: '1 km',
      quantity: 20,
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

describe('Medicines Page', () => {

  it('renders the medicines page', () => {
    render(<Medicines />)

    expect(
      screen.getByRole('heading', { name: 'Find Medicines' })
    ).toBeInTheDocument()

    expect(
      screen.getByText('Search for a medicine')
    ).toBeInTheDocument()
  })

  it('searches medicines by name', () => {
    render(<Medicines />)

    fireEvent.change(screen.getByLabelText('Medicine'), {
      target: { value: 'Paracetamol' }
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Search Medicines' })
    )

    expect(screen.getByText('Paracetamol')).toBeInTheDocument()
    expect(screen.queryByText('Azithromycin')).not.toBeInTheDocument()
  })

  it('filters medicines by location', () => {
    render(<Medicines />)

    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Mumbai' }
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Search Medicines' })
    )

    expect(screen.getByText('Paracetamol')).toBeInTheDocument()
    expect(screen.getByText('Cetirizine')).toBeInTheDocument()
    expect(screen.queryByText('Azithromycin')).not.toBeInTheDocument()
  })

  it('filters using both medicine name and location', () => {
    render(<Medicines />)

    fireEvent.change(screen.getByLabelText('Medicine'), {
      target: { value: 'Paracetamol' }
    })

    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Mumbai' }
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Search Medicines' })
    )

    expect(screen.getByText('Paracetamol')).toBeInTheDocument()
    expect(screen.queryByText('Cetirizine')).not.toBeInTheDocument()
  })

  it('displays unavailable medicine information', () => {
    render(<Medicines />)

    expect(screen.getByText('Azithromycin')).toBeInTheDocument()
    expect(screen.getByText('Unavailable')).toBeInTheDocument()
    expect(screen.getByText('Currently unavailable')).toBeInTheDocument()
  })

  it('shows an empty message when no medicine matches', () => {
    render(<Medicines />)

    fireEvent.change(screen.getByLabelText('Medicine'), {
      target: { value: 'UnknownMedicine' }
    })

    fireEvent.click(
      screen.getByRole('button', { name: 'Search Medicines' })
    )

    expect(screen.getByText('No medicines found')).toBeInTheDocument()
  })

  it('opens and closes the medicine details modal', () => {
    render(<Medicines />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'View Details' })[0]
    )

    expect(screen.getByText('MEDICINE DETAILS')).toBeInTheDocument()
    expect(screen.getAllByText('City Pharmacy')).toHaveLength(2)
    expect(screen.getByText('9876543210')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByText('MEDICINE DETAILS')).not.toBeInTheDocument()
  })

  it('shows pharmacy contact notification', () => {
    render(<Medicines />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'View Details' })[0]
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Contact Pharmacy' })
    )

    expect(
      screen.getByText('Pharmacy contact: 9876543210')
    ).toBeInTheDocument()
  })

})