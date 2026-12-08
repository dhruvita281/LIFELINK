
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Equipment from './Equipment'

vi.mock('../components/Notification.jsx', () => ({
  default: ({ message, onClose }) =>
    message ? (
      <div role="status">
        {message}
        <button onClick={onClose}>Dismiss</button>
      </div>
    ) : null
}))

describe('Equipment Component', () => {

  it('renders the Equipment page heading', () => {
    render(<Equipment />)

    expect(
      screen.getByRole('heading', {
        name: 'Find Medical Equipment'
      })
    ).toBeInTheDocument()
  })

  it('displays all 6 equipment items initially', () => {
    render(<Equipment />)

    expect(screen.getByText('Wheelchair')).toBeInTheDocument()
    expect(screen.getByText('Walking Frame')).toBeInTheDocument()
    expect(screen.getByText('Oxygen Cylinder')).toBeInTheDocument()
    expect(screen.getByText('Nebulizer')).toBeInTheDocument()
  })

  it('filters equipment by name', async () => {
    const user = userEvent.setup()
    render(<Equipment />)

    await user.type(
      screen.getByLabelText('Equipment'),
      'Wheelchair'
    )

    expect(screen.getByText('Wheelchair')).toBeInTheDocument()
    expect(screen.queryByText('Walking Frame')).not.toBeInTheDocument()
  })

  it('filters equipment by location', async () => {
    const user = userEvent.setup()
    render(<Equipment />)

    await user.type(
      screen.getByLabelText('Location'),
      'Pune'
    )

    expect(screen.getByText('Wheelchair')).toBeInTheDocument()
    expect(screen.queryByText('Nebulizer')).not.toBeInTheDocument()
  })

  it('shows the correct result count after searching', async () => {
    const user = userEvent.setup()
    render(<Equipment />)

    await user.type(
      screen.getByLabelText('Equipment'),
      'Wheelchair'
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Search Equipment'
      })
    )

    expect(screen.getByText('1 results found')).toBeInTheDocument()
  })

  it('shows a message when no equipment matches', async () => {
    const user = userEvent.setup()
    render(<Equipment />)

    await user.type(
      screen.getByLabelText('Equipment'),
      'Laptop'
    )

    expect(screen.getByText('No equipment found')).toBeInTheDocument()
  })

  it('opens and closes the equipment details modal', async () => {
    const user = userEvent.setup()
    render(<Equipment />)

    await user.click(
      screen.getAllByRole('button', {
        name: 'View Details'
      })[0]
    )

    expect(
      screen.getByText('EQUIPMENT DETAILS')
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: 'Close'
      })
    )

    expect(
      screen.queryByText('EQUIPMENT DETAILS')
    ).not.toBeInTheDocument()
  })

  it('shows provider contact information when Contact Provider is clicked', async () => {
    const user = userEvent.setup()
    render(<Equipment />)

    await user.click(
      screen.getAllByRole('button', {
        name: 'View Details'
      })[0]
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Contact Provider'
      })
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Provider contact: 02045678902'
    )
  })

})
