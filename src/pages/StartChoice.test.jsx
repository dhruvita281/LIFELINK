
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import StartChoice from './StartChoice'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate
  }
})

describe('StartChoice Component', () => {
  beforeEach(() => {
    localStorage.clear()
    mockNavigate.mockClear()
  })

  function renderStartChoice() {
    return render(
      <MemoryRouter>
        <StartChoice />
      </MemoryRouter>
    )
  }

  it('renders the main heading', () => {
    renderStartChoice()

    expect(
      screen.getByRole('heading', { name: /How can we help you today/i })
    ).toBeInTheDocument()
  })

  it('renders the introduction text', () => {
    renderStartChoice()

    expect(
      screen.getByText(/Choose whether you need emergency resources/i)
    ).toBeInTheDocument()
  })

  it('renders the Get Help option', () => {
    renderStartChoice()

    expect(
      screen.getByRole('button', { name: /I want to get help/i })
    ).toBeInTheDocument()
  })

  it('renders the Help Others option', () => {
    renderStartChoice()

    expect(
      screen.getByRole('button', { name: /I want to help/i })
    ).toBeInTheDocument()
  })

  it('navigates to resources when a logged-in user clicks Get Help', () => {
    localStorage.setItem('lifelink_user', JSON.stringify({
      name: 'Test User',
      email: 'test@gmail.com'
    }))

    renderStartChoice()

    fireEvent.click(
      screen.getByRole('button', { name: /I want to get help/i })
    )

    expect(mockNavigate).toHaveBeenCalledWith('/resources')
  })

  it('navigates to login when a guest clicks Get Help', () => {
    renderStartChoice()

    fireEvent.click(
      screen.getByRole('button', { name: /I want to get help/i })
    )

    expect(mockNavigate).toHaveBeenCalledWith('/login', {
      state: { from: '/resources' }
    })
  })

  it('navigates to Donate Blood when Help Others is clicked', () => {
    renderStartChoice()

    fireEvent.click(
      screen.getByRole('button', { name: /I want to help/i })
    )

    expect(mockNavigate).toHaveBeenCalledWith('/donate-blood')
  })

  it('shows the resource description', () => {
    renderStartChoice()

    expect(
      screen.getByText(/Find blood, hospitals, medicines, ambulances/i)
    ).toBeInTheDocument()
  })

  it('shows the donation description', () => {
    renderStartChoice()

    expect(
      screen.getByText(/Donate blood and become part of the LifeLink community/i)
    ).toBeInTheDocument()
  })
})
