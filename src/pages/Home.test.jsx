
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Home from './Home'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')

  return {
    ...actual,
    useNavigate: () => mockNavigate
  }
})

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  )
}

describe('Home Component', () => {

  beforeEach(() => {
    mockNavigate.mockClear()
  })

  it('renders the hero heading', () => {
    renderHome()

    expect(
      screen.getByText(/When every minute matters/i)
    ).toBeInTheDocument()
  })

  it('renders the Get Started button', () => {
    renderHome()

    expect(
      screen.getByRole('button', { name: /Get Started/i })
    ).toBeInTheDocument()
  })

  it('navigates to start page when Get Started is clicked', () => {
    renderHome()

    fireEvent.click(
      screen.getByRole('button', { name: /Get Started/i })
    )

    expect(mockNavigate).toHaveBeenCalledWith('/start')
  })

  it('renders all five emergency resources', () => {
    renderHome()

    expect(screen.getByText('Blood')).toBeInTheDocument()
    expect(screen.getByText('Hospitals')).toBeInTheDocument()
    expect(screen.getByText('Medicines')).toBeInTheDocument()
    expect(screen.getByText('Ambulance')).toBeInTheDocument()
    expect(screen.getByText('Equipment')).toBeInTheDocument()
  })

  it('navigates to hospitals when clicked', () => {
    renderHome()

    fireEvent.click(
      screen.getByRole('button', { name: /Hospitals/i })
    )

    expect(mockNavigate).toHaveBeenCalledWith('/hospitals')
  })

  it('renders the About LifeLink section', () => {
    renderHome()

    expect(
      screen.getByText(/About LifeLink/i)
    ).toBeInTheDocument()
  })

  it('renders the How It Works section', () => {
    renderHome()

    expect(
      screen.getByText(/How It Works/i)
    ).toBeInTheDocument()
  })

  it('renders the safety information', () => {
    renderHome()

    expect(
      screen.getByText(/Designed for coordination, not diagnosis/i)
    ).toBeInTheDocument()
  })

})
