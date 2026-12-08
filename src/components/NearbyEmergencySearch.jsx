
import { useState, useMemo, memo } from 'react'
import {
  MapPin,
  Navigation,
  ExternalLink,
  Sparkles,
  LoaderCircle
} from 'lucide-react'

import '../styles/NearbyEmergencySearch.css'

// Memoized results section
const NearbyPlaceResults = memo(function NearbyPlaceResults({
  places,
  isHospital
}) {
  return (
    <div className="nearby-emergency__results" aria-live="polite">
      <h3>
        {places.length} Google Places results
        <span> · up to 10 km nearby</span>
      </h3>

      {places.map((place, index) => {
        const name =
          place.displayName?.text ||
          (isHospital ? 'Hospital' : 'Ambulance provider')

        const href =
          place.googleMapsURI ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${name} ${place.formattedAddress || ''}`
          )}`

        return (
          <article
            className="nearby-emergency__place"
            key={`${name}-${index}`}
          >
            <div className="nearby-emergency__place-main">
              <strong>{name}</strong>

              <p>
                {place.formattedAddress ||
                  'Address not provided by Google Places'}
              </p>

              {place.nationalPhoneNumber && (
                <a href={`tel:${place.nationalPhoneNumber}`}>
                  Call {place.nationalPhoneNumber}
                </a>
              )}

              {typeof place.rating === 'number' && (
                <span className="nearby-emergency__rating">
                  ★ {place.rating.toFixed(1)}
                </span>
              )}
            </div>

            <a
              className="nearby-emergency__directions"
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={`View ${name} on Google Maps`}
            >
              View <ExternalLink size={14} />
            </a>
          </article>
        )
      })}

      {!isHospital && (
        <p className="nearby-emergency__warning">
          Search results are not confirmation that an ambulance
          is available or dispatched. Call the provider to confirm
          availability and response time.
        </p>
      )}
    </div>
  )
})

let mapsPromise

function loadGooglePlaces() {
  if (window.google?.maps?.places?.Place) {
    return Promise.resolve(window.google.maps.places)
  }

  if (mapsPromise) return mapsPromise

  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

  if (!key) {
    return Promise.reject(
      new Error(
        'Add VITE_GOOGLE_MAPS_API_KEY to your .env file to enable live Google Places search.'
      )
    )
  }

  mapsPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[data-lifelink-google-maps]'
    )

    if (existing) {
      existing.addEventListener(
        'load',
        () => {
          const library = window.google?.maps?.places

          if (library?.Place) {
            resolve(library)
          } else {
            reject(new Error('Google Places library did not load.'))
          }
        },
        { once: true }
      )

      existing.addEventListener(
        'error',
        () =>
          reject(
            new Error(
              'Google Maps could not load. Check your API key and enabled APIs.'
            )
          ),
        { once: true }
      )

      return
    }

    const script = document.createElement('script')

    script.dataset.lifelinkGoogleMaps = 'true'

    script.src =
      `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places&v=weekly`

    script.async = true

    script.onload = () => {
      const library = window.google?.maps?.places

      if (library?.Place) {
        resolve(library)
      } else {
        reject(new Error('Google Places library did not load.'))
      }
    }

    script.onerror = () => {
      reject(
        new Error(
          'Google Maps could not load. Check your API key and enabled APIs.'
        )
      )
    }

    document.head.appendChild(script)
  }).catch((error) => {
    // Allow another attempt if loading fails
    mapsPromise = null
    throw error
  })

  return mapsPromise
}

export default function NearbyEmergencySearch({
  kind = 'hospital'
}) {
  const [position, setPosition] = useState(null)
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [aiSummary, setAiSummary] = useState('')

  const isHospital = kind === 'hospital'

  async function findNearby() {
    setError('')
    setAiSummary('')
    setLoading(true)

    try {
      if (!navigator.geolocation) {
        throw new Error(
          'Your browser does not support location access. Search directly on Google Maps instead.'
        )
      }

      const coords = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(
          ({ coords }) =>
            resolve({
              lat: coords.latitude,
              lng: coords.longitude
            }),

          (e) =>
            reject(
              new Error(
                e.code === 1
                  ? 'Location permission was denied. Allow location access in your browser, or use the Google Maps search link below.'
                  : 'Could not get your location. Check device location settings and try again.'
              )
            ),

          {
            enableHighAccuracy: true,
            timeout: 12000,
            maximumAge: 60000
          }
        )
      )

      setPosition(coords)

      const library = await loadGooglePlaces()

      let results = []

      if (isHospital) {
        const response = await library.Place.searchNearby({
          fields: [
            'displayName',
            'formattedAddress',
            'location',
            'googleMapsURI',
            'nationalPhoneNumber',
            'rating',
            'types'
          ],

          locationRestriction: {
            circle: {
              center: coords,
              radius: 10000
            }
          },

          includedTypes: ['hospital'],
          maxResultCount: 10,
          rankPreference: 'DISTANCE'
        })

        results = response.places || []
      } else {
        const response = await library.Place.searchByText({
          textQuery:
            `ambulance service near ${coords.lat},${coords.lng}`,

          fields: [
            'displayName',
            'formattedAddress',
            'location',
            'googleMapsURI',
            'nationalPhoneNumber',
            'rating',
            'types'
          ],

          locationBias: {
            center: coords,
            radius: 15000
          },

          maxResultCount: 10
        })

        results = response.places || []
      }

      setPlaces(results)

      if (!results.length) {
        setError(
          `Google Places did not return ${
            isHospital ? 'hospitals' : 'ambulance providers'
          } nearby. Try the Google Maps search link.`
        )
      }

      // Optional Gemini AI guidance
      const geminiKey = import.meta.env.VITE_GEMINI_API_KEY

      if (geminiKey && results.length) {
        try {
          const names = results
            .slice(0, 6)
            .map((p) => p.displayName?.text || 'Unnamed place')
            .join(', ')

          const prompt = isHospital
            ? `Give a brief, cautious 2-sentence guide for choosing among these Google Places results near the user's location: ${names}. Do not claim which is best, open, has beds, or can treat a condition unless verified. Remind the user to call first in an emergency.`
            : `Give a brief, cautious 2-sentence guide for contacting these ambulance service search results near the user's location: ${names}. Do not claim real-time availability, response time, or dispatch capability. Tell the user to call and confirm availability.`

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [{ text: prompt }]
                  }
                ]
              })
            }
          )

          if (response.ok) {
            const data = await response.json()

            setAiSummary(
              data.candidates?.[0]?.content?.parts
                ?.map((p) => p.text || '')
                .join(' ')
                .trim() || ''
            )
          }
        } catch {
          // Places results remain usable if the optional AI helper fails.
        }
      }
    } catch (e) {
      setError(e.message || 'Could not search nearby places.')
    } finally {
      setLoading(false)
    }
  }

  // Memoize Google Maps URL
  const mapsUrl = useMemo(() => {
    return position
      ? `https://www.google.com/maps/search/${encodeURIComponent(
          isHospital ? 'hospital' : 'ambulance service'
        )}/@${position.lat},${position.lng},13z`
      : `https://www.google.com/maps/search/${encodeURIComponent(
          isHospital
            ? 'hospitals near me'
            : 'ambulance service near me'
        )}`
  }, [position, isHospital])

  return (
    <section
      className="nearby-emergency"
      aria-labelledby={`nearby-${kind}-title`}
    >
      <div className="nearby-emergency__intro">
        <div className="nearby-emergency__icon">
          <Navigation size={20} />
        </div>

        <div>
          <span className="nearby-emergency__eyebrow">
            LIVE GOOGLE MAPS SEARCH
          </span>

          <h2 id={`nearby-${kind}-title`}>
            {isHospital
              ? 'Find hospitals around my location'
              : 'Find nearby ambulance providers'}
          </h2>

          <p>
            Share your location to search Google Places.
            Your browser will ask for permission first.
          </p>
        </div>
      </div>

      <div className="nearby-emergency__actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={findNearby}
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle
                className="nearby-spin"
                size={17}
              />
              Searching…
            </>
          ) : (
            <>
              <MapPin size={17} />
              Use my current location
            </>
          )}
        </button>

        <a
          className="nearby-emergency__maps-link"
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
        >
          Open Google Maps <ExternalLink size={15} />
        </a>
      </div>

      {error && !error.includes('VITE_GOOGLE_MAPS_API_KEY') && (
        <p
          className="nearby-emergency__error"
          role="status"
        >
          {error}
        </p>
      )}

      {aiSummary && (
        <div className="nearby-emergency__ai">
          <Sparkles size={17} />

          <div>
            <strong>Gemini AI guidance</strong>
            <p>{aiSummary}</p>
          </div>
        </div>
      )}

      {places.length > 0 && (
        <NearbyPlaceResults
          places={places}
          isHospital={isHospital}
        />
      )}

      <p className="nearby-emergency__disclaimer">
        Google Places listings may be incomplete or outdated.
        Confirm details by phone. In India, call 112 for
        emergencies; this search does not dispatch an ambulance.
      </p>
    </section>
  )
}
