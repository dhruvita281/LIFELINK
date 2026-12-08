
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Hospitals from './Hospitals'

// Mock child components so we can test Hospitals independently
vi.mock('../components/NearbyEmergencySearch.jsx', () => ({
  default: () => null
}))

vi.mock('../components/Notification.jsx', () => ({
  default: ({ message, onClose }) =>
    message ? (
      <div role="status">
        {message}
        <button onClick={onClose}>Dismiss</button>
      </div>
    ) : null
}))

describe('Hospitals Component', () => {

  it('renders the Hospitals page heading', () => {
    render(<Hospitals />)

    expect(
      screen.getByRole('heading', { name: 'Find Hospitals' })
    ).toBeInTheDocument()
  })

  it('displays all 10 hospitals initially', () => {
    render(<Hospitals />)

    expect(screen.getByText('Fortis Hospital')).toBeInTheDocument()
    expect(screen.getByText('Apollo Hospitals')).toBeInTheDocument()
    expect(screen.getByText('AIIMS Delhi')).toBeInTheDocument()
  })

  it('filters hospitals by location', async () => {
    const user = userEvent.setup()
    render(<Hospitals />)

    await user.type(
      screen.getByLabelText('Location'),
      'Mumbai'
    )

    expect(screen.getByText('Fortis Hospital')).toBeInTheDocument()
    expect(screen.queryByText('Apollo Hospitals')).not.toBeInTheDocument()
  })

  it('filters hospitals by service', async () => {
    const user = userEvent.setup()
    render(<Hospitals />)

    await user.selectOptions(
      screen.getByLabelText('Service'),
      'Trauma Care'
    )

    expect(screen.getByText('Fortis Hospital')).toBeInTheDocument()
    expect(screen.getByText('AIIMS Delhi')).toBeInTheDocument()
    expect(screen.queryByText('Apollo Hospitals')).not.toBeInTheDocument()
  })

  it('shows a message when no hospitals match', async () => {
    const user = userEvent.setup()
    render(<Hospitals />)

    await user.type(
      screen.getByLabelText('Location'),
      'Atlantis'
    )

    expect(screen.getByText('No hospitals found')).toBeInTheDocument()
  })

  it('opens and closes the hospital details modal', async () => {
    const user = userEvent.setup()
    render(<Hospitals />)

    await user.click(
      screen.getAllByRole('button', { name: 'View Details' })[0]
    )

    expect(
      screen.getByText('HOSPITAL DETAILS')
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Close' })
    )

    expect(
      screen.queryByText('HOSPITAL DETAILS')
    ).not.toBeInTheDocument()
  })

  it('shows hospital contact information when Contact Hospital is clicked', async () => {
    const user = userEvent.setup()
    render(<Hospitals />)

    await user.click(
      screen.getAllByRole('button', { name: 'View Details' })[0]
    )

    await user.click(
      screen.getByRole('button', { name: /Contact Hospital/i })
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Hospital contact: 02261234567'
    )
  })

})
