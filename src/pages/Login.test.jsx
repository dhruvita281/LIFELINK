
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Login from './Login'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')

  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => ({ state: null })
  }
})

function renderLogin() {
  return render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  )
}

describe('Login Component', () => {

  beforeEach(() => {
    localStorage.clear()
    mockNavigate.mockClear()
  })

  it('renders login heading', () => {
    renderLogin()

    expect(screen.getByText('Welcome back')).toBeInTheDocument()
  })

  it('renders email and password fields', () => {
    renderLogin()

    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
  })

  it('shows error when email is empty', () => {
    renderLogin()

    fireEvent.click(screen.getByRole('button', { name: /Log in/i }))

    expect(screen.getByText('Email is required')).toBeInTheDocument()
  })

  it('shows error for invalid email', () => {
    renderLogin()

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'invalidemail' }
    })

    fireEvent.click(screen.getByRole('button', { name: /Log in/i }))

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
  })

  it('shows error when password is empty', () => {
    renderLogin()

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'test@gmail.com' }
    })

    fireEvent.click(screen.getByRole('button', { name: /Log in/i }))

    expect(screen.getByText('Password is required')).toBeInTheDocument()
  })

  it('shows error for short password', () => {
    renderLogin()

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'test@gmail.com' }
    })

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123' }
    })

    fireEvent.click(screen.getByRole('button', { name: /Log in/i }))

    expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument()
  })

  it('shows and hides password', () => {
    renderLogin()

    const passwordInput = screen.getByLabelText('Password')

    expect(passwordInput).toHaveAttribute('type', 'password')

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))

    expect(passwordInput).toHaveAttribute('type', 'text')

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))

    expect(passwordInput).toHaveAttribute('type', 'password')
  })

  it('shows error for incorrect login details', () => {
    localStorage.setItem('lifelink_users', JSON.stringify([]))

    renderLogin()

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'test@gmail.com' }
    })

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123456' }
    })

    fireEvent.click(screen.getByRole('button', { name: /Log in/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/Invalid email or password/i)
  })

  it('logs in successfully with correct credentials', async () => {
    localStorage.setItem('lifelink_users', JSON.stringify([
      {
        name: 'Test User',
        email: 'test@gmail.com',
        password: '123456',
        phone: '9876543210',
        city: 'Chandigarh',
        bloodGroup: 'O+',
        isBloodDonor: true
      }
    ]))

    renderLogin()

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'test@gmail.com' }
    })

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123456' }
    })

    fireEvent.click(screen.getByRole('button', { name: /Log in/i }))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true })
    })

    const session = JSON.parse(localStorage.getItem('lifelink_user'))

    expect(session.name).toBe('Test User')
    expect(session.email).toBe('test@gmail.com')
  })

  it('renders the register page link', () => {
    renderLogin()

    expect(
      screen.getByRole('link', { name: /Create an account/i })
    ).toHaveAttribute('href', '/register')
  })

})
