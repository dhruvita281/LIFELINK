import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import BloodRequests from './BloodRequests'

const testDonors = [
  {
    id: 1,
    name: 'Rahul Sharma',
    age: 25,
    bloodGroup: 'O+',
    location: 'Chandigarh',
    phone: '9876543210',
    available: true
  },
  {
    id: 2,
    name: 'Priya Singh',
    age: 28,
    bloodGroup: 'A+',
    location: 'Delhi',
    phone: '9876543211',
    available: true
  },
  {
    id: 3,
    name: 'Aman Kumar',
    age: 30,
    bloodGroup: 'B+',
    location: 'Chandigarh',
    phone: '9876543212',
    available: false
  }
]

describe('BloodRequests Component', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('bloodDonors', JSON.stringify(testDonors))
    localStorage.setItem('lifelink_requests', JSON.stringify([]))
  })

  const openRequestModal = () => {
    fireEvent.click(
      screen.getByRole('button', { name: /create request/i })
    )
  }

  const fillRequestForm = ({
    patientName = 'Riya Sharma',
    bloodGroup = 'O+',
    units = '1',
    hospital = 'City Hospital',
    contact = '9876543210'
  } = {}) => {
    fireEvent.change(screen.getByLabelText('Patient Name'), {
      target: { value: patientName }
    })

    fireEvent.change(document.querySelector('#requestBloodGroup'), {
      target: { value: bloodGroup }
    })

    fireEvent.change(screen.getByLabelText('Units Required'), {
      target: { value: units }
    })

    fireEvent.change(screen.getByLabelText('Hospital'), {
      target: { value: hospital }
    })

    fireEvent.change(screen.getByLabelText('Contact Number'), {
      target: { value: contact }
    })
  }

  const submitRequestForm = () => {
    const modal = document.querySelector('.blood-modal')
    const submitButton = modal?.querySelector('button[type="submit"]')

    if (!submitButton) {
      throw new Error('Request form submit button not found')
    }

    fireEvent.click(submitButton)
  }

  it('renders the Find Blood page', () => {
    render(<BloodRequests />)

    expect(screen.getByRole('heading', { name: 'Find Blood' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Find a blood donor' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /search donors/i })).toBeTruthy()
  })

  it('loads available donors from localStorage', async () => {
    render(<BloodRequests />)

    expect(await screen.findByText('Rahul Sharma')).toBeTruthy()
    expect(screen.getByText('Priya Singh')).toBeTruthy()
    expect(screen.getByText('Aman Kumar')).toBeTruthy()
  })

  it('filters donors by compatible blood group', async () => {
    render(<BloodRequests />)

    fireEvent.change(document.querySelector('#searchBloodGroup'), {
      target: { value: 'A+' }
    })

    fireEvent.click(screen.getByRole('button', { name: /search donors/i }))

    expect(await screen.findByText('Rahul Sharma')).toBeTruthy()
    expect(screen.getByText('Priya Singh')).toBeTruthy()
    expect(screen.queryByText('Aman Kumar')).toBeNull()
  })

  it('filters donors by location', async () => {
    render(<BloodRequests />)

    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Delhi' }
    })

    fireEvent.click(screen.getByRole('button', { name: /search donors/i }))

    expect(await screen.findByText('Priya Singh')).toBeTruthy()
    expect(screen.queryByText('Rahul Sharma')).toBeNull()
    expect(screen.queryByText('Aman Kumar')).toBeNull()
  })

  it('shows a message when no compatible donors are found', async () => {
    render(<BloodRequests />)

    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Mumbai' }
    })

    fireEvent.click(screen.getByRole('button', { name: /search donors/i }))

    expect(await screen.findByText('No compatible donors found')).toBeTruthy()
  })

  it('opens and closes the create request modal', () => {
    render(<BloodRequests />)

    openRequestModal()

    expect(screen.getByRole('heading', { name: 'Create Blood Request' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('heading', { name: 'Create Blood Request' })).toBeNull()
  })

  it('shows validation errors for an empty request form', () => {
    render(<BloodRequests />)

    openRequestModal()
    submitRequestForm()

    expect(screen.getByText('Patient name is required')).toBeTruthy()
    expect(screen.getByText('Select a blood group')).toBeTruthy()
    expect(screen.getByText('Hospital name is required')).toBeTruthy()
    expect(screen.getByText('Enter a valid 10-digit number')).toBeTruthy()
  })

  it('rejects an invalid contact number', () => {
    render(<BloodRequests />)

    openRequestModal()

    fillRequestForm({
      contact: '12345'
    })

    submitRequestForm()

    expect(screen.getByText('Enter a valid 10-digit number')).toBeTruthy()
  })

  it('creates a blood request successfully', async () => {
    render(<BloodRequests />)

    openRequestModal()

    fillRequestForm({
      patientName: 'Riya Sharma',
      bloodGroup: 'O+',
      units: '2',
      hospital: 'City Hospital',
      contact: '9876543210'
    })

    submitRequestForm()

    expect(await screen.findByText('Blood request created successfully')).toBeTruthy()

    const requests = JSON.parse(localStorage.getItem('lifelink_requests'))

    expect(requests).toHaveLength(1)
    expect(requests[0].patientName).toBe('Riya Sharma')
    expect(requests[0].bloodGroup).toBe('O+')
    expect(requests[0].units).toBe(2)
    expect(requests[0].hospital).toBe('City Hospital')
    expect(requests[0].status).toBe('Pending')
  })

  it('saves requests in both localStorage keys', async () => {
    render(<BloodRequests />)

    openRequestModal()

    fillRequestForm({
      patientName: 'Aman',
      bloodGroup: 'A+',
      hospital: 'General Hospital'
    })

    submitRequestForm()

    await screen.findByText('Blood request created successfully')

    const first = JSON.parse(localStorage.getItem('lifelink_requests'))
    const second = JSON.parse(localStorage.getItem('lifelink_blood_requests'))

    expect(first).toHaveLength(1)
    expect(second).toEqual(first)
  })

  it('displays and cancels an existing blood request', async () => {
    const existingRequest = {
      id: 101,
      type: 'blood',
      patientName: 'Neha',
      bloodGroup: 'B+',
      units: 1,
      hospital: 'City Hospital',
      contact: '9876543210',
      urgency: 'Urgent',
      status: 'Pending',
      createdAt: '12/09/2026'
    }

    localStorage.setItem('lifelink_requests', JSON.stringify([existingRequest]))

    render(<BloodRequests />)

    expect(await screen.findByText('B+ · 1 unit')).toBeTruthy()
    expect(screen.getByText(/City Hospital/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem('lifelink_requests'))).toHaveLength(0)
    })

    expect(screen.getByText('Blood request cancelled')).toBeTruthy()
  })

  it('prefills the blood group when requesting from a donor', async () => {
    render(<BloodRequests />)

    await screen.findByText('Rahul Sharma')

    const requestButtons = screen.getAllByRole('button', { name: 'Request Blood' })
    fireEvent.click(requestButtons[0])

    expect(screen.getByRole('heading', { name: 'Create Blood Request' })).toBeTruthy()

    expect(document.querySelector('#requestBloodGroup').value).toBe('O+')
  })
})