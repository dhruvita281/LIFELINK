
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import Resources from './Resources'

function renderResources() {
  return render(
    <MemoryRouter>
      <Resources />
    </MemoryRouter>
  )
}

describe('Resources Component', () => {
  it('renders the main heading', () => {
    renderResources()

    expect(
      screen.getByRole('heading', { name: /What do you need help with/i })
    ).toBeInTheDocument()
  })

  it('renders the resources introduction', () => {
    renderResources()

    expect(
      screen.getByText(/Choose a resource below/i)
    ).toBeInTheDocument()
  })

  it('renders the emergency resources section', () => {
    renderResources()

    expect(
      screen.getByRole('region', { name: 'Emergency resources' })
    ).toBeInTheDocument()
  })

  it('renders all five resource cards', () => {
    renderResources()

    expect(screen.getByText('Find Blood')).toBeInTheDocument()
    expect(screen.getByText('Find Hospitals')).toBeInTheDocument()
    expect(screen.getByText('Find Medicines')).toBeInTheDocument()
    expect(screen.getByText('Ambulance')).toBeInTheDocument()
    expect(screen.getByText('Medical Equipment')).toBeInTheDocument()
  })

  it('renders the correct link for blood resources', () => {
    renderResources()

    expect(screen.getByRole('link', { name: /Find Blood/i }))
      .toHaveAttribute('href', '/blood-requests')
  })

  it('renders the correct link for hospital resources', () => {
    renderResources()

    expect(screen.getByRole('link', { name: /Find Hospitals/i }))
      .toHaveAttribute('href', '/hospitals')
  })

  it('renders the correct links for medicines and ambulance', () => {
    renderResources()

    expect(screen.getByRole('link', { name: /Find Medicines/i }))
      .toHaveAttribute('href', '/medicines')

    expect(screen.getByRole('link', { name: /Ambulance/i }))
      .toHaveAttribute('href', '/ambulance')
  })

  it('renders the medical equipment link', () => {
    renderResources()

    expect(screen.getByRole('link', { name: /Medical Equipment/i }))
      .toHaveAttribute('href', '/equipment')
  })
})
