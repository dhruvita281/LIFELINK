import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import DonateBlood from './DonateBlood'

describe('DonateBlood Component', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  function fillValidForm() {
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Rahul Sharma' }
    })
    fireEvent.change(screen.getByLabelText(/age/i), {
      target: { value: '25' }
    })
    fireEvent.change(screen.getByLabelText(/blood group/i), {
      target: { value: 'O+' }
    })
    fireEvent.change(screen.getByLabelText(/phone number/i), {
      target: { value: '9876543210' }
    })
    fireEvent.change(screen.getByLabelText(/city \/ location/i), {
      target: { value: 'Chandigarh' }
    })
  }

  it('renders the donation page and registration form', () => {
    render(<DonateBlood />)

    expect(screen.getByRole('heading', { name: 'Donate Blood' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Register as a Blood Donor' })).toBeTruthy()
    expect(screen.getByLabelText(/full name/i)).toBeTruthy()
  })

  it('shows errors when the empty form is submitted', () => {
    render(<DonateBlood />)

    fireEvent.click(screen.getByRole('button', { name: /register as blood donor/i }))

    expect(screen.getByText('Please enter your name')).toBeTruthy()
    expect(screen.getByText('Please enter your age')).toBeTruthy()
    expect(screen.getByText('Please select your blood group')).toBeTruthy()
    expect(screen.getByText('Please enter your phone number')).toBeTruthy()
    expect(screen.getByText('Please enter your location')).toBeTruthy()
  })

  it('rejects an age below 18', () => {
    render(<DonateBlood />)
    fillValidForm()

    fireEvent.change(screen.getByLabelText(/age/i), {
      target: { value: '17' }
    })

    fireEvent.click(screen.getByRole('button', { name: /register as blood donor/i }))

    expect(screen.getByText('Age must be between 18 and 65')).toBeTruthy()
  })

  it('rejects an age above 65', () => {
    render(<DonateBlood />)
    fillValidForm()

    fireEvent.change(screen.getByLabelText(/age/i), {
      target: { value: '66' }
    })

    fireEvent.click(screen.getByRole('button', { name: /register as blood donor/i }))

    expect(screen.getByText('Age must be between 18 and 65')).toBeTruthy()
  })

  it('rejects an invalid phone number', () => {
    render(<DonateBlood />)
    fillValidForm()

    fireEvent.change(screen.getByLabelText(/phone number/i), {
      target: { value: '12345' }
    })

    fireEvent.click(screen.getByRole('button', { name: /register as blood donor/i }))

    expect(screen.getByText('Enter a valid 10-digit phone number')).toBeTruthy()
  })

  it('requires a blood group', () => {
    render(<DonateBlood />)
    fillValidForm()

    fireEvent.change(screen.getByLabelText(/blood group/i), {
      target: { value: '' }
    })

    fireEvent.click(screen.getByRole('button', { name: /register as blood donor/i }))

    expect(screen.getByText('Please select your blood group')).toBeTruthy()
  })

  it('registers a donor successfully', async () => {
    render(<DonateBlood />)
    fillValidForm()

    fireEvent.click(screen.getByRole('button', { name: /register as blood donor/i }))

    expect(await screen.findByText('Thank you for registering as a donor!')).toBeTruthy()

    const donors = JSON.parse(localStorage.getItem('bloodDonors'))
    const newDonor = donors.find((donor) => donor.phone === '9876543210')

    expect(newDonor).toBeTruthy()
    expect(newDonor.name).toBe('Rahul Sharma')
    expect(newDonor.age).toBe(25)
    expect(newDonor.bloodGroup).toBe('O+')
    expect(newDonor.location).toBe('Chandigarh')
    expect(newDonor.available).toBe(true)
  })

  it('updates an existing donor instead of creating a duplicate', async () => {
    localStorage.setItem('lifelink_user', JSON.stringify({
      name: 'Rahul Sharma',
      email: 'rahul@example.com'
    }))

    localStorage.setItem('bloodDonors', JSON.stringify([
      {
        id: 1,
        name: 'Old Name',
        phone: '9876543210',
        email: 'rahul@example.com'
      }
    ]))

    render(<DonateBlood />)
    fillValidForm()

    fireEvent.click(screen.getByRole('button', { name: /register as blood donor/i }))

    await screen.findByText('Thank you for registering as a donor!')

    const donors = JSON.parse(localStorage.getItem('bloodDonors'))
    const matchingDonors = donors.filter(
      (donor) => donor.email === 'rahul@example.com'
    )

    expect(matchingDonors).toHaveLength(1)
    expect(matchingDonors[0].name).toBe('Rahul Sharma')
  })

  it('updates the logged-in user donor information', async () => {
    localStorage.setItem('lifelink_user', JSON.stringify({
      name: 'Rahul Sharma',
      email: 'rahul@example.com'
    }))

    localStorage.setItem('lifelink_users', JSON.stringify([
      { name: 'Rahul Sharma', email: 'rahul@example.com' },
      { name: 'Other User', email: 'other@example.com' }
    ]))

    render(<DonateBlood />)
    fillValidForm()

    fireEvent.click(screen.getByRole('button', { name: /register as blood donor/i }))

    await screen.findByText('Thank you for registering as a donor!')

    const user = JSON.parse(localStorage.getItem('lifelink_user'))
    const users = JSON.parse(localStorage.getItem('lifelink_users'))

    expect(user.bloodGroup).toBe('O+')
    expect(user.isBloodDonor).toBe(true)
    expect(users[0].isBloodDonor).toBe(true)
    expect(users[1].isBloodDonor).toBeUndefined()
  })

  it('clears a field validation error when corrected', () => {
    render(<DonateBlood />)

    fireEvent.click(screen.getByRole('button', { name: /register as blood donor/i }))
    expect(screen.getByText('Please enter your name')).toBeTruthy()

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Rahul Sharma' }
    })

    expect(screen.queryByText('Please enter your name')).toBeNull()
  })
})