
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import NearbyEmergencySearch from './NearbyEmergencySearch'

describe('NearbyEmergencySearch Component', () => {

  beforeEach(() => {
    vi.stubEnv('VITE_GEMINI_API_KEY', '')

    window.google = {
      maps: {
        places: {
          Place: {
            searchNearby: vi.fn(),
            searchByText: vi.fn()
          }
        }
      }
    }

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((success) => {
          success({
            coords: {
              latitude: 28.6139,
              longitude: 77.2090
            }
          })
        })
      }
    })
  })

  it('renders the hospital search heading', () => {
    render(<NearbyEmergencySearch kind="hospital" />)

    expect(
      screen.getByText('Find hospitals around my location')
    ).toBeInTheDocument()
  })

  it('renders the ambulance search heading', () => {
    render(<NearbyEmergencySearch kind="ambulance" />)

    expect(
      screen.getByText('Find nearby ambulance providers')
    ).toBeInTheDocument()
  })

  it('displays the Google Maps link', () => {
    render(<NearbyEmergencySearch />)

    expect(
      screen.getByRole('link', { name: /Open Google Maps/i })
    ).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/hospitals%20near%20me'
    )
  })

  it('shows an error when location permission is denied', async () => {
    navigator.geolocation.getCurrentPosition = vi.fn(
      (success, error) => {
        error({ code: 1 })
      }
    )

    render(<NearbyEmergencySearch />)

    fireEvent.click(
      screen.getByRole('button', {
        name: /Use my current location/i
      })
    )

    expect(
      await screen.findByText(/Location permission was denied/i)
    ).toBeInTheDocument()
  })

  it('searches and displays nearby hospitals using Google Places', async () => {
    window.google.maps.places.Place.searchNearby.mockResolvedValue({
      places: [
        {
          displayName: { text: 'Test City Hospital' },
          formattedAddress: 'Delhi, India',
          nationalPhoneNumber: '9876543210',
          rating: 4.5
        }
      ]
    })

    render(<NearbyEmergencySearch kind="hospital" />)

    fireEvent.click(
      screen.getByRole('button', {
        name: /Use my current location/i
      })
    )

    expect(
      await screen.findByText('Test City Hospital')
    ).toBeInTheDocument()

    expect(
      window.google.maps.places.Place.searchNearby
    ).toHaveBeenCalled()
  })

  it('searches and displays ambulance providers using Google Places', async () => {
    window.google.maps.places.Place.searchByText.mockResolvedValue({
      places: [
        {
          displayName: { text: 'City Ambulance Service' },
          formattedAddress: 'New Delhi, India'
        }
      ]
    })

    render(<NearbyEmergencySearch kind="ambulance" />)

    fireEvent.click(
      screen.getByRole('button', {
        name: /Use my current location/i
      })
    )

    expect(
      await screen.findByText('City Ambulance Service')
    ).toBeInTheDocument()

    expect(
      window.google.maps.places.Place.searchByText
    ).toHaveBeenCalled()
  })

  it('shows a message when Google Places returns no results', async () => {
    window.google.maps.places.Place.searchNearby.mockResolvedValue({
      places: []
    })

    render(<NearbyEmergencySearch kind="hospital" />)

    fireEvent.click(
      screen.getByRole('button', {
        name: /Use my current location/i
      })
    )

    expect(
      await screen.findByText(/did not return hospitals/i)
    ).toBeInTheDocument()
  })

  it('shows the loading state while location is being requested', async () => {
    navigator.geolocation.getCurrentPosition = vi.fn()

    render(<NearbyEmergencySearch />)

    fireEvent.click(
      screen.getByRole('button', {
        name: /Use my current location/i
      })
    )

    expect(
      screen.getByRole('button', { name: /Searching/i })
    ).toBeDisabled()
  })

  it('does not load Google Maps when the API key is missing', async () => {
    delete window.google
    vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', '')

    render(<NearbyEmergencySearch kind="hospital" />)

    fireEvent.click(
      screen.getByRole('button', {
        name: /Use my current location/i
      })
    )

    await waitFor(() => {
      expect(
        screen.getByRole('button', {
          name: /Use my current location/i
        })
      ).toBeEnabled()
    })

    expect(
      document.querySelector('script[data-lifelink-google-maps]')
    ).toBeNull()
  })

  it('creates and loads the Google Maps script successfully', async () => {
    delete window.google
    vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', 'test-google-key')

    const searchNearby = vi.fn().mockResolvedValue({
      places: [
        {
          displayName: { text: 'Loader Test Hospital' },
          formattedAddress: 'Delhi, India'
        }
      ]
    })

    render(<NearbyEmergencySearch kind="hospital" />)

    fireEvent.click(
      screen.getByRole('button', {
        name: /Use my current location/i
      })
    )

    const script = await waitFor(() => {
      const element = document.querySelector(
        'script[data-lifelink-google-maps]'
      )

      expect(element).not.toBeNull()
      return element
    })

    window.google = {
      maps: {
        places: {
          Place: {
            searchNearby
          }
        }
      }
    }

    script.onload()

    expect(
      await screen.findByText('Loader Test Hospital')
    ).toBeInTheDocument()

    expect(searchNearby).toHaveBeenCalled()
  })

})
