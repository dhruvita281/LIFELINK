
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Register from './Register'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')

  return {
    ...actual,
    useNavigate: () => mockNavigate
  }
})

function renderRegister() {
  return render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  )
}

function fillForm() {
  fireEvent.change(screen.getByLabelText('Full name'), {
    target: { value: 'Test User' }
  })

  fireEvent.change(screen.getByLabelText('City'), {
    target: { value: 'Chandigarh' }
  })

  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'test@gmail.com' }
  })

  fireEvent.change(screen.getByLabelText('Phone number'), {
    target: { value: '9876543210' }
  })

  fireEvent.change(screen.getByLabelText(/Blood group/i), {
    target: { value: 'O+' }
  })

  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: '123456' }
  })
}

describe('Register Component', () => {

  beforeEach(() => {
    localStorage.clear()
    mockNavigate.mockClear()
  })

  it('renders registration heading', () => {
    renderRegister()

    expect(
      screen.getByText('Create your LifeLink account')
    ).toBeInTheDocument()
  })

  it('renders all registration fields', () => {
    renderRegister()

    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
    expect(screen.getByLabelText('City')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Phone number')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByLabelText(/Blood group/i)).toBeInTheDocument()
  })

  it('shows error when name is empty', () => {
    renderRegister()

    fireEvent.click(screen.getByRole('button', { name: /Create account/i }))

    expect(screen.getByText('Name is required')).toBeInTheDocument()
  })

  it('shows error for invalid email', () => {
    renderRegister()

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'invalidemail' }
    })

    fireEvent.click(screen.getByRole('button', { name: /Create account/i }))

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
  })

  it('shows error for invalid phone number', () => {
    renderRegister()

    fireEvent.change(screen.getByLabelText('Phone number'), {
      target: { value: '12345' }
    })

    fireEvent.click(screen.getByRole('button', { name: /Create account/i }))

    expect(screen.getByText('Enter a valid 10-digit phone number')).toBeInTheDocument()
  })

  it('shows error when city is empty', () => {
    renderRegister()

    fireEvent.click(screen.getByRole('button', { name: /Create account/i }))

    expect(screen.getByText('City is required')).toBeInTheDocument()
  })

  it('shows error when blood group is not selected', () => {
    renderRegister()

    fireEvent.click(screen.getByRole('button', { name: /Create account/i }))

    expect(screen.getByText('Select your blood group')).toBeInTheDocument()
  })

  it('shows error for short password', () => {
    renderRegister()

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123' }
    })

    fireEvent.click(screen.getByRole('button', { name: /Create account/i }))

    expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument()
  })

  it('shows and hides password', () => {
    renderRegister()

    const passwordInput = screen.getByLabelText('Password')

    expect(passwordInput).toHaveAttribute('type', 'password')

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))

    expect(passwordInput).toHaveAttribute('type', 'text')

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))

    expect(passwordInput).toHaveAttribute('type', 'password')
  })

  it('prevents registration with an existing email', () => {
    localStorage.setItem('lifelink_users', JSON.stringify([
      { email: 'test@gmail.com', password: 'oldpass' }
    ]))

    renderRegister()
    fillForm()

    fireEvent.click(screen.getByRole('button', { name: /Create account/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'An account with this email already exists.'
    )

    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('registers a new user successfully', () => {
    renderRegister()
    fillForm()

    fireEvent.click(screen.getByRole('button', { name: /Create account/i }))

    const users = JSON.parse(localStorage.getItem('lifelink_users'))

    expect(users).toHaveLength(1)
    expect(users[0].name).toBe('Test User')
    expect(users[0].email).toBe('test@gmail.com')
    expect(users[0].bloodGroup).toBe('O+')
    expect(users[0].isBloodDonor).toBe(false)

    expect(mockNavigate).toHaveBeenCalledWith('/login')
  })

  it('renders the login link', () => {
    renderRegister()

    expect(
      screen.getByRole('link', { name: 'Log in' })
    ).toHaveAttribute('href', '/login')
  })

})
